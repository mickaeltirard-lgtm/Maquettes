import React, { useCallback, useEffect, useRef, useState } from 'react';
import { HelpTooltip } from '../components/HelpTooltip';
import { ResilientImage } from '../components/ResilientImage';
import { initScrollChoreography } from '../motion/scrollEngine';
import type { FallbackReason, SceneTelemetry } from '../scene/capabilities';
import { FlaconCanvas3D } from '../scene/FlaconCanvas3D';
import { FRAGRANCE_SPECS, SILLAGE_IMAGES } from '../store/catalog';
import { useSillage } from '../store/SillageContext';
import type { ExperienceMode, FragranceId } from '../types/sillage';

type HeroStageState = '3d' | 'loading' | 'fallback';

const STAGE_TABS: readonly HeroStageState[] = ['3d', 'loading', 'fallback'];

export const HomePage: React.FC = () => {
  const { t, flaconConfig, preferences, navigate } = useSillage();
  const [stageState, setStageState] = useState<HeroStageState>('3d');
  const [fallbackReason, setFallbackReason] = useState<FallbackReason | null>(null);
  const [cameraMetrics, setCameraMetrics] = useState({ fov: 38, yawDeg: 14 });
  const [telemetry, setTelemetry] = useState<SceneTelemetry | null>(null);
  const [selectedScent, setSelectedScent] = useState<FragranceId>('cedre');
  const mainRef = useRef<HTMLElement | null>(null);
  const scrollListenersRef = useRef<Set<(progress: number) => void>>(new Set());
  const stageTabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const scentTabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const subscribeHeroScroll = useCallback((listener: (progress: number) => void) => {
    scrollListenersRef.current.add(listener);
    return () => {
      scrollListenersRef.current.delete(listener);
    };
  }, []);

  useEffect(() => {
    return initScrollChoreography({
      root: mainRef.current,
      reduceMotion: preferences.reduceMotion,
      onHeroScrollProgress: (progress) => {
        scrollListenersRef.current.forEach((fn) => fn(progress));
      },
    });
  }, [preferences.reduceMotion]);

  const activeFragrance = t.fragrances[selectedScent];
  const activeConfiguredFragrance = t.fragrances[flaconConfig.fragranceId];
  const glassLabel = t.configurator.glassOptions[flaconConfig.glass].desktop;
  const stopperLabel = t.configurator.stopperOptions[flaconConfig.stopper].desktop;
  const juiceLabel = t.configurator.juiceOptions[flaconConfig.juice].desktop;
  const engravingText =
    flaconConfig.engraving.trim().toUpperCase() || t.configurator.unengagedPlaceholder;

  const detailsHudSuffix =
    preferences.detailMode === 'details' && telemetry
      ? ` · ${telemetry.fps} ${t.configurator.telemetryFpsLabel}${
          telemetry.idle ? ` (${t.configurator.telemetryIdleLabel})` : ''
        } · ${telemetry.drawCalls} ${t.configurator.telemetryCallsLabel}`
      : '';

  const hudText =
    stageState === '3d'
      ? `${t.home.stage.hudFovPrefix} ${cameraMetrics.fov}° · ${t.home.stage.hudYawPrefix} ${
          cameraMetrics.yawDeg >= 0 ? '+' : ''
        }${cameraMetrics.yawDeg}° · ${t.home.stage.hudWebglSuffix}${detailsHudSuffix}`
      : stageState === 'loading'
      ? t.home.stage.hudLoading
      : t.home.stage.hudFallback;

  const handleExperienceLink = (
    e: React.MouseEvent<HTMLAnchorElement>,
    mode: ExperienceMode
  ) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    navigate('experience', mode);
  };

  const handleStageTabKeyDown = (e: React.KeyboardEvent, idx: number) => {
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % STAGE_TABS.length;
    else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + STAGE_TABS.length) % STAGE_TABS.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = STAGE_TABS.length - 1;
    if (nextIdx !== null) {
      e.preventDefault();
      setStageState(STAGE_TABS[nextIdx]);
      stageTabRefs.current[nextIdx]?.focus();
    }
  };

  const handleScentTabKeyDown = (e: React.KeyboardEvent, idx: number) => {
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % FRAGRANCE_SPECS.length;
    else if (e.key === 'ArrowLeft')
      nextIdx = (idx - 1 + FRAGRANCE_SPECS.length) % FRAGRANCE_SPECS.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = FRAGRANCE_SPECS.length - 1;
    if (nextIdx !== null) {
      e.preventDefault();
      setSelectedScent(FRAGRANCE_SPECS[nextIdx].id);
      scentTabRefs.current[nextIdx]?.focus();
    }
  };

  return (
    <main ref={mainRef} id="main-content" tabIndex={-1} className="focus:outline-none">
      {/* 01 / HERO & 3D WORKBENCH */}
      <section
        data-gsap-hero
        aria-labelledby="hero-heading"
        className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg pt-gutter-lg md:pt-gutter-xl pb-gutter-xl md:pb-section border-b border-outline-variant"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
          {/* Left Editorial Column (5 cols on desktop) */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-gutter-lg lg:gap-gutter-xl lg:pr-gutter-md">
            <div className="flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between border-b border-outline-variant pb-gutter-xs md:pb-gutter-sm">
                <span className="font-label text-label-sm uppercase text-primary">
                  {t.home.hero.eyebrow}
                </span>
                <span className="font-mono text-mono-sm uppercase text-outline tabular-nums">
                  {t.home.hero.batch}
                </span>
              </div>

              <h1
                id="hero-heading"
                className="font-display text-display-lg-mobile md:text-display-lg text-on-surface text-balance mt-gutter-xs md:mt-gutter-sm"
              >
                {t.home.hero.headline}
              </h1>

              <p className="font-body text-body-md md:text-body-lg text-on-surface-variant text-pretty max-w-prose">
                <span className="hidden md:inline">{t.home.hero.bodyDesktop}</span>
                <span className="md:hidden">{t.home.hero.bodyMobile}</span>
              </p>
            </div>

            <div className="flex flex-col gap-gutter-lg">
              <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-gutter-sm md:gap-gutter-md">
                <a
                  href="/experience?mode=configurator"
                  onClick={(e) => handleExperienceLink(e, 'configurator')}
                  className="inline-flex items-center justify-center px-gutter-lg py-gutter-md bg-primary text-on-primary rounded-xs font-label text-label-lg uppercase tracking-wider whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-state-change ease-state-change hover:bg-on-surface focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  {t.home.hero.ctaPrimary}
                </a>

                <a
                  href="/experience?mode=tour"
                  onClick={(e) => handleExperienceLink(e, 'tour')}
                  className="inline-flex items-center justify-center px-gutter-lg py-gutter-md bg-transparent text-on-surface border border-on-surface rounded-xs font-label text-label-lg uppercase tracking-wider whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-state-change ease-state-change hover:bg-surface-container-low focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  {t.home.hero.ctaSecondary}
                </a>
              </div>

              <div className="grid grid-cols-3 gap-gutter-md pt-gutter-md border-t border-outline-variant">
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-mono text-mono-sm uppercase text-outline">
                    {t.home.hero.specVesselLabel}
                  </span>
                  <span className="font-mono text-mono-md text-on-surface tabular-nums">
                    {t.home.hero.specVesselValue}
                  </span>
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-mono text-mono-sm uppercase text-outline">
                    {t.home.hero.specStopperLabel}
                  </span>
                  <span className="font-mono text-mono-md text-on-surface">
                    {t.home.hero.specStopperValue}
                  </span>
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-mono text-mono-sm uppercase text-outline">
                    {t.home.hero.specMacerationLabel}
                  </span>
                  <span className="font-mono text-mono-md text-on-surface tabular-nums">
                    {t.home.hero.specMacerationValue}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right 3D Workbench Stage (7 cols on desktop, warm graphite) */}
          <aside
            aria-labelledby="home-stage-heading"
            className="lg:col-span-7 flex flex-col bg-graphite text-on-graphite border border-outline-variant rounded-xs overflow-hidden"
          >
            <h2 id="home-stage-heading" className="sr-only">
              {t.fallbacks.stageHeadingSr}
            </h2>

            {/* Stage Header Bar */}
            <div className="px-gutter-md py-gutter-xs md:py-gutter-sm border-b border-graphite-elevated flex items-center justify-between gap-gutter-sm">
              <div className="flex items-center gap-gutter-sm">
                <span
                  className="inline-block w-2 h-2 bg-celadon rounded-full shrink-0"
                  aria-hidden="true"
                />
                <span className="font-mono text-mono-sm uppercase text-graphite-muted">
                  <span className="hidden sm:inline">{t.home.stage.titleDesktop}</span>
                  <span className="sm:hidden">{t.home.stage.titleMobile}</span>
                </span>
                <HelpTooltip
                  text={t.tooltips.workbench3d}
                  triggerAriaLabel={t.tooltips.triggerAria}
                  align="left"
                  tone="dark"
                />
              </div>
              <span className="font-mono text-mono-sm uppercase text-graphite-muted tabular-nums text-right">
                {hudText}
              </span>
            </div>

            {/* Stage Viewport */}
            <figure
              id="home-stage-panel"
              role="tabpanel"
              aria-labelledby={`home-stage-tab-${stageState}`}
              className="relative flex-1 min-h-72 md:min-h-[420px] bg-graphite flex items-center justify-center overflow-hidden"
            >
              <figcaption className="sr-only">
                {activeConfiguredFragrance.title} ({activeConfiguredFragrance.concentrationLine}).{' '}
                {flaconConfig.volumeMl} ml · {glassLabel} · {stopperLabel} ·{' '}
                {juiceLabel} · {t.configurator.engravingPreviewLabel}: {engravingText}.{' '}
                {t.fallbacks.viewportKeyboardHint}.
              </figcaption>

              {stageState === '3d' && (
                <div className="w-full h-72 md:h-[420px] relative">
                  <FlaconCanvas3D
                    reduceMotion={preferences.reduceMotion}
                    ariaLabel={t.fallbacks.viewportAria}
                    subscribeScrollProgress={subscribeHeroScroll}
                    onCameraChange={setCameraMetrics}
                    onTelemetry={setTelemetry}
                    onWebGLUnavailable={(reason) => {
                      setFallbackReason(reason ?? 'no-webgl');
                      setStageState('fallback');
                    }}
                  />
                  <div className="pointer-events-none absolute bottom-gutter-sm left-gutter-sm md:bottom-gutter-md md:left-gutter-md bg-graphite px-gutter-sm md:px-gutter-md py-gutter-xs border border-graphite-elevated">
                    <span className="font-mono text-mono-sm uppercase text-celadon">
                      <span className="hidden sm:inline">{t.home.stage.orbitHintDesktop}</span>
                      <span className="sm:hidden">{t.home.stage.orbitHintMobile}</span>
                    </span>
                  </div>
                </div>
              )}

              {stageState === 'loading' && (
                <div className="w-full h-72 md:h-[420px] flex flex-col items-center justify-center gap-gutter-lg p-gutter-xl bg-graphite">
                  <svg
                    width="72"
                    height="128"
                    viewBox="0 0 72 128"
                    fill="none"
                    aria-hidden="true"
                    className="text-celadon"
                  >
                    <rect x="24" y="6" width="24" height="22" stroke="currentColor" strokeWidth="1.5" />
                    <rect x="29" y="28" width="14" height="10" stroke="currentColor" strokeWidth="1.5" />
                    <path
                      d="M14 44 C14 40 20 38 36 38 C52 38 58 40 58 44 L60 116 C60 119 57 122 54 122 L18 122 C15 122 12 119 12 116 Z"
                      stroke="currentColor"
                      strokeWidth="1.5"
                    />
                    <rect
                      x="20"
                      y="62"
                      width="32"
                      height="40"
                      stroke="currentColor"
                      strokeWidth="1"
                      strokeDasharray="2 2"
                    />
                  </svg>
                  <div className="w-56 md:w-64 flex flex-col gap-gutter-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-mono-sm uppercase text-on-graphite">
                        {t.home.stage.loadingLabel}
                      </span>
                      <span className="font-mono text-mono-sm text-celadon tabular-nums">
                        {t.home.stage.loadingPercent}
                      </span>
                    </div>
                    <div className="w-full h-1 bg-graphite-elevated overflow-hidden">
                      <div className="h-full w-3/4 bg-primary" />
                    </div>
                  </div>
                </div>
              )}

              {stageState === 'fallback' && (
                <div className="w-full h-72 md:h-[420px] relative flex items-center justify-center bg-graphite">
                  <ResilientImage
                    src={SILLAGE_IMAGES.heroFlaconGraphite}
                    alt={t.fallbacks.heroFlaconAlt}
                    className="w-full h-full object-cover"
                    fallbackLabel={t.fallbacks.heroPlateLabel}
                  />
                  <div className="absolute top-gutter-sm md:top-gutter-md left-gutter-sm md:left-gutter-md right-gutter-sm md:right-gutter-md bg-graphite border border-outline px-gutter-sm md:px-gutter-md py-gutter-xs md:py-gutter-sm flex items-center justify-between gap-gutter-sm">
                    <span className="font-mono text-mono-sm uppercase text-on-graphite">
                      {fallbackReason === 'low-device'
                        ? t.home.stage.weakDeviceBanner
                        : t.home.stage.fallbackBanner}
                    </span>
                    <span className="font-mono text-mono-sm uppercase text-celadon whitespace-nowrap shrink-0">
                      {fallbackReason === 'low-device'
                        ? t.home.stage.weakDeviceBadge
                        : t.home.stage.fallbackBadge}
                    </span>
                  </div>
                </div>
              )}
            </figure>

            {/* Stage State Switcher Footer */}
            <div className="px-gutter-md py-gutter-xs md:py-gutter-sm border-t border-graphite-elevated flex items-center justify-between gap-gutter-md bg-graphite">
              <span className="hidden sm:inline font-mono text-mono-sm uppercase text-graphite-muted">
                {t.home.stage.previewLabel}
              </span>
              <div
                className="flex flex-1 sm:flex-initial items-center gap-gutter-xs"
                role="tablist"
                aria-label={t.home.stage.tablistAria}
              >
                {(
                  [
                    { id: '3d', label: t.home.stage.tab3d },
                    { id: 'loading', label: t.home.stage.tabLoading },
                    { id: 'fallback', label: t.home.stage.tabFallback },
                  ] as const
                ).map((tab, idx) => {
                  const active = stageState === tab.id;
                  return (
                    <button
                      key={tab.id}
                      id={`home-stage-tab-${tab.id}`}
                      ref={(el) => {
                        stageTabRefs.current[idx] = el;
                      }}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      aria-controls="home-stage-panel"
                      onClick={() => setStageState(tab.id)}
                      onKeyDown={(e) => handleStageTabKeyDown(e, idx)}
                      className={`flex-1 sm:flex-initial px-gutter-sm py-gutter-xs font-mono text-mono-sm uppercase rounded-xs whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-celadon ${
                        active
                          ? 'bg-celadon text-on-celadon'
                          : 'bg-graphite-elevated text-on-graphite hover:text-celadon'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>
        </div>
      </section>

      {/* 02 / HOUSE HISTORY (Asymmetric 4 + 8 split) */}
      <section
        aria-labelledby="history-heading"
        className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg py-gutter-xl md:py-section border-b border-outline-variant"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
          <div className="lg:col-span-4 flex flex-col gap-gutter-md">
            <div data-gsap-reveal className="flex items-center justify-between gap-gutter-sm">
              <span className="font-label text-label-sm uppercase text-primary">
                {t.home.history.eyebrow}
              </span>
              <svg
                data-gsap-morph="contour"
                width="16"
                height="26"
                viewBox="0 0 16 26"
                fill="none"
                aria-hidden="true"
                className="text-primary shrink-0"
              >
                <rect x="5" y="1" width="6" height="4" stroke="currentColor" strokeWidth="1.2" />
                <path
                  d="M3 8 C3 6.8 4.8 6 8 6 C11.2 6 13 6.8 13 8 L13.5 23 C13.5 24.2 12.6 25 11.5 25 L4.5 25 C3.4 25 2.5 24.2 2.5 23 Z"
                  stroke="currentColor"
                  strokeWidth="1.2"
                />
              </svg>
            </div>
            <div data-gsap-morph="rule" className="h-px bg-primary w-16" aria-hidden="true" />
            <h2
              id="history-heading"
              data-gsap-reveal
              className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface text-balance"
            >
              {t.home.history.headline}
            </h2>
            <figure className="flex flex-col gap-gutter-xs mt-gutter-xs md:mt-gutter-sm">
              <div className="overflow-hidden border border-outline-variant h-56 md:h-64">
                <div data-gsap-parallax className="w-full h-full">
                  <ResilientImage
                    src={SILLAGE_IMAGES.botanicalIngredients}
                    alt={t.home.history.imageAlt}
                    className="w-full h-full object-cover"
                    fallbackLabel={t.home.history.plateCaption}
                  />
                </div>
              </div>
              <figcaption className="font-mono text-mono-sm uppercase text-outline">
                {t.home.history.plateCaption}
              </figcaption>
            </figure>
          </div>

          <div className="lg:col-span-7 lg:col-start-6 flex flex-col gap-gutter-lg lg:gap-gutter-xl lg:pt-gutter-lg">
            <p
              data-gsap-reveal
              data-gsap-stagger="1"
              className="font-body text-body-md md:text-body-lg text-on-surface text-pretty max-w-prose"
            >
              {t.home.history.paragraph1}
            </p>
            <p
              data-gsap-reveal
              data-gsap-stagger="2"
              className="font-body text-body-md text-on-surface-variant text-pretty max-w-prose"
            >
              {t.home.history.paragraph2}
            </p>

            <div className="grid grid-cols-3 gap-gutter-md md:gap-gutter-lg pt-gutter-md md:pt-gutter-lg border-t border-outline-variant">
              <div data-gsap-reveal data-gsap-stagger="0" className="flex flex-col gap-gutter-xs">
                <span className="font-headline text-title-md md:text-headline-md text-on-surface tabular-nums">
                  {t.home.history.stat1Value}
                </span>
                <span className="font-mono text-mono-sm uppercase text-on-surface-variant">
                  {t.home.history.stat1Label}
                </span>
              </div>
              <div data-gsap-reveal data-gsap-stagger="1" className="flex flex-col gap-gutter-xs">
                <span className="font-headline text-title-md md:text-headline-md text-on-surface tabular-nums">
                  {t.home.history.stat2Value}
                </span>
                <span className="font-mono text-mono-sm uppercase text-on-surface-variant">
                  {t.home.history.stat2Label}
                </span>
              </div>
              <div data-gsap-reveal data-gsap-stagger="2" className="flex flex-col gap-gutter-xs">
                <span className="font-headline text-title-md md:text-headline-md text-on-surface tabular-nums">
                  {t.home.history.stat3Value}
                </span>
                <span className="font-mono text-mono-sm uppercase text-on-surface-variant">
                  {t.home.history.stat3Label}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 03 / OLFACTORY PYRAMID */}
      <section
        aria-labelledby="pyramid-heading"
        className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg py-gutter-xl md:py-section border-b border-outline-variant bg-surface-container-low"
      >
        <div
          data-gsap-reveal
          className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md lg:gap-gutter-lg items-end mb-gutter-lg md:mb-gutter-xl pb-gutter-md md:pb-gutter-lg border-b border-outline-variant"
        >
          <div className="lg:col-span-6 flex flex-col gap-gutter-xs md:gap-gutter-sm">
            <span className="font-label text-label-sm uppercase text-primary">
              {t.home.pyramid.eyebrow}
            </span>
            <h2
              id="pyramid-heading"
              className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface text-balance"
            >
              {t.home.pyramid.headline}
            </h2>
          </div>

          <div
            className="lg:col-span-6 grid grid-cols-3 lg:flex lg:justify-end gap-gutter-xs"
            role="tablist"
            aria-label={t.home.pyramid.tablistAria}
          >
            {FRAGRANCE_SPECS.map((spec, idx) => {
              const active = selectedScent === spec.id;
              const copy = t.fragrances[spec.id];
              return (
                <button
                  key={spec.id}
                  id={`scent-tab-${spec.id}`}
                  ref={(el) => {
                    scentTabRefs.current[idx] = el;
                  }}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-controls="scent-panel"
                  onClick={() => setSelectedScent(spec.id)}
                  onKeyDown={(e) => handleScentTabKeyDown(e, idx)}
                  className={`px-gutter-xs md:px-gutter-md py-gutter-xs md:py-gutter-sm border font-mono text-mono-sm uppercase whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                    active
                      ? 'border-on-surface bg-on-surface text-surface'
                      : 'border-outline-variant bg-transparent text-on-surface hover:border-on-surface'
                  }`}
                >
                  <span className="hidden md:inline">{copy.tabDesktop}</span>
                  <span className="md:hidden">{copy.tabMobile}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div
          id="scent-panel"
          role="tabpanel"
          aria-labelledby={`scent-tab-${selectedScent}`}
          className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md lg:gap-gutter-lg"
        >
          <div data-gsap-reveal className="lg:col-span-4 flex flex-col gap-gutter-xs md:gap-gutter-sm lg:pr-gutter-md">
            <span className="font-mono text-mono-sm uppercase text-primary tabular-nums">
              {activeFragrance.concentrationLine}
            </span>
            <h3 className="font-headline text-title-md md:text-headline-md text-on-surface">
              {activeFragrance.title}
            </h3>
            <p className="font-body text-body-md text-on-surface-variant text-pretty">
              {activeFragrance.description}
            </p>
          </div>

          <div className="lg:col-span-8 flex flex-col divide-y divide-outline-variant border-t border-b border-outline-variant">
            <div
              data-gsap-reveal
              data-gsap-stagger="0"
              className="py-gutter-sm md:py-gutter-lg grid grid-cols-1 md:grid-cols-12 gap-gutter-xs md:gap-gutter-md items-baseline"
            >
              <span className="md:col-span-4 font-mono text-mono-sm uppercase text-outline">
                {t.home.pyramid.topNotesLabel}
              </span>
              <span className="md:col-span-8 font-title text-body-lg md:text-title-md text-on-surface">
                {activeFragrance.topNotes}
              </span>
            </div>
            <div
              data-gsap-reveal
              data-gsap-stagger="1"
              className="py-gutter-sm md:py-gutter-lg grid grid-cols-1 md:grid-cols-12 gap-gutter-xs md:gap-gutter-md items-baseline"
            >
              <span className="md:col-span-4 font-mono text-mono-sm uppercase text-outline">
                {t.home.pyramid.heartNotesLabel}
              </span>
              <span className="md:col-span-8 font-title text-body-lg md:text-title-md text-on-surface">
                {activeFragrance.heartNotes}
              </span>
            </div>
            <div
              data-gsap-reveal
              data-gsap-stagger="2"
              className="py-gutter-sm md:py-gutter-lg grid grid-cols-1 md:grid-cols-12 gap-gutter-xs md:gap-gutter-md items-baseline"
            >
              <span className="md:col-span-4 font-mono text-mono-sm uppercase text-outline">
                {t.home.pyramid.baseNotesLabel}
              </span>
              <span className="md:col-span-8 font-title text-body-lg md:text-title-md text-on-surface">
                {activeFragrance.baseNotes}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 04 / TWO EXPERIENCES (Asymmetric 7 + 5) */}
      <section
        id="experiences"
        aria-labelledby="experiences-heading"
        className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg py-gutter-xl md:py-section"
      >
        <div
          data-gsap-reveal
          className="flex flex-col md:flex-row md:items-baseline justify-between gap-gutter-xs mb-gutter-lg md:mb-gutter-xl"
        >
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm uppercase text-primary">
              {t.home.experiences.eyebrow}
            </span>
            <div data-gsap-morph="rule" className="h-px bg-primary w-16" aria-hidden="true" />
            <h2
              id="experiences-heading"
              className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface"
            >
              {t.home.experiences.headline}
            </h2>
          </div>
          <span className="font-mono text-mono-sm uppercase text-outline">
            {t.home.experiences.meta}
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
          {/* Experience 1: Bottle Configurator (7 cols, graphite) */}
          <article
            data-gsap-reveal
            data-gsap-stagger="0"
            className="lg:col-span-7 bg-graphite text-on-graphite border border-outline-variant p-gutter-lg md:p-gutter-xl flex flex-col justify-between gap-gutter-lg md:gap-gutter-xl"
          >
            <div className="flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between border-b border-graphite-elevated pb-gutter-sm">
                <span className="font-mono text-mono-sm uppercase text-celadon">
                  {t.home.experiences.card1Kicker}
                </span>
                <span className="font-mono text-mono-sm uppercase text-graphite-muted tabular-nums">
                  {t.home.experiences.card1Badge}
                </span>
              </div>
              <h3 className="font-headline text-title-md md:text-headline-md text-on-graphite">
                {t.home.experiences.card1Title}
              </h3>
              <p className="font-body text-body-md text-graphite-muted text-pretty max-w-prose">
                {t.home.experiences.card1Body}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md pt-gutter-md border-t border-graphite-elevated">
              <span className="font-mono text-mono-sm uppercase text-graphite-muted">
                {t.home.experiences.card1Spec}
              </span>
              <a
                href="/experience?mode=configurator"
                onClick={(e) => handleExperienceLink(e, 'configurator')}
                className="inline-flex items-center justify-center px-gutter-lg py-gutter-md bg-primary text-on-primary rounded-xs font-label text-label-lg uppercase tracking-wider whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-state-change ease-state-change hover:bg-celadon hover:text-on-celadon focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-celadon"
              >
                {t.home.experiences.card1Cta}
              </a>
            </div>
          </article>

          {/* Experience 2: Atelier Tour (5 cols, warm paper + photo) */}
          <article
            data-gsap-reveal
            data-gsap-stagger="1"
            className="lg:col-span-5 bg-surface-container-low border border-outline-variant flex flex-col justify-between"
          >
            <div className="overflow-hidden border-b border-outline-variant h-48 md:h-52">
              <div data-gsap-parallax className="w-full h-full">
                <ResilientImage
                  src={SILLAGE_IMAGES.atelierWorkbench}
                  alt={t.home.experiences.card2ImageAlt}
                  className="w-full h-full object-cover"
                  fallbackLabel={t.home.experiences.card2Title}
                />
              </div>
            </div>
            <div className="p-gutter-lg flex flex-col justify-between flex-1 gap-gutter-lg">
              <div className="flex flex-col gap-gutter-sm">
                <span className="font-mono text-mono-sm uppercase text-primary">
                  {t.home.experiences.card2Kicker}
                </span>
                <h3 className="font-headline text-title-md md:text-headline-md text-on-surface">
                  {t.home.experiences.card2Title}
                </h3>
                <p className="font-body text-body-md text-on-surface-variant text-pretty">
                  {t.home.experiences.card2Body}
                </p>
              </div>
              <div>
                <a
                  href="/experience?mode=tour"
                  onClick={(e) => handleExperienceLink(e, 'tour')}
                  className="w-full inline-flex items-center justify-center px-gutter-lg py-gutter-md bg-transparent text-on-surface border border-on-surface rounded-xs font-label text-label-lg uppercase tracking-wider whitespace-nowrap cursor-pointer transition-colors duration-state-change ease-state-change hover:bg-on-surface hover:text-surface focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  {t.home.experiences.card2Cta}
                </a>
              </div>
            </div>
          </article>
        </div>
      </section>
    </main>
  );
};
