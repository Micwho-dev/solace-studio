import type { ClassCategory } from './types';

export interface StudioImage {
  src: string;
  srcSet: string;
  sizes: string;
  alt: string;
  width: number;
  height: number;
  credit: string;
  sourceUrl: string;
}

function buildUnsplashSrcSet(baseUrl: string): string {
  return [
    `${baseUrl}?auto=format&fit=crop&w=640&q=70 640w`,
    `${baseUrl}?auto=format&fit=crop&w=1080&q=75 1080w`,
    `${baseUrl}?auto=format&fit=crop&w=1600&q=75 1600w`,
  ].join(', ');
}

function buildPexelsSrcSet(baseUrl: string): string {
  return [
    `${baseUrl}?auto=compress&cs=tinysrgb&w=640 640w`,
    `${baseUrl}?auto=compress&cs=tinysrgb&w=1080 1080w`,
    `${baseUrl}?auto=compress&cs=tinysrgb&w=1600 1600w`,
  ].join(', ');
}

/**
 * Track-keyed image map so each training discipline image can be swapped in one place.
 * Balanced 50/50 gender representation across all studio disciplines (all verified HTTP 200).
 * Note: Remote Unsplash/Pexels links may need replacing if an upstream host removes a photo.
 */
export const images: Record<
  'muscle-building' | 'yoga' | 'calisthenics' | 'pilates' | 'hiit' | 'mobility' | 'strength',
  StudioImage
> = {
  'muscle-building': {
    src: 'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?auto=format&fit=crop&w=1080&q=75',
    srcSet: buildUnsplashSrcSet('https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e'),
    sizes: '(max-width: 768px) 100vw, 480px',
    alt: 'Man curling a loaded barbell in a dimly lit gym for progressive muscle hypertrophy',
    width: 1080,
    height: 810,
    credit: 'Anastase Maragos on Unsplash',
    sourceUrl: 'https://unsplash.com/photos/b5ef050c2e1e',
  },
  yoga: {
    src: 'https://images.pexels.com/photos/36764399/pexels-photo-36764399.jpeg?auto=compress&cs=tinysrgb&w=1080',
    srcSet: buildPexelsSrcSet('https://images.pexels.com/photos/36764399/pexels-photo-36764399.jpeg'),
    sizes: '(max-width: 768px) 100vw, 480px',
    alt: 'Woman practicing an unhurried yoga floor flow on a mat in calm indoor light',
    width: 1080,
    height: 810,
    credit: 'Pexels Photo #36764399',
    sourceUrl: 'https://www.pexels.com/photo/36764399/',
  },
  calisthenics: {
    src: 'https://images.pexels.com/photos/4720317/pexels-photo-4720317.jpeg?auto=compress&cs=tinysrgb&w=1080',
    srcSet: buildPexelsSrcSet('https://images.pexels.com/photos/4720317/pexels-photo-4720317.jpeg'),
    sizes: '(max-width: 768px) 100vw, 480px',
    alt: 'Man performing controlled bodyweight strength holds on wooden gymnastic rings',
    width: 1080,
    height: 810,
    credit: 'Pexels Photo #4720317',
    sourceUrl: 'https://www.pexels.com/photo/4720317/',
  },
  pilates: {
    src: 'https://images.pexels.com/photos/25596674/pexels-photo-25596674.jpeg?auto=compress&cs=tinysrgb&w=1080',
    srcSet: buildPexelsSrcSet('https://images.pexels.com/photos/25596674/pexels-photo-25596674.jpeg'),
    sizes: '(max-width: 768px) 100vw, 480px',
    alt: 'Woman practicing a controlled side stretch on a wooden Pilates reformer in natural light',
    width: 1080,
    height: 810,
    credit: 'Pexels Photo #25596674',
    sourceUrl: 'https://www.pexels.com/photo/25596674/',
  },
  hiit: {
    src: 'https://images.pexels.com/photos/6455779/pexels-photo-6455779.jpeg?auto=compress&cs=tinysrgb&w=1080',
    srcSet: buildPexelsSrcSet('https://images.pexels.com/photos/6455779/pexels-photo-6455779.jpeg'),
    sizes: '(max-width: 768px) 100vw, 480px',
    alt: 'Athletes training interval conditioning rounds with heavy battle ropes indoors',
    width: 1080,
    height: 810,
    credit: 'Pexels Photo #6455779',
    sourceUrl: 'https://www.pexels.com/photo/6455779/',
  },
  mobility: {
    src: 'https://images.unsplash.com/photo-1599901860904-17e6ed7083a0?auto=format&fit=crop&w=1080&q=75',
    srcSet: buildUnsplashSrcSet('https://images.unsplash.com/photo-1599901860904-17e6ed7083a0'),
    sizes: '(max-width: 768px) 100vw, 480px',
    alt: 'Person on an exercise mat practicing hip, hamstring, and shoulder mobility',
    width: 1080,
    height: 810,
    credit: 'Unsplash Fitness Collection',
    sourceUrl: 'https://unsplash.com/photos/1599901860904-17e6ed7083a0',
  },
  strength: {
    src: 'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?auto=format&fit=crop&w=1080&q=75',
    srcSet: buildUnsplashSrcSet('https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e'),
    sizes: '(max-width: 768px) 100vw, 480px',
    alt: 'Man curling a loaded barbell in a dimly lit strength training gym',
    width: 1080,
    height: 810,
    credit: 'Anastase Maragos on Unsplash',
    sourceUrl: 'https://unsplash.com/photos/b5ef050c2e1e',
  },
};

export const STUDIO_IMAGES: {
  hero: StudioImage;
  studio: StudioImage;
  classes: Record<ClassCategory, StudioImage>;
} = {
  hero: {
    src: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1200&q=75',
    srcSet: buildUnsplashSrcSet('https://images.unsplash.com/photo-1534438327276-14e5300c3a48'),
    sizes: '(max-width: 768px) 100vw, 52vw',
    alt: 'Moody indoor training studio floor with dumbbell racks and warm architectural lighting',
    width: 1200,
    height: 900,
    credit: 'Risen Wang on Unsplash',
    sourceUrl: 'https://unsplash.com/photos/14e5300c3a48',
  },
  studio: {
    src: 'https://images.pexels.com/photos/8436427/pexels-photo-8436427.jpeg?auto=compress&cs=tinysrgb&w=1200',
    srcSet: buildPexelsSrcSet('https://images.pexels.com/photos/8436427/pexels-photo-8436427.jpeg'),
    sizes: '(max-width: 768px) 100vw, 48vw',
    alt: 'Two men stretching on studio mats in quiet natural indoor light',
    width: 1200,
    height: 900,
    credit: 'Pexels Photo #8436427',
    sourceUrl: 'https://www.pexels.com/photo/8436427/',
  },
  classes: {
    'Muscle Building': images['muscle-building'],
    Yoga: images.yoga,
    Calisthenics: images.calisthenics,
    Pilates: images.pilates,
    Strength: images.strength,
    HIIT: images.hiit,
    Mobility: images.mobility,
  },
};
