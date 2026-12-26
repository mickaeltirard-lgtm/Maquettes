import React, { useRef } from 'react';
import { AtelierGuidePanel } from '../components/AtelierGuidePanel';
import { BottleConfigurator } from '../configurator/BottleConfigurator';
import { useSillage } from '../store/SillageContext';
import { AtelierTour } from '../tour/AtelierTour';
import type { ExperienceMode } from '../types/sillage';

const MODE_TABS: readonly ExperienceMode[] = ['configurator', 'tour'];

export const ExperiencePage: React.FC = () => {
  const { t, experienceMode, setExperienceMode } = useSillage();
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const handleTabKeyDown = (e: React.KeyboardEvent, idx: number) => {
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % MODE_TABS.length;
    else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + MODE_TABS.length) % MODE_TABS.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = MODE_TABS.length - 1;
    if (nextIdx !== null) {
      e.preventDefault();
      setExperienceMode(MODE_TABS[nextIdx]);
      tabRefs.current[nextIdx]?.focus();
    }
  };

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="max-w-7xl mx-auto md:px-gutter-lg md:py-gutter-xl focus:outline-none"
    >
      {/* Experience Mode Header */}
      <div className="px-gutter-md md:px-0 py-gutter-md md:py-0 md:pb-gutter-lg md:mb-gutter-xl border-b border-outline-variant grid grid-cols-1 md:grid-cols-12 gap-gutter-sm md:gap-gutter-lg items-end">
        <div className="md:col-span-6 flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm uppercase text-primary">
            {t.experience.eyebrow}
          </span>
          <h1 className="sr-only md:not-sr-only font-headline text-headline-lg text-on-surface">
            {t.experience.title}
          </h1>
        </div>

        <div
          className="md:col-span-6 grid grid-cols-2 md:flex items-center md:justify-end gap-gutter-xs md:gap-gutter-sm"
          role="tablist"
          aria-label={t.experience.tablistAria}
        >
          <button
            ref={(el) => {
              tabRefs.current[0] = el;
            }}
            id="experience-tab-configurator"
            type="button"
            role="tab"
            aria-selected={experienceMode === 'configurator'}
            aria-controls="experience-tabpanel"
            onClick={() => setExperienceMode('configurator')}
            onKeyDown={(e) => handleTabKeyDown(e, 0)}
            className={`px-gutter-md md:px-gutter-lg py-gutter-sm border font-mono text-mono-sm uppercase whitespace-nowrap cursor-pointer transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
              experienceMode === 'configurator'
                ? 'border-on-surface bg-on-surface text-surface'
                : 'border-outline-variant bg-transparent text-on-surface hover:border-on-surface'
            }`}
          >
            <span className="hidden md:inline">{t.experience.tabConfiguratorDesktop}</span>
            <span className="md:hidden">{t.experience.tabConfiguratorMobile}</span>
          </button>
          <button
            ref={(el) => {
              tabRefs.current[1] = el;
            }}
            id="experience-tab-tour"
            type="button"
            role="tab"
            aria-selected={experienceMode === 'tour'}
            aria-controls="experience-tabpanel"
            onClick={() => setExperienceMode('tour')}
            onKeyDown={(e) => handleTabKeyDown(e, 1)}
            className={`px-gutter-md md:px-gutter-lg py-gutter-sm border font-mono text-mono-sm uppercase whitespace-nowrap cursor-pointer transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
              experienceMode === 'tour'
                ? 'border-on-surface bg-on-surface text-surface'
                : 'border-outline-variant bg-transparent text-on-surface hover:border-on-surface'
            }`}
          >
            <span className="hidden md:inline">{t.experience.tabTourDesktop}</span>
            <span className="md:hidden">{t.experience.tabTourMobile}</span>
          </button>
        </div>
      </div>

      <div
        id="experience-tabpanel"
        role="tabpanel"
        aria-labelledby={
          experienceMode === 'configurator'
            ? 'experience-tab-configurator'
            : 'experience-tab-tour'
        }
      >
        {experienceMode === 'configurator' ? <BottleConfigurator /> : <AtelierTour />}
      </div>

      <AtelierGuidePanel />
    </main>
  );
};
