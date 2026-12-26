export type PageRoute = 'home' | 'experience' | 'contact';

export type ExperienceMode = 'configurator' | 'tour';

export type DetailMode = 'essential' | 'details';

export type GlassOption = 'CLEAR' | 'AMBER' | 'SMOKED' | 'FROSTED';
export type StopperOption = 'BRASS' | 'WOOD' | 'MATTE_BLACK' | 'GLASS';
export type JuiceOption = 'VERBENA' | 'AMBER' | 'CLEAR';
export type VolumeMl = 50 | 100 | 250;
export type FragranceId = 'cedre' | 'sauge' | 'iris';

/**
 * Accepts current v2 enum tokens as well as legacy v0/v1 tokens for
 * non-destructive schema migration and backwards-compatible imports.
 */
export type LegacyGlassToken = 'CELADON' | 'FLINT' | 'SMOKED';
export type LegacyStopperToken = 'EBONY' | 'BRASS' | 'GLASS';

export interface FlaconConfig {
  glass: GlassOption | LegacyGlassToken;
  stopper: StopperOption | LegacyStopperToken;
  juice: JuiceOption;
  engraving: string;
  volumeMl?: VolumeMl;
  fragranceId?: FragranceId;
}

export interface NormalizedFlaconConfig {
  schemaVersion: number;
  glass: GlassOption;
  stopper: StopperOption;
  juice: JuiceOption;
  engraving: string;
  volumeMl: VolumeMl;
  fragranceId: FragranceId;
}

export interface SavedFlaconRecord {
  id: string;
  name: string;
  schemaVersion: number;
  config: NormalizedFlaconConfig;
  indicativeTotalEur: number;
  updatedAt: string;
  createdAt: string;
}

export interface UserPreferences {
  schemaVersion: number;
  reduceMotion: boolean;
  detailMode: DetailMode;
  locale: 'en';
  showContextBanner: boolean;
}

export interface ConfigOptionItem<T extends string | number> {
  value: T;
  priceDelta: number;
}

export interface FragranceSpec {
  id: FragranceId;
  concentrationPercent: number;
  batchCode: string;
  basePrice100mlEur: number;
  macerationDays: number;
}

export interface AtelierHotspotSpec {
  id: '1' | '2' | '3';
  top: string;
  left: string;
  yawDeg: number;
  pitchDeg: number;
}

export interface AtelierRoomSpec {
  id: 'reception' | 'assembly' | 'salon';
  image: string;
  hotspots: AtelierHotspotSpec[];
}
