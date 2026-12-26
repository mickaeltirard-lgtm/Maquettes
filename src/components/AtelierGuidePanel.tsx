import React, { useId, useState } from 'react';
import { ChevronDown, Check, Copy, Play, RotateCcw } from 'lucide-react';
import { useSillage } from '../store/SillageContext';
import { HelpTooltip } from './HelpTooltip';

export const AtelierGuidePanel: React.FC = () => {
  const {
    t,
    preferences,
    setDetailMode,
    setExperienceMode,
    navigate,
  } = useSillage();

  const [openFaqIds, setOpenFaqIds] = useState<Record<string, boolean>>({
    webgl: true,
  });
  const [checkedSegments, setCheckedSegments] = useState<Record<string, boolean>>({});
  const [scriptStatus, setScriptStatus] = useState('');

  const sectionHeadingId = useId();
  const isDetailsMode = preferences.detailMode === 'details';

  const toggleFaq = (id: string) => {
    setOpenFaqIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleSegment = (id: string) => {
    setCheckedSegments((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const completedCount = t.guide.demoScript.segments.filter((s) => checkedSegments[s.id]).length;

  const handleJump = (target: 'home' | 'configurator' | 'tour' | 'contact') => {
    if (target === 'home' || target === 'contact') {
      navigate(target);
      return;
    }
    setExperienceMode(target);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleCopyScript = async () => {
    const compiled = [
      `${t.guide.demoScript.title} (${t.guide.demoScript.totalDuration})`,
      ...t.guide.demoScript.segments.map(
        (seg) => `[${seg.timeRange}] ${seg.title}\n${seg.cue}`
      ),
    ].join('\n\n');

    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(compiled);
        setScriptStatus(t.guide.demoScript.copiedStatus);
      }
    } catch {
      setScriptStatus('');
    }
  };

  return (
    <section
      id="atelier-guide"
      aria-labelledby={sectionHeadingId}
      className="mt-gutter-xl pt-gutter-xl pb-gutter-xl px-gutter-md md:px-0 border-t border-outline-variant flex flex-col gap-gutter-xl"
    >
      {/* Header Row */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-sm border-b border-outline-variant pb-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <div className="flex items-center gap-gutter-xs">
            <span className="font-label text-label-sm uppercase text-primary">
              {t.guide.eyebrow}
            </span>
            <HelpTooltip
              text={t.tooltips.faqAndDemo}
              triggerAriaLabel={t.tooltips.triggerAria}
              align="left"
            />
          </div>
          <h2
            id={sectionHeadingId}
            className="font-headline text-headline-lg-mobile md:text-headline-md text-on-surface"
          >
            {t.guide.title}
          </h2>
        </div>

        {!isDetailsMode && (
          <div className="flex flex-wrap items-center gap-gutter-sm bg-surface-container-low border border-outline-variant px-gutter-sm py-gutter-xs rounded-xs">
            <span className="font-body text-xs text-on-surface-variant">
              {t.guide.demoLockNote}
            </span>
            <button
              type="button"
              onClick={() => setDetailMode('details')}
              className="px-gutter-sm py-1 bg-on-surface text-surface rounded-xs font-mono text-mono-sm uppercase whitespace-nowrap cursor-pointer hover:bg-primary transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              {t.guide.demoLockBtn}
            </button>
          </div>
        )}
      </div>

      {/* Interactive Studio Tutorials & Accessible FAQ */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        {/* Tutorials (6 cols) */}
        <div className="lg:col-span-6 flex flex-col gap-gutter-md">
          <h3 className="font-mono text-mono-sm uppercase text-primary">
            {t.guide.tutorialsTitle}
          </h3>

          {/* Tutorial I: Configurator */}
          <article className="bg-surface-container-low border border-outline-variant p-gutter-md flex flex-col gap-gutter-sm rounded-xs">
            <div className="flex items-center justify-between gap-gutter-sm border-b border-outline-variant pb-gutter-xs">
              <h4 className="font-title text-title-md text-on-surface">
                {t.guide.tutorialConfigurator.title}
              </h4>
              <button
                type="button"
                onClick={() => handleJump('configurator')}
                className="px-gutter-sm py-1 border border-on-surface font-mono text-mono-sm uppercase text-on-surface hover:bg-on-surface hover:text-surface rounded-xs whitespace-nowrap cursor-pointer transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                {t.guide.tutorialConfigurator.actionLabel}
              </button>
            </div>
            <ol className="flex flex-col gap-gutter-xs font-body text-body-md text-on-surface-variant">
              {t.guide.tutorialConfigurator.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </article>

          {/* Tutorial II: Atelier Tour */}
          <article className="bg-surface-container-low border border-outline-variant p-gutter-md flex flex-col gap-gutter-sm rounded-xs">
            <div className="flex items-center justify-between gap-gutter-sm border-b border-outline-variant pb-gutter-xs">
              <h4 className="font-title text-title-md text-on-surface">
                {t.guide.tutorialTour.title}
              </h4>
              <button
                type="button"
                onClick={() => handleJump('tour')}
                className="px-gutter-sm py-1 border border-on-surface font-mono text-mono-sm uppercase text-on-surface hover:bg-on-surface hover:text-surface rounded-xs whitespace-nowrap cursor-pointer transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                {t.guide.tutorialTour.actionLabel}
              </button>
            </div>
            <ol className="flex flex-col gap-gutter-xs font-body text-body-md text-on-surface-variant">
              {t.guide.tutorialTour.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </article>
        </div>

        {/* Atelier FAQ Accordion (6 cols) */}
        <div className="lg:col-span-6 flex flex-col gap-gutter-md">
          <h3 className="font-mono text-mono-sm uppercase text-primary">
            {t.guide.faqTitle}
          </h3>

          <div className="flex flex-col divide-y divide-outline-variant border border-outline-variant bg-surface-container-low rounded-xs">
            {t.guide.faqItems.map((item) => {
              const isOpen = Boolean(openFaqIds[item.id]);
              const panelId = `faq-panel-${item.id}`;
              const triggerId = `faq-trigger-${item.id}`;
              return (
                <div key={item.id} className="flex flex-col">
                  <button
                    id={triggerId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => toggleFaq(item.id)}
                    className="w-full px-gutter-md py-gutter-md flex items-center justify-between gap-gutter-md text-left cursor-pointer hover:bg-surface transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-primary"
                  >
                    <span className="font-title text-title-md text-on-surface">
                      {item.question}
                    </span>
                    <ChevronDown
                      size={18}
                      aria-hidden="true"
                      className={`text-on-surface-variant shrink-0 transition-transform duration-state-change ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div
                      id={panelId}
                      role="region"
                      aria-labelledby={triggerId}
                      className="px-gutter-md pb-gutter-md font-body text-body-md text-on-surface-variant text-pretty"
                    >
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 3-Minute Prospect Demo Script (Strictly accessible in Details Mode) */}
      {isDetailsMode && (
        <section
          aria-labelledby="demo-script-heading"
          className="bg-graphite text-on-graphite border border-outline-variant p-gutter-md md:p-gutter-lg rounded-xs flex flex-col gap-gutter-md"
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-gutter-sm border-b border-graphite-elevated pb-gutter-sm">
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-gutter-sm">
                <h3
                  id="demo-script-heading"
                  className="font-headline text-title-md md:text-headline-md text-on-graphite"
                >
                  {t.guide.demoScript.title}
                </h3>
                <span className="px-gutter-xs py-0.5 bg-celadon text-on-celadon font-mono text-mono-sm uppercase rounded-xs tabular-nums whitespace-nowrap">
                  {t.guide.demoScript.totalDuration}
                </span>
              </div>
              <p className="font-body text-sm text-graphite-muted">
                {t.guide.demoScript.subtitle}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-gutter-xs">
              <span className="font-mono text-mono-sm uppercase text-celadon tabular-nums mr-gutter-xs">
                {t.guide.demoScript.completedPrefix} {completedCount}/{t.guide.demoScript.segments.length}
              </span>
              <button
                type="button"
                onClick={() => void handleCopyScript()}
                className="inline-flex items-center gap-1.5 px-gutter-sm py-1 bg-graphite-elevated border border-outline text-on-graphite font-mono text-mono-sm uppercase rounded-xs cursor-pointer hover:text-celadon hover:border-celadon focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-celadon"
              >
                <Copy size={12} aria-hidden="true" />
                {t.guide.demoScript.copyBtn}
              </button>
              <button
                type="button"
                onClick={() => {
                  setCheckedSegments({});
                  setScriptStatus('');
                }}
                className="inline-flex items-center gap-1.5 px-gutter-sm py-1 bg-graphite-elevated border border-graphite-elevated text-graphite-muted font-mono text-mono-sm uppercase rounded-xs cursor-pointer hover:text-on-graphite focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-celadon"
              >
                <RotateCcw size={12} aria-hidden="true" />
                {t.guide.demoScript.resetBtn}
              </button>
            </div>
          </div>

          {scriptStatus && (
            <div role="status" aria-live="polite" className="font-mono text-mono-sm text-celadon">
              {scriptStatus}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
            {t.guide.demoScript.segments.map((seg) => {
              const done = Boolean(checkedSegments[seg.id]);
              return (
                <article
                  key={seg.id}
                  className={`border p-gutter-md flex flex-col justify-between gap-gutter-sm rounded-xs ${
                    done
                      ? 'border-celadon bg-graphite-elevated'
                      : 'border-graphite-elevated bg-graphite'
                  }`}
                >
                  <div className="flex flex-col gap-gutter-xs">
                    <div className="flex items-center justify-between gap-gutter-xs">
                      <span className="font-mono text-mono-sm uppercase text-celadon tabular-nums">
                        {seg.timeRange}
                      </span>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={done}
                        onClick={() => toggleSegment(seg.id)}
                        className={`inline-flex items-center gap-1 px-gutter-xs py-0.5 border font-mono text-mono-sm uppercase rounded-xs cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-celadon ${
                          done
                            ? 'bg-celadon text-on-celadon border-celadon'
                            : 'bg-transparent text-graphite-muted border-outline hover:text-on-graphite'
                        }`}
                      >
                        <Check size={12} aria-hidden="true" />
                        {seg.timeRange}
                      </button>
                    </div>

                    <h4 className="font-title text-title-md text-on-graphite">
                      {seg.title}
                    </h4>
                    <p className="font-body text-sm text-graphite-muted leading-relaxed text-pretty">
                      {seg.cue}
                    </p>
                  </div>

                  <div className="pt-gutter-xs border-t border-graphite-elevated flex justify-end">
                    <button
                      type="button"
                      onClick={() => handleJump(seg.target)}
                      className="inline-flex items-center gap-1.5 px-gutter-sm py-1 bg-primary text-on-primary font-mono text-mono-sm uppercase rounded-xs cursor-pointer hover:bg-celadon hover:text-on-celadon transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-celadon"
                    >
                      <Play size={11} aria-hidden="true" />
                      {seg.actionLabel}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}
    </section>
  );
};
