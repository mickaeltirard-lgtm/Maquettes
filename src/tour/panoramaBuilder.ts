import * as THREE from 'three';
import type { AtelierRoomSpec } from '../types/sillage';

export interface PanoramaSize {
  width: number;
  height: number;
}

/**
 * Strictly clamps equirectangular 2:1 panorama texture dimensions to stay safe
 * across mobile GPUs, desktop GPUs, and software renderers.
 */
export function getClampedPanoramaSize(
  maxGpuTextureSize: number,
  isMobileViewport: boolean,
  isSoftwareGl: boolean
): PanoramaSize {
  const tierCap = isMobileViewport || isSoftwareGl ? 1024 : 2048;
  const maxWidth = Math.min(tierCap, Math.max(512, maxGpuTextureSize));
  const width = maxWidth >= 2048 ? 2048 : maxWidth >= 1024 ? 1024 : 512;
  return {
    width,
    height: width / 2,
  };
}

interface RoomPalette {
  ceilingTop: string;
  ceilingBottom: string;
  wallUpper: string;
  wallLower: string;
  trim: string;
  accent: string;
  windowTint: string;
  floorBase: string;
  floorGrain: string;
}

const ROOM_PALETTES: Record<AtelierRoomSpec['id'], RoomPalette> = {
  reception: {
    ceilingTop: '#2a2824',
    ceilingBottom: '#3c3932',
    wallUpper: '#dfd9cc',
    wallLower: '#35332d',
    trim: '#9e978a',
    accent: '#c2d5c5',
    windowTint: '#eef2eb',
    floorBase: '#2c2924',
    floorGrain: '#3b3730',
  },
  assembly: {
    ceilingTop: '#242320',
    ceilingBottom: '#34322c',
    wallUpper: '#d6d0c4',
    wallLower: '#262522',
    trim: '#c2a36b',
    accent: '#cbd9cd',
    windowTint: '#e3ebe4',
    floorBase: '#23211e',
    floorGrain: '#312f2a',
  },
  salon: {
    ceilingTop: '#32302b',
    ceilingBottom: '#47443d',
    wallUpper: '#f3efe6',
    wallLower: '#4a473f',
    trim: '#a8402a',
    accent: '#eae5da',
    windowTint: '#f7f5ef',
    floorBase: '#33302b',
    floorGrain: '#444038',
  },
};

function yawToX(yawDeg: number, width: number): number {
  const norm = ((yawDeg % 360) + 540) % 360 / 360;
  return norm * width;
}

function drawArchWindow(
  ctx: CanvasRenderingContext2D,
  cx: number,
  topY: number,
  winW: number,
  winH: number,
  tint: string,
  frameColor: string
) {
  ctx.save();
  const grad = ctx.createLinearGradient(0, topY, 0, topY + winH);
  grad.addColorStop(0, tint);
  grad.addColorStop(1, 'rgba(203, 217, 205, 0.35)');
  ctx.fillStyle = grad;
  ctx.fillRect(cx - winW / 2, topY, winW, winH);

  ctx.strokeStyle = frameColor;
  ctx.lineWidth = Math.max(2, winW * 0.03);
  ctx.strokeRect(cx - winW / 2, topY, winW, winH);

  ctx.lineWidth = Math.max(1, winW * 0.015);
  ctx.beginPath();
  ctx.moveTo(cx, topY);
  ctx.lineTo(cx, topY + winH);
  for (let row = 1; row <= 3; row++) {
    const ry = topY + (winH * row) / 4;
    ctx.moveTo(cx - winW / 2, ry);
    ctx.lineTo(cx + winW / 2, ry);
  }
  ctx.stroke();
  ctx.restore();
}

function drawApothecaryShelf(
  ctx: CanvasRenderingContext2D,
  cx: number,
  topY: number,
  w: number,
  h: number,
  accent: string,
  trim: string
) {
  ctx.save();
  ctx.fillStyle = '#1f1e1b';
  ctx.fillRect(cx - w / 2, topY, w, h);
  ctx.strokeStyle = trim;
  ctx.lineWidth = Math.max(2, w * 0.014);
  ctx.strokeRect(cx - w / 2, topY, w, h);

  const rows = 4;
  for (let r = 1; r <= rows; r++) {
    const sy = topY + (h * r) / (rows + 1);
    ctx.fillStyle = trim;
    ctx.fillRect(cx - w / 2 + 4, sy, w - 8, 3);

    const bottleCount = 8;
    for (let b = 0; b < bottleCount; b++) {
      const bx = cx - w / 2 + (w * (b + 0.7)) / (bottleCount + 0.4);
      const bw = w / (bottleCount * 2.1);
      const bh = (h / (rows + 2)) * (0.55 + ((r + b) % 3) * 0.14);
      ctx.fillStyle = b % 3 === 0 ? accent : b % 2 === 0 ? '#c87f35' : '#96a698';
      ctx.globalAlpha = 0.86;
      ctx.fillRect(bx - bw / 2, sy - bh, bw, bh);
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#c8a96e';
      ctx.fillRect(bx - bw * 0.28, sy - bh - 4, bw * 0.56, 4);
    }
  }
  ctx.restore();
}

export function createClampedRoomPanoramaTexture(
  roomId: AtelierRoomSpec['id'],
  size: PanoramaSize,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const { width: w, height: h } = size;
  const palette = ROOM_PALETTES[roomId];

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    // 1. Ceiling vault band (top 30%)
    const ceilH = h * 0.3;
    const ceilGrad = ctx.createLinearGradient(0, 0, 0, ceilH);
    ceilGrad.addColorStop(0, palette.ceilingTop);
    ceilGrad.addColorStop(1, palette.ceilingBottom);
    ctx.fillStyle = ceilGrad;
    ctx.fillRect(0, 0, w, ceilH);

    // Architectural beams wrapping 360° cleanly
    ctx.strokeStyle = 'rgba(20, 19, 17, 0.38)';
    ctx.lineWidth = Math.max(2, w * 0.004);
    for (let i = 0; i < 12; i++) {
      const bx = (i / 12) * w;
      ctx.beginPath();
      ctx.moveTo(bx, 0);
      ctx.lineTo(bx, ceilH);
      ctx.stroke();
    }

    // 2. Main limestone wall + wainscot dado (30% -> 69%)
    const wallTop = ceilH;
    const wallH = h * 0.39;
    const wainscotY = wallTop + wallH * 0.62;

    ctx.fillStyle = palette.wallUpper;
    ctx.fillRect(0, wallTop, w, wainscotY - wallTop);

    ctx.fillStyle = palette.wallLower;
    ctx.fillRect(0, wainscotY, w, wallTop + wallH - wainscotY);

    // Dado molding & cornice lines
    ctx.fillStyle = palette.trim;
    ctx.fillRect(0, wallTop, w, Math.max(3, h * 0.008));
    ctx.fillRect(0, wainscotY - 2, w, Math.max(3, h * 0.007));

    // Wainscot fluted panels around all 4 room walls
    const panels = 24;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = 2;
    for (let p = 0; p < panels; p++) {
      const px = (p / panels) * w + 6;
      const pw = w / panels - 12;
      ctx.strokeRect(px, wainscotY + 10, pw, wallTop + wallH - wainscotY - 18);
    }

    // 3. Floor band (bottom 31%)
    const floorTop = wallTop + wallH;
    const floorGrad = ctx.createLinearGradient(0, floorTop, 0, h);
    floorGrad.addColorStop(0, palette.floorGrain);
    floorGrad.addColorStop(1, palette.floorBase);
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, floorTop, w, h - floorTop);

    ctx.strokeStyle = 'rgba(202, 198, 190, 0.09)';
    ctx.lineWidth = 1.5;
    for (let f = 0; f < 32; f++) {
      const fx = (f / 32) * w;
      ctx.beginPath();
      ctx.moveTo(fx, floorTop);
      ctx.lineTo(fx, h);
      ctx.stroke();
    }

    // 4. North windows & ambient wall pilasters
    drawArchWindow(ctx, yawToX(-92, w), wallTop + h * 0.04, w * 0.085, h * 0.24, palette.windowTint, palette.trim);
    drawArchWindow(ctx, yawToX(158, w), wallTop + h * 0.04, w * 0.085, h * 0.24, palette.windowTint, palette.trim);

    // Structural pilasters at +/- 45°, +/- 135°
    [-135, -45, 45, 135].forEach((deg) => {
      const px = yawToX(deg, w);
      ctx.fillStyle = 'rgba(38, 37, 34, 0.16)';
      ctx.fillRect(px - w * 0.01, wallTop, w * 0.02, wallH);
    });

    // 5. Room-specific studio elevations aligned with 360° hotspots
    if (roomId === 'reception') {
      // Hotspot 1 (-26°): Travertine Ledger Desk
      const x1 = yawToX(-26, w);
      ctx.fillStyle = '#e2dcd0';
      ctx.fillRect(x1 - w * 0.065, wainscotY - h * 0.015, w * 0.13, h * 0.09);
      ctx.fillStyle = '#a8402a';
      ctx.fillRect(x1 - w * 0.024, wainscotY - h * 0.024, w * 0.048, h * 0.014);

      // Hotspot 2 (+18°): Celadon Archive Vitrine
      drawApothecaryShelf(ctx, yawToX(18, w), wallTop + h * 0.035, w * 0.12, h * 0.24, palette.accent, palette.trim);

      // Hotspot 3 (+64°): Formulation Drawers cabinet
      const x3 = yawToX(64, w);
      ctx.fillStyle = '#23201c';
      ctx.fillRect(x3 - w * 0.06, wallTop + h * 0.1, w * 0.12, h * 0.24);
      ctx.strokeStyle = '#c2a36b';
      ctx.lineWidth = 1.5;
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 3; c++) {
          ctx.strokeRect(
            x3 - w * 0.055 + c * (w * 0.037),
            wallTop + h * 0.115 + r * (h * 0.05),
            w * 0.032,
            h * 0.04
          );
        }
      }
    } else if (roomId === 'assembly') {
      // Hotspot 1 (-22°): Brass Precision Scale Station
      const x1 = yawToX(-22, w);
      ctx.fillStyle = '#eae5da';
      ctx.fillRect(x1 - w * 0.075, wainscotY + h * 0.01, w * 0.15, h * 0.07);
      ctx.strokeStyle = '#c8a96e';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x1, wainscotY + h * 0.01);
      ctx.lineTo(x1, wainscotY - h * 0.06);
      ctx.moveTo(x1 - w * 0.028, wainscotY - h * 0.05);
      ctx.lineTo(x1 + w * 0.028, wainscotY - h * 0.05);
      ctx.stroke();

      // Hotspot 2 (+24°): Glowing Celadon Carboys
      drawApothecaryShelf(ctx, yawToX(24, w), wallTop + h * 0.04, w * 0.13, h * 0.23, palette.accent, '#c2a36b');

      // Hotspot 3 (+68°): Turned Stopper Rack
      const x3 = yawToX(68, w);
      ctx.fillStyle = '#38342e';
      ctx.fillRect(x3 - w * 0.055, wallTop + h * 0.06, w * 0.11, h * 0.16);
      ctx.fillStyle = '#c8a96e';
      for (let c = 0; c < 6; c++) {
        ctx.beginPath();
        ctx.arc(x3 - w * 0.042 + c * (w * 0.017), wallTop + h * 0.14, Math.max(3, w * 0.004), 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // Salon
      // Hotspot 1 (-16°): Porcelain Blotter Table
      const x1 = yawToX(-16, w);
      ctx.fillStyle = '#f3efe6';
      ctx.fillRect(x1 - w * 0.07, wainscotY + h * 0.02, w * 0.14, h * 0.06);
      ctx.fillStyle = '#262522';
      ctx.fillRect(x1 - w * 0.03, wainscotY + h * 0.08, w * 0.06, h * 0.08);

      // Hotspot 2 (+32°): Archival Type Specimen Press
      const x2 = yawToX(32, w);
      ctx.fillStyle = '#262522';
      ctx.fillRect(x2 - w * 0.05, wallTop + h * 0.07, w * 0.1, h * 0.22);
      ctx.strokeStyle = '#a8402a';
      ctx.lineWidth = 2;
      ctx.strokeRect(x2 - w * 0.04, wallTop + h * 0.085, w * 0.08, h * 0.11);

      // Hotspot 3 (-58°): Conditioning Alcove
      drawApothecaryShelf(ctx, yawToX(-58, w), wallTop + h * 0.05, w * 0.1, h * 0.22, '#cbd9cd', palette.trim);
    }

    // Subtle brass compass band near eye-line horizon
    ctx.fillStyle = 'rgba(200, 169, 110, 0.25)';
    ctx.fillRect(0, h * 0.502, w, 1.5);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.mapping = THREE.EquirectangularReflectionMapping;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.anisotropy = Math.min(4, maxAnisotropy);
  texture.generateMipmaps = true;
  texture.needsUpdate = true;

  return texture;
}
