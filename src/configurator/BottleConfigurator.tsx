import React, { useCallback, useId, useState } from 'react';
import { HelpTooltip } from '../components/HelpTooltip';
import { ResilientImage } from '../components/ResilientImage';
import { usePwa } from '../pwa/PwaContext';
import { StorageLimitsCard } from '../pwa/StorageLimitsCard';
import type { FallbackReason, SceneTelemetry } from '../scene/capabilities';
import { FlaconCanvas3D } from '../scene/FlaconCanvas3D';
import {
  calculateIndicativePrice,
  FRAGRANCE_SPECS,
  GLASS_OPTIONS,
  JUICE_OPTIONS,
  SILLAGE_IMAGES,
  STOPPER_OPTIONS,
  VOLUME_OPTIONS,
} from '../store/catalog';
import { useSillage } from '../store/SillageContext';

type ConfiguratorStageState = 'ready' | 'empty' | 'loading';

export const BottleConfigurator: React.FC = () => {
  const {
    t,
    flaconConfig,
    canUndo,
    canRedo,
    updateFlaconConfig,
    undoFlaconConfig,
    redoFlaconConfig,
    resetFlaconConfig,
    saveCurrentConfiguration,
    importFlaconJson,
    savedRecords,
    loadSavedRecord,
    deleteSavedRecord,
    preferences,
    setDetailMode,
  } = useSillage();
  const { isOnline } = usePwa();

  const [cfgStage, setCfgStage] = useState<ConfiguratorStageState>('ready');
  const [webglUnavailable, setWebglUnavailable] = useState(false);
  const [fallbackReason, setFallbackReason] = useState<FallbackReason | null>(null);
  const [telemetry, setTelemetry] = useState<SceneTelemetry | null>(null);
  const [statusMsg, setStatusMsg] = useState('');
  const [saveName, setSaveName] = useState('');
  const [showJsonPanel, setShowJsonPanel] = useState(false);
  const [jsonInput, setJsonInput] = useState('');
  const [jsonError, setJsonError] = useState('');
  const [turntable, setTurntable] = useState(false);
  const [resetViewSignal, setResetViewSignal] = useState(0);

  const fileInputId = useId();
  const isDetailsMode = preferences.detailMode === 'details';
  const totalPrice = calculateIndicativePrice(flaconConfig);
  const engravingDisplay =
    flaconConfig.engraving.trim().toUpperCase() || t.configurator.unengagedPlaceholder;
  const activeFragrance = t.fragrances[flaconConfig.fragranceId];

  const glassLabel = t.configurator.glassOptions[flaconConfig.glass].desktop;
  const stopperLabel = t.configurator.stopperOptions[flaconConfig.stopper].desktop;
  const juiceLabel = t.configurator.juiceOptions[flaconConfig.juice].desktop;

  const handleWebglUnavailable = useCallback((reason?: FallbackReason) => {
    setFallbackReason(reason ?? 'no-webgl');
    setWebglUnavailable(true);
  }, []);

  const buildExportJson = (): string => {
    const cleanName =
      saveName.trim() || flaconConfig.engraving.trim() || t.configurator.defaultSaveNamePrefix;
    return JSON.stringify(
      {
        maison: t.meta.brand,
        name: cleanName,
        schemaVersion: flaconConfig.schemaVersion,
        glass: flaconConfig.glass,
        stopper: flaconConfig.stopper,
        juice: flaconConfig.juice,
        engraving: flaconConfig.engraving,
        volumeMl: flaconConfig.volumeMl,
        fragranceId: flaconConfig.fragranceId,
        indicativeTotalEur: totalPrice,
      },
      null,
      2
    );
  };

  const handleSave = async () => {
    const resolvedName =
      saveName.trim() ||
      flaconConfig.engraving.trim() ||
      `${t.configurator.defaultSaveNamePrefix} · ${activeFragrance.tabMobile}`;
    await saveCurrentConfiguration(resolvedName);
    setStatusMsg(t.configurator.statusSaved);
  };

  const handleUndo = () => {
    if (undoFlaconConfig()) {
      setCfgStage('ready');
      setStatusMsg(t.configurator.statusUndone);
    }
  };

  const handleRedo = () => {
    if (redoFlaconConfig()) {
      setCfgStage('ready');
      setStatusMsg(t.configurator.statusRedone);
    }
  };

  const handleReset = () => {
    resetFlaconConfig();
    setCfgStage('ready');
    setJsonError('');
    setStatusMsg(t.configurator.statusReset);
  };

  const handleCopyJson = async () => {
    const json = buildExportJson();
    setJsonInput(json);
    setJsonError('');
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(json);
        setStatusMsg(t.configurator.statusExported);
        return;
      }
    } catch {
      // fallback opens panel with serialized JSON
    }
    setShowJsonPanel(true);
    setStatusMsg(t.configurator.statusExportFallback);
  };

  const handleDownloadJson = () => {
    const json = buildExportJson();
    setJsonInput(json);
    setJsonError('');
    const slug = (saveName.trim() || flaconConfig.engraving.trim() || 'flacon')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `sillage-${slug || 'flacon'}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setStatusMsg(t.configurator.statusExportDownloaded);
  };

  const applyImportedText = (rawText: string) => {
    const result = importFlaconJson(rawText);
    if (!result.ok) {
      const errorText =
        result.reason === 'syntax'
          ? t.configurator.importErrorSyntax
          : result.reason === 'engraving-length'
          ? t.configurator.importErrorEngravingLength
          : result.reason === 'unknown-option'
          ? t.configurator.importErrorUnknownOption
          : t.configurator.importErrorStructure;
      setJsonError(errorText);
      return;
    }

    if (result.name) {
      setSaveName(result.name);
    }
    setJsonError('');
    setCfgStage('ready');
    setStatusMsg(t.configurator.statusImported);
  };

  const handleJsonFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      setJsonInput(text);
      applyImportedText(text);
    };
    reader.onerror = () => {
      setJsonError(t.configurator.importErrorSyntax);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-0 lg:gap-gutter-lg items-stretch">
      {/* Left: 3D Flacon Stage (7 cols) */}
      <section
        aria-labelledby="cfg-stage-heading"
        className="lg:col-span-7 flex flex-col bg-graphite text-on-graphite border-b lg:border border-outline-variant lg:rounded-xs overflow-hidden"
      >
        <h2 id="cfg-stage-heading" className="sr-only">
          {t.fallbacks.stageHeadingSr}
        </h2>
        <div className="px-gutter-md py-gutter-xs md:py-gutter-sm border-b border-graphite-elevated flex items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm">
            <span className="font-mono text-mono-sm uppercase text-celadon">
              <span className="hidden md:inline">{t.configurator.stageTitleDesktop}</span>
              <span className="md:hidden">{t.configurator.stageTitleMobile}</span>
            </span>
            <HelpTooltip
              text={t.tooltips.workbench3d}
              triggerAriaLabel={t.tooltips.triggerAria}
              align="left"
              tone="dark"
            />
          </div>

          <div
            className="flex items-center gap-gutter-xs"
            role="group"
            aria-label={t.configurator.stageStatesAria}
          >
            {(
              [
                { id: 'ready', label: t.configurator.stateReady },
                { id: 'empty', label: t.configurator.stateEmpty },
                { id: 'loading', label: t.configurator.stateLoading },
              ] as const
            ).map((item) => {
              const active = cfgStage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setCfgStage(item.id)}
                  className={`px-gutter-xs md:px-gutter-sm py-gutter-xs font-mono text-mono-sm uppercase rounded-xs whitespace-nowrap cursor-pointer transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-celadon ${
                    active
                      ? 'bg-celadon text-on-celadon'
                      : 'bg-graphite-elevated text-on-graphite hover:text-celadon'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        <figure className="relative flex-1 min-h-72 md:min-h-[520px] flex items-center justify-center bg-graphite">
          <figcaption className="sr-only">
            {activeFragrance.title} ({activeFragrance.concentrationLine}). {flaconConfig.volumeMl} ml
            · {glassLabel} · {stopperLabel} · {juiceLabel} ·{' '}
            {t.configurator.engravingPreviewLabel}: {engravingDisplay} · € {totalPrice}.{' '}
            {t.fallbacks.viewportKeyboardHint}.
          </figcaption>
          {cfgStage === 'ready' && (
            <div className="w-full h-72 md:h-[520px] relative flex flex-col">
              <div className="flex-1 relative min-h-0">
                {!webglUnavailable ? (
                  <FlaconCanvas3D
                    reduceMotion={preferences.reduceMotion}
                    ariaLabel={t.fallbacks.viewportAria}
                    turntable={turntable}
                    resetViewSignal={resetViewSignal}
                    onTelemetry={setTelemetry}
                    onWebGLUnavailable={handleWebglUnavailable}
                  />
                ) : (
                  <div className="relative w-full h-full">
                    <ResilientImage
                      src={SILLAGE_IMAGES.heroFlaconGraphite}
                      alt={t.fallbacks.configuredFlaconAlt}
                      className="w-full h-full object-cover"
                      fallbackLabel={t.fallbacks.configuredFlaconLabel}
                    />
                    <div className="absolute top-gutter-sm md:top-gutter-md left-gutter-sm md:left-gutter-md right-gutter-sm md:right-gutter-md bg-graphite border border-outline px-gutter-sm md:px-gutter-md py-gutter-xs md:py-gutter-sm flex items-center justify-between gap-gutter-sm">
                      <span className="font-mono text-mono-sm uppercase text-on-graphite">
                        {fallbackReason === 'low-device'
                          ? t.configurator.fallbackLowDeviceBanner
                          : t.configurator.fallbackNoWebglBanner}
                      </span>
                      <span className="font-mono text-mono-sm uppercase text-celadon whitespace-nowrap shrink-0">
                        {t.configurator.fallbackStaticBadge}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {isDetailsMode && !webglUnavailable && telemetry && (
                <div className="pointer-events-none absolute top-gutter-sm left-gutter-sm bg-graphite border border-graphite-elevated px-gutter-sm py-gutter-xs flex items-center gap-gutter-sm">
                  <span className="font-mono text-mono-sm uppercase text-celadon tabular-nums">
                    {telemetry.fps} {t.configurator.telemetryFpsLabel}
                    {telemetry.idle ? ` · ${t.configurator.telemetryIdleLabel}` : ''}
                  </span>
                  <span className="font-mono text-mono-sm uppercase text-graphite-muted tabular-nums">
                    {telemetry.drawCalls} {t.configurator.telemetryCallsLabel}
                  </span>
                  <span className="hidden sm:inline font-mono text-mono-sm uppercase text-graphite-muted tabular-nums">
                    {telemetry.geometries}
                    {t.configurator.telemetryGeoShort}/{telemetry.textures}
                    {t.configurator.telemetryTexShort}
                  </span>
                </div>
              )}

              {isDetailsMode && !webglUnavailable && (
                <div className="absolute top-gutter-sm right-gutter-sm flex items-center gap-gutter-xs">
                  <button
                    type="button"
                    onClick={() => setTurntable((prev) => !prev)}
                    aria-pressed={turntable}
                    className={`px-gutter-sm py-gutter-xs border font-mono text-mono-sm uppercase rounded-xs cursor-pointer transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-celadon ${
                      turntable
                        ? 'bg-celadon text-on-celadon border-celadon'
                        : 'bg-graphite text-on-graphite border-graphite-elevated'
                    }`}
                  >
                    {t.configurator.autoRotateLabel}
                  </button>
                  <button
                    type="button"
                    onClick={() => setResetViewSignal((n) => n + 1)}
                    className="px-gutter-sm py-gutter-xs bg-graphite text-on-graphite border border-graphite-elevated font-mono text-mono-sm uppercase rounded-xs cursor-pointer hover:text-celadon focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-celadon"
                  >
                    {t.configurator.cameraResetBtn}
                  </button>
                </div>
              )}

              {/* Engraving Preview & Live Spec Overlay */}
              <div className="md:absolute md:bottom-gutter-md md:left-gutter-md md:right-gutter-md bg-graphite border-t md:border border-graphite-elevated px-gutter-md py-gutter-xs md:py-gutter-sm flex items-center justify-between gap-gutter-md">
                <div className="flex flex-col min-w-0">
                  <span className="hidden md:block font-mono text-mono-sm uppercase text-graphite-muted">
                    {t.configurator.engravingPreviewLabel}
                  </span>
                  <span className="font-mono md:font-title text-mono-md md:text-title-md text-on-graphite uppercase truncate">
                    {engravingDisplay}
                  </span>
                </div>
                <span className="font-mono text-mono-sm uppercase text-celadon tabular-nums whitespace-nowrap shrink-0">
                  <span className="hidden md:inline">
                    {glassLabel} · {stopperLabel} · {juiceLabel}
                  </span>
                  <span className="md:hidden">
                    {flaconConfig.volumeMl} {t.configurator.volumeUnit}
                  </span>
                </span>
              </div>
            </div>
          )}

          {cfgStage === 'empty' && (
            <div
              role="status"
              aria-live="polite"
              className="w-full h-72 md:h-[520px] flex flex-col items-center justify-center gap-gutter-md p-gutter-xl text-center"
            >
              <svg
                width="64"
                height="112"
                viewBox="0 0 72 128"
                fill="none"
                aria-hidden="true"
                className="text-graphite-muted"
              >
                <rect
                  x="24"
                  y="6"
                  width="24"
                  height="22"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeDasharray="3 3"
                />
                <path
                  d="M14 44 C14 40 20 38 36 38 C52 38 58 40 58 44 L60 116 C60 119 57 122 54 122 L18 122 C15 122 12 119 12 116 Z"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeDasharray="3 3"
                />
              </svg>
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-title text-title-md text-on-graphite">
                  {t.configurator.emptyTitle}
                </span>
                <span className="font-mono text-mono-sm uppercase text-graphite-muted">
                  {t.configurator.emptyBody}
                </span>
              </div>
              <button
                type="button"
                onClick={handleReset}
                className="px-gutter-md py-gutter-xs bg-celadon text-on-celadon rounded-xs font-mono text-mono-sm uppercase cursor-pointer hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-celadon"
              >
                {t.configurator.emptyActionBtn}
              </button>
            </div>
          )}

          {cfgStage === 'loading' && (
            <div
              role="status"
              aria-live="polite"
              className="w-full h-72 md:h-[520px] flex flex-col items-center justify-center gap-gutter-md p-gutter-xl"
            >
              <div className="w-56 md:w-64 flex flex-col gap-gutter-xs">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-mono-sm uppercase text-on-graphite">
                    {t.configurator.loadingLabel}
                  </span>
                  <span className="font-mono text-mono-sm text-celadon tabular-nums">
                    {t.configurator.loadingPercent}
                  </span>
                </div>
                <div className="w-full h-1 bg-graphite-elevated overflow-hidden">
                  <div className="h-full w-2/3 bg-primary" />
                </div>
              </div>
            </div>
          )}
        </figure>
      </section>

      {/* Right: Accessible HTML Form Options Panel / Mobile Bottom Drawer (5 cols) */}
      <aside
        aria-labelledby="cfg-options-heading"
        className="lg:col-span-5 bg-surface-container-low border-t-2 lg:border-t border-on-surface lg:border lg:border-outline-variant px-gutter-md py-gutter-lg md:p-gutter-lg flex flex-col justify-between gap-gutter-md"
      >
        <h2 id="cfg-options-heading" className="sr-only">
          {t.fallbacks.optionsHeadingSr}
        </h2>

        {/* Essential / Details Mode Bar */}
        <div className="flex items-center justify-between border-b border-outline-variant pb-gutter-sm gap-gutter-sm">
          <div className="flex items-center gap-gutter-xs">
            <span className="font-mono text-mono-sm uppercase text-primary">
              <span className="lg:hidden">{t.configurator.drawerHeaderMobile}</span>
              <span className="hidden lg:inline">{t.experience.modeSwitcherLabel}</span>
            </span>
            <HelpTooltip
              text={t.tooltips.detailMode}
              triggerAriaLabel={t.tooltips.triggerAria}
              align="left"
            />
          </div>

          <div className="flex items-center gap-gutter-sm">
            <span className="lg:hidden font-title text-title-md text-on-surface tabular-nums">
              {t.configurator.currencySymbol} {totalPrice}
            </span>
            <div
              className="inline-flex border border-outline-variant bg-surface rounded-xs p-0.5"
              role="group"
              aria-label={t.experience.modeSwitcherLabel}
            >
              <button
                type="button"
                aria-pressed={!isDetailsMode}
                onClick={() => setDetailMode('essential')}
                className={`px-gutter-sm py-0.5 font-mono text-mono-sm uppercase rounded-xs cursor-pointer transition-colors duration-state-change ease-state-change ${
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
                className={`px-gutter-sm py-0.5 font-mono text-mono-sm uppercase rounded-xs cursor-pointer transition-colors duration-state-change ease-state-change ${
                  isDetailsMode
                    ? 'bg-on-surface text-surface'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {t.experience.modeDetails}
              </button>
            </div>
          </div>
        </div>

        {/* Pure HTML Form Controls usable independently of 3D */}
        <form onSubmit={(e) => e.preventDefault()} className="flex flex-col gap-gutter-md">
          {/* Option 1: Glass (4 native radio choices) */}
          <fieldset className="flex flex-col gap-gutter-xs pb-gutter-sm border-b border-outline-variant">
            <div className="flex items-center justify-between gap-gutter-xs mb-gutter-xs">
              <legend className="font-mono text-mono-sm uppercase text-outline">
                {t.configurator.glassLabel}
              </legend>
              <HelpTooltip
                text={t.tooltips.glassVessel}
                triggerAriaLabel={t.tooltips.triggerAria}
                align="right"
              />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-xs">
              {GLASS_OPTIONS.map((opt) => {
                const active = flaconConfig.glass === opt.value;
                const copy = t.configurator.glassOptions[opt.value];
                return (
                  <label
                    key={opt.value}
                    className={`relative flex items-center justify-center py-gutter-xs md:py-gutter-sm px-gutter-xs border font-mono text-mono-sm uppercase text-center cursor-pointer transition-colors duration-state-change ease-state-change focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-primary ${
                      active
                        ? 'border-on-surface bg-on-surface text-surface'
                        : 'border-outline-variant bg-surface text-on-surface hover:border-on-surface'
                    }`}
                  >
                    <input
                      type="radio"
                      name="flacon-glass"
                      value={opt.value}
                      checked={active}
                      onChange={() => {
                        setCfgStage('ready');
                        setStatusMsg('');
                        updateFlaconConfig({ glass: opt.value });
                      }}
                      className="sr-only"
                    />
                    <span className="hidden md:inline">{copy.desktop}</span>
                    <span className="md:hidden">{copy.mobile}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          {/* Option 2: Stopper (4 native radio choices) */}
          <fieldset className="flex flex-col gap-gutter-xs pb-gutter-sm border-b border-outline-variant">
            <div className="flex items-center justify-between gap-gutter-xs mb-gutter-xs">
              <legend className="font-mono text-mono-sm uppercase text-outline">
                {t.configurator.stopperLabel}
              </legend>
              <HelpTooltip
                text={t.tooltips.stopperMaterial}
                triggerAriaLabel={t.tooltips.triggerAria}
                align="right"
              />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-xs">
              {STOPPER_OPTIONS.map((opt) => {
                const active = flaconConfig.stopper === opt.value;
                const copy = t.configurator.stopperOptions[opt.value];
                return (
                  <label
                    key={opt.value}
                    className={`relative flex items-center justify-center py-gutter-xs md:py-gutter-sm px-gutter-xs border font-mono text-mono-sm uppercase text-center cursor-pointer transition-colors duration-state-change ease-state-change focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-primary ${
                      active
                        ? 'border-on-surface bg-on-surface text-surface'
                        : 'border-outline-variant bg-surface text-on-surface hover:border-on-surface'
                    }`}
                  >
                    <input
                      type="radio"
                      name="flacon-stopper"
                      value={opt.value}
                      checked={active}
                      onChange={() => {
                        setCfgStage('ready');
                        setStatusMsg('');
                        updateFlaconConfig({ stopper: opt.value });
                      }}
                      className="sr-only"
                    />
                    <span className="hidden md:inline">{copy.desktop}</span>
                    <span className="md:hidden">{copy.mobile}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          {/* Option 3: Juice Tint (native radio choices) */}
          <fieldset className="flex flex-col gap-gutter-xs pb-gutter-sm border-b border-outline-variant">
            <div className="flex items-center justify-between gap-gutter-xs mb-gutter-xs">
              <legend className="font-mono text-mono-sm uppercase text-outline">
                {t.configurator.juiceLabel}
              </legend>
              <HelpTooltip
                text={t.tooltips.juiceTint}
                triggerAriaLabel={t.tooltips.triggerAria}
                align="right"
              />
            </div>
            <div className="grid grid-cols-3 gap-gutter-xs">
              {JUICE_OPTIONS.map((opt) => {
                const active = flaconConfig.juice === opt.value;
                const copy = t.configurator.juiceOptions[opt.value];
                return (
                  <label
                    key={opt.value}
                    className={`relative flex items-center justify-center py-gutter-xs md:py-gutter-sm px-gutter-xs border font-mono text-mono-sm uppercase text-center cursor-pointer transition-colors duration-state-change ease-state-change focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-primary ${
                      active
                        ? 'border-on-surface bg-on-surface text-surface'
                        : 'border-outline-variant bg-surface text-on-surface hover:border-on-surface'
                    }`}
                  >
                    <input
                      type="radio"
                      name="flacon-juice"
                      value={opt.value}
                      checked={active}
                      onChange={() => {
                        setCfgStage('ready');
                        setStatusMsg('');
                        updateFlaconConfig({ juice: opt.value });
                      }}
                      className="sr-only"
                    />
                    <span className="hidden md:inline">{copy.desktop}</span>
                    <span className="md:hidden">{copy.mobile}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          {/* Option 4: Engraving */}
          <div className="flex flex-col gap-gutter-xs">
            <div className="flex items-center justify-between gap-gutter-xs">
              <div className="flex items-center gap-gutter-xs">
                <label
                  htmlFor="engraving-input"
                  className="font-mono text-mono-sm uppercase text-outline"
                >
                  {t.configurator.engravingLabel}
                </label>
                <HelpTooltip
                  text={t.tooltips.labelEngraving}
                  triggerAriaLabel={t.tooltips.triggerAria}
                  align="left"
                />
              </div>
              <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                {flaconConfig.engraving.length} / 18
              </span>
            </div>
            <input
              id="engraving-input"
              type="text"
              maxLength={18}
              value={flaconConfig.engraving}
              onChange={(e) => {
                setCfgStage('ready');
                setStatusMsg('');
                updateFlaconConfig({ engraving: e.target.value });
              }}
              placeholder={t.configurator.engravingPlaceholder}
              className="w-full px-gutter-sm md:px-gutter-md py-gutter-xs md:py-gutter-sm bg-surface border border-outline-variant rounded-xs font-mono text-mono-md text-on-surface uppercase focus:border-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            />
          </div>

          {/* Details Mode Extra Controls: Volume, Accord, Saved Archival Records */}
          {isDetailsMode && (
            <>
              <fieldset className="flex flex-col gap-gutter-xs pt-gutter-sm border-t border-outline-variant">
                <legend className="font-mono text-mono-sm uppercase text-outline mb-gutter-xs">
                  {t.configurator.volumeLabel}
                </legend>
                <div className="grid grid-cols-3 gap-gutter-xs">
                  {VOLUME_OPTIONS.map((opt) => {
                    const active = flaconConfig.volumeMl === opt.value;
                    const labelKey = String(opt.value) as '50' | '100' | '250';
                    return (
                      <label
                        key={opt.value}
                        className={`relative flex items-center justify-center py-gutter-xs px-gutter-xs border font-mono text-mono-sm uppercase tabular-nums cursor-pointer transition-colors duration-state-change ease-state-change focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-primary ${
                          active
                            ? 'border-on-surface bg-on-surface text-surface'
                            : 'border-outline-variant bg-surface text-on-surface hover:border-on-surface'
                        }`}
                      >
                        <input
                          type="radio"
                          name="flacon-volume"
                          value={opt.value}
                          checked={active}
                          onChange={() => {
                            setCfgStage('ready');
                            setStatusMsg('');
                            updateFlaconConfig({ volumeMl: opt.value });
                          }}
                          className="sr-only"
                        />
                        {t.configurator.volumeOptions[labelKey]}
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              <fieldset className="flex flex-col gap-gutter-xs pt-gutter-sm border-t border-outline-variant">
                <legend className="font-mono text-mono-sm uppercase text-outline mb-gutter-xs">
                  {t.configurator.fragranceLabel}
                </legend>
                <div className="grid grid-cols-3 gap-gutter-xs">
                  {FRAGRANCE_SPECS.map((spec) => {
                    const active = flaconConfig.fragranceId === spec.id;
                    return (
                      <label
                        key={spec.id}
                        className={`relative flex items-center justify-center py-gutter-xs px-gutter-xs border font-mono text-mono-sm uppercase text-center cursor-pointer transition-colors duration-state-change ease-state-change focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-primary ${
                          active
                            ? 'border-on-surface bg-on-surface text-surface'
                            : 'border-outline-variant bg-surface text-on-surface hover:border-on-surface'
                        }`}
                      >
                        <input
                          type="radio"
                          name="flacon-fragrance"
                          value={spec.id}
                          checked={active}
                          onChange={() => {
                            setCfgStage('ready');
                            setStatusMsg('');
                            updateFlaconConfig({ fragranceId: spec.id });
                          }}
                          className="sr-only"
                        />
                        {t.fragrances[spec.id].tabMobile}
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              <div className="flex flex-col gap-gutter-xs pt-gutter-sm border-t border-outline-variant">
                <h3 className="font-mono text-mono-sm uppercase text-outline">
                  {t.configurator.savedDraftsTitle}
                </h3>
                {savedRecords.length === 0 ? (
                  <p className="border border-dashed border-outline-variant bg-surface p-gutter-sm font-body text-xs text-on-surface-variant rounded-xs">
                    {t.configurator.savedDraftsEmpty}
                  </p>
                ) : (
                  <div className="flex flex-col divide-y divide-outline-variant border border-outline-variant bg-surface max-h-36 overflow-y-auto">
                    {savedRecords.map((rec) => {
                      const recGlass = t.configurator.glassOptions[rec.config.glass].mobile;
                      const recStopper = t.configurator.stopperOptions[rec.config.stopper].mobile;
                      return (
                        <div
                          key={rec.id}
                          className="px-gutter-sm py-gutter-xs flex items-center justify-between gap-gutter-sm"
                        >
                          <div className="flex flex-col min-w-0">
                            <span className="font-mono text-mono-sm uppercase text-on-surface truncate">
                              {rec.name}
                            </span>
                            <span className="font-mono text-[10px] text-outline tabular-nums">
                              {rec.config.volumeMl} {t.configurator.volumeUnit} · {recGlass} ·{' '}
                              {recStopper} · {t.configurator.currencySymbol}{' '}
                              {rec.indicativeTotalEur}
                            </span>
                          </div>
                          <div className="flex items-center gap-gutter-xs shrink-0">
                            <button
                              type="button"
                              onClick={() => {
                                loadSavedRecord(rec);
                                setSaveName(rec.name);
                                setCfgStage('ready');
                                setStatusMsg(t.configurator.statusLoadedDraft);
                              }}
                              className="px-gutter-xs py-0.5 border border-on-surface font-mono text-[10px] uppercase text-on-surface hover:bg-on-surface hover:text-surface cursor-pointer"
                            >
                              {t.configurator.savedDraftLoad}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                void deleteSavedRecord(rec.id);
                                setStatusMsg(t.configurator.statusDeletedDraft);
                              }}
                              className="px-gutter-xs py-0.5 border border-outline-variant font-mono text-[10px] uppercase text-outline hover:text-error hover:border-error cursor-pointer"
                            >
                              {t.configurator.savedDraftDelete}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <StorageLimitsCard />
            </>
          )}

          {!isDetailsMode && !isOnline && <StorageLimitsCard />}

          {/* Specification Summary & Indicative Price */}
          <div className="bg-surface border border-outline-variant p-gutter-sm flex flex-col gap-gutter-xs">
            <div className="flex items-center justify-between border-b border-outline-variant pb-gutter-xs">
              <span className="font-mono text-[11px] uppercase text-primary">
                {t.configurator.summaryTitle}
              </span>
              <span className="font-mono text-[11px] uppercase text-outline tabular-nums">
                {flaconConfig.volumeMl} {t.configurator.volumeUnit}
              </span>
            </div>
            <dl className="grid grid-cols-2 gap-x-gutter-md gap-y-0.5 font-mono text-[11px]">
              <div className="flex justify-between gap-gutter-xs">
                <dt className="text-outline uppercase">{t.configurator.summaryAccordLabel}</dt>
                <dd className="text-on-surface truncate">{activeFragrance.tabMobile}</dd>
              </div>
              <div className="flex justify-between gap-gutter-xs">
                <dt className="text-outline uppercase">{t.configurator.summaryVesselLabel}</dt>
                <dd className="text-on-surface truncate">{glassLabel}</dd>
              </div>
              <div className="flex justify-between gap-gutter-xs">
                <dt className="text-outline uppercase">{t.configurator.summaryStopperLabel}</dt>
                <dd className="text-on-surface truncate">{stopperLabel}</dd>
              </div>
              <div className="flex justify-between gap-gutter-xs">
                <dt className="text-outline uppercase">{t.configurator.summaryJuiceLabel}</dt>
                <dd className="text-on-surface truncate">{juiceLabel}</dd>
              </div>
              <div className="col-span-2 flex justify-between gap-gutter-xs border-t border-outline-variant pt-1 mt-0.5">
                <dt className="text-outline uppercase">{t.configurator.summaryEngravingLabel}</dt>
                <dd className="text-on-surface uppercase truncate">{engravingDisplay}</dd>
              </div>
            </dl>
          </div>
        </form>

        {/* Indicative Price, History Controls, Named Save, Export / Import JSON */}
        <div className="flex flex-col gap-gutter-sm pt-gutter-sm border-t border-outline-variant">
          <div className="flex items-baseline justify-between gap-gutter-sm">
            <div className="flex flex-col min-h-5">
              <span className="hidden lg:inline font-mono text-mono-sm uppercase text-outline tabular-nums">
                {t.configurator.totalLabel} ({flaconConfig.volumeMl} {t.configurator.volumeUnit})
              </span>
              <span
                role="status"
                aria-live="polite"
                className="font-mono text-mono-sm text-primary min-h-4"
              >
                {statusMsg}
              </span>
            </div>
            <span className="hidden lg:inline font-headline text-headline-md text-on-surface tabular-nums">
              {t.configurator.currencySymbol} {totalPrice}
            </span>
          </div>

          {/* Named Save Field */}
          <div className="flex flex-col gap-gutter-xs">
            <label
              htmlFor="config-save-name"
              className="font-mono text-[11px] uppercase text-outline"
            >
              {t.configurator.saveNameLabel}
            </label>
            <input
              id="config-save-name"
              type="text"
              maxLength={40}
              value={saveName}
              onChange={(e) => setSaveName(e.target.value)}
              placeholder={t.configurator.saveNamePlaceholder}
              className="w-full px-gutter-sm py-gutter-xs bg-surface border border-outline-variant rounded-xs font-mono text-mono-sm text-on-surface focus:border-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            />
          </div>

          {/* History + Reset Row */}
          <div className="grid grid-cols-3 gap-gutter-xs">
            <button
              type="button"
              disabled={!canUndo}
              onClick={handleUndo}
              className="py-gutter-xs md:py-gutter-sm bg-transparent text-on-surface border border-outline-variant rounded-xs font-mono text-mono-sm uppercase cursor-pointer hover:border-on-surface disabled:opacity-40 disabled:cursor-not-allowed transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              {t.configurator.btnUndo}
            </button>
            <button
              type="button"
              disabled={!canRedo}
              onClick={handleRedo}
              className="py-gutter-xs md:py-gutter-sm bg-transparent text-on-surface border border-outline-variant rounded-xs font-mono text-mono-sm uppercase cursor-pointer hover:border-on-surface disabled:opacity-40 disabled:cursor-not-allowed transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              {t.configurator.btnRedo}
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="py-gutter-xs md:py-gutter-sm bg-transparent text-on-surface border border-on-surface rounded-xs font-mono text-mono-sm uppercase cursor-pointer hover:bg-surface transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              {t.configurator.btnReset}
            </button>
          </div>

          {/* Primary Save + JSON Exchange Row */}
          <div className="grid grid-cols-2 gap-gutter-xs">
            <button
              type="button"
              onClick={() => void handleSave()}
              className="py-gutter-sm md:py-gutter-md bg-primary text-on-primary rounded-xs font-label text-label-lg uppercase tracking-wider cursor-pointer hover:bg-on-surface transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              {t.configurator.btnSave}
            </button>
            <button
              type="button"
              aria-expanded={showJsonPanel}
              onClick={() => {
                setShowJsonPanel((prev) => {
                  const nextOpen = !prev;
                  if (nextOpen && !jsonInput.trim()) {
                    setJsonInput(buildExportJson());
                  }
                  return nextOpen;
                });
              }}
              className="py-gutter-sm md:py-gutter-md bg-transparent text-on-surface border border-outline-variant rounded-xs font-label text-label-lg uppercase tracking-wider cursor-pointer hover:border-on-surface transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              {t.configurator.btnToggleJson}
            </button>
          </div>

          {/* Validated JSON Export & Import Drawer */}
          {showJsonPanel && (
            <div className="bg-surface border border-outline-variant p-gutter-sm flex flex-col gap-gutter-xs">
              <div className="flex items-center justify-between gap-gutter-xs">
                <span className="font-mono text-[11px] uppercase text-primary">
                  {t.configurator.jsonPanelTitle}
                </span>
                <div className="flex items-center gap-gutter-xs">
                  <button
                    type="button"
                    onClick={() => void handleCopyJson()}
                    className="px-gutter-xs py-0.5 border border-outline-variant font-mono text-[10px] uppercase text-on-surface hover:border-on-surface cursor-pointer"
                  >
                    {t.configurator.btnCopyJson}
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadJson}
                    className="px-gutter-xs py-0.5 border border-on-surface font-mono text-[10px] uppercase text-on-surface hover:bg-on-surface hover:text-surface cursor-pointer"
                  >
                    {t.configurator.btnDownloadJson}
                  </button>
                </div>
              </div>

              <label
                htmlFor="json-exchange-textarea"
                className="font-mono text-[10px] uppercase text-outline"
              >
                {t.configurator.jsonTextareaLabel}
              </label>
              <textarea
                id="json-exchange-textarea"
                rows={4}
                value={jsonInput}
                onChange={(e) => {
                  setJsonInput(e.target.value);
                  if (jsonError) setJsonError('');
                }}
                placeholder={t.configurator.jsonTextareaPlaceholder}
                className="w-full px-gutter-sm py-gutter-xs bg-surface-container-low border border-outline-variant rounded-xs font-mono text-[11px] text-on-surface focus:border-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              />

              {jsonError && (
                <p role="alert" className="font-mono text-[11px] text-error">
                  {jsonError}
                </p>
              )}

              <div className="grid grid-cols-2 gap-gutter-xs">
                <button
                  type="button"
                  onClick={() => applyImportedText(jsonInput)}
                  className="py-gutter-xs bg-on-surface text-surface rounded-xs font-mono text-mono-sm uppercase cursor-pointer hover:bg-primary transition-colors duration-state-change ease-state-change"
                >
                  {t.configurator.btnImportJson}
                </button>
                <label
                  htmlFor={fileInputId}
                  className="py-gutter-xs border border-outline-variant bg-transparent text-on-surface rounded-xs font-mono text-mono-sm uppercase text-center cursor-pointer hover:border-on-surface"
                >
                  {t.configurator.btnImportFile}
                  <input
                    id={fileInputId}
                    type="file"
                    accept=".json,application/json"
                    onChange={handleJsonFileUpload}
                    className="sr-only"
                  />
                </label>
              </div>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
};
