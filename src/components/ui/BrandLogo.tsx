import { useState } from 'react';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<BrandLogoProps['size']>, string> = {
  sm: 'h-8 w-auto',
  md: 'h-10 w-auto',
  lg: 'h-14 w-auto sm:h-16',
};

/**
 * Renders the custom SOLACE metallic wing-crest emblem (/solace-logo.png)
 * with theme-tuned filters so it blends cleanly onto both #F6F2EC warm paper
 * and #141311 dark surfaces, falling back gracefully to Fraunces serif type.
 */
export function BrandLogo({ size = 'md', className = '' }: BrandLogoProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <span
        className={`font-editorial inline-flex items-baseline gap-1.5 text-xl font-normal tracking-tight ${className}`}
        style={{ color: 'var(--ink)' }}
      >
        SOLACE
      </span>
    );
  }

  return (
    <img
      src="/solace-logo.png"
      alt="SOLACE — Turn Your Pain Into Strength"
      width={1024}
      height={343}
      onError={() => setFailed(true)}
      className={`solace-logo-img select-none object-contain ${SIZE_CLASSES[size]} ${className}`}
    />
  );
}
