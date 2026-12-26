import * as THREE from 'three';
import { FRAGRANCE_SPECS } from '../store/catalog';
import type {
  GlassOption,
  JuiceOption,
  NormalizedFlaconConfig,
  VolumeMl,
} from '../types/sillage';

export const PLINTH_TICK_COUNT = 36;

export interface GlassPresetSpec {
  color: number;
  attenuation: number;
  opacityFallback: number;
  roughness: number;
  clearcoat: number;
  clearcoatRoughness: number;
}

export const GLASS_PRESETS: Record<GlassOption, GlassPresetSpec> = {
  CLEAR: {
    color: 0xf4f6f3,
    attenuation: 0xeaf0ec,
    opacityFallback: 0.34,
    roughness: 0.03,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
  },
  AMBER: {
    color: 0xb97128,
    attenuation: 0x8a450d,
    opacityFallback: 0.56,
    roughness: 0.06,
    clearcoat: 0.95,
    clearcoatRoughness: 0.05,
  },
  SMOKED: {
    color: 0x4b4943,
    attenuation: 0x2c2a26,
    opacityFallback: 0.62,
    roughness: 0.08,
    clearcoat: 0.92,
    clearcoatRoughness: 0.06,
  },
  FROSTED: {
    color: 0xc2d5c5,
    attenuation: 0x9ebaa3,
    opacityFallback: 0.52,
    roughness: 0.38,
    clearcoat: 0.24,
    clearcoatRoughness: 0.42,
  },
};

export const JUICE_PRESETS: Record<
  JuiceOption,
  { color: number; attenuation: number; opacityFallback: number }
> = {
  VERBENA: {
    color: 0xcbd8b0,
    attenuation: 0xb7c993,
    opacityFallback: 0.72,
  },
  AMBER: {
    color: 0xc87f35,
    attenuation: 0xa6591a,
    opacityFallback: 0.8,
  },
  CLEAR: {
    color: 0xf3f0e8,
    attenuation: 0xebe6da,
    opacityFallback: 0.55,
  },
};

export const VOLUME_SCALE: Record<VolumeMl, number> = {
  50: 0.84,
  100: 1.0,
  250: 1.18,
};

export interface FlaconGeometries {
  glassGeo: THREE.LatheGeometry;
  puntGeo: THREE.CylinderGeometry;
  juiceGeo: THREE.LatheGeometry;
  tubeGeo: THREE.TubeGeometry;
  collarGeo: THREE.LatheGeometry;
  stopperGeo: THREE.LatheGeometry;
  labelGeo: THREE.CylinderGeometry;
  plinthGeo: THREE.CylinderGeometry;
  rimRingGeo: THREE.TorusGeometry;
  shadowPlaneGeo: THREE.PlaneGeometry;
  tickGeo: THREE.BoxGeometry;
  dispose: () => void;
}

export function createFlaconGeometries(): FlaconGeometries {
  const outerPoints: THREE.Vector2[] = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.68, 0.0),
    new THREE.Vector2(0.76, 0.04),
    new THREE.Vector2(0.8, 0.14),
    new THREE.Vector2(0.81, 1.54),
    new THREE.Vector2(0.79, 1.66),
    new THREE.Vector2(0.66, 1.82),
    new THREE.Vector2(0.42, 1.94),
    new THREE.Vector2(0.25, 2.0),
    new THREE.Vector2(0.23, 2.22),
    new THREE.Vector2(0.27, 2.26),
    new THREE.Vector2(0.27, 2.31),
    new THREE.Vector2(0.2, 2.31),
    new THREE.Vector2(0.2, 2.02),
  ];
  const glassGeo = new THREE.LatheGeometry(outerPoints, 56);
  glassGeo.computeVertexNormals();
  glassGeo.computeTangents();

  const puntGeo = new THREE.CylinderGeometry(0.71, 0.67, 0.18, 48);

  const juicePoints: THREE.Vector2[] = [
    new THREE.Vector2(0.0, 0.21),
    new THREE.Vector2(0.71, 0.21),
    new THREE.Vector2(0.73, 0.28),
    new THREE.Vector2(0.73, 1.44),
    new THREE.Vector2(0.68, 1.49),
    new THREE.Vector2(0.35, 1.48),
    new THREE.Vector2(0.0, 1.47),
  ];
  const juiceGeo = new THREE.LatheGeometry(juicePoints, 48);
  juiceGeo.computeVertexNormals();

  const tubeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 2.02, 0),
    new THREE.Vector3(0.02, 1.15, 0.01),
    new THREE.Vector3(0.07, 0.24, 0.03),
  ]);
  const tubeGeo = new THREE.TubeGeometry(tubeCurve, 20, 0.018, 10, false);

  const collarPoints: THREE.Vector2[] = [
    new THREE.Vector2(0.245, 1.97),
    new THREE.Vector2(0.29, 1.97),
    new THREE.Vector2(0.295, 2.02),
    new THREE.Vector2(0.285, 2.2),
    new THREE.Vector2(0.25, 2.23),
    new THREE.Vector2(0.24, 2.23),
  ];
  const collarGeo = new THREE.LatheGeometry(collarPoints, 48);
  collarGeo.computeVertexNormals();
  collarGeo.computeTangents();

  const stopperPoints: THREE.Vector2[] = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.18, 0.0),
    new THREE.Vector2(0.19, 0.08),
    new THREE.Vector2(0.28, 0.1),
    new THREE.Vector2(0.32, 0.14),
    new THREE.Vector2(0.32, 0.22),
    new THREE.Vector2(0.25, 0.26),
    new THREE.Vector2(0.27, 0.34),
    new THREE.Vector2(0.36, 0.42),
    new THREE.Vector2(0.38, 0.58),
    new THREE.Vector2(0.34, 0.65),
    new THREE.Vector2(0.18, 0.69),
    new THREE.Vector2(0.0, 0.7),
  ];
  const stopperGeo = new THREE.LatheGeometry(stopperPoints, 48);
  stopperGeo.computeVertexNormals();
  stopperGeo.computeTangents();

  const labelGeo = new THREE.CylinderGeometry(0.816, 0.816, 0.92, 40, 1, true, -0.64, 1.28);

  const plinthGeo = new THREE.CylinderGeometry(1.65, 1.72, 0.1, 64);

  const rimRingGeo = new THREE.TorusGeometry(1.64, 0.008, 12, 72);
  rimRingGeo.rotateX(Math.PI / 2);

  const shadowPlaneGeo = new THREE.PlaneGeometry(2.6, 2.6);
  shadowPlaneGeo.rotateX(-Math.PI / 2);

  const tickGeo = new THREE.BoxGeometry(0.016, 0.008, 0.055);

  const allGeos = [
    glassGeo,
    puntGeo,
    juiceGeo,
    tubeGeo,
    collarGeo,
    stopperGeo,
    labelGeo,
    plinthGeo,
    rimRingGeo,
    shadowPlaneGeo,
    tickGeo,
  ];

  return {
    glassGeo,
    puntGeo,
    juiceGeo,
    tubeGeo,
    collarGeo,
    stopperGeo,
    labelGeo,
    plinthGeo,
    rimRingGeo,
    shadowPlaneGeo,
    tickGeo,
    dispose: () => {
      allGeos.forEach((g) => g.dispose());
    },
  };
}

export function createEbonyGrainTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#2d231b';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 180; i++) {
      const y = (i / 180) * 256;
      const shade = 36 + Math.floor(Math.sin(i * 0.45) * 12 + (i % 7) * 3);
      ctx.strokeStyle = `rgb(${shade + 12}, ${shade + 2}, ${Math.max(12, shade - 8)})`;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(85, y + Math.sin(i) * 4, 170, y - Math.cos(i) * 4, 256, y);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 16, 128, 128, 124);
    grad.addColorStop(0, 'rgba(10, 9, 8, 0.72)');
    grad.addColorStop(0.5, 'rgba(14, 13, 12, 0.34)');
    grad.addColorStop(1, 'rgba(14, 13, 12, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function drawArchivalLabel(
  canvas: HTMLCanvasElement,
  config: NormalizedFlaconConfig
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const w = canvas.width;
  const h = canvas.height;

  ctx.fillStyle = '#F3EFE6';
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = 'rgba(28, 27, 24, 0.03)';
  ctx.lineWidth = 1;
  for (let y = 8; y < h; y += 6) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  ctx.strokeStyle = '#1C1B18';
  ctx.lineWidth = 4;
  ctx.strokeRect(24, 24, w - 48, h - 48);

  ctx.strokeStyle = '#CAC6BE';
  ctx.lineWidth = 2;
  ctx.strokeRect(36, 36, w - 72, h - 72);

  ctx.fillStyle = '#A8402A';
  ctx.font = '600 22px "Source Code Pro", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('PARIS · EST. 1928', w / 2, 92);

  ctx.fillStyle = '#1C1B18';
  ctx.font = '600 72px "Cormorant Upright", Georgia, serif';
  ctx.fillText('SILLAGE', w / 2, 182);

  ctx.strokeStyle = '#A8402A';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(w * 0.25, 212);
  ctx.lineTo(w * 0.75, 212);
  ctx.stroke();

  const engravingText = (config.engraving.trim() || 'UNENGRAVED').toUpperCase();
  ctx.fillStyle = '#1C1B18';
  const fontSize = engravingText.length > 14 ? 32 : 38;
  ctx.font = `600 ${fontSize}px "Source Code Pro", monospace`;
  ctx.fillText(engravingText, w / 2, 294, w - 110);

  ctx.fillStyle = '#484740';
  ctx.font = '500 20px "Source Code Pro", monospace';
  ctx.fillText(`${config.glass} · ${config.juice}`, w / 2, 360);

  ctx.strokeStyle = '#CAC6BE';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(64, 405);
  ctx.lineTo(w - 64, 405);
  ctx.stroke();

  const spec = FRAGRANCE_SPECS.find((f) => f.id === config.fragranceId);
  const batch = spec?.batchCode ?? '26-A';
  const conc = spec?.concentrationPercent ?? 22;

  ctx.fillStyle = '#605E58';
  ctx.font = '500 20px "Source Code Pro", monospace';
  ctx.fillText(`${config.volumeMl} ML · ${conc}% · BATCH ${batch}`, w / 2, 452);
}
