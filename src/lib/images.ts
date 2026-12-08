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
 * Centralized, HTTP-200-verified remote imagery for SOLACE.
 * Note: Remote Unsplash/Pexels links may need replacing if an upstream host removes a photo.
 */
export const STUDIO_IMAGES: {
  hero: StudioImage;
  studio: StudioImage;
  classes: Record<ClassCategory, StudioImage>;
} = {
  hero: {
    src: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=1200&q=75',
    srcSet: buildUnsplashSrcSet('https://images.unsplash.com/photo-1544367567-0f2fcb009e0b'),
    sizes: '(max-width: 768px) 100vw, 52vw',
    alt: 'Calm morning movement session in natural warm light',
    width: 1200,
    height: 900,
    credit: 'Daniel Apodaca on Unsplash',
    sourceUrl: 'https://unsplash.com/photos/1544367567-0f2fcb009e0b',
  },
  studio: {
    src: 'https://images.pexels.com/photos/36764399/pexels-photo-36764399.jpeg?auto=compress&cs=tinysrgb&w=1200',
    srcSet: buildPexelsSrcSet('https://images.pexels.com/photos/36764399/pexels-photo-36764399.jpeg'),
    sizes: '(max-width: 768px) 100vw, 48vw',
    alt: 'Practitioner seated on a studio mat in quiet indoor light',
    width: 1200,
    height: 900,
    credit: 'Pexels Photo #36764399',
    sourceUrl: 'https://www.pexels.com/photo/36764399/',
  },
  classes: {
    'Muscle Building': {
      src: 'https://images.pexels.com/photos/14591573/pexels-photo-14591573.jpeg?auto=compress&cs=tinysrgb&w=1080',
      srcSet: buildPexelsSrcSet('https://images.pexels.com/photos/14591573/pexels-photo-14591573.jpeg'),
      sizes: '(max-width: 768px) 100vw, 420px',
      alt: 'Hypertrophy and progressive muscle building training',
      width: 1080,
      height: 760,
      credit: 'Pexels Photo #14591573',
      sourceUrl: 'https://www.pexels.com/photo/14591573/',
    },
    Yoga: {
      src: 'https://images.pexels.com/photos/36764399/pexels-photo-36764399.jpeg?auto=compress&cs=tinysrgb&w=1080',
      srcSet: buildPexelsSrcSet('https://images.pexels.com/photos/36764399/pexels-photo-36764399.jpeg'),
      sizes: '(max-width: 768px) 100vw, 420px',
      alt: 'Yoga flow posture on a mat in a quiet sunlit studio',
      width: 1080,
      height: 760,
      credit: 'Pexels Photo #36764399',
      sourceUrl: 'https://www.pexels.com/photo/36764399/',
    },
    Calisthenics: {
      src: 'https://images.pexels.com/photos/25596674/pexels-photo-25596674.jpeg?auto=compress&cs=tinysrgb&w=1080',
      srcSet: buildPexelsSrcSet('https://images.pexels.com/photos/25596674/pexels-photo-25596674.jpeg'),
      sizes: '(max-width: 768px) 100vw, 420px',
      alt: 'Calisthenics bodyweight control and core strength alignment',
      width: 1080,
      height: 760,
      credit: 'Pexels Photo #25596674',
      sourceUrl: 'https://www.pexels.com/photo/25596674/',
    },
    Pilates: {
      src: 'https://images.pexels.com/photos/25596674/pexels-photo-25596674.jpeg?auto=compress&cs=tinysrgb&w=1080',
      srcSet: buildPexelsSrcSet('https://images.pexels.com/photos/25596674/pexels-photo-25596674.jpeg'),
      sizes: '(max-width: 768px) 100vw, 420px',
      alt: 'Controlled Pilates mat alignment and core lengthening',
      width: 1080,
      height: 760,
      credit: 'Pexels Photo #25596674',
      sourceUrl: 'https://www.pexels.com/photo/25596674/',
    },
    Strength: {
      src: 'https://images.pexels.com/photos/14591573/pexels-photo-14591573.jpeg?auto=compress&cs=tinysrgb&w=1080',
      srcSet: buildPexelsSrcSet('https://images.pexels.com/photos/14591573/pexels-photo-14591573.jpeg'),
      sizes: '(max-width: 768px) 100vw, 420px',
      alt: 'Focused strength and stability floor training',
      width: 1080,
      height: 760,
      credit: 'Pexels Photo #14591573',
      sourceUrl: 'https://www.pexels.com/photo/14591573/',
    },
    HIIT: {
      src: 'https://images.unsplash.com/photo-1572341396754-c8b300b56292?auto=format&fit=crop&w=1080&q=70',
      srcSet: buildUnsplashSrcSet('https://images.unsplash.com/photo-1572341396754-c8b300b56292'),
      sizes: '(max-width: 768px) 100vw, 420px',
      alt: 'Studio conditioning and breath-led interval movement',
      width: 1080,
      height: 760,
      credit: 'Unsplash Photo #1572341396754',
      sourceUrl: 'https://unsplash.com',
    },
    Mobility: {
      src: 'https://images.pexels.com/photos/7370807/pexels-photo-7370807.jpeg?auto=compress&cs=tinysrgb&w=1080',
      srcSet: buildPexelsSrcSet('https://images.pexels.com/photos/7370807/pexels-photo-7370807.jpeg'),
      sizes: '(max-width: 768px) 100vw, 420px',
      alt: 'Slow restorative joint mobility stretch on a studio mat',
      width: 1080,
      height: 760,
      credit: 'Pexels Photo #7370807',
      sourceUrl: 'https://www.pexels.com/photo/7370807/',
    },
  },
};
