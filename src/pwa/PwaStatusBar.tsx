import React from 'react';
import { RefreshCw, WifiOff, AlertTriangle } from 'lucide-react';
import { useSillage } from '../store/SillageContext';
import { usePwa } from './PwaContext';

export const PwaStatusBar: React.FC = () => {
  const { t, savedRecords } = useSillage();
  const {
    isOnline,
    needRefresh,
    quotaWarning,
    applyUpdate,
    dismissUpdate,
    dismissQuotaWarning,
  } = usePwa();

  if (isOnline && !needRefresh && !quotaWarning) {
    return null;
  }

  return (
    <aside
      aria-label={t.pwa.statusRegionAria}
      className="border-b border-outline-variant bg-surface-container-low"
    >
      <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg py-gutter-xs flex flex-col gap-gutter-xs">
        {/* Offline Mode & Saved IndexedDB Reassurance Banner */}
        {!isOnline && (
          <div
            role="status"
            aria-live="polite"
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-xs py-gutter-xs"
          >
            <div className="flex items-start sm:items-center gap-gutter-sm min-w-0">
              <WifiOff size={15} className="text-error shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
              <div className="flex flex-col sm:flex-row sm:items-baseline gap-gutter-xs min-w-0">
                <span className="font-mono text-mono-sm uppercase text-on-surface whitespace-nowrap">
                  {t.pwa.offlineBannerTitle}
                </span>
                <span className="font-body text-xs text-on-surface-variant">
                  {t.pwa.offlineBannerBody}
                </span>
              </div>
            </div>
            <span className="font-mono text-mono-sm uppercase text-primary tabular-nums whitespace-nowrap shrink-0">
              {savedRecords.length} {t.pwa.offlineVaultCountSuffix}
            </span>
          </div>
        )}

        {/* New Service Worker Version Available Prompt */}
        {needRefresh && (
          <div
            role="status"
            aria-live="polite"
            className="bg-graphite text-on-graphite border border-graphite-elevated px-gutter-sm md:px-gutter-md py-gutter-xs flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm rounded-xs"
          >
            <div className="flex items-start sm:items-center gap-gutter-sm min-w-0">
              <RefreshCw size={14} className="text-celadon shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
              <div className="flex flex-col sm:flex-row sm:items-baseline gap-gutter-xs min-w-0">
                <span className="font-mono text-mono-sm uppercase text-celadon whitespace-nowrap">
                  {t.pwa.updateBannerLabel}
                </span>
                <span className="font-body text-xs text-on-graphite">
                  {t.pwa.updateBannerText}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-gutter-xs shrink-0">
              <button
                type="button"
                onClick={() => void applyUpdate()}
                className="px-gutter-sm py-1 bg-celadon text-on-celadon rounded-xs font-mono text-mono-sm uppercase whitespace-nowrap cursor-pointer hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-celadon"
              >
                {t.pwa.updateReloadBtn}
              </button>
              <button
                type="button"
                onClick={dismissUpdate}
                className="px-gutter-sm py-1 border border-graphite-elevated text-graphite-muted rounded-xs font-mono text-mono-sm uppercase whitespace-nowrap cursor-pointer hover:text-on-graphite focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-celadon"
              >
                {t.pwa.updateDismissBtn}
              </button>
            </div>
          </div>
        )}

        {/* Service Worker Cache Quota Eviction Warning */}
        {quotaWarning && (
          <div
            role="alert"
            className="border border-error bg-surface px-gutter-sm md:px-gutter-md py-gutter-xs flex items-center justify-between gap-gutter-sm rounded-xs"
          >
            <div className="flex items-start sm:items-center gap-gutter-sm min-w-0">
              <AlertTriangle size={14} className="text-error shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
              <div className="flex flex-col sm:flex-row sm:items-baseline gap-gutter-xs min-w-0">
                <span className="font-mono text-mono-sm uppercase text-error whitespace-nowrap">
                  {t.pwa.quotaBannerLabel}
                </span>
                <span className="font-body text-xs text-on-surface-variant">
                  {t.pwa.quotaBannerText}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={dismissQuotaWarning}
              className="px-gutter-xs py-0.5 border border-outline-variant font-mono text-mono-sm uppercase text-on-surface hover:border-on-surface rounded-xs shrink-0 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              {t.pwa.quotaDismissBtn}
            </button>
          </div>
        )}
      </div>
    </aside>
  );
};
