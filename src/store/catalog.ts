import type {
  AtelierRoomSpec,
  ConfigOptionItem,
  FlaconConfig,
  FragranceId,
  FragranceSpec,
  GlassOption,
  JuiceOption,
  NormalizedFlaconConfig,
  StopperOption,
  VolumeMl,
} from '../types/sillage';

export const CONFIG_SCHEMA_VERSION = 2;
export const PREFERENCES_SCHEMA_VERSION = 1;

export const SILLAGE_IMAGES = {
  heroFlaconGraphite:
    'https://lh3.googleusercontent.com/aida/ALJJyrCXJpdNT3fWwPVYLJNY6PQ3hIgN0Iqsi-Klp4T141s8f3l9Uh1bCgJMVPr_fyVCqWS6VGENe8UT_PbYDhzirJFi2vCDz-sLBx7mI0Kh2NE-VPOd7OKYqc5RC-XXZOOwzv-ocnj1Q7Ty24hcg0HU9BYtCsjVnxNlOk6HElNMvGiKOGRFYK-E34JNbJfzNQC3thDNVzj3rTrTHqYrMdt5s8Cm1wQjKw6GEorPXWZzarYJ-IsubMFecV6eVg3z3VIcEw',
  botanicalIngredients:
    'https://lh3.googleusercontent.com/aida/ALJJyrAulRnOyWF_KmFrvjAFvtq2k-f-MrRnFprWM8ogzwuU6kCQN1_mW0J1qjXnxVhV7xCEN5znpHwZmXcv6r4zpHzY_81_Z5gDTAsYA29SUozrrdSE62SPBD2zLhm-WkDxx3cBHLaOhdtGRcONepxw3yTLeQoZmbGbRIefS-rEjoePGThz74tZGy2fjnI_sBvhBEZoPr6Pge51WleFeP_WV7ZEkJScmVMCPo-V2XFdhOiq71RAvhGTW8DXTW801zgYKP8',
  atelierWorkbench:
    'https://lh3.googleusercontent.com/aida/ALJJyrDT_hL243d1pstxAsZgJPwMmrWcLCOWPMbo9Yr5lFhz2agOwL7Pc9EqYBEYsCmQcBRZEvLoSlz5qs2sMSuhKPh29jBwxgCaJpZJWZ6CBLJUY2eyH0xMtOaJy44hD7vLY6rqWw2LrdmtFQV90v1vUQ4GuJk_j4AhpE5deU7elf2QBI8RD5oFAJ37rQlBjUVVrVeXvdN7h31BGMmQJo1ij-_4gUhhdRZVZi-5RzpzQL6cAY3IweYS2q-vZJE-8w',
  atelierReception:
    'https://lh3.googleusercontent.com/aida/ALJJyrCZPkbQQgUndS3BZCwN70hdw_8x-R8FkEyhPBU2CCwoyJQG7c0ACllPaIzv8nWVY-8YwnuNbzlmjAnp_gStpIx351NIZvCH4sDey8DZikRPQMqr1VApDxbhjcha-ie-VyjlWQcQ84qI9KS84CGOGRousv2a8emNdaQcAVfKwLu7bjhwL-xrjb5f5JD5G6SITtNzydZ3xO-9bGYzXKJEoNN0E00WVGRkONSm_hQL7opi1fvXmh7RqbLFKiNF',
  atelierFittingSalon:
    'https://lh3.googleusercontent.com/aida/ALJJyrChhAWNRz9OiQKOjcTadA6KAORUlpMgqtpCNFOVD8wkoCr0YWBd-DYXS8FljTzb7t8vxCnV49VA-L2FpOtPnj2rXblDQ-azlyl1XHx5xpzNvDQ-3pdSRD8Y10U8cJV4p-SXzazYLipaEOgPkWo9gmYsIJV1s03UPA-2MRr7QKzlP4V83wE1yoZ86_t2pG9AJA-HyC9Vmpgm5LlvoLNnfQThjDzflYknkCFhtUbBuNTQF_33Ig7yh9uR-748a9_6VQ',
} as const;

export const DEFAULT_FLACON_CONFIG: NormalizedFlaconConfig = {
  schemaVersion: CONFIG_SCHEMA_VERSION,
  glass: 'FROSTED',
  stopper: 'WOOD',
  juice: 'VERBENA',
  engraving: 'RUE DES ARCHIVES',
  volumeMl: 100,
  fragranceId: 'cedre',
};

export const GLASS_OPTIONS: ConfigOptionItem<GlassOption>[] = [
  { value: 'CLEAR', priceDelta: 0 },
  { value: 'AMBER', priceDelta: 12 },
  { value: 'SMOKED', priceDelta: 25 },
  { value: 'FROSTED', priceDelta: 18 },
];

export const STOPPER_OPTIONS: ConfigOptionItem<StopperOption>[] = [
  { value: 'BRASS', priceDelta: 20 },
  { value: 'WOOD', priceDelta: 0 },
  { value: 'MATTE_BLACK', priceDelta: 12 },
  { value: 'GLASS', priceDelta: 15 },
];

export const JUICE_OPTIONS: ConfigOptionItem<JuiceOption>[] = [
  { value: 'VERBENA', priceDelta: 0 },
  { value: 'AMBER', priceDelta: 15 },
  { value: 'CLEAR', priceDelta: 0 },
];

export const VOLUME_OPTIONS: ConfigOptionItem<VolumeMl>[] = [
  { value: 50, priceDelta: -75 },
  { value: 100, priceDelta: 0 },
  { value: 250, priceDelta: 165 },
];

export const FRAGRANCE_SPECS: FragranceSpec[] = [
  {
    id: 'cedre',
    concentrationPercent: 22,
    batchCode: '26-A',
    basePrice100mlEur: 245,
    macerationDays: 60,
  },
  {
    id: 'sauge',
    concentrationPercent: 30,
    batchCode: '26-B',
    basePrice100mlEur: 275,
    macerationDays: 90,
  },
  {
    id: 'iris',
    concentrationPercent: 20,
    batchCode: '26-C',
    basePrice100mlEur: 255,
    macerationDays: 60,
  },
];

export const ATELIER_ROOM_SPECS: AtelierRoomSpec[] = [
  {
    id: 'reception',
    image: SILLAGE_IMAGES.atelierReception,
    hotspots: [
      { id: '1', top: '38%', left: '26%', yawDeg: -26, pitchDeg: -6 },
      { id: '2', top: '52%', left: '56%', yawDeg: 18, pitchDeg: 4 },
      { id: '3', top: '66%', left: '76%', yawDeg: 64, pitchDeg: -8 },
    ],
  },
  {
    id: 'assembly',
    image: SILLAGE_IMAGES.atelierWorkbench,
    hotspots: [
      { id: '1', top: '44%', left: '32%', yawDeg: -22, pitchDeg: -8 },
      { id: '2', top: '58%', left: '61%', yawDeg: 24, pitchDeg: -3 },
      { id: '3', top: '34%', left: '74%', yawDeg: 68, pitchDeg: 8 },
    ],
  },
  {
    id: 'salon',
    image: SILLAGE_IMAGES.atelierFittingSalon,
    hotspots: [
      { id: '1', top: '48%', left: '38%', yawDeg: -16, pitchDeg: -10 },
      { id: '2', top: '35%', left: '64%', yawDeg: 32, pitchDeg: 6 },
      { id: '3', top: '68%', left: '24%', yawDeg: -58, pitchDeg: 2 },
    ],
  },
];

export function migrateGlassToken(raw: unknown): GlassOption | null {
  if (raw === 'CLEAR' || raw === 'FLINT') return 'CLEAR';
  if (raw === 'AMBER') return 'AMBER';
  if (raw === 'SMOKED') return 'SMOKED';
  if (raw === 'FROSTED' || raw === 'CELADON') return 'FROSTED';
  return null;
}

export function migrateStopperToken(raw: unknown): StopperOption | null {
  if (raw === 'BRASS') return 'BRASS';
  if (raw === 'WOOD' || raw === 'EBONY') return 'WOOD';
  if (raw === 'MATTE_BLACK') return 'MATTE_BLACK';
  if (raw === 'GLASS') return 'GLASS';
  return null;
}

export function normalizeFlaconConfig(
  raw: Partial<FlaconConfig> | null | undefined
): NormalizedFlaconConfig {
  const glass = migrateGlassToken(raw?.glass) ?? DEFAULT_FLACON_CONFIG.glass;
  const stopper = migrateStopperToken(raw?.stopper) ?? DEFAULT_FLACON_CONFIG.stopper;

  const juice: JuiceOption =
    raw?.juice === 'VERBENA' || raw?.juice === 'AMBER' || raw?.juice === 'CLEAR'
      ? raw.juice
      : DEFAULT_FLACON_CONFIG.juice;

  const volumeMl: VolumeMl =
    raw?.volumeMl === 50 || raw?.volumeMl === 100 || raw?.volumeMl === 250
      ? raw.volumeMl
      : DEFAULT_FLACON_CONFIG.volumeMl;

  const fragranceId: FragranceId =
    raw?.fragranceId === 'cedre' || raw?.fragranceId === 'sauge' || raw?.fragranceId === 'iris'
      ? raw.fragranceId
      : DEFAULT_FLACON_CONFIG.fragranceId;

  const engraving =
    typeof raw?.engraving === 'string'
      ? raw.engraving.toUpperCase().slice(0, 18)
      : DEFAULT_FLACON_CONFIG.engraving;

  return {
    schemaVersion: CONFIG_SCHEMA_VERSION,
    glass,
    stopper,
    juice,
    engraving,
    volumeMl,
    fragranceId,
  };
}

export function areFlaconConfigsEqual(
  a: NormalizedFlaconConfig,
  b: NormalizedFlaconConfig
): boolean {
  return (
    a.glass === b.glass &&
    a.stopper === b.stopper &&
    a.juice === b.juice &&
    a.engraving === b.engraving &&
    a.volumeMl === b.volumeMl &&
    a.fragranceId === b.fragranceId
  );
}

export type JsonImportErrorReason = 'syntax' | 'structure' | 'unknown-option' | 'engraving-length';

export type JsonImportResult =
  | { ok: true; config: NormalizedFlaconConfig; name?: string }
  | { ok: false; reason: JsonImportErrorReason };

export function validateImportedFlaconJson(rawText: string): JsonImportResult {
  const trimmed = rawText.trim();
  if (!trimmed) {
    return { ok: false, reason: 'syntax' };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(trimmed);
  } catch {
    return { ok: false, reason: 'syntax' };
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { ok: false, reason: 'structure' };
  }

  const root = parsed as Record<string, unknown>;
  const source: Record<string, unknown> =
    root.config && typeof root.config === 'object' && !Array.isArray(root.config)
      ? (root.config as Record<string, unknown>)
      : root;

  const glass = migrateGlassToken(source.glass);
  const stopper = migrateStopperToken(source.stopper);
  const juice =
    source.juice === 'VERBENA' || source.juice === 'AMBER' || source.juice === 'CLEAR'
      ? source.juice
      : null;

  if (!glass || !stopper || !juice) {
    return {
      ok: false,
      reason:
        source.glass === undefined && source.stopper === undefined && source.juice === undefined
          ? 'structure'
          : 'unknown-option',
    };
  }

  const rawVolume = source.volumeMl ?? root.vesselVolumeMl;
  let volumeMl: VolumeMl = DEFAULT_FLACON_CONFIG.volumeMl;
  if (rawVolume !== undefined) {
    if (rawVolume === 50 || rawVolume === 100 || rawVolume === 250) {
      volumeMl = rawVolume;
    } else {
      return { ok: false, reason: 'unknown-option' };
    }
  }

  let fragranceId: FragranceId = DEFAULT_FLACON_CONFIG.fragranceId;
  if (source.fragranceId !== undefined) {
    if (
      source.fragranceId === 'cedre' ||
      source.fragranceId === 'sauge' ||
      source.fragranceId === 'iris'
    ) {
      fragranceId = source.fragranceId;
    } else {
      return { ok: false, reason: 'unknown-option' };
    }
  }

  let engraving = '';
  if (source.engraving !== undefined) {
    if (typeof source.engraving !== 'string') {
      return { ok: false, reason: 'structure' };
    }
    if (source.engraving.length > 18) {
      return { ok: false, reason: 'engraving-length' };
    }
    engraving = source.engraving.toUpperCase();
  }

  const rawName = typeof root.name === 'string' ? root.name.trim().slice(0, 40) : undefined;

  return {
    ok: true,
    config: {
      schemaVersion: CONFIG_SCHEMA_VERSION,
      glass,
      stopper,
      juice,
      engraving,
      volumeMl,
      fragranceId,
    },
    ...(rawName ? { name: rawName } : {}),
  };
}

export function calculateIndicativePrice(config: NormalizedFlaconConfig): number {
  const fragranceBase =
    FRAGRANCE_SPECS.find((f) => f.id === config.fragranceId)?.basePrice100mlEur ?? 245;
  const glassDelta = GLASS_OPTIONS.find((g) => g.value === config.glass)?.priceDelta ?? 0;
  const stopperDelta = STOPPER_OPTIONS.find((s) => s.value === config.stopper)?.priceDelta ?? 0;
  const juiceDelta = JUICE_OPTIONS.find((j) => j.value === config.juice)?.priceDelta ?? 0;
  const volumeDelta = VOLUME_OPTIONS.find((v) => v.value === config.volumeMl)?.priceDelta ?? 0;

  return fragranceBase + glassDelta + stopperDelta + juiceDelta + volumeDelta;
}
