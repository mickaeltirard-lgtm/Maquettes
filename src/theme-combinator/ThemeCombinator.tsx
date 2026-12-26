import React, { useCallback, useEffect, useId, useState } from 'react';
import { ChevronLeft, ChevronRight, Palette, RotateCcw, Shuffle, X } from 'lucide-react';
import './combinator.css';
import {
  COLOR_THEMES,
  COMBINATOR_LABELS,
  INITIAL_COMBINATOR_STATE,
  LAYOUT_THEMES,
  MOTION_THEMES,
  type CombinatorAxisOption,
  type CombinatorState,
} from './themes';

const AXIS_COUNT = 11;

function stepLoop(current: number, delta: 1 | -1): number {
  return (current + delta + AXIS_COUNT) % AXIS_COUNT;
}

function pickRandomDistinct(prev: CombinatorState): CombinatorState {
  for (let i = 0; i < 12; i++) {
    const candidate: CombinatorState = {
      color: Math.floor(Math.random() * AXIS_COUNT),
      layout: Math.floor(Math.random() * AXIS_COUNT),
      motion: Math.floor(Math.random() * AXIS_COUNT),
    };
    if (
      candidate.color !== prev.color ||
      candidate.layout !== prev.layout ||
      candidate.motion !== prev.motion
    ) {
      return candidate;
    }
  }
  return {
    color: stepLoop(prev.color, 1),
    layout: stepLoop(prev.layout, 1),
    motion: stepLoop(prev.motion, 1),
  };
}

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return (
    tag === 'INPUT' ||
    tag === 'TEXTAREA' ||
    tag === 'SELECT' ||
    target.isContentEditable
  );
}

interface AxisRowProps {
  id: string;
  label: string;
  value: number;
  options: readonly CombinatorAxisOption[];
  onChange: (next: number) => void;
}

const AxisRow: React.FC<AxisRowProps> = ({ id, label, value, options, onChange }) => {
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center justify-between">
        <label htmlFor={id} className="font-mono text-[10px] uppercase text-graphite-muted">
          {label}
        </label>
        <span className="font-mono text-[10px] text-celadon tabular-nums">{value}/10</span>
      </div>
      <div className="flex items-center gap-1">
        <button
          type="button"
          aria-label={`${COMBINATOR_LABELS.prevAria} ${label}`}
          onClick={() => onChange(stepLoop(value, -1))}
          className="inline-flex items-center justify-center w-7 h-7 bg-graphite-elevated border border-outline text-on-graphite rounded-xs cursor-pointer hover:text-celadon hover:border-celadon focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-celadon shrink-0"
        >
          <ChevronLeft size={14} aria-hidden="true" />
        </button>

        <select
          id={id}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="flex-1 min-w-0 h-7 px-2 bg-graphite-elevated border border-outline text-on-graphite font-mono text-[11px] rounded-xs cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-celadon"
        >
          {options.map((opt) => (
            <option key={opt.id} value={opt.id}>
              {opt.label}
            </option>
          ))}
        </select>

        <button
          type="button"
          aria-label={`${COMBINATOR_LABELS.nextAria} ${label}`}
          onClick={() => onChange(stepLoop(value, 1))}
          className="inline-flex items-center justify-center w-7 h-7 bg-graphite-elevated border border-outline text-on-graphite rounded-xs cursor-pointer hover:text-celadon hover:border-celadon focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-celadon shrink-0"
        >
          <ChevronRight size={14} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};

export const ThemeCombinator: React.FC = () => {
  const [state, setState] = useState<CombinatorState>(INITIAL_COMBINATOR_STATE);
  const [open, setOpen] = useState(false);
  const [systemReducedMotion, setSystemReducedMotion] = useState(false);
  const [appReducedMotion, setAppReducedMotion] = useState(false);

  const colorSelectId = useId();
  const layoutSelectId = useId();
  const motionSelectId = useId();

  // Sync data-color, data-layout, data-motion onto root <html> cleanly
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-color', String(state.color));
    root.setAttribute('data-layout', String(state.layout));
    root.setAttribute('data-motion', String(state.motion));
  }, [state.color, state.layout, state.motion]);

  // Cleanly remove attributes if combinator unmounts
  useEffect(() => {
    return () => {
      const root = document.documentElement;
      root.removeAttribute('data-color');
      root.removeAttribute('data-layout');
      root.removeAttribute('data-motion');
    };
  }, []);

  // Recompute layout geometry observers (e.g. ScrollTrigger) when layout mode switches
  useEffect(() => {
    const rafId = requestAnimationFrame(() => {
      window.dispatchEvent(new Event('resize'));
    });
    return () => cancelAnimationFrame(rafId);
  }, [state.layout]);

  // Observe prefers-reduced-motion & root data-reduce-motion
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncMotionFlags = () => {
      setSystemReducedMotion(mq.matches);
      setAppReducedMotion(document.documentElement.dataset.reduceMotion === 'true');
    };
    syncMotionFlags();

    const observer = new MutationObserver(syncMotionFlags);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-reduce-motion'],
    });

    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', syncMotionFlags);
    }

    return () => {
      observer.disconnect();
      if (typeof mq.removeEventListener === 'function') {
        mq.removeEventListener('change', syncMotionFlags);
      }
    };
  }, []);

  const randomize = useCallback(() => {
    setState((prev) => pickRandomDistinct(prev));
  }, []);

  const reset = useCallback(() => {
    setState(INITIAL_COMBINATOR_STATE);
  }, []);

  // Optional keyboard shortcuts (strictly disabled inside input/textarea/select)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isEditableTarget(e.target)) return;
      if (!e.altKey || !e.shiftKey) return;

      const key = e.key.toLowerCase();
      if (key === 'r') {
        e.preventDefault();
        randomize();
      } else if (key === '0') {
        e.preventDefault();
        reset();
      } else if (key === 'c') {
        e.preventDefault();
        setState((prev) => ({ ...prev, color: stepLoop(prev.color, 1) }));
      } else if (key === 'l') {
        e.preventDefault();
        setState((prev) => ({ ...prev, layout: stepLoop(prev.layout, 1) }));
      } else if (key === 'm') {
        e.preventDefault();
        setState((prev) => ({ ...prev, motion: stepLoop(prev.motion, 1) }));
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [randomize, reset]);

  const isOriginal = state.color === 0 && state.layout === 0 && state.motion === 0;
  const isMotionPaused = systemReducedMotion || appReducedMotion;

  return (
    <div
      data-combinator-ui="true"
      className="fixed bottom-3 right-3 z-50 flex flex-col items-end gap-2 font-sans"
    >
      {open && (
        <section
          aria-label={COMBINATOR_LABELS.panelTitle}
          className="w-80 max-w-[calc(100vw-24px)] bg-graphite text-on-graphite border border-celadon rounded-xs p-3 shadow-lg flex flex-col gap-3"
        >
          <div className="flex items-center justify-between gap-2 border-b border-graphite-elevated pb-2">
            <div className="flex items-center gap-2">
              <Palette size={14} className="text-celadon shrink-0" aria-hidden="true" />
              <span className="font-mono text-[11px] uppercase text-celadon font-semibold">
                {COMBINATOR_LABELS.panelTitle}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-[11px] text-on-graphite tabular-nums">
                {state.color}/{state.layout}/{state.motion}
              </span>
              <button
                type="button"
                aria-label={COMBINATOR_LABELS.closeAria}
                onClick={() => setOpen(false)}
                className="p-0.5 text-graphite-muted hover:text-on-graphite cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-celadon"
              >
                <X size={14} aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-2.5">
            <AxisRow
              id={colorSelectId}
              label={COMBINATOR_LABELS.colorAxis}
              value={state.color}
              options={COLOR_THEMES}
              onChange={(color) => setState((prev) => ({ ...prev, color }))}
            />
            <AxisRow
              id={layoutSelectId}
              label={COMBINATOR_LABELS.layoutAxis}
              value={state.layout}
              options={LAYOUT_THEMES}
              onChange={(layout) => setState((prev) => ({ ...prev, layout }))}
            />
            <AxisRow
              id={motionSelectId}
              label={COMBINATOR_LABELS.motionAxis}
              value={state.motion}
              options={MOTION_THEMES}
              onChange={(motion) => setState((prev) => ({ ...prev, motion }))}
            />
          </div>

          {isMotionPaused && (
            <p className="font-mono text-[10px] text-celadon border border-graphite-elevated bg-graphite-elevated px-2 py-1 rounded-xs">
              {COMBINATOR_LABELS.reducedMotionNote}
            </p>
          )}

          <div className="grid grid-cols-2 gap-1.5 pt-1 border-t border-graphite-elevated">
            <button
              type="button"
              onClick={randomize}
              className="inline-flex items-center justify-center gap-1.5 py-1.5 px-2 bg-celadon text-on-celadon font-mono text-[11px] uppercase rounded-xs cursor-pointer hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-celadon"
            >
              <Shuffle size={12} aria-hidden="true" />
              {COMBINATOR_LABELS.randomBtn}
            </button>
            <button
              type="button"
              disabled={isOriginal}
              onClick={reset}
              className="inline-flex items-center justify-center gap-1.5 py-1.5 px-2 bg-graphite-elevated border border-outline text-on-graphite font-mono text-[11px] uppercase rounded-xs cursor-pointer hover:text-celadon hover:border-celadon disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-celadon"
            >
              <RotateCcw size={12} aria-hidden="true" />
              {COMBINATOR_LABELS.resetBtn}
            </button>
          </div>

          <p className="font-mono text-[10px] leading-snug text-graphite-muted">
            {COMBINATOR_LABELS.shortcutsHint}
          </p>
        </section>
      )}

      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex items-center gap-2 px-3 py-1.5 bg-graphite text-on-graphite border border-celadon rounded-xs shadow-md font-mono text-[11px] uppercase cursor-pointer hover:bg-graphite-elevated focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-celadon"
      >
        <Palette size={13} className="text-celadon shrink-0" aria-hidden="true" />
        <span>{COMBINATOR_LABELS.toggleBtn}</span>
        <span className="text-celadon tabular-nums">
          {state.color}/{state.layout}/{state.motion}
        </span>
      </button>
    </div>
  );
};
