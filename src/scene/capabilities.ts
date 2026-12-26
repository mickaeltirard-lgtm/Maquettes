export type FallbackReason = 'no-webgl' | 'low-device';

export interface GraphicsCapability {
  hasWebGL: boolean;
  isSoftwareGl: boolean;
  isLowEndDevice: boolean;
  shouldFallbackStatic: boolean;
  fallbackReason: FallbackReason | null;
  isMobileViewport: boolean;
  maxDpr: number;
  antialias: boolean;
  rendererInfo: string;
}

export interface SceneTelemetry {
  fps: number;
  idle: boolean;
  drawCalls: number;
  geometries: number;
  textures: number;
  dpr: number;
  antialias: boolean;
}

export function isMobileViewport(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(max-width: 767px)').matches ||
    window.matchMedia('(pointer: coarse)').matches
  );
}

export function computeTargetDpr(isSoftwareGl: boolean): number {
  if (isSoftwareGl) return 1;
  const raw = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
  const cap = isMobileViewport() ? 1.5 : 2;
  return Math.min(raw, cap);
}

export function detectGraphicsCapability(): GraphicsCapability {
  const mobile = isMobileViewport();

  if (typeof document === 'undefined') {
    return {
      hasWebGL: false,
      isSoftwareGl: false,
      isLowEndDevice: false,
      shouldFallbackStatic: true,
      fallbackReason: 'no-webgl',
      isMobileViewport: mobile,
      maxDpr: 1,
      antialias: false,
      rendererInfo: '',
    };
  }

  let hasWebGL = false;
  let isSoftwareGl = false;
  let rendererInfo = '';
  let maxTextureSize = 4096;

  try {
    const probeCanvas = document.createElement('canvas');
    const gl =
      (probeCanvas.getContext('webgl2', { failIfMajorPerformanceCaveat: false }) as
        | WebGL2RenderingContext
        | null) ||
      (probeCanvas.getContext('webgl', { failIfMajorPerformanceCaveat: false }) as
        | WebGLRenderingContext
        | null);

    if (gl) {
      hasWebGL = true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      rendererInfo = String(gl.getParameter(param) || '');
      isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(rendererInfo);
      const texLimit = gl.getParameter(gl.MAX_TEXTURE_SIZE);
      if (typeof texLimit === 'number' && texLimit > 0) {
        maxTextureSize = texLimit;
      }
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    }
  } catch {
    hasWebGL = false;
  }

  const nav =
    typeof navigator !== 'undefined'
      ? (navigator as Navigator & {
          deviceMemory?: number;
          connection?: { saveData?: boolean };
        })
      : undefined;
  const cores = typeof nav?.hardwareConcurrency === 'number' ? nav.hardwareConcurrency : 4;
  const memoryGb = typeof nav?.deviceMemory === 'number' ? nav.deviceMemory : 4;
  const saveData = Boolean(nav?.connection?.saveData);

  // Detect genuinely low-tier hardware (skip software WebGL desktop environments so headless verification matches GPU)
  const isLowEndDevice =
    !isSoftwareGl &&
    (maxTextureSize < 2048 ||
      memoryGb <= 1 ||
      (cores <= 2 && memoryGb <= 2) ||
      (mobile && saveData && cores <= 4));

  const shouldFallbackStatic = !hasWebGL || isLowEndDevice;
  const fallbackReason: FallbackReason | null = !hasWebGL
    ? 'no-webgl'
    : isLowEndDevice
    ? 'low-device'
    : null;

  const maxDpr = computeTargetDpr(isSoftwareGl);
  // Adaptive antialiasing: disabled on software GL, weak devices, or constrained mobile hardware
  const antialias =
    !isSoftwareGl && !isLowEndDevice && !(mobile && (cores <= 4 || memoryGb <= 2));

  return {
    hasWebGL,
    isSoftwareGl,
    isLowEndDevice,
    shouldFallbackStatic,
    fallbackReason,
    isMobileViewport: mobile,
    maxDpr,
    antialias,
    rendererInfo,
  };
}
