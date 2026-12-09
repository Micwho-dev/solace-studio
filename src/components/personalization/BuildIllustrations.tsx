import type { BodyTypeId } from '../../lib/bodyTypeMatching';
import type { FigureBody } from '../landing/anatomyMeshBuilder';

interface BuildIllustrationProps {
  variant: BodyTypeId | 'mixed';
  figure?: FigureBody;
  selected?: boolean;
}

const BUILD_IMAGES: Record<
  FigureBody,
  Record<BodyTypeId | 'mixed', { src: string; alt: string }>
> = {
  male: {
    lean: {
      src: '/images/builds/lean.jpg',
      alt: 'Sculpted male studio mannequin showing a Lean Build (ectomorph) frame',
    },
    athletic: {
      src: '/images/builds/athletic.jpg',
      alt: 'Sculpted male studio mannequin showing an Athletic Build (mesomorph) frame',
    },
    solid: {
      src: '/images/builds/solid.jpg',
      alt: 'Sculpted male studio mannequin showing a Solid Build (endomorph) frame',
    },
    mixed: {
      src: '/images/builds/mixed.jpg',
      alt: 'Sculpted male studio mannequin with a terracotta orbital ring representing a hybrid build',
    },
  },
  female: {
    lean: {
      src: '/images/builds/lean-female.jpg',
      alt: 'Sculpted female studio mannequin showing a Lean Build (ectomorph) frame',
    },
    athletic: {
      src: '/images/builds/athletic-female.jpg',
      alt: 'Sculpted female studio mannequin showing an Athletic Build (mesomorph) frame',
    },
    solid: {
      src: '/images/builds/solid-female.jpg',
      alt: 'Sculpted female studio mannequin showing a Solid Build (endomorph) frame',
    },
    mixed: {
      src: '/images/builds/mixed-female.jpg',
      alt: 'Sculpted female studio mannequin with a terracotta orbital ring representing a hybrid build',
    },
  },
};

/**
 * Editorial 3D studio mannequin portraits matching SOLACE's anatomy aesthetic:
 * warm stone-beige mannequin (#cfc5ba), dark shorts/top (#2a2622), dark backdrop (#1c1a17),
 * and subtle terracotta highlight border on selection.
 */
export function BuildIllustration({
  variant,
  figure = 'male',
  selected = false,
}: BuildIllustrationProps) {
  const { src, alt } = BUILD_IMAGES[figure][variant];

  return (
    <div
      className="relative h-28 w-[84px] shrink-0 overflow-hidden rounded-xl border transition-all sm:h-32 sm:w-24"
      style={{
        backgroundColor: '#1c1a17',
        borderColor: selected ? '#e07b5a' : 'var(--hairline)',
        boxShadow: selected
          ? '0 0 0 1px rgba(224, 123, 90, 0.35), 0 8px 20px -8px rgba(224, 123, 90, 0.4)'
          : 'none',
      }}
    >
      <img
        src={src}
        alt={alt}
        loading="lazy"
        className="h-full w-full object-cover object-top select-none"
      />
      {selected && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            boxShadow: 'inset 0 0 18px rgba(224, 123, 90, 0.22)',
          }}
        />
      )}
    </div>
  );
}
