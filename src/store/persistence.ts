import type {
  FlaconConfig,
  NormalizedFlaconConfig,
  SavedFlaconRecord,
  UserPreferences,
} from '../types/sillage';
import {
  calculateIndicativePrice,
  CONFIG_SCHEMA_VERSION,
  DEFAULT_FLACON_CONFIG,
  normalizeFlaconConfig,
  PREFERENCES_SCHEMA_VERSION,
} from './catalog';

const LEGACY_DRAFT_KEY = 'sillage_flacon_draft';
const LEGACY_MOTION_KEY = 'sillage_reduce_motion';
const PREFERENCES_STORAGE_KEY = 'sillage_preferences_v1';
const FALLBACK_SAVED_KEY = 'sillage_saved_configs_fallback_v1';
const FALLBACK_ACTIVE_KEY = 'sillage_active_draft_fallback_v1';

const IDB_NAME = 'sillage_atelier_db';
const IDB_VERSION = 2;
const STORE_SAVED = 'saved_configurations';
const STORE_ACTIVE = 'active_draft';
const ACTIVE_KEY_ID = 'current';

export const DEFAULT_PREFERENCES: UserPreferences = {
  schemaVersion: PREFERENCES_SCHEMA_VERSION,
  reduceMotion: false,
  detailMode: 'essential',
  locale: 'en',
  showContextBanner: true,
};

export interface PersistenceAdapter {
  loadPreferences(): UserPreferences;
  savePreferences(prefs: UserPreferences): void;
  bootstrapConfigurations(): Promise<{
    activeDraft: NormalizedFlaconConfig;
    savedRecords: SavedFlaconRecord[];
    storageBackend: 'indexeddb' | 'localstorage';
  }>;
  saveActiveDraft(config: NormalizedFlaconConfig): Promise<void>;
  saveConfigurationRecord(
    config: NormalizedFlaconConfig,
    name?: string
  ): Promise<SavedFlaconRecord[]>;
  deleteConfigurationRecord(id: string): Promise<SavedFlaconRecord[]>;
}

function normalizePreferences(raw: Partial<UserPreferences> | null | undefined): UserPreferences {
  return {
    schemaVersion: PREFERENCES_SCHEMA_VERSION,
    reduceMotion: typeof raw?.reduceMotion === 'boolean' ? raw.reduceMotion : false,
    detailMode:
      raw?.detailMode === 'essential' || raw?.detailMode === 'details'
        ? raw.detailMode
        : 'essential',
    locale: 'en',
    showContextBanner:
      typeof raw?.showContextBanner === 'boolean' ? raw.showContextBanner : true,
  };
}

function openSillageDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(IDB_NAME, IDB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_SAVED)) {
        db.createObjectStore(STORE_SAVED, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_ACTIVE)) {
        db.createObjectStore(STORE_ACTIVE, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('Failed to open IndexedDB'));
  });
}

function idbGet<T>(db: IDBDatabase, storeName: string, key: string): Promise<T | undefined> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readonly');
    const store = tx.objectStore(storeName);
    const req = store.get(key);
    req.onsuccess = () => resolve(req.result as T | undefined);
    req.onerror = () => reject(req.error);
  });
}

function idbGetAll<T>(db: IDBDatabase, storeName: string): Promise<T[]> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readonly');
    const store = tx.objectStore(storeName);
    const req = store.getAll();
    req.onsuccess = () => resolve((req.result as T[]) || []);
    req.onerror = () => reject(req.error);
  });
}

function idbPut<T>(db: IDBDatabase, storeName: string, value: T): Promise<void> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    const req = store.put(value);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}

function idbDelete(db: IDBDatabase, storeName: string, key: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    const req = store.delete(key);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}

function deriveRecordName(
  rawName: string | undefined,
  config: NormalizedFlaconConfig
): string {
  const cleaned = typeof rawName === 'string' ? rawName.trim().slice(0, 40) : '';
  if (cleaned) return cleaned;
  const engraving = config.engraving.trim();
  if (engraving) return engraving;
  return `${config.volumeMl} ml · ${config.fragranceId.toUpperCase()}`;
}

function migrateSavedRecord(raw: Partial<SavedFlaconRecord>): SavedFlaconRecord {
  const normalizedConfig = normalizeFlaconConfig(raw.config);
  const nowIso = new Date().toISOString();
  return {
    id: typeof raw.id === 'string' && raw.id ? raw.id : `draft_${Date.now()}`,
    name: deriveRecordName(raw.name, normalizedConfig),
    schemaVersion: CONFIG_SCHEMA_VERSION,
    config: normalizedConfig,
    indicativeTotalEur:
      typeof raw.indicativeTotalEur === 'number'
        ? raw.indicativeTotalEur
        : calculateIndicativePrice(normalizedConfig),
    createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : nowIso,
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : nowIso,
  };
}

function readLegacyDraft(): NormalizedFlaconConfig | null {
  try {
    const raw = localStorage.getItem(LEGACY_DRAFT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<FlaconConfig>;
    return normalizeFlaconConfig(parsed);
  } catch {
    return null;
  }
}

export const sillagePersistence: PersistenceAdapter = {
  loadPreferences(): UserPreferences {
    try {
      const raw = localStorage.getItem(PREFERENCES_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<UserPreferences>;
        const normalized = normalizePreferences(parsed);
        if (parsed.schemaVersion !== PREFERENCES_SCHEMA_VERSION) {
          localStorage.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify(normalized));
        }
        return normalized;
      }

      const legacyMotion = localStorage.getItem(LEGACY_MOTION_KEY);
      const migrated = normalizePreferences({
        reduceMotion: legacyMotion === 'true',
      });
      localStorage.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify(migrated));
      return migrated;
    } catch {
      return DEFAULT_PREFERENCES;
    }
  },

  savePreferences(prefs: UserPreferences): void {
    try {
      const normalized = normalizePreferences(prefs);
      localStorage.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify(normalized));
      localStorage.setItem(LEGACY_MOTION_KEY, String(normalized.reduceMotion));
    } catch {
      // ignore storage quota errors
    }
  },

  async bootstrapConfigurations() {
    const legacyDraft = readLegacyDraft();

    try {
      const db = await openSillageDB();
      const existingActive = await idbGet<{
        id: string;
        config: Partial<FlaconConfig> & { schemaVersion?: number };
      }>(db, STORE_ACTIVE, ACTIVE_KEY_ID);
      const rawRecords = await idbGetAll<Partial<SavedFlaconRecord>>(db, STORE_SAVED);

      const activeDraft = existingActive
        ? normalizeFlaconConfig(existingActive.config)
        : legacyDraft ?? DEFAULT_FLACON_CONFIG;

      if (!existingActive || existingActive.config?.schemaVersion !== CONFIG_SCHEMA_VERSION) {
        await idbPut(db, STORE_ACTIVE, { id: ACTIVE_KEY_ID, config: activeDraft });
      }

      const migratedRecords: SavedFlaconRecord[] = [];
      for (const rec of rawRecords) {
        const migrated = migrateSavedRecord(rec);
        if (rec.schemaVersion !== CONFIG_SCHEMA_VERSION || !rec.name) {
          await idbPut(db, STORE_SAVED, migrated);
        }
        migratedRecords.push(migrated);
      }

      if (legacyDraft && migratedRecords.length === 0) {
        const nowIso = new Date().toISOString();
        const seeded: SavedFlaconRecord = {
          id: 'migrated_v0_draft',
          name: deriveRecordName(undefined, legacyDraft),
          schemaVersion: CONFIG_SCHEMA_VERSION,
          config: legacyDraft,
          indicativeTotalEur: calculateIndicativePrice(legacyDraft),
          createdAt: nowIso,
          updatedAt: nowIso,
        };
        await idbPut(db, STORE_SAVED, seeded);
        migratedRecords.push(seeded);
      }

      migratedRecords.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
      db.close();

      return {
        activeDraft,
        savedRecords: migratedRecords,
        storageBackend: 'indexeddb' as const,
      };
    } catch {
      let activeDraft = DEFAULT_FLACON_CONFIG;
      let savedRecords: SavedFlaconRecord[] = [];

      try {
        const fallbackActive = localStorage.getItem(FALLBACK_ACTIVE_KEY);
        if (fallbackActive) {
          activeDraft = normalizeFlaconConfig(JSON.parse(fallbackActive) as Partial<FlaconConfig>);
        } else if (legacyDraft) {
          activeDraft = legacyDraft;
        }

        const fallbackSaved = localStorage.getItem(FALLBACK_SAVED_KEY);
        if (fallbackSaved) {
          const parsedList = JSON.parse(fallbackSaved) as Partial<SavedFlaconRecord>[];
          savedRecords = parsedList.map(migrateSavedRecord);
        }
      } catch {
        // ignore parse errors
      }

      return {
        activeDraft,
        savedRecords,
        storageBackend: 'localstorage' as const,
      };
    }
  },

  async saveActiveDraft(config: NormalizedFlaconConfig): Promise<void> {
    const normalized = normalizeFlaconConfig(config);
    try {
      const db = await openSillageDB();
      await idbPut(db, STORE_ACTIVE, { id: ACTIVE_KEY_ID, config: normalized });
      db.close();
    } catch {
      try {
        localStorage.setItem(FALLBACK_ACTIVE_KEY, JSON.stringify(normalized));
      } catch {
        // ignore
      }
    }
  },

  async saveConfigurationRecord(
    config: NormalizedFlaconConfig,
    name?: string
  ): Promise<SavedFlaconRecord[]> {
    const normalized = normalizeFlaconConfig(config);
    const nowIso = new Date().toISOString();
    const record: SavedFlaconRecord = {
      id: `flacon_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      name: deriveRecordName(name, normalized),
      schemaVersion: CONFIG_SCHEMA_VERSION,
      config: normalized,
      indicativeTotalEur: calculateIndicativePrice(normalized),
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    try {
      const db = await openSillageDB();
      await idbPut(db, STORE_ACTIVE, { id: ACTIVE_KEY_ID, config: normalized });
      await idbPut(db, STORE_SAVED, record);
      const all = await idbGetAll<Partial<SavedFlaconRecord>>(db, STORE_SAVED);
      db.close();
      return all
        .map(migrateSavedRecord)
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    } catch {
      try {
        const raw = localStorage.getItem(FALLBACK_SAVED_KEY);
        const existing = raw
          ? (JSON.parse(raw) as Partial<SavedFlaconRecord>[]).map(migrateSavedRecord)
          : [];
        const next = [record, ...existing];
        localStorage.setItem(FALLBACK_SAVED_KEY, JSON.stringify(next));
        localStorage.setItem(FALLBACK_ACTIVE_KEY, JSON.stringify(normalized));
        return next;
      } catch {
        return [record];
      }
    }
  },

  async deleteConfigurationRecord(id: string): Promise<SavedFlaconRecord[]> {
    try {
      const db = await openSillageDB();
      await idbDelete(db, STORE_SAVED, id);
      const all = await idbGetAll<Partial<SavedFlaconRecord>>(db, STORE_SAVED);
      db.close();
      return all
        .map(migrateSavedRecord)
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    } catch {
      try {
        const raw = localStorage.getItem(FALLBACK_SAVED_KEY);
        const existing = raw
          ? (JSON.parse(raw) as Partial<SavedFlaconRecord>[]).map(migrateSavedRecord)
          : [];
        const next = existing.filter((item) => item.id !== id);
        localStorage.setItem(FALLBACK_SAVED_KEY, JSON.stringify(next));
        return next;
      } catch {
        return [];
      }
    }
  },
};
