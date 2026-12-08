import { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import type { StudioImage } from '../../lib/images';

interface EditorialImageProps {
  image: StudioImage;
  priority?: boolean;
  className?: string;
  aspectClassName?: string;
  fallbackLabel?: string;
}

export function EditorialImage({
  image,
  priority = false,
  className = '',
  aspectClassName = 'aspect-[4/3]',
  fallbackLabel,
}: EditorialImageProps) {
  const [loaded, setLoaded] = useState(false);
  const [errored, setErrored] = useState(false);
  const reduced = useReducedMotion();

  if (errored) {
    return (
      <div
        role="img"
        aria-label={image.alt}
        className={`relative flex items-end overflow-hidden rounded-[var(--radius-card)] border p-6 ${aspectClassName} ${className}`}
        style={{
          borderColor: 'var(--hairline)',
          background:
            'radial-gradient(circle at 20% 20%, var(--accent-soft), var(--surface-elevated) 72%)',
        }}
      >
        <div>
          <p
            className="text-xs uppercase tracking-[0.18em]"
            style={{ color: 'var(--accent-ink)' }}
          >
            SOLACE STUDIO
          </p>
          <p
            className="font-editorial mt-1 text-lg"
            style={{ color: 'var(--ink)' }}
          >
            {fallbackLabel ?? image.alt}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden rounded-[var(--radius-card)] border ${aspectClassName} ${className}`}
      style={{
        borderColor: 'var(--hairline)',
        backgroundColor: 'var(--accent-soft)',
      }}
    >
      {!loaded && (
        <div
          aria-hidden="true"
          className="skeleton-shimmer absolute inset-0"
        />
      )}
      <motion.img
        src={image.src}
        srcSet={image.srcSet}
        sizes={image.sizes}
        alt={image.alt}
        width={image.width}
        height={image.height}
        loading={priority ? 'eager' : 'lazy'}
        decoding={priority ? 'sync' : 'async'}
        onLoad={() => setLoaded(true)}
        onError={() => setErrored(true)}
        initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 1.04 }}
        animate={
          loaded
            ? reduced
              ? { opacity: 1 }
              : { opacity: 1, scale: 1 }
            : { opacity: 0 }
        }
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="solace-photo-grade h-full w-full object-cover"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(28, 27, 25, 0.04) 0%, rgba(196, 98, 63, 0.14) 100%)',
        }}
      />
    </div>
  );
}
