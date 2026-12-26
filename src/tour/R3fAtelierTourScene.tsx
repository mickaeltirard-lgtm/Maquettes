import React, { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { GraphicsCapability, SceneTelemetry } from '../scene/capabilities';
import { computeTargetDpr } from '../scene/capabilities';
import type { AtelierHotspotSpec, AtelierRoomSpec } from '../types/sillage';
import {
  createClampedRoomPanoramaTexture,
  getClampedPanoramaSize,
} from './panoramaBuilder';

export interface ProjectedHotspot {
  id: AtelierHotspotSpec['id'];
  xPct: number;
  yPct: number;
  inFront: boolean;
}

export interface TourControlsApi {
  lookAtAngles: (yawDeg: number, pitchDeg: number) => void;
  nudgeLook: (dYawDeg: number, dPitchDeg: number, dFov?: number) => void;
  resetView: () => void;
  setGyroOffset: (yawDeg: number, pitchDeg: number) => void;
  clearGyroOffset: () => void;
  enterXr: () => Promise<boolean>;
  exitXr: () => Promise<void>;
}

export interface TourTelemetry extends SceneTelemetry {
  texWidth: number;
  texHeight: number;
  yawDeg: number;
  pitchDeg: number;
  fov: number;
}

export interface R3fAtelierTourSceneProps {
  room: AtelierRoomSpec;
  activeHotspotId: AtelierHotspotSpec['id'];
  reduceMotion: boolean;
  capability: GraphicsCapability;
  controlsApiRef: React.MutableRefObject<TourControlsApi | null>;
  onProjectHotspots: (points: ProjectedHotspot[]) => void;
  onHotspotSelect: (id: AtelierHotspotSpec['id']) => void;
  onTelemetry?: (telemetry: TourTelemetry) => void;
  onReady?: () => void;
  onXrStateChange?: (active: boolean) => void;
  onContextFatalError?: () => void;
}

const PANORAMA_RADIUS = 14;
const HOTSPOT_ANCHOR_RADIUS = 11.2;
const DEFAULT_FOV = 68;
const MIN_FOV = 46;
const MAX_FOV = 86;

const _projVec = new THREE.Vector3();
const _euler = new THREE.Euler(0, 0, 0, 'YXZ');

function sphericalToWorld(yawDeg: number, pitchDeg: number, radius: number): THREE.Vector3 {
  const yawRad = THREE.MathUtils.degToRad(yawDeg);
  const pitchRad = THREE.MathUtils.degToRad(pitchDeg);
  return new THREE.Vector3(
    radius * Math.cos(pitchRad) * Math.sin(yawRad),
    radius * Math.sin(pitchRad),
    -radius * Math.cos(pitchRad) * Math.cos(yawRad)
  );
}

interface TourSceneContentProps extends R3fAtelierTourSceneProps {
  dpr: number;
}

const TourSceneContent: React.FC<TourSceneContentProps> = React.memo(
  ({
    room,
    activeHotspotId,
    reduceMotion,
    capability,
    dpr,
    controlsApiRef,
    onProjectHotspots,
    onHotspotSelect,
    onTelemetry,
    onReady,
    onXrStateChange,
  }) => {
    const { gl, camera, invalidate } = useThree();
    const { isSoftwareGl, isMobileViewport } = capability;

    const panoMatRef = useRef<THREE.MeshBasicMaterial | null>(null);
    const activeTexRef = useRef<THREE.CanvasTexture | null>(null);
    const xrSessionRef = useRef<XRSession | null>(null);

    const roomRef = useRef(room);
    const reduceMotionRef = useRef(reduceMotion);
    const onProjectHotspotsRef = useRef(onProjectHotspots);
    const onHotspotSelectRef = useRef(onHotspotSelect);
    const onTelemetryRef = useRef(onTelemetry);
    const onReadyRef = useRef(onReady);
    const onXrStateChangeRef = useRef(onXrStateChange);

    // Camera look state kept strictly in refs (zero React re-renders during drag/useFrame)
    const targetYawRef = useRef(0);
    const targetPitchRef = useRef(-2);
    const targetFovRef = useRef(DEFAULT_FOV);
    const curYawRef = useRef(0);
    const curPitchRef = useRef(-2);
    const curFovRef = useRef(DEFAULT_FOV);
    const gyroOffsetRef = useRef({ yaw: 0, pitch: 0 });

    const pointerDownRef = useRef(false);
    const lastPointerRef = useRef({ x: 0, y: 0 });
    const dragDistanceRef = useRef(0);

    const frameTimestampsRef = useRef<number[]>([]);
    const lastFrameTimeRef = useRef<number>(0);
    const lastTelemetrySigRef = useRef('');

    roomRef.current = room;
    reduceMotionRef.current = reduceMotion;
    onProjectHotspotsRef.current = onProjectHotspots;
    onHotspotSelectRef.current = onHotspotSelect;
    onTelemetryRef.current = onTelemetry;
    onReadyRef.current = onReady;
    onXrStateChangeRef.current = onXrStateChange;

    const clampedSize = useMemo(
      () =>
        getClampedPanoramaSize(
          gl.capabilities.maxTextureSize,
          isMobileViewport,
          isSoftwareGl
        ),
      [gl, isMobileViewport, isSoftwareGl]
    );

    // Create shared geometries once and strictly dispose on unmount
    const sharedResources = useMemo(() => {
      const sphereGeo = new THREE.SphereGeometry(PANORAMA_RADIUS, 48, 32);
      const pinGeo = new THREE.SphereGeometry(0.18, 16, 12);
      const ringGeo = new THREE.RingGeometry(0.24, 0.31, 24);
      const pinMatIdle = new THREE.MeshBasicMaterial({ color: 0xcbd9cd });
      const pinMatActive = new THREE.MeshBasicMaterial({ color: 0xa8402a });
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0xf3efe6,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.72,
      });
      const panoMat = new THREE.MeshBasicMaterial({
        side: THREE.BackSide,
        toneMapped: false,
      });

      return {
        sphereGeo,
        pinGeo,
        ringGeo,
        pinMatIdle,
        pinMatActive,
        ringMat,
        panoMat,
        dispose: () => {
          sphereGeo.dispose();
          pinGeo.dispose();
          ringGeo.dispose();
          pinMatIdle.dispose();
          pinMatActive.dispose();
          ringMat.dispose();
          panoMat.dispose();
        },
      };
    }, []);

    useEffect(() => {
      panoMatRef.current = sharedResources.panoMat;
      return () => {
        if (activeTexRef.current) {
          activeTexRef.current.dispose();
          activeTexRef.current = null;
        }
        sharedResources.dispose();
      };
    }, [sharedResources]);

    // Load photorealistic atelier panorama textures (with procedural fallback on error)
    useEffect(() => {
      let cancelled = false;
      const maxAnisotropy = gl.capabilities.getMaxAnisotropy();

      const applyTexture = (tex: THREE.Texture) => {
        if (cancelled) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.mapping = THREE.EquirectangularReflectionMapping;
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.ClampToEdgeWrapping;
        tex.anisotropy = Math.min(8, maxAnisotropy);
        tex.repeat.x = -1;
        tex.offset.x = 1;
        tex.needsUpdate = true;

        const prevTex = activeTexRef.current;
        activeTexRef.current = tex as THREE.CanvasTexture;

        if (panoMatRef.current) {
          panoMatRef.current.map = tex;
          panoMatRef.current.needsUpdate = true;
        }
        if (prevTex) {
          prevTex.dispose();
        }

        targetYawRef.current = 0;
        targetPitchRef.current = -2;
        if (reduceMotionRef.current || isSoftwareGl) {
          curYawRef.current = 0;
          curPitchRef.current = -2;
        }

        onReadyRef.current?.();
        invalidate();
      };

      const loader = new THREE.TextureLoader();
      loader.load(
        `${import.meta.env.BASE_URL}panoramas/${room.id}.jpg`,
        (loadedTex) => applyTexture(loadedTex),
        undefined,
        () => {
          const fallbackTex = createClampedRoomPanoramaTexture(
            room.id,
            clampedSize,
            maxAnisotropy
          );
          applyTexture(fallbackTex);
        }
      );

      return () => {
        cancelled = true;
      };
    }, [room.id, clampedSize, gl, isSoftwareGl, invalidate]);

    const projectHotspotsNow = () => {
      camera.updateMatrixWorld();
      const points: ProjectedHotspot[] = roomRef.current.hotspots.map((hs) => {
        const worldPos = sphericalToWorld(hs.yawDeg, hs.pitchDeg, HOTSPOT_ANCHOR_RADIUS);
        _projVec.copy(worldPos).project(camera);
        const inFront = _projVec.z < 1;
        let xPct = (_projVec.x * 0.5 + 0.5) * 100;
        let yPct = (-_projVec.y * 0.5 + 0.5) * 100;

        if (!inFront) {
          // If behind camera, keep reachable at left/right perimeter edge
          xPct = _projVec.x < 0 ? 94 : 6;
          yPct = 50;
        } else {
          xPct = THREE.MathUtils.clamp(xPct, 6, 94);
          yPct = THREE.MathUtils.clamp(yPct, 14, 84);
        }

        return { id: hs.id, xPct, yPct, inFront };
      });
      onProjectHotspotsRef.current(points);
    };

    const syncCameraTransform = () => {
      const yaw = curYawRef.current + gyroOffsetRef.current.yaw;
      const pitch = THREE.MathUtils.clamp(
        curPitchRef.current + gyroOffsetRef.current.pitch,
        -52,
        52
      );
      _euler.set(
        THREE.MathUtils.degToRad(pitch),
        THREE.MathUtils.degToRad(-yaw),
        0,
        'YXZ'
      );
      camera.quaternion.setFromEuler(_euler);

      if (camera instanceof THREE.PerspectiveCamera) {
        if (Math.abs(camera.fov - curFovRef.current) > 0.05) {
          camera.fov = curFovRef.current;
          camera.updateProjectionMatrix();
        }
      }
      projectHotspotsNow();
    };

    // Register imperative controls API for keyboard, hotspot focus centering, gyro & WebXR
    useEffect(() => {
      controlsApiRef.current = {
        lookAtAngles: (yawDeg: number, pitchDeg: number) => {
          targetYawRef.current = yawDeg;
          targetPitchRef.current = THREE.MathUtils.clamp(pitchDeg, -45, 45);
          if (reduceMotionRef.current || isSoftwareGl) {
            curYawRef.current = targetYawRef.current;
            curPitchRef.current = targetPitchRef.current;
            syncCameraTransform();
          }
          invalidate();
        },
        nudgeLook: (dYawDeg: number, dPitchDeg: number, dFov = 0) => {
          targetYawRef.current += dYawDeg;
          targetPitchRef.current = THREE.MathUtils.clamp(
            targetPitchRef.current + dPitchDeg,
            -48,
            48
          );
          targetFovRef.current = THREE.MathUtils.clamp(
            targetFovRef.current + dFov,
            MIN_FOV,
            MAX_FOV
          );
          if (reduceMotionRef.current || isSoftwareGl) {
            curYawRef.current = targetYawRef.current;
            curPitchRef.current = targetPitchRef.current;
            curFovRef.current = targetFovRef.current;
            syncCameraTransform();
          }
          invalidate();
        },
        resetView: () => {
          targetYawRef.current = 0;
          targetPitchRef.current = -2;
          targetFovRef.current = DEFAULT_FOV;
          gyroOffsetRef.current = { yaw: 0, pitch: 0 };
          if (reduceMotionRef.current || isSoftwareGl) {
            curYawRef.current = 0;
            curPitchRef.current = -2;
            curFovRef.current = DEFAULT_FOV;
            syncCameraTransform();
          }
          invalidate();
        },
        setGyroOffset: (yawDeg: number, pitchDeg: number) => {
          gyroOffsetRef.current = { yaw: yawDeg, pitch: pitchDeg };
          syncCameraTransform();
          invalidate();
        },
        clearGyroOffset: () => {
          gyroOffsetRef.current = { yaw: 0, pitch: 0 };
          syncCameraTransform();
          invalidate();
        },
        enterXr: async () => {
          if (
            typeof navigator === 'undefined' ||
            !('xr' in navigator) ||
            !navigator.xr
          ) {
            return false;
          }
          try {
            const session = await navigator.xr.requestSession('immersive-vr', {
              optionalFeatures: ['local-floor'],
            });
            xrSessionRef.current = session;
            gl.xr.enabled = true;
            await gl.xr.setSession(session);
            onXrStateChangeRef.current?.(true);
            session.addEventListener('end', () => {
              xrSessionRef.current = null;
              gl.xr.enabled = false;
              onXrStateChangeRef.current?.(false);
              invalidate();
            });
            return true;
          } catch {
            return false;
          }
        },
        exitXr: async () => {
          if (xrSessionRef.current) {
            await xrSessionRef.current.end();
          }
        },
      };

      syncCameraTransform();
      invalidate();

      return () => {
        controlsApiRef.current = null;
        if (xrSessionRef.current) {
          void xrSessionRef.current.end();
        }
      };
    }, [camera, gl, isSoftwareGl, invalidate, controlsApiRef]);

    // Mouse & Touch look-around pointer handlers on WebGL canvas element
    useEffect(() => {
      const domEl = gl.domElement;

      const onPointerDown = (e: PointerEvent) => {
        pointerDownRef.current = true;
        dragDistanceRef.current = 0;
        lastPointerRef.current = { x: e.clientX, y: e.clientY };
        domEl.setPointerCapture?.(e.pointerId);
      };

      const onPointerMove = (e: PointerEvent) => {
        if (!pointerDownRef.current) return;
        const dx = e.clientX - lastPointerRef.current.x;
        const dy = e.clientY - lastPointerRef.current.y;
        dragDistanceRef.current += Math.hypot(dx, dy);
        lastPointerRef.current = { x: e.clientX, y: e.clientY };

        const sensitivity = 0.22 * (curFovRef.current / DEFAULT_FOV);
        targetYawRef.current -= dx * sensitivity;
        targetPitchRef.current = THREE.MathUtils.clamp(
          targetPitchRef.current + dy * sensitivity,
          -48,
          48
        );
        if (reduceMotionRef.current || isSoftwareGl) {
          curYawRef.current = targetYawRef.current;
          curPitchRef.current = targetPitchRef.current;
          syncCameraTransform();
        }
        invalidate();
      };

      const onPointerUp = (e: PointerEvent) => {
        pointerDownRef.current = false;
        if (domEl.hasPointerCapture?.(e.pointerId)) {
          domEl.releasePointerCapture(e.pointerId);
        }
      };

      const onWheel = (e: WheelEvent) => {
        e.preventDefault();
        targetFovRef.current = THREE.MathUtils.clamp(
          targetFovRef.current + e.deltaY * 0.03,
          MIN_FOV,
          MAX_FOV
        );
        if (reduceMotionRef.current || isSoftwareGl) {
          curFovRef.current = targetFovRef.current;
          syncCameraTransform();
        }
        invalidate();
      };

      domEl.addEventListener('pointerdown', onPointerDown);
      domEl.addEventListener('pointermove', onPointerMove);
      domEl.addEventListener('pointerup', onPointerUp);
      domEl.addEventListener('pointercancel', onPointerUp);
      domEl.addEventListener('wheel', onWheel, { passive: false });

      return () => {
        domEl.removeEventListener('pointerdown', onPointerDown);
        domEl.removeEventListener('pointermove', onPointerMove);
        domEl.removeEventListener('pointerup', onPointerUp);
        domEl.removeEventListener('pointercancel', onPointerUp);
        domEl.removeEventListener('wheel', onWheel);
      };
    }, [gl, isSoftwareGl, invalidate]);

    // Throttled telemetry reporting (including clamped texture dims & idle 0 FPS)
    useEffect(() => {
      const timer = window.setInterval(() => {
        const now = performance.now();
        const cutoff = now - 1000;
        frameTimestampsRef.current = frameTimestampsRef.current.filter((t) => t >= cutoff);
        const idle = now - lastFrameTimeRef.current > 450 || frameTimestampsRef.current.length === 0;
        const fps = idle ? 0 : frameTimestampsRef.current.length;
        const drawCalls = gl.info.render.calls;
        const textures = gl.info.memory.textures;
        const geometries = gl.info.memory.geometries;
        const yawDeg = Math.round(((curYawRef.current % 360) + 540) % 360 - 180);
        const pitchDeg = Math.round(curPitchRef.current);
        const fov = Math.round(curFovRef.current);

        const sig = `${fps}:${idle}:${drawCalls}:${textures}:${yawDeg}:${pitchDeg}:${fov}:${clampedSize.width}`;
        if (sig !== lastTelemetrySigRef.current) {
          lastTelemetrySigRef.current = sig;
          onTelemetryRef.current?.({
            fps,
            idle,
            drawCalls,
            textures,
            geometries,
            dpr,
            antialias: capability.antialias,
            texWidth: clampedSize.width,
            texHeight: clampedSize.height,
            yawDeg,
            pitchDeg,
            fov,
          });
        }
      }, 400);

      return () => window.clearInterval(timer);
    }, [gl, dpr, capability.antialias, clampedSize]);

    useFrame((_state, rawDelta) => {
      const now = performance.now();
      lastFrameTimeRef.current = now;
      frameTimestampsRef.current.push(now);

      const dt = Math.min(rawDelta, 0.05);
      let needsFollowUp = false;

      if (Math.abs(curYawRef.current - targetYawRef.current) > 0.05) {
        curYawRef.current = THREE.MathUtils.damp(curYawRef.current, targetYawRef.current, 10, dt);
        needsFollowUp = true;
      } else {
        curYawRef.current = targetYawRef.current;
      }

      if (Math.abs(curPitchRef.current - targetPitchRef.current) > 0.05) {
        curPitchRef.current = THREE.MathUtils.damp(
          curPitchRef.current,
          targetPitchRef.current,
          10,
          dt
        );
        needsFollowUp = true;
      } else {
        curPitchRef.current = targetPitchRef.current;
      }

      if (Math.abs(curFovRef.current - targetFovRef.current) > 0.05) {
        curFovRef.current = THREE.MathUtils.damp(curFovRef.current, targetFovRef.current, 10, dt);
        needsFollowUp = true;
      } else {
        curFovRef.current = targetFovRef.current;
      }

      syncCameraTransform();

      if (needsFollowUp) {
        invalidate();
      }
    });

    return (
      <>
        {/* 360° Clamped Equirectangular Room Sphere */}
        <mesh
          geometry={sharedResources.sphereGeo}
          material={sharedResources.panoMat}
          rotation={[0, Math.PI / 2, 0]}
        />

        {/* Subtle Spatial Anchor Pins in 3D aligned with HTML keyboard-reachable buttons */}
        {room.hotspots.map((hs) => {
          const pos = sphericalToWorld(hs.yawDeg, hs.pitchDeg, HOTSPOT_ANCHOR_RADIUS);
          const yawRad = THREE.MathUtils.degToRad(hs.yawDeg);
          const pitchRad = THREE.MathUtils.degToRad(hs.pitchDeg);
          const isActive = hs.id === activeHotspotId;
          return (
            <group
              key={hs.id}
              position={[pos.x, pos.y, pos.z]}
              rotation={[pitchRad, -yawRad, 0, 'YXZ']}
              onClick={(e) => {
                e.stopPropagation();
                onHotspotSelectRef.current(hs.id);
              }}
            >
              <mesh
                geometry={sharedResources.pinGeo}
                material={isActive ? sharedResources.pinMatActive : sharedResources.pinMatIdle}
              />
              <mesh
                geometry={sharedResources.ringGeo}
                material={sharedResources.ringMat}
              />
            </group>
          );
        })}
      </>
    );
  }
);

export const R3fAtelierTourScene: React.FC<R3fAtelierTourSceneProps> = React.memo((props) => {
  const [dpr, setDpr] = React.useState<number>(() =>
    computeTargetDpr(props.capability.isSoftwareGl)
  );
  const cleanupContextListenersRef = useRef<(() => void) | null>(null);
  const onFatalErrorRef = useRef(props.onContextFatalError);

  useEffect(() => {
    onFatalErrorRef.current = props.onContextFatalError;
  }, [props.onContextFatalError]);

  useEffect(() => {
    const updateDpr = () => {
      setDpr(computeTargetDpr(props.capability.isSoftwareGl));
    };
    window.addEventListener('resize', updateDpr);
    return () => {
      window.removeEventListener('resize', updateDpr);
      cleanupContextListenersRef.current?.();
    };
  }, [props.capability.isSoftwareGl]);

  return (
    <Canvas
      frameloop="demand"
      dpr={dpr}
      camera={{ position: [0, 0, 0], fov: DEFAULT_FOV, near: 0.1, far: 30 }}
      gl={{
        antialias: props.capability.antialias,
        powerPreference: 'high-performance',
        alpha: false,
        toneMapping: THREE.NoToneMapping,
      }}
      onCreated={({ gl }) => {
        gl.outputColorSpace = THREE.SRGBColorSpace;
        const canvasEl = gl.domElement;
        canvasEl.style.touchAction = 'none';
        const onContextLost = (e: Event) => {
          e.preventDefault();
          onFatalErrorRef.current?.();
        };
        canvasEl.addEventListener('webglcontextlost', onContextLost);
        cleanupContextListenersRef.current = () => {
          canvasEl.removeEventListener('webglcontextlost', onContextLost);
        };
      }}
      style={{ display: 'block', width: '100%', height: '100%', touchAction: 'none' }}
    >
      <TourSceneContent {...props} dpr={dpr} />
    </Canvas>
  );
});

export default R3fAtelierTourScene;
