import React from 'react';

export function BrandLogo({
  variant = 'dark',
  size = 'md',
  className = '',
}: {
  variant?: 'dark' | 'light';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}) {
  const src =
    variant === 'light'
      ? '/assets/orbi-logo-white.png'
      : '/assets/orbi-logo-dark.png';

  const heightClass =
    size === 'sm'
      ? 'h-6 w-auto'
      : size === 'lg'
        ? 'h-9 sm:h-10 w-auto'
        : 'h-7 sm:h-8 w-auto';

  return (
    <img
      src={src}
      alt="ORBI"
      referrerPolicy="no-referrer"
      className={`block shrink-0 object-contain select-none ${heightClass} ${className}`}
    />
  );
}
