import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { getDictionary, type SillageDictionary } from '../i18n';
import type {
  DetailMode,
  ExperienceMode,
  FlaconConfig,
  NormalizedFlaconConfig,
  PageRoute,
  SavedFlaconRecord,
  UserPreferences,
} from '../types/sillage';
import {
  areFlaconConfigsEqual,
  DEFAULT_FLACON_CONFIG,
  type JsonImportResult,
  normalizeFlaconConfig,
  validateImportedFlaconJson,
} from './catalog';
import { DEFAULT_PREFERENCES, sillagePersistence } from './persistence';

const MAX_HISTORY_ENTRIES = 40;
const ENGRAVING_COALESCE_MS = 650;

export type FlaconConfigListener = (next: NormalizedFlaconConfig) => void;

interface SillageContextValue {
  t: SillageDictionary;
  currentPage: PageRoute;
  experienceMode: ExperienceMode;
  preferences: UserPreferences;
  flaconConfig: NormalizedFlaconConfig;
  savedRecords: SavedFlaconRecord[];
  isHydrated: boolean;
  canUndo: boolean;
  canRedo: boolean;
  navigate: (page: PageRoute, mode?: ExperienceMode) => void;
  setExperienceMode: (mode: ExperienceMode) => void;
  toggleReduceMotion: () => void;
  setDetailMode: (mode: DetailMode) => void;
  setShowContextBanner: (show: boolean) => void;
  getFlaconConfigSnapshot: () => NormalizedFlaconConfig;
  subscribeFlaconConfig: (listener: FlaconConfigListener) => () => void;
  updateFlaconConfig: (next: Partial<FlaconConfig>) => void;
  undoFlaconConfig: () => boolean;
  redoFlaconConfig: () => boolean;
  resetFlaconConfig: () => void;
  saveCurrentConfiguration: (name?: string) => Promise<void>;
  importFlaconJson: (rawJson: string) => JsonImportResult;
  loadSavedRecord: (record: SavedFlaconRecord) => void;
  deleteSavedRecord: (id: string) => Promise<void>;
}

const SillageContext = createContext<SillageContextValue | null>(null);

function parseLocationRoute(): { page: PageRoute; mode: ExperienceMode } {
  if (typeof window === 'undefined') {
    return { page: 'home', mode: 'configurator' };
  }
  const path = window.location.pathname.toLowerCase();
  const params = new URLSearchParams(window.location.search);
  const modeParam = params.get('mode');
  const mode: ExperienceMode = modeParam === 'tour' ? 'tour' : 'configurator';

  if (path.startsWith('/experience')) {
    return { page: 'experience', mode };
  }
  if (path.startsWith('/contact')) {
    return { page: 'contact', mode };
  }
  return { page: 'home', mode };
}

function buildRouteUrl(page: PageRoute, mode?: ExperienceMode): string {
  if (page === 'home') return '/';
  if (page === 'contact') return '/contact';
  return mode === 'tour' ? '/experience?mode=tour' : '/experience?mode=configurator';
}

export const SillageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initialRoute = parseLocationRoute();

  const [currentPage, setCurrentPage] = useState<PageRoute>(initialRoute.page);
  const [experienceMode, setExperienceModeState] = useState<ExperienceMode>(initialRoute.mode);
  const [preferences, setPreferences] = useState<UserPreferences>(() =>
    sillagePersistence.loadPreferences()
  );
  const [flaconConfig, setFlaconConfig] = useState<NormalizedFlaconConfig>(
    DEFAULT_FLACON_CONFIG
  );
  const [historyState, setHistoryState] = useState<{
    past: NormalizedFlaconConfig[];
    future: NormalizedFlaconConfig[];
  }>({ past: [], future: [] });
  const [savedRecords, setSavedRecords] = useState<SavedFlaconRecord[]>([]);
  const [isHydrated, setIsHydrated] = useState(false);

  const flaconConfigRef = useRef<NormalizedFlaconConfig>(flaconConfig);
  const historyRef = useRef(historyState);
  const configListenersRef = useRef<Set<FlaconConfigListener>>(new Set());
  const lastEditMetaRef = useRef<{ isEngravingOnly: boolean; timestamp: number }>({
    isEngravingOnly: false,
    timestamp: 0,
  });

  historyRef.current = historyState;

  const t = getDictionary(preferences.locale);

  const notifySceneAndPersist = useCallback((next: NormalizedFlaconConfig) => {
    flaconConfigRef.current = next;
    configListenersRef.current.forEach((listener) => {
      listener(next);
    });
    void sillagePersistence.saveActiveDraft(next);
  }, []);

  const getFlaconConfigSnapshot = useCallback(
    () => flaconConfigRef.current,
    []
  );

  const subscribeFlaconConfig = useCallback((listener: FlaconConfigListener) => {
    configListenersRef.current.add(listener);
    return () => {
      configListenersRef.current.delete(listener);
    };
  }, []);

  useEffect(() => {
    document.documentElement.dataset.reduceMotion = String(preferences.reduceMotion);
    sillagePersistence.savePreferences(preferences);
  }, [preferences]);

  useEffect(() => {
    let active = true;
    sillagePersistence
      .bootstrapConfigurations()
      .then(({ activeDraft, savedRecords: records }) => {
        if (!active) return;
        flaconConfigRef.current = activeDraft;
        setFlaconConfig(activeDraft);
        configListenersRef.current.forEach((listener) => listener(activeDraft));
        setSavedRecords(records);
        setIsHydrated(true);
      })
      .catch(() => {
        if (active) setIsHydrated(true);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const onPopState = () => {
      const parsed = parseLocationRoute();
      setCurrentPage(parsed.page);
      if (parsed.page === 'experience') {
        setExperienceModeState(parsed.mode);
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback(
    (page: PageRoute, mode?: ExperienceMode) => {
      const nextMode = mode ?? experienceMode;
      setCurrentPage(page);
      if (mode) {
        setExperienceModeState(mode);
      }
      const url = buildRouteUrl(page, nextMode);
      if (window.location.pathname + window.location.search !== url) {
        window.history.pushState({ page, mode: nextMode }, '', url);
      }
      window.scrollTo({
        top: 0,
        behavior: 'auto',
      });
    },
    [experienceMode]
  );

  const setExperienceMode = useCallback(
    (mode: ExperienceMode) => {
      setExperienceModeState(mode);
      if (currentPage === 'experience') {
        const url = buildRouteUrl('experience', mode);
        if (window.location.pathname + window.location.search !== url) {
          window.history.replaceState({ page: 'experience', mode }, '', url);
        }
      }
    },
    [currentPage]
  );

  const toggleReduceMotion = useCallback(() => {
    setPreferences((prev) => ({
      ...prev,
      reduceMotion: !prev.reduceMotion,
    }));
  }, []);

  const setDetailMode = useCallback((detailMode: DetailMode) => {
    setPreferences((prev) => ({
      ...prev,
      detailMode,
    }));
  }, []);

  const setShowContextBanner = useCallback((showContextBanner: boolean) => {
    setPreferences((prev) => ({
      ...prev,
      showContextBanner,
    }));
  }, []);

  const commitConfigWithHistory = useCallback(
    (next: NormalizedFlaconConfig, isEngravingOnly: boolean) => {
      const prev = flaconConfigRef.current;
      if (areFlaconConfigsEqual(prev, next)) return;

      const now = Date.now();
      const shouldCoalesce =
        isEngravingOnly &&
        lastEditMetaRef.current.isEngravingOnly &&
        now - lastEditMetaRef.current.timestamp < ENGRAVING_COALESCE_MS &&
        historyRef.current.past.length > 0;

      lastEditMetaRef.current = { isEngravingOnly, timestamp: now };

      setHistoryState((h) => {
        if (shouldCoalesce) {
          return { past: h.past, future: [] };
        }
        return {
          past: [...h.past.slice(-(MAX_HISTORY_ENTRIES - 1)), prev],
          future: [],
        };
      });

      setFlaconConfig(next);
      notifySceneAndPersist(next);
    },
    [notifySceneAndPersist]
  );

  const updateFlaconConfig = useCallback(
    (patch: Partial<FlaconConfig>) => {
      const prev = flaconConfigRef.current;
      const next = normalizeFlaconConfig({ ...prev, ...patch });
      const keys = Object.keys(patch);
      const isEngravingOnly = keys.length === 1 && keys[0] === 'engraving';
      commitConfigWithHistory(next, isEngravingOnly);
    },
    [commitConfigWithHistory]
  );

  const undoFlaconConfig = useCallback((): boolean => {
    const { past, future } = historyRef.current;
    if (past.length === 0) return false;
    const previous = past[past.length - 1];
    const current = flaconConfigRef.current;
    lastEditMetaRef.current = { isEngravingOnly: false, timestamp: 0 };
    setHistoryState({
      past: past.slice(0, -1),
      future: [current, ...future].slice(0, MAX_HISTORY_ENTRIES),
    });
    setFlaconConfig(previous);
    notifySceneAndPersist(previous);
    return true;
  }, [notifySceneAndPersist]);

  const redoFlaconConfig = useCallback((): boolean => {
    const { past, future } = historyRef.current;
    if (future.length === 0) return false;
    const next = future[0];
    const current = flaconConfigRef.current;
    lastEditMetaRef.current = { isEngravingOnly: false, timestamp: 0 };
    setHistoryState({
      past: [...past, current].slice(-MAX_HISTORY_ENTRIES),
      future: future.slice(1),
    });
    setFlaconConfig(next);
    notifySceneAndPersist(next);
    return true;
  }, [notifySceneAndPersist]);

  const resetFlaconConfig = useCallback(() => {
    const next = normalizeFlaconConfig(DEFAULT_FLACON_CONFIG);
    commitConfigWithHistory(next, false);
  }, [commitConfigWithHistory]);

  const saveCurrentConfiguration = useCallback(async (name?: string) => {
    const updated = await sillagePersistence.saveConfigurationRecord(
      flaconConfigRef.current,
      name
    );
    setSavedRecords(updated);
  }, []);

  const importFlaconJson = useCallback(
    (rawJson: string): JsonImportResult => {
      const result = validateImportedFlaconJson(rawJson);
      if (result.ok) {
        commitConfigWithHistory(result.config, false);
      }
      return result;
    },
    [commitConfigWithHistory]
  );

  const loadSavedRecord = useCallback(
    (record: SavedFlaconRecord) => {
      const normalized = normalizeFlaconConfig(record.config);
      commitConfigWithHistory(normalized, false);
    },
    [commitConfigWithHistory]
  );

  const deleteSavedRecord = useCallback(async (id: string) => {
    const updated = await sillagePersistence.deleteConfigurationRecord(id);
    setSavedRecords(updated);
  }, []);

  const value: SillageContextValue = {
    t,
    currentPage,
    experienceMode,
    preferences: preferences ?? DEFAULT_PREFERENCES,
    flaconConfig,
    savedRecords,
    isHydrated,
    canUndo: historyState.past.length > 0,
    canRedo: historyState.future.length > 0,
    navigate,
    setExperienceMode,
    toggleReduceMotion,
    setDetailMode,
    setShowContextBanner,
    getFlaconConfigSnapshot,
    subscribeFlaconConfig,
    updateFlaconConfig,
    undoFlaconConfig,
    redoFlaconConfig,
    resetFlaconConfig,
    saveCurrentConfiguration,
    importFlaconJson,
    loadSavedRecord,
    deleteSavedRecord,
  };

  return <SillageContext.Provider value={value}>{children}</SillageContext.Provider>;
};

export function useSillage(): SillageContextValue {
  const ctx = useContext(SillageContext);
  if (!ctx) {
    throw new Error('useSillage must be used inside SillageProvider');
  }
  return ctx;
}
