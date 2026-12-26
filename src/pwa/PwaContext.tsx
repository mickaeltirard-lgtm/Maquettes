import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { registerSW } from 'virtual:pwa-register';
import { useSillage } from '../store/SillageContext';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export type StoragePersistenceStatus = 'granted' | 'best-effort' | 'unknown';

export interface StorageEstimateInfo {
  supported: boolean;
  usageMb: number | null;
  quotaMb: number | null;
  percentUsed: number | null;
  persisted: StoragePersistenceStatus;
}

interface PwaContextValue {
  isOnline: boolean;
  isInstallable: boolean;
  isInstalled: boolean;
  isIOS: boolean;
  needRefresh: boolean;
  offlineReady: boolean;
  quotaWarning: boolean;
  storageInfo: StorageEstimateInfo;
  installApp: () => Promise<boolean>;
  applyUpdate: () => Promise<void>;
  dismissUpdate: () => void;
  dismissQuotaWarning: () => void;
  refreshStorageInfo: () => Promise<void>;
}

const DEFAULT_STORAGE_INFO: StorageEstimateInfo = {
  supported: false,
  usageMb: null,
  quotaMb: null,
  percentUsed: null,
  persisted: 'unknown',
};

const PwaContext = createContext<PwaContextValue | null>(null);

export const PwaProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { savedRecords } = useSillage();

  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState<boolean>(false);
  const [isIOS, setIsIOS] = useState<boolean>(false);
  const [needRefresh, setNeedRefresh] = useState<boolean>(false);
  const [offlineReady, setOfflineReady] = useState<boolean>(false);
  const [quotaWarning, setQuotaWarning] = useState<boolean>(false);
  const [storageInfo, setStorageInfo] = useState<StorageEstimateInfo>(DEFAULT_STORAGE_INFO);

  const updateSwFnRef = useRef<((reloadPage?: boolean) => Promise<void>) | null>(null);

  const refreshStorageInfo = useCallback(async () => {
    if (typeof navigator === 'undefined' || !navigator.storage?.estimate) {
      setStorageInfo(DEFAULT_STORAGE_INFO);
      return;
    }

    try {
      const estimate = await navigator.storage.estimate();
      let persisted: StoragePersistenceStatus = 'unknown';
      if (typeof navigator.storage.persisted === 'function') {
        const isPersisted = await navigator.storage.persisted();
        persisted = isPersisted ? 'granted' : 'best-effort';
      }

      const usageBytes = typeof estimate.usage === 'number' ? estimate.usage : null;
      const quotaBytes = typeof estimate.quota === 'number' ? estimate.quota : null;
      const usageMb =
        usageBytes !== null ? Math.round((usageBytes / (1024 * 1024)) * 100) / 100 : null;
      const quotaMb =
        quotaBytes !== null ? Math.round((quotaBytes / (1024 * 1024)) * 10) / 10 : null;
      const percentUsed =
        usageBytes !== null && quotaBytes !== null && quotaBytes > 0
          ? Math.min(100, Math.round((usageBytes / quotaBytes) * 1000) / 10)
          : null;

      setStorageInfo({
        supported: true,
        usageMb,
        quotaMb,
        percentUsed,
        persisted,
      });
    } catch {
      setStorageInfo(DEFAULT_STORAGE_INFO);
    }
  }, []);

  // Online / Offline connectivity listeners
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      void refreshStorageInfo();
    };
    const handleOffline = () => {
      setIsOnline(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [refreshStorageInfo]);

  // Installability & standalone detection
  useEffect(() => {
    const mediaQuery = window.matchMedia('(display-mode: standalone)');
    const checkStandalone = () => {
      const standalone =
        mediaQuery.matches ||
        (window.navigator as unknown as { standalone?: boolean }).standalone === true;
      setIsInstalled(standalone);
    };
    checkStandalone();

    const ua = window.navigator.userAgent.toLowerCase();
    setIsIOS(/iphone|ipad|ipod/.test(ua));

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);
    if (typeof mediaQuery.addEventListener === 'function') {
      mediaQuery.addEventListener('change', checkStandalone);
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
      if (typeof mediaQuery.removeEventListener === 'function') {
        mediaQuery.removeEventListener('change', checkStandalone);
      }
    };
  }, []);

  // Service worker registration + update & quota listener
  useEffect(() => {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
      return;
    }

    let updateTimer: number | undefined;

    try {
      const updateSW = registerSW({
        immediate: true,
        onNeedRefresh() {
          setNeedRefresh(true);
        },
        onOfflineReady() {
          setOfflineReady(true);
          void refreshStorageInfo();
        },
        onRegisteredSW(_swUrl, registration) {
          if (registration) {
            updateTimer = window.setInterval(() => {
              if (navigator.onLine) {
                void registration.update().catch(() => undefined);
              }
            }, 60 * 60 * 1000);
          }
        },
      });
      updateSwFnRef.current = updateSW;
    } catch {
      // Service worker registration unsupported in restricted browsing mode
    }

    const handleSwMessage = (event: MessageEvent) => {
      if (event.data && event.data.type === 'SW_QUOTA_ERROR') {
        setQuotaWarning(true);
        void refreshStorageInfo();
      }
    };

    navigator.serviceWorker.addEventListener('message', handleSwMessage);

    return () => {
      if (updateTimer) {
        window.clearInterval(updateTimer);
      }
      navigator.serviceWorker.removeEventListener('message', handleSwMessage);
    };
  }, [refreshStorageInfo]);

  // Keep storage usage readout in sync with IndexedDB saved studies
  useEffect(() => {
    void refreshStorageInfo();
  }, [refreshStorageInfo, savedRecords.length]);

  const installApp = useCallback(async () => {
    if (!deferredPrompt) return false;
    try {
      await deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setIsInstalled(true);
        setDeferredPrompt(null);
        return true;
      }
    } catch {
      // Install prompt dismissed or unavailable
    }
    return false;
  }, [deferredPrompt]);

  const applyUpdate = useCallback(async () => {
    if (updateSwFnRef.current) {
      await updateSwFnRef.current(true);
    } else {
      window.location.reload();
    }
    setNeedRefresh(false);
  }, []);

  const dismissUpdate = useCallback(() => {
    setNeedRefresh(false);
  }, []);

  const dismissQuotaWarning = useCallback(() => {
    setQuotaWarning(false);
  }, []);

  return (
    <PwaContext.Provider
      value={{
        isOnline,
        isInstallable: Boolean(deferredPrompt),
        isInstalled,
        isIOS,
        needRefresh,
        offlineReady,
        quotaWarning,
        storageInfo,
        installApp,
        applyUpdate,
        dismissUpdate,
        dismissQuotaWarning,
        refreshStorageInfo,
      }}
    >
      {children}
    </PwaContext.Provider>
  );
};

export function usePwa(): PwaContextValue {
  const ctx = useContext(PwaContext);
  if (!ctx) {
    throw new Error('usePwa must be used inside PwaProvider');
  }
  return ctx;
}
