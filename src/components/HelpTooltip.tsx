import React, { useEffect, useId, useRef, useState } from 'react';

interface HelpTooltipProps {
  text: string;
  triggerAriaLabel: string;
  align?: 'left' | 'right' | 'center';
  tone?: 'light' | 'dark';
}

export const HelpTooltip: React.FC<HelpTooltipProps> = ({
  text,
  triggerAriaLabel,
  align = 'center',
  tone = 'light',
}) => {
  const [open, setOpen] = useState(false);
  const [pinned, setPinned] = useState(false);
  const containerRef = useRef<HTMLSpanElement | null>(null);
  const tooltipId = useId();

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (e: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
        setPinned(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        setPinned(false);
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const alignClass =
    align === 'left'
      ? 'left-0'
      : align === 'right'
      ? 'right-0'
      : 'left-1/2 -translate-x-1/2';

  const triggerClass =
    tone === 'dark'
      ? 'border-graphite-muted text-graphite-muted hover:text-celadon hover:border-celadon focus-visible:outline-celadon'
      : 'border-outline text-outline hover:text-primary hover:border-primary focus-visible:outline-primary';

  return (
    <span
      ref={containerRef}
      className="relative inline-flex items-center align-middle"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => {
        if (!pinned) setOpen(false);
      }}
    >
      <button
        type="button"
        aria-label={triggerAriaLabel}
        aria-expanded={open}
        aria-describedby={open ? tooltipId : undefined}
        onClick={(e) => {
          e.stopPropagation();
          setPinned((prev) => {
            const next = !prev;
            setOpen(next);
            return next;
          });
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => {
          if (!pinned) setOpen(false);
        }}
        className={`inline-flex items-center justify-center w-5 h-5 rounded-full border font-mono text-[10px] leading-none font-semibold cursor-pointer transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${triggerClass}`}
      >
        ?
      </button>

      {open && (
        <span
          id={tooltipId}
          role="tooltip"
          className={`absolute top-full mt-gutter-xs z-30 w-60 sm:w-64 p-gutter-sm bg-graphite text-on-graphite border border-outline-variant rounded-xs font-body text-xs leading-relaxed shadow-sm text-left normal-case tracking-normal ${alignClass}`}
        >
          {text}
        </span>
      )}
    </span>
  );
};
