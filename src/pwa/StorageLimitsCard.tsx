import React from 'react';
import { HelpTooltip } from '../components/HelpTooltip';
import { useSillage } from '../store/SillageContext';
import { usePwa } from './PwaContext';

export const StorageLimitsCard: React.FC = () => {
  const { t, savedRecords } = useSillage();
  const { storageInfo, isOnline } = usePwa();

  const persistenceLabel =
    storageInfo.persisted === 'granted'
      ? t.pwa.storagePersistenceGranted
      : storageInfo.persisted === 'best-effort'
      ? t.pwa.storagePersistenceBestEffort
      : t.pwa.storagePersistenceUnknown;

  return (
    <section
      aria-labelledby="storage-limits-heading"
      className="bg-surface border border-outline-variant p-gutter-sm flex flex-col gap-gutter-xs rounded-xs"
    >
      <div className="flex items-center justify-between gap-gutter-xs border-b border-outline-variant pb-gutter-xs">
        <div className="flex items-center gap-gutter-xs">
          <h3
            id="storage-limits-heading"
            className="font-mono text-[11px] uppercase text-primary"
          >
            {t.pwa.storageTitle}
          </h3>
          <HelpTooltip
            text={t.tooltips.offlineStorage}
            triggerAriaLabel={t.tooltips.triggerAria}
            align="left"
          />
        </div>
        <span
          className={`font-mono text-[10px] uppercase tabular-nums ${
            isOnline ? 'text-on-surface-variant' : 'text-error'
          }`}
        >
          {isOnline ? t.pwa.statusOnline : t.pwa.statusOffline}
        </span>
      </div>

      {/* Live Storage & Saved Vault Metrics */}
      <dl className="grid grid-cols-2 gap-x-gutter-md gap-y-0.5 font-mono text-[11px]">
        <div className="flex justify-between gap-gutter-xs">
          <dt className="text-outline uppercase">{t.pwa.storagePersistenceLabel}</dt>
          <dd className="text-on-surface uppercase">{persistenceLabel}</dd>
        </div>
        <div className="flex justify-between gap-gutter-xs">
          <dt className="text-outline uppercase">{t.pwa.storageUsageLabel}</dt>
          <dd className="text-on-surface tabular-nums">
            {storageInfo.supported && storageInfo.usageMb !== null && storageInfo.quotaMb !== null
              ? `${storageInfo.usageMb} / ${storageInfo.quotaMb} MB`
              : t.pwa.storageQuotaUnavailable}
          </dd>
        </div>
        <div className="col-span-2 flex justify-between gap-gutter-xs border-t border-outline-variant pt-1 mt-0.5">
          <dt className="text-outline uppercase">{t.pwa.storageSavedSuffix}</dt>
          <dd className="text-primary font-medium tabular-nums">{savedRecords.length}</dd>
        </div>
      </dl>

      {/* Honest Platform-Specific Storage Caveats */}
      <p className="font-body text-[11px] leading-relaxed text-on-surface-variant border-t border-outline-variant pt-gutter-xs">
        {t.pwa.storageCacheNote}
      </p>
      <ul className="flex flex-col gap-1 font-body text-[11px] leading-snug text-on-surface-variant list-disc pl-4">
        <li>{t.pwa.storageLimitChromium}</li>
        <li>{t.pwa.storageLimitSafari}</li>
        <li>{t.pwa.storageLimitPrivate}</li>
      </ul>
    </section>
  );
};
