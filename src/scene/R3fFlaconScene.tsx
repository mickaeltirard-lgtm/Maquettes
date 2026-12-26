import React, { useCallback, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import type { FlaconConfigListener } from '../store/SillageContext';
import type { NormalizedFlaconConfig, StopperOption } from '../types/sillage';
import type { GraphicsCapability, SceneTelemetry } from './capabilities';
import { computeTargetDpr } from './capabilities';
import {
  createContactShadowTexture,
  createEbonyGrainTexture,
  createFlaconGeometries,
  drawArchivalLabel,
  GLASS_PRESETS,
  JUICE_PRESETS,
  PLINTH_TICK_COUNT,
  VOLUME_SCALE,
} from './flaconGeometry';

export interface FlaconControlsApi {
  resetCamera: () => void;
  nudgeCamera: (dTheta: number, dPhi: number, zoomFactor: number) => void;
}

export interface R3fFlaconSceneProps {
  initialConfig: NormalizedFlaconConfig;
  subscribeConfig: (listener: FlaconConfigListener) => () => void;
  subscribeScrollProgress?: (listener: (progress: number) => void) => () => void;
  reduceMotion: boolean;
  turntable: boolean;
  capability: GraphicsCapability;
  controlsApiRef: React.MutableRefObject<FlaconControlsApi | null>;
  onCameraChange?: (metrics: { fov: number; yawDeg: number }) => void;
  onTelemetry?: (telemetry: SceneTelemetry) => void;
  onReady?: () => void;
  onContextFatalError?: () => void;
}

const DEFAULT_CAM_POS = new THREE.Vector3(1.35, 2.05, 5.15);
const DEFAULT_TARGET = new THREE.Vector3(0, 1.38, 0);
const STOPPER_BASE_Y = 2.22;

const _offset = new THREE.Vector3();
const _spherical = new THREE.Spherical();
const _tickDummy = new THREE.Object3D();

interface SceneContentProps extends R3fFlaconSceneProps {
  dpr: number;
}

const FlaconSceneContent: React.FC<SceneContentProps> = React.memo(
  ({
    initialConfig,
    subscribeConfig,
    subscribeScrollProgress,
    reduceMotion,
    turntable,
    capability,
    dpr,
    controlsApiRef,
    onCameraChange,
    onTelemetry,
    onReady,
  }) => {
    const { gl, scene, camera, invalidate } = useThree();
    const { isSoftwareGl } = capability;

    const flaconGroupRef = useRef<THREE.Group | null>(null);
    const stopperGroupRef = useRef<THREE.Group | null>(null);
    const tickInstancedRef = useRef<THREE.InstancedMesh | null>(null);
    const controlsRef = useRef<OrbitControls | null>(null);

    const configRef = useRef(initialConfig);
    const reduceMotionRef = useRef(reduceMotion);
    const turntableRef = useRef(turntable);
    const onCameraChangeRef = useRef(onCameraChange);
    const onTelemetryRef = useRef(onTelemetry);
    const onReadyRef = useRef(onReady);

    const userTookOverRef = useRef(false);
    const resettingCamRef = useRef(false);
    const scrollProgressTargetRef = useRef(0);
    const scrollProgressCurRef = useRef(0);
    const stopperTargetYRef = useRef(STOPPER_BASE_Y);
    const targetScaleRef = useRef(VOLUME_SCALE[initialConfig.volumeMl]);
    const lastStopperRef = useRef<StopperOption>(initialConfig.stopper);
    const softwarePaceTimerRef = useRef<number>(0);

    const frameTimestampsRef = useRef<number[]>([]);
    const lastFrameTimeRef = useRef<number>(0);
    const lastTelemetryStrRef = useRef<string>('');
    const lastCamMetricStrRef = useRef<string>('');

    useEffect(() => {
      reduceMotionRef.current = reduceMotion;
      turntableRef.current = turntable;
      invalidate();
    }, [reduceMotion, turntable, invalidate]);

    useEffect(() => {
      onCameraChangeRef.current = onCameraChange;
      onTelemetryRef.current = onTelemetry;
      onReadyRef.current = onReady;
    }, [onCameraChange, onTelemetry, onReady]);

    const resources = useMemo(() => {
      const maxAnisotropy = gl.capabilities.getMaxAnisotropy();
      const geometries = createFlaconGeometries();
      const ebonyTex = createEbonyGrainTexture(maxAnisotropy);
      const shadowTex = createContactShadowTexture();

      const labelCanvas = document.createElement('canvas');
      labelCanvas.width = 768;
      labelCanvas.height = 768;
      drawArchivalLabel(labelCanvas, configRef.current);

      const labelTex = new THREE.CanvasTexture(labelCanvas);
      labelTex.colorSpace = THREE.SRGBColorSpace;
      labelTex.anisotropy = maxAnisotropy;

      const initGlass = GLASS_PRESETS[configRef.current.glass];
      const initJuice = JUICE_PRESETS[configRef.current.juice];

      const glassMat = new THREE.MeshPhysicalMaterial({
        color: initGlass.color,
        metalness: 0.0,
        roughness: initGlass.roughness,
        transmission: isSoftwareGl ? 0 : 0.9,
        transparent: true,
        opacity: isSoftwareGl ? initGlass.opacityFallback : 1,
        ior: 1.54,
        thickness: 1.35,
        attenuationDistance: 2.2,
        attenuationColor: new THREE.Color(initGlass.attenuation),
        clearcoat: initGlass.clearcoat,
        clearcoatRoughness: initGlass.clearcoatRoughness,
        depthWrite: false,
      });

      const puntMat = new THREE.MeshPhysicalMaterial({
        color: initGlass.color,
        metalness: 0.0,
        roughness: Math.max(0.08, initGlass.roughness * 0.7),
        transmission: isSoftwareGl ? 0 : 0.86,
        transparent: true,
        opacity: isSoftwareGl ? 0.55 : 0.92,
        ior: 1.54,
        thickness: 0.8,
        depthWrite: false,
      });

      const juiceMat = new THREE.MeshPhysicalMaterial({
        color: initJuice.color,
        metalness: 0.0,
        roughness: 0.08,
        transmission: isSoftwareGl ? 0 : 0.74,
        transparent: true,
        opacity: isSoftwareGl ? initJuice.opacityFallback : 0.96,
        ior: 1.36,
        thickness: 1.1,
        attenuationDistance: 1.6,
        attenuationColor: new THREE.Color(initJuice.attenuation),
      });

      const tubeMat = new THREE.MeshPhysicalMaterial({
        color: 0xeae5da,
        roughness: 0.12,
        transmission: isSoftwareGl ? 0 : 0.7,
        transparent: true,
        opacity: 0.55,
      });

      const collarMat = new THREE.MeshPhysicalMaterial({
        color: 0xc2a36b,
        metalness: 0.94,
        roughness: 0.2,
        anisotropy: 0.7,
      });

      const stopperMat = new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        map: ebonyTex,
        roughness: 0.44,
        metalness: 0.04,
        clearcoat: 0.22,
        clearcoatRoughness: 0.35,
      });

      const labelMat = new THREE.MeshStandardMaterial({
        map: labelTex,
        roughness: 0.86,
        metalness: 0.0,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      });

      const plinthMat = new THREE.MeshStandardMaterial({
        color: 0x31302b,
        roughness: 0.78,
        metalness: 0.08,
      });

      const rimRingMat = new THREE.MeshStandardMaterial({
        color: 0x605e58,
        roughness: 0.35,
        metalness: 0.75,
      });

      const shadowPlaneMat = new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.78,
      });

      let softboxRight: THREE.RectAreaLight | null = null;
      let softboxLeft: THREE.RectAreaLight | null = null;
      if (!isSoftwareGl) {
        RectAreaLightUniformsLib.init();
        softboxRight = new THREE.RectAreaLight(0xfff6ea, 4.5, 1.4, 3.8);
        softboxRight.position.set(2.8, 2.1, 2.2);
        softboxRight.lookAt(0, 1.4, 0);

        softboxLeft = new THREE.RectAreaLight(0xcbd9cd, 2.8, 1.1, 3.4);
        softboxLeft.position.set(-2.9, 1.9, 1.6);
        softboxLeft.lookAt(0, 1.4, 0);
      }

      const materials = [
        glassMat,
        puntMat,
        juiceMat,
        tubeMat,
        collarMat,
        stopperMat,
        labelMat,
        plinthMat,
        rimRingMat,
        shadowPlaneMat,
      ];

      return {
        geometries,
        ebonyTex,
        shadowTex,
        labelCanvas,
        labelTex,
        glassMat,
        puntMat,
        juiceMat,
        tubeMat,
        collarMat,
        stopperMat,
        labelMat,
        plinthMat,
        rimRingMat,
        shadowPlaneMat,
        softboxRight,
        softboxLeft,
        dispose: () => {
          geometries.dispose();
          ebonyTex.dispose();
          shadowTex.dispose();
          labelTex.dispose();
          materials.forEach((m) => m.dispose());
          softboxRight?.dispose();
          softboxLeft?.dispose();
        },
      };
    }, [gl, isSoftwareGl]);

    const applyConfigToScene = useCallback(
      (nextConfig: NormalizedFlaconConfig, animateStopper: boolean) => {
        const prevStopper = configRef.current.stopper;
        configRef.current = nextConfig;

        const g = GLASS_PRESETS[nextConfig.glass];
        resources.glassMat.color.setHex(g.color);
        resources.glassMat.attenuationColor.setHex(g.attenuation);
        resources.glassMat.roughness = g.roughness;
        resources.glassMat.clearcoat = g.clearcoat;
        resources.glassMat.clearcoatRoughness = g.clearcoatRoughness;
        resources.glassMat.opacity = isSoftwareGl ? g.opacityFallback : 1;

        resources.puntMat.color.setHex(g.color);
        resources.puntMat.roughness = Math.max(0.08, g.roughness * 0.7);

        const j = JUICE_PRESETS[nextConfig.juice];
        resources.juiceMat.color.setHex(j.color);
        resources.juiceMat.attenuationColor.setHex(j.attenuation);
        resources.juiceMat.opacity = isSoftwareGl ? j.opacityFallback : 0.96;

        if (nextConfig.stopper === 'WOOD') {
          resources.stopperMat.color.setHex(0xffffff);
          resources.stopperMat.map = resources.ebonyTex;
          resources.stopperMat.roughness = 0.44;
          resources.stopperMat.metalness = 0.04;
          resources.stopperMat.transmission = 0;
          resources.stopperMat.transparent = false;
          resources.stopperMat.opacity = 1;
          resources.stopperMat.anisotropy = 0;
          resources.stopperMat.clearcoat = 0.22;
          resources.stopperMat.clearcoatRoughness = 0.35;
        } else if (nextConfig.stopper === 'BRASS') {
          resources.stopperMat.color.setHex(0xc8a96e);
          resources.stopperMat.map = null;
          resources.stopperMat.roughness = 0.18;
          resources.stopperMat.metalness = 0.94;
          resources.stopperMat.transmission = 0;
          resources.stopperMat.transparent = false;
          resources.stopperMat.opacity = 1;
          resources.stopperMat.anisotropy = 0.8;
          resources.stopperMat.clearcoat = 0.2;
          resources.stopperMat.clearcoatRoughness = 0.12;
        } else if (nextConfig.stopper === 'MATTE_BLACK') {
          resources.stopperMat.color.setHex(0x1a1917);
          resources.stopperMat.map = null;
          resources.stopperMat.roughness = 0.86;
          resources.stopperMat.metalness = 0.06;
          resources.stopperMat.transmission = 0;
          resources.stopperMat.transparent = false;
          resources.stopperMat.opacity = 1;
          resources.stopperMat.anisotropy = 0;
          resources.stopperMat.clearcoat = 0.04;
          resources.stopperMat.clearcoatRoughness = 0.75;
        } else {
          resources.stopperMat.color.setHex(0xdfe7e0);
          resources.stopperMat.map = null;
          resources.stopperMat.roughness = 0.28;
          resources.stopperMat.metalness = 0.0;
          resources.stopperMat.transmission = isSoftwareGl ? 0 : 0.78;
          resources.stopperMat.transparent = true;
          resources.stopperMat.opacity = isSoftwareGl ? 0.55 : 1;
          resources.stopperMat.anisotropy = 0;
          resources.stopperMat.clearcoat = 0.6;
          resources.stopperMat.clearcoatRoughness = 0.12;
        }
        resources.stopperMat.needsUpdate = true;

        if (
          animateStopper &&
          nextConfig.stopper !== prevStopper &&
          nextConfig.stopper !== lastStopperRef.current &&
          !reduceMotionRef.current &&
          !isSoftwareGl &&
          stopperGroupRef.current
        ) {
          stopperGroupRef.current.position.y = STOPPER_BASE_Y + 0.28;
          stopperTargetYRef.current = STOPPER_BASE_Y;
        }
        lastStopperRef.current = nextConfig.stopper;

        targetScaleRef.current = VOLUME_SCALE[nextConfig.volumeMl];
        if ((reduceMotionRef.current || isSoftwareGl || !animateStopper) && flaconGroupRef.current) {
          flaconGroupRef.current.scale.setScalar(targetScaleRef.current);
        }

        drawArchivalLabel(resources.labelCanvas, nextConfig);
        resources.labelTex.needsUpdate = true;

        invalidate();
      },
      [isSoftwareGl, invalidate, resources]
    );

    // Subscribe imperatively so option changes mutate materials/refs with ZERO React re-renders
    useEffect(() => {
      applyConfigToScene(configRef.current, false);
      const unsubscribe = subscribeConfig((nextConfig) => {
        applyConfigToScene(nextConfig, true);
      });
      return unsubscribe;
    }, [applyConfigToScene, subscribeConfig]);

    // Subscribe imperatively to Hero scroll progress (0..1) without React re-renders
    useEffect(() => {
      if (!subscribeScrollProgress) {
        scrollProgressTargetRef.current = 0;
        scrollProgressCurRef.current = 0;
        return;
      }
      return subscribeScrollProgress((progress) => {
        scrollProgressTargetRef.current = THREE.MathUtils.clamp(progress, 0, 1);
        invalidate();
      });
    }, [subscribeScrollProgress, invalidate]);

    // Populate 36 instanced brass calibration markers once
    useEffect(() => {
      const inst = tickInstancedRef.current;
      if (!inst) return;
      const radius = 1.57;
      for (let i = 0; i < PLINTH_TICK_COUNT; i++) {
        const angle = (i / PLINTH_TICK_COUNT) * Math.PI * 2;
        _tickDummy.position.set(Math.sin(angle) * radius, 0.004, Math.cos(angle) * radius);
        _tickDummy.rotation.set(0, angle, 0);
        const isMajor = i % 3 === 0;
        _tickDummy.scale.set(isMajor ? 1.35 : 0.85, 1, isMajor ? 1.35 : 0.85);
        _tickDummy.updateMatrix();
        inst.setMatrixAt(i, _tickDummy.matrix);
      }
      inst.instanceMatrix.needsUpdate = true;
      inst.computeBoundingSphere();
      invalidate();
    }, [invalidate]);

    // Studio environment IBL + pre-compile + strict disposal on unmount
    useEffect(() => {
      const pmremGenerator = new THREE.PMREMGenerator(gl);
      const roomEnv = new RoomEnvironment();
      const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
      scene.environment = envTarget.texture;
      roomEnv.dispose();
      pmremGenerator.dispose();

      if (!isSoftwareGl) {
        gl.compile(scene, camera);
      }

      onReadyRef.current?.();
      invalidate();

      return () => {
        clearTimeout(softwarePaceTimerRef.current);
        scene.environment = null;
        envTarget.dispose();
        resources.dispose();
      };
    }, [gl, scene, camera, isSoftwareGl, invalidate, resources]);

    const emitCameraMetrics = () => {
      const ctrl = controlsRef.current;
      const target = ctrl ? ctrl.target : DEFAULT_TARGET;
      const dx = camera.position.x - target.x;
      const dz = camera.position.z - target.z;
      const azimuthRad = Math.atan2(dx, dz);
      const yawDeg = Math.round(THREE.MathUtils.radToDeg(azimuthRad));
      const fov =
        camera instanceof THREE.PerspectiveCamera ? Math.round(camera.fov) : 38;
      const sig = `${fov}:${yawDeg}`;
      if (sig !== lastCamMetricStrRef.current) {
        lastCamMetricStrRef.current = sig;
        onCameraChangeRef.current?.({ fov, yawDeg });
      }
    };

    // Mount OrbitControls once & wire demand-mode invalidation + keyboard API
    useEffect(() => {
      const controls = new OrbitControls(camera, gl.domElement);
      controls.target.copy(DEFAULT_TARGET);
      controls.enablePan = false;
      controls.minDistance = 3.4;
      controls.maxDistance = 7.4;
      controls.minPolarAngle = Math.PI * 0.16;
      controls.maxPolarAngle = Math.PI * 0.56;
      controls.enableDamping = !isSoftwareGl;
      controls.dampingFactor = 0.06;
      controls.autoRotate = false;
      controls.update();
      controlsRef.current = controls;

      const handleChange = () => {
        emitCameraMetrics();
        invalidate();
      };
      const handleStart = () => {
        userTookOverRef.current = true;
        resettingCamRef.current = false;
      };

      controls.addEventListener('change', handleChange);
      controls.addEventListener('start', handleStart);

      controlsApiRef.current = {
        resetCamera: () => {
          userTookOverRef.current = false;
          resettingCamRef.current = true;
          invalidate();
        },
        nudgeCamera: (dTheta: number, dPhi: number, zoomFactor: number) => {
          userTookOverRef.current = true;
          resettingCamRef.current = false;
          _offset.copy(camera.position).sub(controls.target);
          _spherical.setFromVector3(_offset);
          _spherical.theta += dTheta;
          _spherical.phi = THREE.MathUtils.clamp(
            _spherical.phi + dPhi,
            controls.minPolarAngle,
            controls.maxPolarAngle
          );
          _spherical.radius = THREE.MathUtils.clamp(
            _spherical.radius * zoomFactor,
            controls.minDistance,
            controls.maxDistance
          );
          _offset.setFromSpherical(_spherical);
          camera.position.copy(controls.target).add(_offset);
          camera.lookAt(controls.target);
          controls.update();
          emitCameraMetrics();
          invalidate();
        },
      };

      emitCameraMetrics();
      invalidate();

      return () => {
        controlsApiRef.current = null;
        controls.removeEventListener('change', handleChange);
        controls.removeEventListener('start', handleStart);
        controls.dispose();
        controlsRef.current = null;
      };
    }, [camera, gl, isSoftwareGl, invalidate, controlsApiRef]);

    // Throttled telemetry reporter (runs outside useFrame; detects true 0 FPS idle state)
    useEffect(() => {
      const timer = window.setInterval(() => {
        const now = performance.now();
        const cutoff = now - 1000;
        frameTimestampsRef.current = frameTimestampsRef.current.filter((t) => t >= cutoff);
        const idle = now - lastFrameTimeRef.current > 450 || frameTimestampsRef.current.length === 0;
        const fps = idle ? 0 : frameTimestampsRef.current.length;
        const drawCalls = gl.info.render.calls;
        const geometries = gl.info.memory.geometries;
        const textures = gl.info.memory.textures;
        const sig = `${fps}:${idle}:${drawCalls}:${geometries}:${textures}:${dpr}`;
        if (sig !== lastTelemetryStrRef.current) {
          lastTelemetryStrRef.current = sig;
          onTelemetryRef.current?.({
            fps,
            idle,
            drawCalls,
            geometries,
            textures,
            dpr,
            antialias: capability.antialias,
          });
        }
      }, 450);

      return () => window.clearInterval(timer);
    }, [gl, dpr, capability.antialias]);

    useFrame((_state, rawDelta) => {
      const now = performance.now();
      lastFrameTimeRef.current = now;
      frameTimestampsRef.current.push(now);

      const dt = Math.min(rawDelta, 0.05);
      let needsFollowUp = false;

      const stopperGroup = stopperGroupRef.current;
      if (stopperGroup) {
        if (Math.abs(stopperGroup.position.y - stopperTargetYRef.current) > 0.001) {
          stopperGroup.position.y = THREE.MathUtils.damp(
            stopperGroup.position.y,
            stopperTargetYRef.current,
            10,
            dt
          );
          needsFollowUp = true;
        } else {
          stopperGroup.position.y = stopperTargetYRef.current;
        }
      }

      const flaconGroup = flaconGroupRef.current;
      if (flaconGroup) {
        if (Math.abs(flaconGroup.scale.x - targetScaleRef.current) > 0.002) {
          const nextScale = THREE.MathUtils.damp(
            flaconGroup.scale.x,
            targetScaleRef.current,
            8,
            dt
          );
          flaconGroup.scale.setScalar(nextScale);
          needsFollowUp = true;
        } else {
          flaconGroup.scale.setScalar(targetScaleRef.current);
        }

        if (
          !isSoftwareGl &&
          !reduceMotionRef.current &&
          turntableRef.current &&
          !userTookOverRef.current
        ) {
          flaconGroup.rotation.y += dt * 0.14;
          needsFollowUp = true;
        }
      }

      const controls = controlsRef.current;
      if (resettingCamRef.current) {
        if (reduceMotionRef.current || isSoftwareGl) {
          camera.position.copy(DEFAULT_CAM_POS);
          controls?.target.copy(DEFAULT_TARGET);
          if (flaconGroup) {
            flaconGroup.rotation.y = THREE.MathUtils.degToRad(14);
          }
          resettingCamRef.current = false;
        } else {
          camera.position.x = THREE.MathUtils.damp(camera.position.x, DEFAULT_CAM_POS.x, 8, dt);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, DEFAULT_CAM_POS.y, 8, dt);
          camera.position.z = THREE.MathUtils.damp(camera.position.z, DEFAULT_CAM_POS.z, 8, dt);
          if (camera.position.distanceTo(DEFAULT_CAM_POS) < 0.02) {
            camera.position.copy(DEFAULT_CAM_POS);
            resettingCamRef.current = false;
          } else {
            needsFollowUp = true;
          }
        }
        emitCameraMetrics();
      } else if (subscribeScrollProgress && !userTookOverRef.current) {
        if (reduceMotionRef.current || isSoftwareGl) {
          scrollProgressCurRef.current = 0;
        } else if (
          Math.abs(scrollProgressCurRef.current - scrollProgressTargetRef.current) > 0.001
        ) {
          scrollProgressCurRef.current = THREE.MathUtils.damp(
            scrollProgressCurRef.current,
            scrollProgressTargetRef.current,
            10,
            dt
          );
          needsFollowUp = true;
        } else {
          scrollProgressCurRef.current = scrollProgressTargetRef.current;
        }

        const sp = scrollProgressCurRef.current;
        const desiredX = DEFAULT_CAM_POS.x - sp * 1.15;
        const desiredY = DEFAULT_CAM_POS.y + sp * 0.58;
        const desiredZ = DEFAULT_CAM_POS.z - sp * 0.42;
        if (
          Math.abs(camera.position.x - desiredX) > 0.002 ||
          Math.abs(camera.position.y - desiredY) > 0.002 ||
          Math.abs(camera.position.z - desiredZ) > 0.002
        ) {
          camera.position.set(desiredX, desiredY, desiredZ);
          camera.lookAt(DEFAULT_TARGET);
          emitCameraMetrics();
        }
        if (flaconGroup && !turntableRef.current) {
          flaconGroup.rotation.y = THREE.MathUtils.degToRad(14 + sp * 22);
        }
      }

      if (controls && controls.update()) {
        needsFollowUp = true;
      }

      if (needsFollowUp) {
        if (isSoftwareGl) {
          clearTimeout(softwarePaceTimerRef.current);
          softwarePaceTimerRef.current = window.setTimeout(() => {
            invalidate();
          }, 80);
        } else {
          invalidate();
        }
      }
    });

    const initialScale = VOLUME_SCALE[initialConfig.volumeMl];

    return (
      <>
        <color attach="background" args={[0x262522]} />
        <fogExp2 attach="fog" args={[0x262522, 0.045]} />

        {/* 3-Point Warm/Cool Studio Rig */}
        <hemisphereLight args={[0xd9e4dc, 0x2c2924, 0.85]} />
        <directionalLight
          color={0xfff1de}
          intensity={2.2}
          position={[4.2, 6.2, 4.5]}
          castShadow={!isSoftwareGl}
          shadow-mapSize={[1024, 1024]}
          shadow-camera-near={1}
          shadow-camera-far={18}
          shadow-camera-left={-3}
          shadow-camera-right={3}
          shadow-camera-top={4}
          shadow-camera-bottom={-2}
          shadow-bias={-0.0005}
          shadow-normalBias={0.02}
        />
        <directionalLight color={0xcbd9cd} intensity={1.35} position={[-4.5, 3.8, -3.5]} />
        <directionalLight color={0xeae5da} intensity={0.65} position={[-3.2, 1.8, 3.4]} />
        {resources.softboxRight && <primitive object={resources.softboxRight} />}
        {resources.softboxLeft && <primitive object={resources.softboxLeft} />}

        {/* Workbench Plinth + Contact Shadow + 36 Instanced Brass Degree Markers */}
        <group>
          <mesh
            geometry={resources.geometries.plinthGeo}
            material={resources.plinthMat}
            position={[0, -0.05, 0]}
            receiveShadow={!isSoftwareGl}
          />
          <mesh
            geometry={resources.geometries.rimRingGeo}
            material={resources.rimRingMat}
            position={[0, 0.002, 0]}
          />
          <mesh
            geometry={resources.geometries.shadowPlaneGeo}
            material={resources.shadowPlaneMat}
            position={[0, 0.004, 0]}
          />
          <instancedMesh
            ref={tickInstancedRef}
            args={[resources.geometries.tickGeo, resources.collarMat, PLINTH_TICK_COUNT]}
          />
        </group>

        {/* Hero Composite Apothecary Flacon (Permanent Mount — Zero Conditional Unmounting) */}
        <group
          ref={flaconGroupRef}
          scale={initialScale}
          rotation={[0, THREE.MathUtils.degToRad(14), 0]}
        >
          <mesh
            geometry={resources.geometries.glassGeo}
            material={resources.glassMat}
            renderOrder={3}
            castShadow={!isSoftwareGl}
          />
          <mesh
            geometry={resources.geometries.puntGeo}
            material={resources.puntMat}
            position={[0, 0.11, 0]}
            renderOrder={1}
          />
          <mesh
            geometry={resources.geometries.juiceGeo}
            material={resources.juiceMat}
            renderOrder={2}
          />
          <mesh
            geometry={resources.geometries.tubeGeo}
            material={resources.tubeMat}
            renderOrder={2}
          />
          <mesh
            geometry={resources.geometries.collarGeo}
            material={resources.collarMat}
            castShadow={!isSoftwareGl}
          />
          <group ref={stopperGroupRef} position={[0, STOPPER_BASE_Y, 0]}>
            <mesh
              geometry={resources.geometries.stopperGeo}
              material={resources.stopperMat}
              castShadow={!isSoftwareGl}
            />
          </group>
          <mesh
            geometry={resources.geometries.labelGeo}
            material={resources.labelMat}
            position={[0, 0.92, 0]}
            renderOrder={4}
          />
        </group>
      </>
    );
  }
);

export const R3fFlaconScene: React.FC<R3fFlaconSceneProps> = React.memo((props) => {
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
      shadows={!props.capability.isSoftwareGl}
      camera={{ position: [1.35, 2.05, 5.15], fov: 38, near: 0.1, far: 40 }}
      gl={{
        antialias: props.capability.antialias,
        powerPreference: 'high-performance',
        alpha: false,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.12,
      }}
      onCreated={({ gl }) => {
        gl.outputColorSpace = THREE.SRGBColorSpace;
        const canvasEl = gl.domElement;
        const onContextLost = (e: Event) => {
          e.preventDefault();
          onFatalErrorRef.current?.();
        };
        canvasEl.addEventListener('webglcontextlost', onContextLost);
        cleanupContextListenersRef.current = () => {
          canvasEl.removeEventListener('webglcontextlost', onContextLost);
        };
      }}
      style={{ display: 'block', width: '100%', height: '100%' }}
    >
      <FlaconSceneContent {...props} dpr={dpr} />
    </Canvas>
  );
});

export default R3fFlaconScene;
