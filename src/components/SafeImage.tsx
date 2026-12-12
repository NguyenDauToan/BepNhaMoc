import React, { useState } from 'react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackType?: 'dish' | 'store' | 'avatar';
  fallbackLabel?: string;
}

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt,
  className = '',
  fallbackType = 'dish',
  fallbackLabel,
}) => {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    if (fallbackType === 'avatar') {
      return (
        <div
          className={`flex items-center justify-center bg-light-primary-container text-light-on-primary-container font-title font-semibold select-none ${className}`}
          aria-label={alt}
        >
          <svg viewBox="0 0 48 48" className="w-full h-full" aria-hidden="true">
            <rect width="48" height="48" fill="#AFD472" />
            <circle cx="24" cy="18" r="8" fill="#496811" />
            <path d="M10 42 C10 31, 38 31, 38 42" fill="#496811" />
          </svg>
        </div>
      );
    }

    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-light-surface-container-low to-light-surface-container text-light-primary p-2 text-center ${className}`}
        aria-label={alt}
      >
        <span className="material-symbols-outlined text-2xl opacity-70" aria-hidden="true">
          {fallbackType === 'store' ? 'storefront' : 'restaurant'}
        </span>
        {fallbackLabel && (
          <span className="text-[11px] font-medium mt-1 line-clamp-1 text-light-on-surface-variant">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
