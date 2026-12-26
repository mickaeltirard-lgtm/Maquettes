import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { HelpTooltip } from '../components/HelpTooltip';
import { ResilientImage } from '../components/ResilientImage';
import { detectGraphicsCapability } from '../scene/capabilities';
import { ATELIER_ROOM_SPECS } from '../store/catalog';
import { useSillage } from '../store/SillageContext';
import type { AtelierHotspotSpec, AtelierRoomSpec } from '../types/sillage';
import type { ProjectedHotspot, TourControlsApi, TourTelemetry } from './R3fAtelierTourScene';

const LazyR3fAtelierTourScene = lazy(() => import('./R3fAtelierTourScene'));

interface DeviceOrientationEventWithPermission extends DeviceOrientationEvent {
  requestPermission?: () => Promise<'granted' | 'denied'>;
}

export const AtelierTour: React.FC = () => {
  const { t, preferences, setDetailMode } = useSillage();
  const capability = useMemo(() => detectGraphicsCapability(), []);

  const [activeRoomId, setActiveRoomId] = useState<AtelierRoomSpec['id']>('reception');
  const [activeHotspotId, setActiveHotspotId] = useState<AtelierHotspotSpec['id']>('1');
  const [canMount3D, setCanMount3D] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);
  const [loadProgress, setLoadProgress] = useState(20);
  const [forceStatic, setForceStatic] = useState(capability.shouldFallbackStatic);
  const [webglRuntimeError, setWebglRuntimeError] = useState(false);
  const [vrSupported, setVrSupported] = useState(false);
  const [vrActive, setVrActive] = useState(false);
  const [gyroEnabled, setGyroEnabled] = useState(false);
  const [sensorStatus, setSensorStatus] = useState('');
  const [telemetry, setTelemetry] = useState<TourTelemetry | null>(null);

  const controlsApiRef = useRef<TourControlsApi | null>(null);
  const mobileTabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const desktopTabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const hotspotPinRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const gyroBaselineRef = useRef<{ alpha: number; beta: number } | null>(null);

  const isDetailsMode = preferences.detailMode === 'details';
  const showStaticMode = capability.shouldFallbackStatic || webglRuntimeError || forceStatic;

  const activeRoomSpec =
    ATELIER_ROOM_SPECS.find((room) => room.id === activeRoomId) ?? ATELIER_ROOM_SPECS[0];
  const roomCopy = t.tour.rooms[activeRoomSpec.id];
  const hotspotCopy = roomCopy.hotspots[activeHotspotId];

  // Detect optional WebXR immersive-vr support cleanly (VR button hidden if unsupported)
  useEffect(() => {
    let active = true;
    const navXr =
      typeof navigator !== 'undefined' && 'xr' in navigator ? navigator.xr : undefined;
    if (!navXr || typeof navXr.isSessionSupported !== 'function') {
      setVrSupported(false);
      return;
    }
    navXr
      .isSessionSupported('immersive-vr')
      .then((supported) => {
        if (active) setVrSupported(Boolean(supported));
      })
      .catch(() => {
        if (active) setVrSupported(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // Defer dynamic 360° Three.js chunk load until strictly after first paint
  useEffect(() => {
    if (showStaticMode) return;
    const rafId = requestAnimationFrame(() => {
      setLoadProgress(54);
      setCanMount3D(true);
    });
    return () => cancelAnimationFrame(rafId);
  }, [showStaticMode]);

  useEffect(() => {
    if (!canMount3D || sceneReady || showStaticMode) return;
    const t1 = window.setTimeout(() => setLoadProgress((p) => Math.max(p, 78)), 140);
    const t2 = window.setTimeout(() => setLoadProgress((p) => Math.max(p, 92)), 360);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [canMount3D, sceneReady, showStaticMode]);

  // Gyroscope orientation listener (strictly attached only when user toggles it on after permission)
  useEffect(() => {
    if (!gyroEnabled || showStaticMode) {
      gyroBaselineRef.current = null;
      controlsApiRef.current?.clearGyroOffset();
      return;
    }

    let receivedEvent = false;
    const onOrientation = (e: DeviceOrientationEvent) => {
      if (e.alpha === null && e.beta === null) return;
      receivedEvent = true;
      const alpha = e.alpha ?? 0;
      const beta = e.beta ?? 0;
      if (!gyroBaselineRef.current) {
        gyroBaselineRef.current = { alpha, beta };
      }
      const dYaw = -(alpha - gyroBaselineRef.current.alpha);
      const dPitch = Math.max(-35, Math.min(35, (beta - gyroBaselineRef.current.beta) * 0.65));
      controlsApiRef.current?.setGyroOffset(dYaw, dPitch);
    };

    window.addEventListener('deviceorientation', onOrientation);
    const checkTimer = window.setTimeout(() => {
      if (!receivedEvent) {
        setGyroEnabled(false);
        setSensorStatus(t.tour.gyroUnavailable);
      }
    }, 1200);

    return () => {
      window.clearTimeout(checkTimer);
      window.removeEventListener('deviceorientation', onOrientation);
    };
  }, [gyroEnabled, showStaticMode, t.tour.gyroUnavailable]);

  const handleProjectHotspots = useCallback((points: ProjectedHotspot[]) => {
    points.forEach((pt) => {
      const el = hotspotPinRefs.current[pt.id];
      if (!el) return;
      el.style.left = `${pt.xPct.toFixed(2)}%`;
      el.style.top = `${pt.yPct.toFixed(2)}%`;
      el.dataset.infront = pt.inFront ? 'true' : 'false';
    });
  }, []);

  const handleStableReady = useCallback(() => {
    setLoadProgress(100);
    setSceneReady(true);
  }, []);

  const handleFatalError = useCallback(() => {
    setWebglRuntimeError(true);
  }, []);

  const handleRoomSelect = (roomId: AtelierRoomSpec['id']) => {
    setActiveRoomId(roomId);
    setActiveHotspotId('1');
    setSensorStatus('');
  };

  const handleHotspotActivate = useCallback(
    (hotspot: AtelierHotspotSpec) => {
      setActiveHotspotId(hotspot.id);
      if (!showStaticMode) {
        controlsApiRef.current?.lookAtAngles(hotspot.yawDeg, hotspot.pitchDeg);
      }
    },
    [showStaticMode]
  );

  const handleToggleGyro = async () => {
    if (gyroEnabled) {
      setGyroEnabled(false);
      setSensorStatus('');
      return;
    }

    if (typeof window === 'undefined' || !('DeviceOrientationEvent' in window)) {
      setSensorStatus(t.tour.gyroUnavailable);
      return;
    }

    const DevOrient = window.DeviceOrientationEvent as unknown as {
      requestPermission?: DeviceOrientationEventWithPermission['requestPermission'];
    };

    if (typeof DevOrient?.requestPermission === 'function') {
      try {
        const res = await DevOrient.requestPermission();
        if (res !== 'granted') {
          setSensorStatus(t.tour.gyroDenied);
          return;
        }
      } catch {
        setSensorStatus(t.tour.gyroDenied);
        return;
      }
    }

    setSensorStatus('');
    setGyroEnabled(true);
  };

  const handleToggleVr = async () => {
    if (vrActive) {
      await controlsApiRef.current?.exitXr();
      return;
    }
    const started = await controlsApiRef.current?.enterXr();
    if (!started) {
      setSensorStatus(t.tour.vrUnavailableError);
    }
  };

  const handleViewportKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (showStaticMode) return;
    switch (e.key) {
      case 'ArrowLeft':
        e.preventDefault();
        controlsApiRef.current?.nudgeLook(-14, 0, 0);
        break;
      case 'ArrowRight':
        e.preventDefault();
        controlsApiRef.current?.nudgeLook(14, 0, 0);
        break;
      case 'ArrowUp':
        e.preventDefault();
        controlsApiRef.current?.nudgeLook(0, 9, 0);
        break;
      case 'ArrowDown':
        e.preventDefault();
        controlsApiRef.current?.nudgeLook(0, -9, 0);
        break;
      case '+':
      case '=':
        e.preventDefault();
        controlsApiRef.current?.nudgeLook(0, 0, -6);
        break;
      case '-':
      case '_':
        e.preventDefault();
        controlsApiRef.current?.nudgeLook(0, 0, 6);
        break;
      default:
        break;
    }
  };

  const handleRoomTabKeyDown = (
    e: React.KeyboardEvent,
    idx: number,
    isMobile: boolean
  ) => {
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % ATELIER_ROOM_SPECS.length;
    else if (e.key === 'ArrowLeft')
      nextIdx = (idx - 1 + ATELIER_ROOM_SPECS.length) % ATELIER_ROOM_SPECS.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = ATELIER_ROOM_SPECS.length - 1;
    if (nextIdx !== null) {
      e.preventDefault();
      handleRoomSelect(ATELIER_ROOM_SPECS[nextIdx].id);
      const refs = isMobile ? mobileTabRefs : desktopTabRefs;
      refs.current[nextIdx]?.focus();
    }
  };

  return (
    <div className="flex flex-col gap-0 md:gap-gutter-lg">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-0 lg:gap-gutter-lg items-stretch">
        {/* 360° Panorama / Static Room Stage (8 cols) */}
        <section
          aria-labelledby="tour-stage-heading"
          className="lg:col-span-8 flex flex-col bg-graphite text-on-graphite border-b lg:border border-outline-variant lg:rounded-xs overflow-hidden"
        >
          <h2 id="tour-stage-heading" className="sr-only">
            {t.fallbacks.tourStageHeadingSr} — {roomCopy.badge}
          </h2>

          {/* Stage Top Bar: Title + Sensor/Fallback/VR Controls */}
          <div className="px-gutter-md py-gutter-xs md:py-gutter-sm border-b border-graphite-elevated flex flex-wrap items-center justify-between gap-gutter-sm">
            <div className="flex items-center gap-gutter-sm">
              <span className="font-mono text-mono-sm uppercase text-celadon">
                <span className="hidden md:inline">{t.tour.stageTitleDesktop}</span>
                <span className="md:hidden">{t.tour.stageTitleMobile}</span>
              </span>
              <HelpTooltip
                text={t.tooltips.atelierControls}
                triggerAriaLabel={t.tooltips.triggerAria}
                align="left"
                tone="dark"
              />
            </div>

            <div className="flex items-center gap-gutter-xs flex-wrap">
              {!showStaticMode && (
                <button
                  type="button"
                  aria-pressed={gyroEnabled}
                  onClick={() => void handleToggleGyro()}
                  className={`px-gutter-xs md:px-gutter-sm py-gutter-xs border font-mono text-mono-sm uppercase rounded-xs whitespace-nowrap cursor-pointer transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-celadon ${
                    gyroEnabled
                      ? 'bg-celadon text-on-celadon border-celadon'
                      : 'bg-graphite-elevated text-on-graphite border-graphite-elevated hover:text-celadon'
                  }`}
                >
                  {gyroEnabled ? t.tour.gyroActiveBtn : t.tour.gyroEnableBtn}
                </button>
              )}

              {/* WebXR VR Button — strictly hidden when unsupported */}
              {vrSupported && !showStaticMode && (
                <button
                  type="button"
                  aria-pressed={vrActive}
                  onClick={() => void handleToggleVr()}
                  className={`px-gutter-xs md:px-gutter-sm py-gutter-xs border font-mono text-mono-sm uppercase rounded-xs whitespace-nowrap cursor-pointer transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-celadon ${
                    vrActive
                      ? 'bg-primary text-on-primary border-primary'
                      : 'bg-graphite-elevated text-celadon border-celadon hover:bg-celadon hover:text-on-celadon'
                  }`}
                >
                  {vrActive ? t.tour.vrExitBtn : t.tour.vrEnterBtn}
                </button>
              )}

              {!capability.shouldFallbackStatic && !webglRuntimeError && (
                <button
                  type="button"
                  aria-pressed={forceStatic}
                  onClick={() => setForceStatic((prev) => !prev)}
                  className="px-gutter-xs md:px-gutter-sm py-gutter-xs bg-graphite-elevated text-on-graphite border border-graphite-elevated font-mono text-mono-sm uppercase rounded-xs whitespace-nowrap cursor-pointer hover:text-celadon focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-celadon"
                >
                  {forceStatic ? t.tour.panoramaToggleBtn : t.tour.staticToggleBtn}
                </button>
              )}
            </div>
          </div>

          <figure
            id="tour-room-viewport"
            role="tabpanel"
            aria-labelledby={`tour-room-tab-desktop-${activeRoomId}`}
            className="relative flex-1 min-h-64 md:min-h-[430px] bg-graphite overflow-hidden"
          >
            <figcaption className="sr-only">
              {roomCopy.badge}: {roomCopy.imageAlt}
            </figcaption>

            {showStaticMode ? (
              <div className="relative w-full h-64 md:h-[430px]">
                <ResilientImage
                  src={activeRoomSpec.image}
                  alt={roomCopy.imageAlt}
                  className="w-full h-full object-cover"
                  fallbackLabel={roomCopy.badge}
                />
                <div className="absolute top-gutter-sm left-gutter-sm right-gutter-sm bg-graphite border border-outline px-gutter-sm md:px-gutter-md py-gutter-xs flex items-center justify-between gap-gutter-sm">
                  <span className="font-mono text-mono-sm uppercase text-on-graphite">
                    {capability.fallbackReason === 'low-device'
                      ? t.tour.fallbackLowDeviceBanner
                      : t.tour.fallbackNoWebglBanner}
                  </span>
                </div>
              </div>
            ) : (
              <div
                tabIndex={0}
                role="region"
                aria-label={t.tour.viewportAria}
                onKeyDown={handleViewportKeyDown}
                className="relative w-full h-64 md:h-[430px] cursor-grab active:cursor-grabbing focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-celadon"
              >
                {!canMount3D ? (
                  <div className="w-full h-full flex items-center justify-center p-gutter-xl">
                    <div className="w-56 flex flex-col gap-gutter-xs">
                      <div className="flex justify-between font-mono text-mono-sm uppercase">
                        <span className="text-on-graphite">{t.tour.stageTitleMobile}</span>
                        <span className="text-celadon tabular-nums">{loadProgress}%</span>
                      </div>
                      <div className="w-full h-1 bg-graphite-elevated overflow-hidden">
                        <div
                          className="h-full bg-primary transition-[width] duration-150"
                          style={{ width: `${loadProgress}%` }}
                        />
                      </div>
                    </div>
                  </div>
                ) : (
                  <Suspense
                    fallback={
                      <div className="w-full h-full flex items-center justify-center p-gutter-xl">
                        <span className="font-mono text-mono-sm uppercase text-celadon">
                          {t.tour.stageTitleMobile} · {loadProgress}%
                        </span>
                      </div>
                    }
                  >
                    <LazyR3fAtelierTourScene
                      room={activeRoomSpec}
                      activeHotspotId={activeHotspotId}
                      reduceMotion={preferences.reduceMotion}
                      capability={capability}
                      controlsApiRef={controlsApiRef}
                      onProjectHotspots={handleProjectHotspots}
                      onHotspotSelect={(id) => {
                        const match = activeRoomSpec.hotspots.find((h) => h.id === id);
                        if (match) handleHotspotActivate(match);
                      }}
                      onTelemetry={setTelemetry}
                      onReady={handleStableReady}
                      onXrStateChange={setVrActive}
                      onContextFatalError={handleFatalError}
                    />
                  </Suspense>
                )}

                {isDetailsMode && telemetry && (
                  <div className="pointer-events-none absolute top-gutter-sm left-gutter-sm bg-graphite border border-graphite-elevated px-gutter-sm py-gutter-xs flex items-center gap-gutter-sm">
                    <span className="font-mono text-mono-sm uppercase text-celadon tabular-nums">
                      {telemetry.fps} {t.configurator.telemetryFpsLabel}
                      {telemetry.idle ? ` · ${t.configurator.telemetryIdleLabel}` : ''}
                    </span>
                    <span className="font-mono text-mono-sm uppercase text-graphite-muted tabular-nums">
                      {t.tour.texCapPrefix} {telemetry.texWidth}×{telemetry.texHeight}
                    </span>
                    <span className="hidden sm:inline font-mono text-mono-sm uppercase text-graphite-muted tabular-nums">
                      {t.tour.yawPrefix} {telemetry.yawDeg >= 0 ? '+' : ''}
                      {telemetry.yawDeg}° · {t.tour.fovPrefix} {telemetry.fov}°
                    </span>
                  </div>
                )}

                {isDetailsMode && (
                  <div className="absolute top-gutter-sm right-gutter-sm flex items-center gap-gutter-xs">
                    <button
                      type="button"
                      aria-label={t.tour.zoomInAria}
                      onClick={() => controlsApiRef.current?.nudgeLook(0, 0, -6)}
                      className="px-gutter-sm py-gutter-xs bg-graphite text-on-graphite border border-graphite-elevated font-mono text-mono-sm rounded-xs cursor-pointer hover:text-celadon focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-celadon"
                    >
                      +
                    </button>
                    <button
                      type="button"
                      aria-label={t.tour.zoomOutAria}
                      onClick={() => controlsApiRef.current?.nudgeLook(0, 0, 6)}
                      className="px-gutter-sm py-gutter-xs bg-graphite text-on-graphite border border-graphite-elevated font-mono text-mono-sm rounded-xs cursor-pointer hover:text-celadon focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-celadon"
                    >
                      -
                    </button>
                    <button
                      type="button"
                      onClick={() => controlsApiRef.current?.resetView()}
                      className="px-gutter-sm py-gutter-xs bg-graphite text-on-graphite border border-graphite-elevated font-mono text-mono-sm uppercase rounded-xs cursor-pointer hover:text-celadon focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-celadon"
                    >
                      {t.tour.resetViewBtn}
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Keyboard-Reachable Numbered Hotspots (projected in 360° or fixed in Static Fallback) */}
            {activeRoomSpec.hotspots.map((hotspot) => {
              const isActive = activeHotspotId === hotspot.id;
              const hsCopy = roomCopy.hotspots[hotspot.id];
              return (
                <button
                  key={`${activeRoomSpec.id}-${hotspot.id}`}
                  ref={(el) => {
                    hotspotPinRefs.current[hotspot.id] = el;
                  }}
                  type="button"
                  aria-label={`${t.tour.hotspotLabelPrefix} 0${hotspot.id}: ${hsCopy.title}`}
                  aria-pressed={isActive}
                  onFocus={() => handleHotspotActivate(hotspot)}
                  onClick={() => handleHotspotActivate(hotspot)}
                  style={{ top: hotspot.top, left: hotspot.left }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 w-9 h-9 rounded-full font-mono text-mono-sm font-semibold flex items-center justify-center cursor-pointer transition-colors duration-state-change ease-state-change data-[infront=false]:bg-graphite data-[infront=false]:text-graphite-muted data-[infront=false]:border-outline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-celadon ${
                    isActive
                      ? 'bg-primary text-on-primary border-2 border-surface'
                      : 'bg-graphite text-on-graphite border border-celadon hover:bg-primary hover:text-on-primary'
                  }`}
                >
                  0{hotspot.id}
                </button>
              );
            })}

            <div className="pointer-events-none absolute bottom-gutter-sm left-gutter-sm md:bottom-gutter-md md:left-gutter-md bg-graphite border border-graphite-elevated px-gutter-sm md:px-gutter-md py-gutter-xs flex items-center gap-gutter-sm">
              <span className="font-mono text-mono-sm uppercase text-celadon">
                {roomCopy.badge}
              </span>
              {!showStaticMode && (
                <span className="hidden sm:inline font-mono text-mono-sm uppercase text-graphite-muted">
                  · {t.tour.panHintDesktop}
                </span>
              )}
            </div>
          </figure>

          {sensorStatus && (
            <div
              role="status"
              aria-live="polite"
              className="px-gutter-md py-gutter-xs bg-graphite-elevated border-t border-outline font-mono text-mono-sm text-celadon"
            >
              {sensorStatus}
            </div>
          )}
        </section>

        {/* Mobile 3-Room Rail */}
        <div
          className="grid grid-cols-3 gap-gutter-xs p-gutter-sm border-b border-outline-variant bg-surface lg:hidden"
          role="tablist"
          aria-label={t.tour.roomsAria}
        >
          {ATELIER_ROOM_SPECS.map((room, idx) => {
            const active = room.id === activeRoomId;
            return (
              <button
                key={room.id}
                ref={(el) => {
                  mobileTabRefs.current[idx] = el;
                }}
                type="button"
                role="tab"
                aria-selected={active}
                aria-controls="tour-room-viewport"
                onClick={() => handleRoomSelect(room.id)}
                onKeyDown={(e) => handleRoomTabKeyDown(e, idx, true)}
                className={`py-gutter-xs px-gutter-xs border font-mono text-mono-sm uppercase cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                  active
                    ? 'border-on-surface bg-on-surface text-surface'
                    : 'border-outline-variant bg-transparent text-on-surface'
                }`}
              >
                {t.tour.rooms[room.id].tabMobile}
              </button>
            );
          })}
        </div>

        {/* Information Drawer (4 cols) */}
        <aside
          aria-labelledby="tour-drawer-heading"
          className="lg:col-span-4 bg-surface-container-low border-t-2 lg:border-t border-on-surface lg:border lg:border-outline-variant px-gutter-md py-gutter-lg md:p-gutter-lg flex flex-col justify-between gap-gutter-lg"
        >
          <div className="flex flex-col gap-gutter-sm md:gap-gutter-md">
            {/* Drawer Header + Essential/Details Switcher */}
            <div className="flex items-center justify-between border-b border-outline-variant pb-gutter-xs md:pb-gutter-sm gap-gutter-sm">
              <div className="flex items-center gap-gutter-xs">
                <span className="font-mono text-mono-sm uppercase text-primary">
                  {t.tour.hotspotLabelPrefix} 0{activeHotspotId} · {t.tour.hotspotActiveSuffix}
                </span>
                <HelpTooltip
                  text={t.tooltips.atelierHotspots}
                  triggerAriaLabel={t.tooltips.triggerAria}
                  align="left"
                />
              </div>

              <div
                className="inline-flex border border-outline-variant bg-surface rounded-xs p-0.5"
                role="group"
                aria-label={t.experience.modeSwitcherLabel}
              >
                <button
                  type="button"
                  aria-pressed={!isDetailsMode}
                  onClick={() => setDetailMode('essential')}
                  className={`px-gutter-xs py-0.5 font-mono text-[10px] uppercase rounded-xs cursor-pointer transition-colors duration-state-change ease-state-change ${
                    !isDetailsMode
                      ? 'bg-on-surface text-surface'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {t.experience.modeEssential}
                </button>
                <button
                  type="button"
                  aria-pressed={isDetailsMode}
                  onClick={() => setDetailMode('details')}
                  className={`px-gutter-xs py-0.5 font-mono text-[10px] uppercase rounded-xs cursor-pointer transition-colors duration-state-change ease-state-change ${
                    isDetailsMode
                      ? 'bg-on-surface text-surface'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {t.experience.modeDetails}
                </button>
              </div>
            </div>

            <h2
              id="tour-drawer-heading"
              className="font-title md:font-headline text-title-md md:text-headline-md text-on-surface"
            >
              {hotspotCopy.title}
            </h2>
            <p className="font-body text-body-md text-on-surface-variant text-pretty">
              {hotspotCopy.desc}
            </p>

            {/* Quick Hotspot Index (accessible fallback list & keyboard selector) */}
            <div
              role="group"
              aria-label={t.tour.hotspotNavAria}
              className="grid grid-cols-3 gap-gutter-xs pt-gutter-sm border-t border-outline-variant"
            >
              {activeRoomSpec.hotspots.map((hs) => {
                const selected = hs.id === activeHotspotId;
                return (
                  <button
                    key={hs.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => handleHotspotActivate(hs)}
                    className={`py-gutter-xs px-gutter-xs border font-mono text-mono-sm uppercase cursor-pointer transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                      selected
                        ? 'border-on-surface bg-on-surface text-surface'
                        : 'border-outline-variant bg-surface text-on-surface hover:border-on-surface'
                    }`}
                  >
                    0{hs.id}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-gutter-md border-t border-outline-variant flex items-center justify-between">
            <span className="font-mono text-mono-sm uppercase text-outline">
              {t.meta.addressStreet}
            </span>
            <span className="font-mono text-mono-sm uppercase text-on-surface tabular-nums">
              {activeRoomSpec.hotspots.length} {t.tour.hotspotsCountSuffix}
            </span>
          </div>
        </aside>
      </div>

      {/* Desktop Three-Room Rail */}
      <div
        className="hidden lg:grid grid-cols-3 gap-gutter-md pt-gutter-md border-t border-outline-variant"
        role="tablist"
        aria-label={t.tour.roomsAria}
      >
        {ATELIER_ROOM_SPECS.map((room, idx) => {
          const active = room.id === activeRoomId;
          return (
            <button
              key={room.id}
              id={`tour-room-tab-desktop-${room.id}`}
              ref={(el) => {
                desktopTabRefs.current[idx] = el;
              }}
              type="button"
              role="tab"
              aria-selected={active}
              aria-controls="tour-room-viewport"
              onClick={() => handleRoomSelect(room.id)}
              onKeyDown={(e) => handleRoomTabKeyDown(e, idx, false)}
              className={`p-gutter-md border text-left flex items-center justify-between cursor-pointer transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                active
                  ? 'border-on-surface bg-on-surface text-surface'
                  : 'border-outline-variant bg-surface text-on-surface hover:border-on-surface'
              }`}
            >
              <span className="font-mono text-mono-md uppercase">
                {t.tour.rooms[room.id].tabDesktop}
              </span>
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          );
        })}
      </div>

      {/* Full Static Rooms List (rendered in Static Fallback OR Details mode) */}
      {(showStaticMode || isDetailsMode) && (
        <section
          aria-labelledby="tour-static-directory-heading"
          className="px-gutter-md md:px-0 pt-gutter-md pb-gutter-lg border-t border-outline-variant flex flex-col gap-gutter-md"
        >
          <div className="flex items-center justify-between gap-gutter-sm">
            <h2
              id="tour-static-directory-heading"
              className="font-mono text-mono-sm uppercase text-primary"
            >
              {showStaticMode ? t.tour.fallbackStaticHeading : t.tour.roomDirectoryHeading}
            </h2>
            <span className="font-mono text-mono-sm uppercase text-outline">
              {t.meta.addressStreet}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
            {ATELIER_ROOM_SPECS.map((room) => {
              const copy = t.tour.rooms[room.id];
              const isCurrent = room.id === activeRoomId;
              return (
                <article
                  key={room.id}
                  className={`border flex flex-col justify-between bg-surface-container-low ${
                    isCurrent ? 'border-on-surface' : 'border-outline-variant'
                  }`}
                >
                  <ResilientImage
                    src={room.image}
                    alt={copy.imageAlt}
                    className="w-full h-40 object-cover border-b border-outline-variant"
                    fallbackLabel={copy.badge}
                  />
                  <div className="p-gutter-md flex flex-col justify-between flex-1 gap-gutter-sm">
                    <div className="flex flex-col gap-gutter-xs">
                      <span className="font-mono text-mono-sm uppercase text-primary">
                        {copy.badge}
                      </span>
                      <ul className="flex flex-col gap-gutter-xs font-body text-sm text-on-surface-variant">
                        {room.hotspots.map((hs) => (
                          <li key={hs.id}>
                            <strong className="font-mono text-mono-sm text-on-surface">
                              0{hs.id}
                            </strong>{' '}
                            — {copy.hotspots[hs.id].title}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleRoomSelect(room.id)}
                      className={`mt-gutter-xs py-gutter-xs px-gutter-sm border font-mono text-mono-sm uppercase cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                        isCurrent
                          ? 'bg-on-surface text-surface border-on-surface'
                          : 'bg-surface text-on-surface border-outline-variant hover:border-on-surface'
                      }`}
                    >
                      {t.tour.openRoomBtn}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
};
