import React from 'react';
import { useSillage } from '../store/SillageContext';

export const Footer: React.FC = () => {
  const { t, navigate } = useSillage();

  return (
    <footer className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg py-gutter-xl border-t border-outline-variant">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter-md md:gap-gutter-lg items-start">
        <div className="md:col-span-5 flex flex-col gap-gutter-xs">
          <span className="font-headline text-title-md md:text-headline-md uppercase text-on-surface">
            {t.meta.brand}
          </span>
          <span className="font-body text-body-md text-on-surface-variant">
            {t.meta.addressShort}
          </span>
        </div>

        <nav
          aria-label={t.nav.footerAria}
          className="md:col-span-4 flex items-center gap-gutter-xl pt-gutter-xs"
        >
          <a
            href="/"
            onClick={(e) => {
              if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                e.preventDefault();
                navigate('home');
              }
            }}
            className="font-mono text-mono-sm uppercase text-on-surface hover:text-primary cursor-pointer transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            {t.nav.home}
          </a>
          <a
            href="/experience?mode=configurator"
            onClick={(e) => {
              if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                e.preventDefault();
                navigate('experience', 'configurator');
              }
            }}
            className="font-mono text-mono-sm uppercase text-on-surface hover:text-primary cursor-pointer transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            {t.nav.experience}
          </a>
          <a
            href="/contact"
            onClick={(e) => {
              if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                e.preventDefault();
                navigate('contact');
              }
            }}
            className="font-mono text-mono-sm uppercase text-on-surface hover:text-primary cursor-pointer transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            {t.nav.contact}
          </a>
        </nav>

        <div className="md:col-span-3 flex flex-row md:flex-col items-center md:items-end justify-between gap-gutter-xs pt-gutter-sm md:pt-gutter-xs border-t md:border-t-0 border-outline-variant">
          <span className="font-mono text-mono-sm uppercase text-outline">
            {t.meta.footerTagline}
          </span>
          <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
            {t.meta.footerYear}
          </span>
        </div>
      </div>
    </footer>
  );
};
