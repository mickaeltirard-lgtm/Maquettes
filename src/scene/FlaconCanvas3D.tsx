import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSillage } from '../store/SillageContext';
import type { FlaconControlsApi } from './R3fFlaconScene';
import {
  detectGraphicsCapability,
  type FallbackReason,
  type SceneTelemetry,
} from './capabilities';

const LazyR3fFlaconScene = lazy(() => import('./R3fFlaconScene'));

interface FlaconCanvas3DProps {
  reduceMotion: boolean;
  ariaLabel: string;
  turntable?: boolean;
  resetViewSignal?: number;
  subscribeScrollProgress?: (listener: (progress: number) => void) => () => void;
  onCameraChange?: (metrics: { fov: number; yawDeg: number }) => void;
  onTelemetry?: (telemetry: SceneTelemetry) => void;
  onWebGLUnavailable?: (reason?: FallbackReason) => void;
  className?: string;
}

const ProgressStageLoader: React.FC<{ progress: number }> = ({ progress }) => {
  const { t } = useSillage();
  return (
    <div className="w-full h-full flex flex-col items-center justify-center gap-gutter-lg p-gutter-xl bg-graphite">
      <svg
        width="64"
        height="112"
        viewBox="0 0 72 128"
        fill="none"
        aria-hidden="true"
        className="text-celadon"
      >
        <rect x="24" y="6" width="24" height="22" stroke="currentColor" strokeWidth="1.5" />
        <rect x="29" y="28" width="14" height="10" stroke="currentColor" strokeWidth="1.5" />
        <path
          d="M14 44 C14 40 20 38 36 38 C52 38 58 40 58 44 L60 116 C60 119 57 122 54 122 L18 122 C15 122 12 119 12 116 Z"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <rect
          x="20"
          y="62"
          width="32"
          height="40"
          stroke="currentColor"
          strokeWidth="1"
          strokeDasharray="2 2"
        />
      </svg>
      <div className="w-56 md:w-64 flex flex-col gap-gutter-xs">
        <div className="flex items-center justify-between">
          <span className="font-mono text-mono-sm uppercase text-on-graphite">
            {t.home.stage.loadingLabel}
          </span>
          <span className="font-mono text-mono-sm text-celadon tabular-nums">
            {progress}%
          </span>
        </div>
        <div className="w-full h-1 bg-graphite-elevated overflow-hidden">
          <div
            className="h-full bg-primary transition-[width] duration-150 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  );
};

export const FlaconCanvas3D: React.FC<FlaconCanvas3DProps> = React.memo(
  ({
    reduceMotion,
    ariaLabel,
    turntable = false,
    resetViewSignal = 0,
    subscribeScrollProgress,
    onCameraChange,
    onTelemetry,
    onWebGLUnavailable,
    className = '',
  }) => {
    const { getFlaconConfigSnapshot, subscribeFlaconConfig } = useSillage();
    const initialConfigRef = useRef(getFlaconConfigSnapshot());

    const capability = useMemo(() => detectGraphicsCapability(), []);
    const [canMount3D, setCanMount3D] = useState(false);
    const [sceneReady, setSceneReady] = useState(false);
    const [loadProgress, setLoadProgress] = useState(18);
    const controlsApiRef = useRef<FlaconControlsApi | null>(null);

    const onCameraChangeRef = useRef(onCameraChange);
    const onTelemetryRef = useRef(onTelemetry);
    const onWebGLUnavailableRef = useRef(onWebGLUnavailable);

    useEffect(() => {
      onCameraChangeRef.current = onCameraChange;
      onTelemetryRef.current = onTelemetry;
      onWebGLUnavailableRef.current = onWebGLUnavailable;
    }, [onCameraChange, onTelemetry, onWebGLUnavailable]);

    const stableCameraChange = useCallback(
      (metrics: { fov: number; yawDeg: number }) => onCameraChangeRef.current?.(metrics),
      []
    );
    const stableTelemetry = useCallback(
      (telemetry: SceneTelemetry) => onTelemetryRef.current?.(telemetry),
      []
    );
    const stableReady = useCallback(() => {
      setLoadProgress(100);
      setSceneReady(true);
    }, []);
    const stableFatalError = useCallback(() => {
      onWebGLUnavailableRef.current?.('no-webgl');
    }, []);

    useEffect(() => {
      if (capability.shouldFallbackStatic) {
        onWebGLUnavailableRef.current?.(capability.fallbackReason ?? 'no-webgl');
        return;
      }

      const rafId = requestAnimationFrame(() => {
        setLoadProgress(48);
        setCanMount3D(true);
      });

      return () => cancelAnimationFrame(rafId);
    }, [capability]);

    useEffect(() => {
      if (!canMount3D || sceneReady) return;
      const t1 = window.setTimeout(() => setLoadProgress((p) => Math.max(p, 74)), 140);
      const t2 = window.setTimeout(() => setLoadProgress((p) => Math.max(p, 90)), 360);
      return () => {
        window.clearTimeout(t1);
        window.clearTimeout(t2);
      };
    }, [canMount3D, sceneReady]);

    useEffect(() => {
      if (resetViewSignal > 0) {
        controlsApiRef.current?.resetCamera();
      }
    }, [resetViewSignal]);

    if (capability.shouldFallbackStatic) {
      return null;
    }

    const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
      const step = (12 * Math.PI) / 180;
      switch (e.key) {
        case 'ArrowLeft':
          e.preventDefault();
          controlsApiRef.current?.nudgeCamera(-step, 0, 1);
          break;
        case 'ArrowRight':
          e.preventDefault();
          controlsApiRef.current?.nudgeCamera(step, 0, 1);
          break;
        case 'ArrowUp':
          e.preventDefault();
          controlsApiRef.current?.nudgeCamera(0, -step * 0.7, 1);
          break;
        case 'ArrowDown':
          e.preventDefault();
          controlsApiRef.current?.nudgeCamera(0, step * 0.7, 1);
          break;
        case '+':
        case '=':
          e.preventDefault();
          controlsApiRef.current?.nudgeCamera(0, 0, 0.9);
          break;
        case '-':
        case '_':
          e.preventDefault();
          controlsApiRef.current?.nudgeCamera(0, 0, 1.1);
          break;
        default:
          break;
      }
    };

    return (
      <div
        tabIndex={0}
        role="img"
        aria-label={ariaLabel}
        onKeyDown={handleKeyDown}
        className={`relative w-full h-full cursor-grab active:cursor-grabbing focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-celadon ${className}`}
      >
        {!canMount3D ? (
          <ProgressStageLoader progress={loadProgress} />
        ) : (
          <Suspense fallback={<ProgressStageLoader progress={loadProgress} />}>
            <LazyR3fFlaconScene
              initialConfig={initialConfigRef.current}
              subscribeConfig={subscribeFlaconConfig}
              subscribeScrollProgress={subscribeScrollProgress}
              reduceMotion={reduceMotion}
              turntable={turntable}
              capability={capability}
              controlsApiRef={controlsApiRef}
              onCameraChange={stableCameraChange}
              onTelemetry={stableTelemetry}
              onReady={stableReady}
              onContextFatalError={stableFatalError}
            />
          </Suspense>
        )}

        {canMount3D && !sceneReady && (
          <div className="pointer-events-none absolute inset-0">
            <ProgressStageLoader progress={loadProgress} />
          </div>
        )}
      </div>
    );
  }
);
