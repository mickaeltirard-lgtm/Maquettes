import React, { useState } from 'react';
import { scheduleScrollTriggerRefresh } from '../motion/scrollEngine';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export const ResilientImage: React.FC<ResilientImageProps> = ({
  src,
  alt,
  className = '',
  fallbackLabel,
}) => {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center gap-gutter-sm bg-surface-container text-on-surface-variant p-gutter-lg text-center ${className}`}
      >
        <svg
          width="48"
          height="76"
          viewBox="0 0 72 128"
          fill="none"
          aria-hidden="true"
          className="text-outline"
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
        <span className="font-mono text-mono-sm uppercase text-outline">
          {fallbackLabel || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onLoad={() => scheduleScrollTriggerRefresh()}
      onError={() => {
        setHasError(true);
        scheduleScrollTriggerRefresh();
      }}
      className={className}
    />
  );
};
