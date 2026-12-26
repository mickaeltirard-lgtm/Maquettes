import React from 'react';
import { useSillage } from '../store/SillageContext';

export const ContextualBanner: React.FC = () => {
  const {
    t,
    currentPage,
    experienceMode,
    preferences,
    setShowContextBanner,
  } = useSillage();

  const bannerContent =
    currentPage === 'home'
      ? t.contextBanners.home
      : currentPage === 'contact'
      ? t.contextBanners.contact
      : experienceMode === 'tour'
      ? t.contextBanners.tour
      : t.contextBanners.configurator;

  if (!preferences.showContextBanner) {
    return (
      <aside
        aria-label={t.nav.bannerAria}
        className="border-b border-outline-variant bg-surface-container-low"
      >
        <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg py-gutter-xs flex items-center justify-end">
          <button
            type="button"
            onClick={() => setShowContextBanner(true)}
            className="font-mono text-mono-sm uppercase text-outline hover:text-primary cursor-pointer transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            {t.contextBanners.showGuide}
          </button>
        </div>
      </aside>
    );
  }

  return (
    <aside
      aria-label={t.nav.bannerAria}
      className="border-b border-outline-variant bg-surface-container-low"
    >
      <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg py-gutter-xs md:py-gutter-sm flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-xs sm:gap-gutter-md">
        <div className="flex flex-col sm:flex-row sm:items-baseline gap-gutter-xs sm:gap-gutter-md min-w-0">
          <span className="font-mono text-mono-sm uppercase text-primary whitespace-nowrap shrink-0">
            {bannerContent.label}
          </span>
          <p className="font-body text-xs md:text-body-md text-on-surface-variant text-pretty">
            {bannerContent.text}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowContextBanner(false)}
          className="self-start sm:self-center font-mono text-mono-sm uppercase text-outline hover:text-on-surface whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          {t.contextBanners.dismiss}
        </button>
      </div>
    </aside>
  );
};
