import React, { useEffect, useState } from 'react';
import { Download, X } from 'lucide-react';
import { useSillage } from '../store/SillageContext';
import { usePwa } from './PwaContext';

export const PWAInstallButton: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { t } = useSillage();
  const { isInstallable, isInstalled, isIOS, installApp } = usePwa();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  useEffect(() => {
    if (!showIOSGuide) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowIOSGuide(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showIOSGuide]);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void installApp()}
        aria-label={t.pwa.installBtnAria}
        className={`inline-flex items-center gap-1.5 border border-primary bg-primary text-on-primary rounded-xs font-mono text-mono-sm uppercase whitespace-nowrap shrink-0 cursor-pointer hover:bg-on-surface hover:border-on-surface transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
          compact ? 'px-gutter-xs py-0.5 text-[10px]' : 'px-gutter-sm py-1'
        }`}
      >
        <Download size={12} aria-hidden="true" />
        <span>{t.pwa.installBtn}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={`inline-flex items-center gap-1.5 border border-outline-variant bg-surface-container-low text-on-surface rounded-xs font-mono text-mono-sm uppercase whitespace-nowrap shrink-0 cursor-pointer hover:border-on-surface transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
            compact ? 'px-gutter-xs py-0.5 text-[10px]' : 'px-gutter-sm py-1'
          }`}
        >
          <Download size={12} aria-hidden="true" />
          <span>{t.pwa.installIosBtn}</span>
        </button>

        {showIOSGuide && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-pwa-install-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-graphite/75 p-gutter-md"
          >
            <div className="w-full max-w-sm bg-surface border border-on-surface rounded-xs p-gutter-lg flex flex-col gap-gutter-md">
              <div className="flex items-start justify-between gap-gutter-sm border-b border-outline-variant pb-gutter-sm">
                <h2
                  id="ios-pwa-install-title"
                  className="font-headline text-title-md text-on-surface uppercase"
                >
                  {t.pwa.iosModalTitle}
                </h2>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label={t.pwa.iosModalClose}
                  className="p-1 text-on-surface-variant hover:text-on-surface cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  <X size={16} aria-hidden="true" />
                </button>
              </div>

              <div className="flex flex-col gap-gutter-xs font-body text-body-md text-on-surface-variant">
                <p>{t.pwa.iosModalStep1}</p>
                <p>{t.pwa.iosModalStep2}</p>
              </div>

              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full py-gutter-sm bg-on-surface text-surface rounded-xs font-mono text-mono-sm uppercase cursor-pointer hover:bg-primary transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                {t.pwa.iosModalClose}
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
