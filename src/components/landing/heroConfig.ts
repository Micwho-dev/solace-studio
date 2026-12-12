/**
 * Central configuration for the SOLACE scroll-driven hero showcase.
 * Tweak pin lengths, scrubbed phase timings, gentle snap, or swap in a .glb path here.
 */

export const HERO_SEQUENCE_CONFIG = {
  /** Scroll container height on desktop (>= 768px) in svh units (200-250svh recommended) */
  desktopPinVh: 220,
  /** Scroll container height on mobile/tablet (< 768px) in svh units (150-180svh recommended) */
  mobilePinVh: 165,

  /** Spring smoothing applied to scrubbed scroll progress (mirrors GSAP scrub ~0.6 feel) */
  scrubSpring: {
    stiffness: 155,
    damping: 26,
    mass: 0.35,
  },

  /** Optional gentle settle snap to State 1 (0) or State 2 (1) after scroll idle */
  gentleSnap: {
    enabled: true,
    /** Minimum progress before snapping to 0, or maximum before snapping to 1 */
    minActive: 0.08,
    maxActive: 0.92,
    /** Progress split point toward State 2 vs State 1 */
    midpoint: 0.45,
    /** Wait time after user stops scrolling before settling cleanly */
    idleDelayMs: 260,
  },

  /** Normalized [start, end] scroll intervals (0 -> 1 across the pinned distance) */
  phases: {
    scrollCueOut: [0.0, 0.1] as const,
    /** Hero inline logo fades out before LandingHeader slides in (~40px) */
    heroBrandFadeOut: [0.0, 0.035] as const,
    headlineShrink: [0.0, 0.4] as const,
    /** "Move at" and "your own pace." glide apart before the kettlebell fills the middle gap */
    linesPart: [0.0, 0.34] as const,
    /** 3D kettlebell fades and scales in centered between "Move at" and "your own pace." */
    modelEnterStart: 0.08,
    modelFullOpacityAt: 0.26,
    /** Named label when 3D kettlebell reaches scale = 1.0 and settles */
    modelLanded: 0.42,
    /** Paragraph begins ONLY after modelLanded */
    paragraphIn: [0.46, 0.7] as const,
    ctasIn: [0.64, 0.86] as const,
    secondaryIn: [0.8, 0.96] as const,
  },
} as const;

export const HERO_MODEL_CONFIG = {
  /**
   * Optional path to a custom GLB file in `/public` (e.g. '/models/kettlebell.glb').
   * Leave as `null` to render the procedural sculpted terracotta/charcoal kettlebell.
   */
  glbPath: null as string | null,
  /** Maximum device pixel ratio capped for sharp visuals and GPU efficiency */
  dprMax: 2,
  /** Ambient idle yaw speed (radians/sec) once State 2 settles */
  idleRotateSpeed: 0.34,
  /** Subtle vertical hover amplitude in scene units */
  idleFloatAmplitude: 0.055,
  /** Max subtle pointer tilt angle in radians */
  mouseTiltRadians: 0.24,
} as const;
