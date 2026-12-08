import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  AlertTriangle,
  Eye,
  Maximize2,
  Pause,
  Play,
  X,
} from 'lucide-react';
import type { WorkoutExercise } from '../../lib/trainingTracks';

type RigKind =
  | 'rdl'
  | 'squat'
  | 'lunge'
  | 'bench'
  | 'ohp'
  | 'row'
  | 'pushup'
  | 'pike_pushup'
  | 'dip'
  | 'pullup'
  | 'front_lever'
  | 'lsit'
  | 'planche'
  | 'handstand'
  | 'plank_pike'
  | 'supine_core'
  | 'yoga_flow'
  | 'yin_rest'
  | 'hiit_erg'
  | 'hiit_march'
  | 'mobility_stretch';

export type CameraPOV = 'side' | 'front';

interface PhaseSpec {
  name: string;
  dur: number;
  from: number;
  to: number;
}

interface Pt {
  x: number;
  y: number;
}

type PropType =
  | 'dumbbell'
  | 'barbell'
  | 'bench'
  | 'incline_box'
  | 'rings'
  | 'bar'
  | 'parallettes'
  | 'mat'
  | 'blocks'
  | 'bolster'
  | 'wall'
  | 'erg'
  | 'weighted_plate';

interface RigFrame {
  // Side / primary chain
  foot: [Pt, Pt];
  shin: [Pt, Pt];
  thigh: [Pt, Pt];
  torso: [Pt, Pt];
  arm: [Pt, Pt];
  head: Pt;
  // Bilateral second-limb for Front POV (mirrors or offsets cleanly)
  foot2?: [Pt, Pt];
  shin2?: [Pt, Pt];
  thigh2?: [Pt, Pt];
  arm2?: [Pt, Pt];
  shoulderSpan?: [Pt, Pt];
  hipSpan?: [Pt, Pt];
  // Muscle overlays
  muscleLine?: [Pt, Pt];
  muscleLine2?: [Pt, Pt];
  muscleCircle?: { x: number; y: number; r: number };
  muscleLabel?: { text: string; x: number; y: number };
  muscleLabel2?: { text: string; x: number; y: number };
  // Alignment guide & optional mistake overlay
  guide?: [Pt, Pt];
  mistakeGuide?: [Pt, Pt];
  mistakeLabel?: string;
  // Studio props
  prop?: PropType;
  propPos?: Pt;
  propPos2?: Pt;
  muscleOpacity: number;
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerpPt = (a: Pt, b: Pt, t: number): Pt => ({
  x: lerp(a.x, b.x, t),
  y: lerp(a.y, b.y, t),
});
const easeInOut = (x: number) => 0.5 - 0.5 * Math.cos(Math.PI * x);
const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);

function classifyExercise(ex: WorkoutExercise): RigKind {
  const id = ex.id.toLowerCase();
  const n = ex.name.toLowerCase();

  if (n.includes('romanian deadlift') || id.includes('rdl')) return 'rdl';
  if (n.includes('lunge') || n.includes('split squat')) return 'lunge';
  if (n.includes('squat') || n.includes('chair pose') || n.includes('ankle rock'))
    return 'squat';
  if (n.includes('bench press')) return 'bench';
  if (n.includes('overhead press')) return 'ohp';
  if (n.includes('row')) return 'row';
  if (n.includes('pike push')) return 'pike_pushup';
  if (n.includes('dip')) return 'dip';
  if (n.includes('front lever')) return 'front_lever';
  if (n.includes('planche') || n.includes('frog stand')) return 'planche';
  if (n.includes('handstand')) return 'handstand';
  if (n.includes('l-sit') || n.includes('hollow') || n.includes('dragon flag'))
    return 'lsit';
  if (
    n.includes('pull-up') ||
    n.includes('pull up') ||
    n.includes('muscle-up')
  )
    return 'pullup';
  if (n.includes('push-up') || n.includes('push up') || n.includes('climber'))
    return 'pushup';
  if (n.includes('plank to pike')) return 'plank_pike';
  if (
    n.includes('hundred') ||
    n.includes('roll-up') ||
    n.includes('roll-back') ||
    n.includes('circles') ||
    n.includes('single-leg stretch') ||
    n.includes('criss-cross') ||
    n.includes('side-lying')
  )
    return 'supine_core';
  if (
    n.includes('yin') ||
    n.includes('savasana') ||
    n.includes('pigeon') ||
    n.includes('child')
  )
    return 'yin_rest';
  if (
    n.includes('sun salutation') ||
    n.includes('warrior') ||
    n.includes('triangle') ||
    n.includes('downward') ||
    n.includes('swan')
  )
    return 'yoga_flow';
  if (n.includes('bike') || n.includes('rower')) return 'hiit_erg';
  if (n.includes('marching') || n.includes('boxing')) return 'hiit_march';
  return 'mobility_stretch';
}

function getPhasesForExercise(ex: WorkoutExercise, kind: RigKind): PhaseSpec[] {
  if (kind === 'rdl' || ex.tempo.startsWith('3-1-1')) {
    return [
      { name: 'Lower: eccentric control', dur: 3.0, from: 0, to: 1 },
      { name: 'Pause: peak stretch', dur: 1.0, from: 1, to: 1 },
      { name: 'Drive: concentric squeeze', dur: 1.0, from: 1, to: 0 },
      { name: 'Lockout: reset', dur: 0.4, from: 0, to: 0 },
    ];
  }
  if (
    kind === 'lsit' ||
    kind === 'planche' ||
    kind === 'front_lever' ||
    kind === 'handstand' ||
    kind === 'yin_rest'
  ) {
    return [
      { name: 'Enter position', dur: 1.2, from: 0, to: 1 },
      { name: 'Isometric hold', dur: 2.6, from: 1, to: 1 },
      { name: 'Controlled exit', dur: 1.0, from: 1, to: 0 },
      { name: 'Reset breath', dur: 0.4, from: 0, to: 0 },
    ];
  }
  if (kind === 'hiit_erg' || kind === 'hiit_march') {
    return [
      { name: 'Drive interval', dur: 0.9, from: 0, to: 1 },
      { name: 'Peak extension', dur: 0.3, from: 1, to: 1 },
      { name: 'Recover stroke', dur: 0.9, from: 1, to: 0 },
      { name: 'Rhythm reset', dur: 0.2, from: 0, to: 0 },
    ];
  }
  return [
    { name: 'Lower / Lengthen', dur: 2.0, from: 0, to: 1 },
    { name: 'Pause / Control', dur: 0.8, from: 1, to: 1 },
    { name: 'Drive / Return', dur: 1.1, from: 1, to: 0 },
    { name: 'Top / Neutral', dur: 0.4, from: 0, to: 0 },
  ];
}

function computeFrontPose(kind: RigKind, t: number, ex: WorkoutExercise): RigFrame {
  const mOpacity = 0.32 + 0.68 * t;
  const label1 = ex.primaryMuscles[0] ?? 'Primary';

  // Bilateral standing front view (squat, rdl, lunge, ohp, row, hiit_march, yoga_flow)
  if (
    kind === 'squat' ||
    kind === 'rdl' ||
    kind === 'lunge' ||
    kind === 'ohp' ||
    kind === 'row' ||
    kind === 'hiit_march'
  ) {
    const isSquat = kind === 'squat';
    const isOhp = kind === 'ohp';
    const isRdl = kind === 'rdl';
    const stance = isSquat ? 34 : isRdl ? 22 : 24;
    const drop = isSquat ? lerp(0, 56, t) : isRdl ? lerp(0, 14, t) : kind === 'lunge' ? lerp(0, 38, t) : 0;
    const kneeOut = isSquat ? lerp(0, 12, t) : 0;
    const hipY = 172 + drop;
    const shoulderY = (isRdl ? hipY - lerp(70, 26, t) : hipY - 70);
    const headY = shoulderY - 24;
    const handY = isOhp
      ? lerp(shoulderY + 2, shoulderY - 58, t)
      : isRdl
        ? lerp(hipY + 26, 250, t)
        : shoulderY + 34;

    const lAnkle = { x: 200 - stance, y: 288 };
    const rAnkle = { x: 200 + stance, y: 288 };
    const lKnee = { x: 200 - stance - kneeOut, y: 230 + drop * 0.45 };
    const rKnee = { x: 200 + stance + kneeOut, y: 230 + drop * 0.45 };
    const lHip = { x: 200 - 16, y: hipY };
    const rHip = { x: 200 + 16, y: hipY };
    const lSh = { x: 200 - 24, y: shoulderY };
    const rSh = { x: 200 + 24, y: shoulderY };
    const lHand = { x: isOhp ? 172 : 166, y: handY };
    const rHand = { x: isOhp ? 228 : 234, y: handY };

    return {
      foot: [lAnkle, { x: lAnkle.x - 10, y: 294 }],
      foot2: [rAnkle, { x: rAnkle.x + 10, y: 294 }],
      shin: [lAnkle, lKnee],
      shin2: [rAnkle, rKnee],
      thigh: [lKnee, lHip],
      thigh2: [rKnee, rHip],
      torso: [{ x: 200, y: hipY }, { x: 200, y: shoulderY }],
      shoulderSpan: [lSh, rSh],
      hipSpan: [lHip, rHip],
      arm: [lSh, lHand],
      arm2: [rSh, rHand],
      head: { x: 200, y: headY },
      muscleLine: [lKnee, lHip],
      muscleLine2: [rKnee, rHip],
      muscleCircle: isOhp ? { x: 200, y: shoulderY, r: 14 } : undefined,
      muscleLabel: { text: `${label1} (Front)`, x: 22, y: 120 },
      guide: [lKnee, { x: lKnee.x, y: 294 }],
      mistakeGuide: isSquat
        ? [
            { x: lHip.x, y: hipY },
            { x: 200 - 8, y: lKnee.y },
          ]
        : undefined,
      mistakeLabel: isSquat ? 'Avoid knee cave' : undefined,
      prop: isRdl || isSquat ? 'barbell' : isOhp ? 'barbell' : undefined,
      propPos: isOhp ? { x: 200, y: handY } : isRdl ? { x: 200, y: handY } : { x: 200, y: shoulderY - 4 },
      muscleOpacity: mOpacity,
    };
  }

  // Bilateral upper-body front view (pushup, pike_pushup, bench, dip, pullup, planche, lsit, handstand, front_lever)
  if (
    kind === 'pushup' ||
    kind === 'pike_pushup' ||
    kind === 'planche' ||
    kind === 'lsit' ||
    kind === 'dip' ||
    kind === 'pullup' ||
    kind === 'front_lever' ||
    kind === 'handstand' ||
    kind === 'bench'
  ) {
    const isPull = kind === 'pullup' || kind === 'front_lever';
    const isDip = kind === 'dip';
    const isLsit = kind === 'lsit';
    const isHandstand = kind === 'handstand';
    const isFloorPress = kind === 'pushup' || kind === 'pike_pushup' || kind === 'planche';

    const baseShY = isPull
      ? lerp(142, 86, t)
      : isDip
        ? lerp(116, 158, t)
        : isHandstand
          ? 216
          : isLsit
            ? 188 - t * 18
            : lerp(180, 224, t);
    const handY = isPull ? 64 : isDip ? 156 : isHandstand ? 286 : isLsit ? 268 : 272;
    const elbowOut = isFloorPress ? lerp(28, 42, t) : isDip ? lerp(28, 36, t) : 28;
    const shHalf = 26;
    const lSh = { x: 200 - shHalf, y: baseShY };
    const rSh = { x: 200 + shHalf, y: baseShY };
    const lHand = { x: 200 - elbowOut, y: handY };
    const rHand = { x: 200 + elbowOut, y: handY };

    return {
      foot: [{ x: 184, y: isHandstand ? 62 : 288 }, { x: 176, y: isHandstand ? 62 : 294 }],
      foot2: [{ x: 216, y: isHandstand ? 62 : 288 }, { x: 224, y: isHandstand ? 62 : 294 }],
      shin: [
        { x: 184, y: isHandstand ? 62 : 288 },
        { x: 186, y: isHandstand ? 112 : 244 },
      ],
      shin2: [
        { x: 216, y: isHandstand ? 62 : 288 },
        { x: 214, y: isHandstand ? 112 : 244 },
      ],
      thigh: [
        { x: 186, y: isHandstand ? 112 : 244 },
        { x: 188, y: isHandstand ? 162 : baseShY + 62 },
      ],
      thigh2: [
        { x: 214, y: isHandstand ? 112 : 244 },
        { x: 212, y: isHandstand ? 162 : baseShY + 62 },
      ],
      torso: [
        { x: 200, y: isHandstand ? 162 : baseShY + 62 },
        { x: 200, y: baseShY },
      ],
      shoulderSpan: [lSh, rSh],
      hipSpan: [
        { x: 188, y: isHandstand ? 162 : baseShY + 62 },
        { x: 212, y: isHandstand ? 162 : baseShY + 62 },
      ],
      arm: [lSh, lHand],
      arm2: [rSh, rHand],
      head: { x: 200, y: isHandstand ? 240 : baseShY - 24 },
      muscleCircle: { x: 200, y: baseShY + 8, r: 16 },
      muscleLabel: { text: `${label1} (45° symmetry)`, x: 20, y: 120 },
      guide: [lSh, lHand],
      mistakeGuide: isFloorPress
        ? [lSh, { x: 132, y: handY }]
        : undefined,
      mistakeLabel: isFloorPress ? 'Avoid 90° elbow flare' : undefined,
      prop: isPull
        ? 'bar'
        : isDip
          ? 'rings'
          : isLsit || kind === 'planche' || ex.name.toLowerCase().includes('pseudo') || ex.name.toLowerCase().includes('archer')
            ? 'parallettes'
            : undefined,
      propPos: isPull
        ? { x: 200, y: 64 }
        : isDip
          ? { x: 200 - elbowOut, y: handY }
          : { x: 200, y: handY },
      propPos2: isDip ? { x: 200 + elbowOut, y: handY } : undefined,
      muscleOpacity: mOpacity,
    };
  }

  // Fallback centered front view for Yoga / Pilates / Mobility / HIIT
  return {
    ...computeSidePose(kind, t, ex),
    muscleLabel: { text: `${label1} (Front Alignment)`, x: 20, y: 112 },
  };
}

function computeSidePose(kind: RigKind, t: number, ex: WorkoutExercise): RigFrame {
  const mOpacity = 0.32 + 0.68 * t;
  const label1 = ex.primaryMuscles[0] ?? 'Primary';
  const label2 = ex.secondaryMuscles[0] ?? '';
  const nLower = ex.name.toLowerCase();
  const usesParallettes =
    nLower.includes('parallette') ||
    nLower.includes('l-sit') ||
    nLower.includes('planche') ||
    nLower.includes('frog') ||
    nLower.includes('pseudo') ||
    nLower.includes('archer');
  const usesRings = nLower.includes('ring');
  const usesBlocks = nLower.includes('triangle') || nLower.includes('pigeon') || nLower.includes('child') || nLower.includes('sphinx');
  const usesWall = nLower.includes('wall') || nLower.includes('couch');

  switch (kind) {
    case 'rdl': {
      const ankle = { x: 190, y: 287 };
      const shin = 60;
      const thigh = 62;
      const torso = 72;
      const arm = 68;
      const shinLean = (9 * Math.PI) / 180;
      const theta = ((72 * Math.PI) / 180) * t;
      const knee = {
        x: ankle.x + shin * Math.sin(shinLean),
        y: ankle.y - shin * Math.cos(shinLean),
      };
      const dx = lerp(4, 27, t);
      const hip = {
        x: knee.x - dx,
        y: knee.y - Math.sqrt(Math.max(thigh * thigh - dx * dx, 1)),
      };
      const dir = { x: Math.sin(theta), y: -Math.cos(theta) };
      const shoulder = { x: hip.x + dir.x * torso, y: hip.y + dir.y * torso };
      const head = { x: shoulder.x + dir.x * 25, y: shoulder.y + dir.y * 25 };
      const handX = lerp(208, 213, t);
      const ddx = handX - shoulder.x;
      const hand = {
        x: handX,
        y: shoulder.y + Math.sqrt(Math.max(arm * arm - ddx * ddx, 0)),
      };

      const ux = knee.x - hip.x;
      const uy = knee.y - hip.y;
      const len = Math.hypot(ux, uy) || 1;
      const nx = (-uy / len) * 5;
      const ny = (ux / len) * 5;

      return {
        foot: [
          { x: ankle.x - 10, y: 294 },
          { x: ankle.x + 30, y: 294 },
        ],
        shin: [ankle, knee],
        thigh: [knee, hip],
        torso: [hip, shoulder],
        arm: [shoulder, hand],
        head,
        muscleLine: [
          { x: hip.x + ux * 0.12 + nx, y: hip.y + uy * 0.12 + ny },
          { x: hip.x + ux * 0.88 + nx, y: hip.y + uy * 0.88 + ny },
        ],
        muscleCircle: { x: hip.x - 6, y: hip.y + 2, r: 13 },
        muscleLabel: {
          text: 'Hamstrings',
          x: hip.x - 74,
          y: (hip.y + knee.y) / 2 + 4,
        },
        muscleLabel2: { text: 'Glutes', x: hip.x - 52, y: hip.y - 12 },
        guide: [
          { x: hip.x - dir.x * 24, y: hip.y - dir.y * 24 },
          { x: head.x + dir.x * 26, y: head.y + dir.y * 26 },
        ],
        mistakeGuide: [
          { x: hip.x, y: hip.y },
          { x: head.x + 8, y: head.y + 18 },
        ],
        mistakeLabel: 'Avoid rounded lumbar',
        prop: 'dumbbell',
        propPos: hand,
        muscleOpacity: mOpacity,
      };
    }

    case 'squat': {
      const ankle = { x: 195, y: 287 };
      const shinAngle = lerp(0.1, 0.45, t);
      const knee = {
        x: ankle.x + 60 * Math.sin(shinAngle),
        y: ankle.y - 60 * Math.cos(shinAngle),
      };
      const thighAngle = lerp(0.08, 1.48, t);
      const hip = {
        x: knee.x - 62 * Math.sin(thighAngle),
        y: knee.y - 62 * Math.cos(thighAngle),
      };
      const torsoAngle = lerp(0.05, 0.42, t);
      const dir = { x: Math.sin(torsoAngle), y: -Math.cos(torsoAngle) };
      const shoulder = { x: hip.x + dir.x * 70, y: hip.y + dir.y * 70 };
      const head = { x: shoulder.x + dir.x * 25, y: shoulder.y + dir.y * 25 };
      const hand = { x: shoulder.x + 22, y: shoulder.y + 18 };
      const mx = (knee.x + hip.x) / 2;
      const my = (knee.y + hip.y) / 2;

      return {
        foot: [
          { x: ankle.x - 10, y: 294 },
          { x: ankle.x + 30, y: 294 },
        ],
        shin: [ankle, knee],
        thigh: [knee, hip],
        torso: [hip, shoulder],
        arm: [shoulder, hand],
        head,
        muscleLine: [
          { x: hip.x + 6, y: hip.y - 2 },
          { x: knee.x + 4, y: knee.y - 6 },
        ],
        muscleCircle: { x: hip.x - 5, y: hip.y + 3, r: 12 },
        muscleLabel: { text: label1, x: mx + 18, y: my - 4 },
        muscleLabel2: label2
          ? { text: label2, x: hip.x - 68, y: hip.y + 4 }
          : undefined,
        guide: [
          { x: hip.x - dir.x * 20, y: hip.y - dir.y * 20 },
          { x: head.x + dir.x * 24, y: head.y + dir.y * 24 },
        ],
        mistakeGuide: [
          { x: ankle.x - 10, y: 294 },
          { x: knee.x + 18, y: knee.y + 12 },
        ],
        mistakeLabel: 'Heels stay flat',
        prop: usesWall ? 'wall' : nLower.includes('barbell') ? 'barbell' : 'dumbbell',
        propPos: usesWall
          ? { x: 274, y: 294 }
          : nLower.includes('barbell')
            ? { x: shoulder.x - 4, y: shoulder.y - 4 }
            : hand,
        muscleOpacity: mOpacity,
      };
    }

    case 'lunge': {
      const frontAnkle = { x: 235, y: 287 };
      const drop = lerp(0, 48, t);
      const knee = { x: lerp(238, 248, t), y: 229 };
      const hip = { x: 185, y: 168 + drop };
      const shoulder = { x: hip.x + 10, y: hip.y - 70 };
      const head = { x: shoulder.x + 4, y: shoulder.y - 24 };
      return {
        foot: [
          { x: frontAnkle.x - 10, y: 294 },
          { x: frontAnkle.x + 28, y: 294 },
        ],
        shin: [frontAnkle, knee],
        thigh: [knee, hip],
        torso: [hip, shoulder],
        arm: [shoulder, { x: shoulder.x + 4, y: shoulder.y + 60 }],
        head,
        muscleLine: [
          { x: hip.x + 4, y: hip.y },
          { x: knee.x, y: knee.y - 4 },
        ],
        muscleCircle: { x: hip.x - 6, y: hip.y + 4, r: 12 },
        muscleLabel: { text: label1, x: hip.x - 86, y: hip.y + 6 },
        guide: [
          { x: hip.x, y: hip.y + 20 },
          { x: head.x, y: head.y - 22 },
        ],
        prop: 'incline_box',
        propPos: { x: 112, y: 250 },
        propPos2: { x: 152, y: 294 },
        muscleOpacity: mOpacity,
      };
    }

    case 'bench': {
      const hip = { x: 180, y: 224 };
      const shoulder = { x: 256, y: 224 };
      const head = { x: 282, y: 222 };
      const knee = { x: 126, y: 224 };
      const ankle = { x: 120, y: 288 };
      const hand = lerpPt({ x: 252, y: 152 }, { x: 244, y: 206 }, t);
      return {
        foot: [
          { x: 112, y: 294 },
          { x: 138, y: 294 },
        ],
        shin: [ankle, knee],
        thigh: [knee, hip],
        torso: [hip, shoulder],
        arm: [shoulder, hand],
        head,
        muscleCircle: { x: shoulder.x - 12, y: shoulder.y - 6, r: 13 },
        muscleLabel: { text: label1, x: shoulder.x - 42, y: shoulder.y - 26 },
        guide: [
          { x: 252, y: 145 },
          { x: 244, y: 215 },
        ],
        prop: 'bench',
        propPos: hand,
        muscleOpacity: mOpacity,
      };
    }

    case 'ohp': {
      const ankle = { x: 196, y: 287 };
      const knee = { x: 199, y: 228 };
      const hip = { x: 195, y: 168 };
      const shoulder = { x: 196, y: 98 };
      const head = { x: 196, y: 72 };
      const hand = lerpPt({ x: 204, y: 102 }, { x: 198, y: 36 }, t);
      return {
        foot: [
          { x: 186, y: 294 },
          { x: 222, y: 294 },
        ],
        shin: [ankle, knee],
        thigh: [knee, hip],
        torso: [hip, shoulder],
        arm: [shoulder, hand],
        head,
        muscleCircle: { x: shoulder.x, y: shoulder.y, r: 13 },
        muscleLabel: { text: label1, x: 116, y: 98 },
        guide: [
          { x: 195, y: 185 },
          { x: 196, y: 32 },
        ],
        prop: 'barbell',
        propPos: hand,
        muscleOpacity: mOpacity,
      };
    }

    case 'row': {
      const ankle = { x: 185, y: 287 };
      const knee = { x: 195, y: 229 };
      const hip = { x: 170, y: 174 };
      const shoulder = { x: 234, y: 134 };
      const head = { x: 256, y: 120 };
      const hand = lerpPt({ x: 232, y: 202 }, { x: 200, y: 162 }, t);
      return {
        foot: [
          { x: 176, y: 294 },
          { x: 214, y: 294 },
        ],
        shin: [ankle, knee],
        thigh: [knee, hip],
        torso: [hip, shoulder],
        arm: [shoulder, hand],
        head,
        muscleLine: [
          { x: hip.x + 12, y: hip.y - 6 },
          { x: shoulder.x - 8, y: shoulder.y + 6 },
        ],
        muscleLabel: { text: label1, x: 152, y: 120 },
        guide: [
          { x: hip.x - 16, y: hip.y + 10 },
          { x: head.x + 18, y: head.y - 12 },
        ],
        prop: 'barbell',
        propPos: hand,
        muscleOpacity: mOpacity,
      };
    }

    case 'pike_pushup': {
      const toe = { x: 118, y: 290 };
      const hand = { x: 274, y: usesParallettes ? 268 : 290 };
      const hip = lerpPt({ x: 196, y: 158 }, { x: 204, y: 166 }, t);
      const shoulder = lerpPt({ x: 252, y: 216 }, { x: 278, y: 246 }, t);
      const head = lerpPt({ x: 266, y: 238 }, { x: 296, y: 268 }, t);
      return {
        foot: [
          { x: 112, y: 294 },
          { x: 130, y: 294 },
        ],
        shin: [toe, lerpPt(toe, hip, 0.5)],
        thigh: [lerpPt(toe, hip, 0.5), hip],
        torso: [hip, shoulder],
        arm: [shoulder, hand],
        head,
        muscleCircle: { x: shoulder.x, y: shoulder.y, r: 12 },
        muscleLabel: { text: label1, x: shoulder.x - 10, y: shoulder.y - 26 },
        prop: usesParallettes ? 'parallettes' : undefined,
        propPos: usesParallettes ? hand : undefined,
        muscleOpacity: mOpacity,
      };
    }

    case 'pushup': {
      const isIncline = nLower.includes('incline');
      const isDecline = nLower.includes('decline');
      const isWeighted = nLower.includes('weighted');
      const toe = { x: 108, y: isDecline ? 248 : 288 };
      const hand = {
        x: 280,
        y: isIncline ? 236 : usesParallettes ? 268 : 290,
      };
      const topShoulderY = isIncline ? 176 : usesParallettes ? 210 : 228;
      const botShoulderY = isIncline ? 214 : usesParallettes ? 256 : 268;
      const shoulder = lerpPt(
        { x: 268, y: topShoulderY },
        { x: 274, y: botShoulderY },
        t
      );
      const hip = lerpPt(
        { x: 188, y: (toe.y + topShoulderY) / 2 },
        { x: 190, y: (toe.y + botShoulderY) / 2 },
        t
      );
      const knee = lerpPt(toe, hip, 0.52);
      const head = { x: shoulder.x + 24, y: shoulder.y - 4 };

      return {
        foot: [
          { x: toe.x - 6, y: 294 },
          { x: toe.x + 12, y: 294 },
        ],
        shin: [toe, knee],
        thigh: [knee, hip],
        torso: [hip, shoulder],
        arm: [shoulder, hand],
        head,
        muscleCircle: { x: shoulder.x - 14, y: shoulder.y + 2, r: 12 },
        muscleLabel: { text: label1, x: shoulder.x - 42, y: shoulder.y - 24 },
        guide: [
          { x: toe.x, y: toe.y },
          { x: head.x + 12, y: head.y },
        ],
        mistakeGuide: [
          { x: toe.x, y: toe.y },
          { x: hip.x, y: hip.y + 20 },
        ],
        mistakeLabel: 'No hip sag',
        prop: usesRings
          ? 'rings'
          : usesParallettes
            ? 'parallettes'
            : isWeighted
              ? 'weighted_plate'
              : isIncline || isDecline
                ? 'incline_box'
                : undefined,
        propPos: usesRings
          ? hand
          : usesParallettes
            ? hand
            : isWeighted
              ? lerpPt(hip, shoulder, 0.72)
              : isIncline
                ? { x: 262, y: 236 }
                : { x: 92, y: 248 },
        propPos2: isIncline
          ? { x: 304, y: 294 }
          : isDecline
            ? { x: 128, y: 294 }
            : undefined,
        muscleOpacity: mOpacity,
      };
    }

    case 'dip': {
      const hand = { x: 200, y: 158 };
      const drop = lerp(0, 42, t);
      const shoulder = { x: 204, y: 102 + drop };
      const hip = { x: 194, y: 170 + drop };
      const knee = { x: 184, y: 220 + drop * 0.7 };
      const ankle = { x: 172, y: 252 + drop * 0.5 };
      const head = { x: 208, y: 78 + drop };
      return {
        foot: [ankle, { x: ankle.x + 12, y: ankle.y + 4 }],
        shin: [ankle, knee],
        thigh: [knee, hip],
        torso: [hip, shoulder],
        arm: [shoulder, hand],
        head,
        muscleCircle: { x: shoulder.x - 8, y: shoulder.y + 8, r: 12 },
        muscleLabel: { text: label1, x: 112, y: shoulder.y + 6 },
        prop: 'rings',
        propPos: hand,
        muscleOpacity: mOpacity,
      };
    }

    case 'pullup': {
      const hand = { x: 200, y: 66 };
      const pull = lerp(0, 56, t);
      const shoulder = { x: 200, y: 128 - pull };
      const hip = { x: 198, y: 196 - pull };
      const knee = { x: 194, y: 244 - pull };
      const ankle = { x: 190, y: 282 - pull };
      const head = { x: 200, y: 104 - pull };
      return {
        foot: [ankle, { x: ankle.x + 12, y: ankle.y }],
        shin: [ankle, knee],
        thigh: [knee, hip],
        torso: [hip, shoulder],
        arm: [shoulder, hand],
        head,
        muscleLine: [
          { x: shoulder.x - 6, y: shoulder.y + 8 },
          { x: hip.x - 4, y: hip.y - 8 },
        ],
        muscleLabel: { text: label1, x: 106, y: shoulder.y + 20 },
        prop: usesRings ? 'rings' : 'bar',
        propPos: hand,
        muscleOpacity: mOpacity,
      };
    }

    case 'front_lever': {
      const hand = { x: 224, y: 68 };
      const shoulder = { x: 214, y: 146 };
      const hip = lerpPt({ x: 180, y: 198 }, { x: 148, y: 146 }, t);
      const knee = lerpPt({ x: 184, y: 234 }, { x: 110, y: 148 }, t);
      const ankle = lerpPt({ x: 186, y: 266 }, { x: 76, y: 148 }, t);
      return {
        foot: [ankle, { x: ankle.x, y: ankle.y - 10 }],
        shin: [ankle, knee],
        thigh: [knee, hip],
        torso: [hip, shoulder],
        arm: [shoulder, hand],
        head: { x: 238, y: 146 },
        muscleLine: [hip, shoulder],
        muscleLabel: { text: label1, x: 152, y: 120 },
        guide: [
          { x: 74, y: 146 },
          { x: 248, y: 146 },
        ],
        prop: 'bar',
        propPos: hand,
        muscleOpacity: mOpacity,
      };
    }

    case 'planche': {
      // Uses parallettes for clean wrist alignment & straight-arm lean
      const hand = { x: 208, y: 268 };
      const shoulder = lerpPt({ x: 206, y: 212 }, { x: 224, y: 214 }, t);
      const hip = lerpPt({ x: 162, y: 226 }, { x: 154, y: 212 }, t);
      const knee = lerpPt({ x: 174, y: 262 }, { x: 112, y: 214 }, t);
      const ankle = lerpPt({ x: 154, y: 278 }, { x: 82, y: 214 }, t);
      return {
        foot: [ankle, { x: ankle.x - 8, y: ankle.y }],
        shin: [ankle, knee],
        thigh: [knee, hip],
        torso: [hip, shoulder],
        arm: [shoulder, hand],
        head: { x: shoulder.x + 24, y: shoulder.y - 2 },
        muscleCircle: { x: shoulder.x, y: shoulder.y, r: 13 },
        muscleLabel: { text: label1, x: 226, y: 182 },
        guide: [
          { x: ankle.x, y: 212 },
          { x: 262, y: 212 },
        ],
        prop: 'parallettes',
        propPos: hand,
        muscleOpacity: mOpacity,
      };
    }

    case 'lsit': {
      const hand = { x: 196, y: 268 };
      const lift = lerp(0, 1, t);
      const hip = { x: 196, y: 246 - lift * 22 };
      const shoulder = { x: 192, y: 180 - lift * 22 };
      const head = { x: 192, y: 155 - lift * 22 };
      const knee = lerpPt({ x: 236, y: 284 }, { x: 248, y: 222 }, lift);
      const ankle = lerpPt({ x: 246, y: 290 }, { x: 296, y: 222 }, lift);
      return {
        foot: [ankle, { x: ankle.x + 4, y: ankle.y - 12 }],
        shin: [ankle, knee],
        thigh: [knee, hip],
        torso: [hip, shoulder],
        arm: [shoulder, hand],
        head,
        muscleCircle: { x: hip.x + 6, y: hip.y - 10, r: 12 },
        muscleLabel: { text: label1, x: 110, y: hip.y - 12 },
        prop: 'parallettes',
        propPos: hand,
        muscleOpacity: mOpacity,
      };
    }

    case 'handstand': {
      const hand = { x: 202, y: usesParallettes ? 268 : 286 };
      const shoulder = { x: 202, y: usesParallettes ? 210 : 226 };
      const hip = lerpPt({ x: 164, y: 170 }, { x: 200, y: 154 }, t);
      const knee = lerpPt({ x: 150, y: 212 }, { x: 199, y: 100 }, t);
      const ankle = lerpPt({ x: 144, y: 250 }, { x: 198, y: 46 }, t);
      return {
        foot: [ankle, { x: ankle.x + 12, y: ankle.y }],
        shin: [ankle, knee],
        thigh: [knee, hip],
        torso: [hip, shoulder],
        arm: [shoulder, hand],
        head: { x: 214, y: shoulder.y + 20 },
        muscleCircle: { x: shoulder.x, y: shoulder.y, r: 12 },
        muscleLabel: { text: label1, x: 224, y: shoulder.y - 8 },
        guide: [
          { x: 201, y: 288 },
          { x: 200, y: 40 },
        ],
        prop: usesWall ? 'wall' : usesParallettes ? 'parallettes' : undefined,
        propPos: usesWall ? { x: 236, y: 294 } : hand,
        muscleOpacity: mOpacity,
      };
    }

    case 'plank_pike': {
      const toe = { x: 114, y: 288 };
      const hand = { x: 284, y: 288 };
      const hip = lerpPt({ x: 198, y: 248 }, { x: 196, y: 158 }, t);
      const shoulder = lerpPt({ x: 274, y: 228 }, { x: 246, y: 220 }, t);
      const knee = lerpPt(toe, hip, 0.5);
      return {
        foot: [
          { x: 108, y: 294 },
          { x: 124, y: 294 },
        ],
        shin: [toe, knee],
        thigh: [knee, hip],
        torso: [hip, shoulder],
        arm: [shoulder, hand],
        head: { x: shoulder.x + 20, y: shoulder.y + 8 },
        muscleCircle: { x: hip.x, y: hip.y + 10, r: 12 },
        muscleLabel: { text: label1, x: hip.x - 42, y: hip.y - 18 },
        prop: 'mat',
        muscleOpacity: mOpacity,
      };
    }

    case 'supine_core': {
      const hip = { x: 186, y: 276 };
      const shoulder = lerpPt({ x: 250, y: 274 }, { x: 234, y: 236 }, t);
      const head = { x: shoulder.x + 22, y: shoulder.y - 12 };
      const knee = lerpPt({ x: 140, y: 242 }, { x: 126, y: 228 }, t);
      const ankle = lerpPt({ x: 102, y: 242 }, { x: 86, y: 210 }, t);
      const hand = { x: shoulder.x - 30, y: shoulder.y + 18 };
      return {
        foot: [ankle, { x: ankle.x - 4, y: ankle.y - 12 }],
        shin: [ankle, knee],
        thigh: [knee, hip],
        torso: [hip, shoulder],
        arm: [shoulder, hand],
        head,
        muscleCircle: { x: (hip.x + shoulder.x) / 2, y: 256, r: 14 },
        muscleLabel: { text: label1, x: 158, y: 214 },
        prop: 'mat',
        muscleOpacity: mOpacity,
      };
    }

    case 'yin_rest': {
      const hip = { x: 170, y: 274 };
      const shoulder = lerpPt({ x: 234, y: 272 }, { x: 242, y: 256 }, t);
      const head = { x: shoulder.x + 24, y: shoulder.y - 2 };
      const knee = { x: 124, y: 274 };
      const ankle = { x: 82, y: 278 };
      return {
        foot: [ankle, { x: ankle.x - 4, y: ankle.y - 12 }],
        shin: [ankle, knee],
        thigh: [knee, hip],
        torso: [hip, shoulder],
        arm: [shoulder, { x: 204, y: 280 }],
        head,
        muscleCircle: { x: shoulder.x - 16, y: shoulder.y - 6, r: 15 + t * 5 },
        muscleLabel: { text: 'Slow Nasal Breath', x: 148, y: 224 },
        prop: nLower.includes('child') ? 'bolster' : usesBlocks ? 'blocks' : 'mat',
        propPos: { x: 210, y: 280 },
        muscleOpacity: 0.35 + 0.55 * t,
      };
    }

    case 'yoga_flow': {
      const foot = { x: 122, y: 288 };
      const hand = { x: 274, y: usesBlocks ? 270 : 288 };
      const hip = lerpPt({ x: 196, y: 156 }, { x: 186, y: 258 }, t);
      const shoulder = lerpPt({ x: 244, y: 222 }, { x: 262, y: 206 }, t);
      const knee = lerpPt(foot, hip, 0.5);
      const head = lerpPt(
        { x: shoulder.x + 14, y: shoulder.y + 18 },
        { x: shoulder.x + 12, y: shoulder.y - 24 },
        t
      );
      return {
        foot: [
          { x: 114, y: 294 },
          { x: 134, y: 294 },
        ],
        shin: [foot, knee],
        thigh: [knee, hip],
        torso: [hip, shoulder],
        arm: [shoulder, hand],
        head,
        muscleLine: [hip, shoulder],
        muscleLabel: { text: label1, x: 150, y: 132 },
        prop: usesBlocks ? 'blocks' : 'mat',
        propPos: hand,
        muscleOpacity: mOpacity,
      };
    }

    case 'hiit_erg': {
      const ankle = { x: 242, y: 276 };
      const knee = lerpPt({ x: 216, y: 220 }, { x: 224, y: 256 }, t);
      const hip = lerpPt({ x: 190, y: 248 }, { x: 152, y: 248 }, t);
      const shoulder = lerpPt({ x: 214, y: 190 }, { x: 136, y: 186 }, t);
      const head = { x: shoulder.x + 6, y: shoulder.y - 24 };
      const hand = lerpPt({ x: 248, y: 214 }, { x: 172, y: 210 }, t);
      return {
        foot: [ankle, { x: ankle.x + 16, y: ankle.y + 12 }],
        shin: [ankle, knee],
        thigh: [knee, hip],
        torso: [hip, shoulder],
        arm: [shoulder, hand],
        head,
        muscleLine: [hip, shoulder],
        muscleCircle: { x: hip.x + 8, y: hip.y, r: 12 },
        muscleLabel: { text: label1, x: 112, y: 150 },
        prop: 'erg',
        propPos: hand,
        muscleOpacity: mOpacity,
      };
    }

    case 'hiit_march': {
      const ankle = { x: 196, y: 287 };
      const knee = { x: 196 + t * 34, y: 228 - t * 38 };
      const hip = { x: 196, y: 170 };
      const shoulder = { x: 198, y: 100 };
      const head = { x: 198, y: 74 };
      const hand = { x: 222 + t * 18, y: 142 - t * 28 };
      return {
        foot: [
          { x: 186, y: 294 },
          { x: 218, y: 294 },
        ],
        shin: [ankle, knee],
        thigh: [knee, hip],
        torso: [hip, shoulder],
        arm: [shoulder, hand],
        head,
        muscleCircle: { x: hip.x + 6, y: hip.y - 4, r: 12 },
        muscleLabel: { text: label1, x: 112, y: 164 },
        muscleOpacity: mOpacity,
      };
    }

    default: {
      const frontAnkle = { x: 246, y: 287 };
      const knee = { x: 250 + t * 10, y: 228 };
      const hip = { x: 186 + t * 12, y: 204 + t * 10 };
      const shoulder = lerpPt({ x: 194, y: 138 }, { x: 210, y: 136 }, t);
      const head = { x: shoulder.x + 6, y: shoulder.y - 24 };
      const hand = lerpPt({ x: 222, y: 200 }, { x: 204, y: 72 }, t);
      return {
        foot: [
          { x: frontAnkle.x - 10, y: 294 },
          { x: frontAnkle.x + 26, y: 294 },
        ],
        shin: [frontAnkle, knee],
        thigh: [knee, hip],
        torso: [hip, shoulder],
        arm: [shoulder, hand],
        head,
        muscleCircle: { x: hip.x, y: hip.y, r: 13 },
        muscleLabel: { text: label1, x: 102, y: 192 },
        guide: [
          { x: hip.x, y: hip.y },
          { x: hand.x, y: hand.y },
        ],
        prop: usesWall ? 'wall' : 'mat',
        propPos: usesWall ? { x: 108, y: 294 } : undefined,
        muscleOpacity: mOpacity,
      };
    }
  }
}

function renderRig(kind: RigKind, pov: CameraPOV, t: number, ex: WorkoutExercise): RigFrame {
  return pov === 'front' ? computeFrontPose(kind, t, ex) : computeSidePose(kind, t, ex);
}

interface StageCanvasProps {
  exercise: WorkoutExercise;
  kind: RigKind;
  pov: CameraPOV;
  showMistake: boolean;
  frameRef: { current: number };
  phases: PhaseSpec[];
  totalDur: number;
  playing: boolean;
  speed: 0.5 | 1;
  onJumpToPhase?: (phaseIdx: number) => void;
}

/**
 * High-FPS direct-DOM SVG stage driven via refs inside requestAnimationFrame
 * so React never re-renders 60 times a second.
 */
function StageView({
  exercise,
  kind,
  pov,
  showMistake,
  frameRef,
  phases,
  totalDur,
  playing,
  speed,
}: StageCanvasProps) {
  const footRef = useRef<SVGLineElement>(null);
  const foot2Ref = useRef<SVGLineElement>(null);
  const shinRef = useRef<SVGLineElement>(null);
  const shin2Ref = useRef<SVGLineElement>(null);
  const thighRef = useRef<SVGLineElement>(null);
  const thigh2Ref = useRef<SVGLineElement>(null);
  const torsoRef = useRef<SVGLineElement>(null);
  const armRef = useRef<SVGLineElement>(null);
  const arm2Ref = useRef<SVGLineElement>(null);
  const shoulderSpanRef = useRef<SVGLineElement>(null);
  const hipSpanRef = useRef<SVGLineElement>(null);
  const headRef = useRef<SVGCircleElement>(null);
  const muscleLineRef = useRef<SVGLineElement>(null);
  const muscleLine2Ref = useRef<SVGLineElement>(null);
  const muscleCircleRef = useRef<SVGCircleElement>(null);
  const guideRef = useRef<SVGLineElement>(null);
  const mistakeGuideRef = useRef<SVGLineElement>(null);
  const propGroupRef = useRef<SVGGElement>(null);
  const label1Ref = useRef<SVGTextElement>(null);
  const label2Ref = useRef<SVGTextElement>(null);

  const applyLine = (el: SVGLineElement | null, pts?: [Pt, Pt]) => {
    if (!el) return;
    if (!pts) {
      el.style.display = 'none';
      return;
    }
    el.style.display = '';
    el.setAttribute('x1', String(pts[0].x));
    el.setAttribute('y1', String(pts[0].y));
    el.setAttribute('x2', String(pts[1].x));
    el.setAttribute('y2', String(pts[1].y));
  };

  const paintFrame = useCallback(
    (clock: number) => {
      let acc = 0;
      let idx = 0;
      for (; idx < phases.length; idx++) {
        if (clock < acc + phases[idx].dur) break;
        acc += phases[idx].dur;
      }
      idx = Math.min(idx, phases.length - 1);
      const p = phases[idx];
      const local = Math.min((clock - acc) / p.dur, 1);
      const eased = idx === 2 ? easeOut(local) : easeInOut(local);
      const t = lerp(p.from, p.to, eased);

      const f = renderRig(kind, pov, t, exercise);
      applyLine(footRef.current, f.foot);
      applyLine(foot2Ref.current, f.foot2);
      applyLine(shinRef.current, f.shin);
      applyLine(shin2Ref.current, f.shin2);
      applyLine(thighRef.current, f.thigh);
      applyLine(thigh2Ref.current, f.thigh2);
      applyLine(torsoRef.current, f.torso);
      applyLine(armRef.current, f.arm);
      applyLine(arm2Ref.current, f.arm2);
      applyLine(shoulderSpanRef.current, f.shoulderSpan);
      applyLine(hipSpanRef.current, f.hipSpan);

      if (headRef.current) {
        headRef.current.setAttribute('cx', String(f.head.x));
        headRef.current.setAttribute('cy', String(f.head.y));
      }

      applyLine(muscleLineRef.current, f.muscleLine);
      if (muscleLineRef.current) {
        muscleLineRef.current.setAttribute('opacity', String(f.muscleOpacity));
      }
      applyLine(muscleLine2Ref.current, f.muscleLine2);
      if (muscleLine2Ref.current) {
        muscleLine2Ref.current.setAttribute('opacity', String(f.muscleOpacity));
      }

      if (muscleCircleRef.current) {
        if (f.muscleCircle) {
          muscleCircleRef.current.style.display = '';
          muscleCircleRef.current.setAttribute('cx', String(f.muscleCircle.x));
          muscleCircleRef.current.setAttribute('cy', String(f.muscleCircle.y));
          muscleCircleRef.current.setAttribute('r', String(f.muscleCircle.r));
          muscleCircleRef.current.setAttribute(
            'opacity',
            String(f.muscleOpacity * 0.85)
          );
        } else {
          muscleCircleRef.current.style.display = 'none';
        }
      }

      applyLine(guideRef.current, f.guide);
      applyLine(mistakeGuideRef.current, showMistake ? f.mistakeGuide : undefined);

      if (propGroupRef.current && f.propPos && (f.prop === 'dumbbell' || f.prop === 'barbell' || f.prop === 'weighted_plate')) {
        propGroupRef.current.setAttribute(
          'transform',
          `translate(${f.propPos.x} ${f.propPos.y})`
        );
      }

      if (label1Ref.current) {
        if (f.muscleLabel) {
          label1Ref.current.style.display = '';
          label1Ref.current.textContent = f.muscleLabel.text;
          label1Ref.current.setAttribute(
            'x',
            String(Math.max(14, Math.min(f.muscleLabel.x, 285)))
          );
          label1Ref.current.setAttribute(
            'y',
            String(Math.max(46, Math.min(f.muscleLabel.y, 282)))
          );
        } else {
          label1Ref.current.style.display = 'none';
        }
      }
      if (label2Ref.current) {
        if (f.muscleLabel2) {
          label2Ref.current.style.display = '';
          label2Ref.current.textContent = f.muscleLabel2.text;
          label2Ref.current.setAttribute(
            'x',
            String(Math.max(14, Math.min(f.muscleLabel2.x, 290)))
          );
          label2Ref.current.setAttribute(
            'y',
            String(Math.max(46, Math.min(f.muscleLabel2.y, 282)))
          );
        } else {
          label2Ref.current.style.display = 'none';
        }
      }
    },
    [exercise, kind, pov, phases, showMistake]
  );

  // Sync with parent clock continuously at 60fps via rAF
  useEffect(() => {
    paintFrame(frameRef.current);
    if (!playing) return;
    let rafId = 0;
    const step = () => {
      paintFrame(frameRef.current);
      rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [playing, speed, totalDur, frameRef, paintFrame]);

  // Static initial prop render
  const initialFrame = useMemo(
    () => renderRig(kind, pov, 0, exercise),
    [kind, pov, exercise]
  );

  return (
    <svg
      viewBox="0 0 400 320"
      aria-hidden="true"
      className="block aspect-[4/3] w-full"
      style={{
        background: 'radial-gradient(120% 90% at 50% 0%, #2e2a25, #1c1a17)',
      }}
    >
      {/* Floor + soft studio shadow */}
      <line x1="40" y1="296" x2="360" y2="296" stroke="#ffffff22" strokeWidth="2" />
      <ellipse cx="200" cy="297" rx="74" ry="5" fill="#00000055" />

      {/* Studio Equipment Props */}
      {initialFrame.prop === 'bench' && (
        <g>
          <rect x="112" y="232" width="166" height="10" rx="4" fill="#3a342e" />
          <line x1="136" y1="242" x2="136" y2="294" stroke="#3a342e" strokeWidth="6" />
          <line x1="256" y1="242" x2="256" y2="294" stroke="#3a342e" strokeWidth="6" />
        </g>
      )}
      {initialFrame.prop === 'incline_box' && initialFrame.propPos && initialFrame.propPos2 && (
        <rect
          x={initialFrame.propPos.x}
          y={initialFrame.propPos.y}
          width={Math.max(initialFrame.propPos2.x - initialFrame.propPos.x, 30)}
          height={Math.max(initialFrame.propPos2.y - initialFrame.propPos.y, 18)}
          rx="4"
          fill="#3a342e"
          stroke="#ffffff1a"
          strokeWidth="1.5"
        />
      )}
      {initialFrame.prop === 'bar' && initialFrame.propPos && (
        <g>
          <line x1="110" y1={initialFrame.propPos.y} x2="290" y2={initialFrame.propPos.y} stroke="#bfb4a8" strokeWidth="4" />
          <line x1="120" y1={initialFrame.propPos.y} x2="120" y2="296" stroke="#ffffff1c" strokeWidth="2" />
          <line x1="280" y1={initialFrame.propPos.y} x2="280" y2="296" stroke="#ffffff1c" strokeWidth="2" />
        </g>
      )}
      {initialFrame.prop === 'rings' && initialFrame.propPos && (
        <g>
          <line x1={initialFrame.propPos.x} y1="24" x2={initialFrame.propPos.x} y2={initialFrame.propPos.y - 8} stroke="#9a928a" strokeWidth="2.5" />
          <circle cx={initialFrame.propPos.x} cy={initialFrame.propPos.y} r="10" fill="none" stroke="#e07b5a" strokeWidth="3" />
          {initialFrame.propPos2 && (
            <>
              <line x1={initialFrame.propPos2.x} y1="24" x2={initialFrame.propPos2.x} y2={initialFrame.propPos2.y - 8} stroke="#9a928a" strokeWidth="2.5" />
              <circle cx={initialFrame.propPos2.x} cy={initialFrame.propPos2.y} r="10" fill="none" stroke="#e07b5a" strokeWidth="3" />
            </>
          )}
        </g>
      )}
      {initialFrame.prop === 'parallettes' && initialFrame.propPos && (
        <g>
          <line x1={initialFrame.propPos.x - 38} y1={initialFrame.propPos.y} x2={initialFrame.propPos.x + 38} y2={initialFrame.propPos.y} stroke="#cfc5ba" strokeWidth="5" strokeLinecap="round" />
          <line x1={initialFrame.propPos.x - 28} y1={initialFrame.propPos.y} x2={initialFrame.propPos.x - 28} y2="294" stroke="#9a928a" strokeWidth="3.5" />
          <line x1={initialFrame.propPos.x + 28} y1={initialFrame.propPos.y} x2={initialFrame.propPos.x + 28} y2="294" stroke="#9a928a" strokeWidth="3.5" />
          <line x1={initialFrame.propPos.x - 36} y1="294" x2={initialFrame.propPos.x - 20} y2="294" stroke="#9a928a" strokeWidth="3" strokeLinecap="round" />
          <line x1={initialFrame.propPos.x + 20} y1="294" x2={initialFrame.propPos.x + 36} y2="294" stroke="#9a928a" strokeWidth="3" strokeLinecap="round" />
        </g>
      )}
      {initialFrame.prop === 'mat' && (
        <rect x="74" y="291" width="252" height="5" rx="2.5" fill="#3a342e" />
      )}
      {initialFrame.prop === 'blocks' && initialFrame.propPos && (
        <g>
          <rect x="74" y="291" width="252" height="5" rx="2.5" fill="#3a342e" />
          <rect x={initialFrame.propPos.x - 10} y="272" width="20" height="19" rx="3" fill="#4e463e" stroke="#e07b5a44" />
        </g>
      )}
      {initialFrame.prop === 'bolster' && (
        <g>
          <rect x="74" y="291" width="252" height="5" rx="2.5" fill="#3a342e" />
          <rect x="176" y="270" width="58" height="21" rx="10" fill="#4e463e" stroke="#e07b5a44" />
        </g>
      )}
      {initialFrame.prop === 'wall' && initialFrame.propPos && (
        <rect x={initialFrame.propPos.x} y="44" width="8" height="250" rx="2" fill="#3a342e" />
      )}
      {initialFrame.prop === 'erg' && (
        <g>
          <line x1="126" y1="278" x2="276" y2="278" stroke="#574f47" strokeWidth="5" strokeLinecap="round" />
          <circle cx="268" cy="248" r="22" fill="#2e2a25" stroke="#9a928a" strokeWidth="2.5" />
          <line x1="138" y1="278" x2="138" y2="294" stroke="#574f47" strokeWidth="4" />
        </g>
      )}

      {/* Dashed terracotta alignment guide */}
      <line
        ref={guideRef}
        stroke="#e07b5a"
        strokeWidth="1.5"
        strokeDasharray="5 5"
        opacity="0.7"
      />

      {/* Optional Common-Mistake warning overlay */}
      <line
        ref={mistakeGuideRef}
        stroke="#f87171"
        strokeWidth="2"
        strokeDasharray="4 4"
        opacity="0.85"
      />

      {/* Neutral Athletic Mannequin */}
      <g strokeLinecap="round" strokeLinejoin="round" fill="none">
        <line ref={footRef} stroke="#bfb4a8" strokeWidth="9" />
        <line ref={foot2Ref} stroke="#bfb4a8" strokeWidth="9" />
        <line ref={shinRef} stroke="#cfc5ba" strokeWidth="13" />
        <line ref={shin2Ref} stroke="#cfc5ba" strokeWidth="13" />
        <line ref={thighRef} stroke="#d9cfc5" strokeWidth="16" />
        <line ref={thigh2Ref} stroke="#d9cfc5" strokeWidth="16" />
        <line ref={muscleLineRef} stroke="#e07b5a" strokeWidth="7" />
        <line ref={muscleLine2Ref} stroke="#e07b5a" strokeWidth="7" />
        <line ref={hipSpanRef} stroke="#d9cfc5" strokeWidth="14" />
        <line ref={torsoRef} stroke="#d9cfc5" strokeWidth="22" />
        <line ref={shoulderSpanRef} stroke="#d9cfc5" strokeWidth="15" />
        <line ref={armRef} stroke="#cfc5ba" strokeWidth="9" />
        <line ref={arm2Ref} stroke="#cfc5ba" strokeWidth="9" />
      </g>

      <circle ref={muscleCircleRef} fill="#e07b5a" />
      <circle ref={headRef} r="14" fill="#d9cfc5" />

      {(initialFrame.prop === 'dumbbell' ||
        initialFrame.prop === 'barbell' ||
        initialFrame.prop === 'weighted_plate') && (
        <g ref={propGroupRef}>
          {initialFrame.prop === 'barbell' && pov === 'front' && (
            <line x1="-58" y1="0" x2="58" y2="0" stroke="#cfc5ba" strokeWidth="4" strokeLinecap="round" />
          )}
          {initialFrame.prop === 'weighted_plate' ? (
            <rect x="-12" y="-5" width="24" height="8" rx="3" fill="#3a342e" stroke="#e07b5a" strokeWidth="2" />
          ) : (
            <>
              <circle
                r={initialFrame.prop === 'barbell' ? 13 : 11}
                fill="#3a342e"
                stroke="#e07b5a"
                strokeWidth="2.5"
              />
              <circle r="4" fill="#e07b5a" />
            </>
          )}
        </g>
      )}

      <text
        ref={label1Ref}
        fontSize="11"
        fill="#e07b5a"
        fontFamily="Inter, system-ui, sans-serif"
      />
      <text
        ref={label2Ref}
        fontSize="11"
        fill="#e07b5a"
        fontFamily="Inter, system-ui, sans-serif"
      />
    </svg>
  );
}

interface ExerciseMotionDemoProps {
  exercise: WorkoutExercise;
}

export function ExerciseMotionDemo({ exercise }: ExerciseMotionDemoProps) {
  const kind = useMemo(() => classifyExercise(exercise), [exercise]);
  const phases = useMemo(
    () => getPhasesForExercise(exercise, kind),
    [exercise, kind]
  );
  const totalDur = useMemo(
    () => phases.reduce((sum, p) => sum + p.dur, 0),
    [phases]
  );

  const [reduceMotion, setReduceMotion] = useState(false);
  const [playing, setPlaying] = useState(true);
  const [pov, setPov] = useState<CameraPOV>('side');
  const [speed, setSpeed] = useState<0.5 | 1>(1);
  const [showMistake, setShowMistake] = useState(false);
  const [theaterOpen, setTheaterOpen] = useState(false);

  // Direct DOM refs for phase readout & progress bars (no React setState 60x/sec)
  const clockRef = useRef(0);
  const lastTimeRef = useRef<number | null>(null);
  const phaseNameRef = useRef<HTMLElement>(null);
  const phaseTimerRef = useRef<HTMLSpanElement>(null);
  const barFillRefs = useRef<Array<HTMLDivElement | null>>([]);
  const modalPhaseNameRef = useRef<HTMLElement>(null);
  const modalPhaseTimerRef = useRef<HTMLSpanElement>(null);
  const modalBarFillRefs = useRef<Array<HTMLDivElement | null>>([]);

  const updateHud = useCallback(
    (clock: number) => {
      let acc = 0;
      let idx = 0;
      for (; idx < phases.length; idx++) {
        if (clock < acc + phases[idx].dur) break;
        acc += phases[idx].dur;
      }
      idx = Math.min(idx, phases.length - 1);
      const p = phases[idx];
      const local = Math.min((clock - acc) / p.dur, 1);
      const timeStr = `${Math.min(clock - acc, p.dur).toFixed(1)}s`;

      if (phaseNameRef.current) phaseNameRef.current.textContent = p.name;
      if (phaseTimerRef.current) phaseTimerRef.current.textContent = timeStr;
      if (modalPhaseNameRef.current) modalPhaseNameRef.current.textContent = p.name;
      if (modalPhaseTimerRef.current) modalPhaseTimerRef.current.textContent = timeStr;

      phases.forEach((_, i) => {
        const w = `${i < idx ? 100 : i === idx ? local * 100 : 0}%`;
        const el = barFillRefs.current[i];
        if (el) el.style.width = w;
        const mel = modalBarFillRefs.current[i];
        if (mel) mel.style.width = w;
      });
    },
    [phases]
  );

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const apply = () => {
      setReduceMotion(mq.matches);
      if (mq.matches) {
        setPlaying(false);
        clockRef.current = phases[0]?.dur ?? 1.5;
      } else {
        setPlaying(true);
        clockRef.current = 0;
      }
      lastTimeRef.current = null;
      updateHud(clockRef.current);
    };
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, [exercise.id, phases, updateHud]);

  useEffect(() => {
    updateHud(clockRef.current);
    if (!playing) {
      lastTimeRef.current = null;
      return;
    }
    let rafId = 0;
    const tick = (now: number) => {
      if (lastTimeRef.current !== null) {
        const dt = ((now - lastTimeRef.current) / 1000) * speed;
        clockRef.current = (clockRef.current + dt) % totalDur;
      }
      lastTimeRef.current = now;
      updateHud(clockRef.current);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [playing, speed, totalDur, updateHud]);

  // Esc closes Theater Full-Screen Modal
  useEffect(() => {
    if (!theaterOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setTheaterOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [theaterOpen]);

  function jumpToPhase(phaseIdx: number) {
    let start = 0;
    for (let i = 0; i < phaseIdx; i++) start += phases[i].dur;
    // Land on midpoint/peak of that phase and pause so user can inspect form
    clockRef.current = start + phases[phaseIdx].dur * 0.65;
    setPlaying(false);
    updateHud(clockRef.current);
  }

  const badgeText = `${exercise.name.split('(')[0].trim()} · ${exercise.tempo}`;
  const mistakeText = useMemo(() => {
    const f = computeSidePose(kind, 1, exercise);
    return f.mistakeLabel ?? null;
  }, [kind, exercise]);

  return (
    <>
      <div
        role="group"
        aria-label={`Animated demonstration: ${exercise.name}, tempo ${exercise.tempo}`}
        className="relative overflow-hidden rounded-2xl border"
        style={{
          backgroundColor: '#24211d',
          borderColor: 'rgba(255, 255, 255, 0.1)',
          color: '#f3ede6',
        }}
      >
        {/* Top Toolbar: Badge + POV + Play/Pause + Fullscreen */}
        <div className="pointer-events-none absolute inset-x-2.5 top-2.5 z-10 flex flex-wrap items-center justify-between gap-1.5">
          <span
            className="min-w-0 truncate rounded-full border px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.1em]"
            style={{
              backgroundColor: 'rgba(20, 18, 16, 0.84)',
              borderColor: 'rgba(255, 255, 255, 0.16)',
              color: '#f3ede6',
            }}
          >
            {badgeText}
          </span>

          <div className="pointer-events-auto flex shrink-0 items-center gap-1.5">
            {/* Side / Front POV Switcher */}
            <div
              role="group"
              aria-label="Camera point of view"
              className="inline-flex rounded-full border p-0.5 text-[10px] font-medium"
              style={{
                backgroundColor: 'rgba(20, 18, 16, 0.85)',
                borderColor: 'rgba(255, 255, 255, 0.18)',
              }}
            >
              {(['side', 'front'] as CameraPOV[]).map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setPov(v)}
                  aria-pressed={pov === v}
                  className="rounded-full px-2.5 py-1 capitalize transition-colors"
                  style={
                    pov === v
                      ? { backgroundColor: '#e07b5a', color: '#1c1a17' }
                      : { color: '#d9cfc5' }
                  }
                >
                  {v}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              aria-pressed={!playing}
              className="inline-flex min-h-[30px] shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-3 text-[11px] font-semibold transition-transform hover:scale-[1.03]"
              style={{ backgroundColor: '#e07b5a', color: '#1c1a17' }}
            >
              {playing ? <Pause size={11} /> : <Play size={11} />}
              {playing ? 'Pause' : 'Play'}
            </button>

            <button
              type="button"
              onClick={() => setTheaterOpen(true)}
              aria-label={`Open full-screen dual-angle demonstration for ${exercise.name}`}
              title="Full-screen dual-POV viewer"
              className="inline-flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-full border transition-colors hover:border-[#e07b5a]"
              style={{
                backgroundColor: 'rgba(20, 18, 16, 0.85)',
                borderColor: 'rgba(255, 255, 255, 0.2)',
                color: '#f3ede6',
              }}
            >
              <Maximize2 size={13} />
            </button>
          </div>
        </div>

        {/* 60fps Biomechanical Stage */}
        <StageView
          exercise={exercise}
          kind={kind}
          pov={pov}
          showMistake={showMistake}
          frameRef={clockRef}
          phases={phases}
          totalDur={totalDur}
          playing={playing}
          speed={speed}
        />

        {/* Secondary Controls: Slow-Mo + Mistake Overlay + Click-to-Scrub Phase Bar */}
        <div className="px-3.5 pb-3.5 pt-2">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <strong
              ref={phaseNameRef}
              className="text-xs font-semibold text-[#f3ede6]"
            >
              {phases[0]?.name}
            </strong>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSpeed((s) => (s === 1 ? 0.5 : 1))}
                aria-pressed={speed === 0.5}
                className="rounded-full border px-2 py-0.5 text-[10px] font-medium transition-colors"
                style={{
                  borderColor:
                    speed === 0.5 ? '#e07b5a' : 'rgba(255,255,255,0.16)',
                  color: speed === 0.5 ? '#e07b5a' : '#9a928a',
                }}
              >
                {speed === 0.5 ? '0.5× Slow' : '1× Speed'}
              </button>

              {mistakeText && (
                <button
                  type="button"
                  onClick={() => setShowMistake((m) => !m)}
                  aria-pressed={showMistake}
                  className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium transition-colors"
                  style={{
                    borderColor: showMistake
                      ? '#f87171'
                      : 'rgba(255,255,255,0.16)',
                    color: showMistake ? '#f87171' : '#9a928a',
                  }}
                >
                  <AlertTriangle size={10} />
                  {showMistake ? mistakeText : 'Form check'}
                </button>
              )}

              <span
                ref={phaseTimerRef}
                className="tabular-nums text-[11px] text-[#9a928a]"
              >
                {reduceMotion && !playing ? 'Static' : '0.0s'}
              </span>
            </div>
          </div>

          {/* Click-to-Scrub Phase Segments */}
          <div className="flex h-2 gap-1" role="group" aria-label="Jump to movement phase">
            {phases.map((p, i) => (
              <button
                key={p.name}
                type="button"
                onClick={() => jumpToPhase(i)}
                title={`Jump to ${p.name}`}
                aria-label={`Jump to ${p.name} (${p.dur}s)`}
                className="h-full overflow-hidden rounded transition-opacity hover:opacity-90"
                style={{
                  flex: p.dur,
                  backgroundColor: 'rgba(255,255,255,0.1)',
                }}
              >
                <div
                  ref={(el) => {
                    barFillRefs.current[i] = el;
                  }}
                  className="h-full"
                  style={{ width: '0%', backgroundColor: '#e07b5a' }}
                />
              </button>
            ))}
          </div>

          <div className="mt-1.5 flex justify-between text-[10px] text-[#9a928a]">
            {phases.map((p) => (
              <span key={p.name} className="tabular-nums">
                {p.dur}s
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Full-Screen Dual-POV Theater Modal */}
      {theaterOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Full-screen exercise demonstration: ${exercise.name}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-md sm:p-6"
        >
          <div
            className="max-h-[94vh] w-full max-w-5xl overflow-y-auto rounded-3xl border p-5 sm:p-7"
            style={{
              backgroundColor: '#1c1a17',
              borderColor: 'rgba(255,255,255,0.14)',
              color: '#f3ede6',
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
              <div>
                <p className="text-[11px] uppercase tracking-[0.16em] text-[#e07b5a]">
                  Dual-POV Studio Demonstration · {exercise.sets} x {exercise.reps} · Tempo {exercise.tempo}
                </p>
                <h3 className="font-editorial mt-1 text-2xl font-normal">
                  {exercise.name}
                </h3>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSpeed((s) => (s === 1 ? 0.5 : 1))}
                  className="min-h-[38px] rounded-full border border-white/20 px-3.5 text-xs font-medium"
                >
                  {speed === 0.5 ? '0.5× Slow-Mo' : '1× Normal'}
                </button>
                <button
                  type="button"
                  onClick={() => setPlaying((p) => !p)}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-4 text-xs font-semibold"
                  style={{ backgroundColor: '#e07b5a', color: '#1c1a17' }}
                >
                  {playing ? <Pause size={13} /> : <Play size={13} />}
                  {playing ? 'Pause' : 'Play'}
                </button>
                <button
                  type="button"
                  onClick={() => setTheaterOpen(false)}
                  aria-label="Close full-screen viewer"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/20 hover:border-[#e07b5a]"
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            {/* Dual Side-by-Side Views (Side View + Front View) */}
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <div className="overflow-hidden rounded-2xl border border-white/10">
                <div className="flex items-center justify-between bg-[#24211d] px-3.5 py-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <Eye size={13} className="text-[#e07b5a]" /> Side View (Spine &amp; Depth)
                  </span>
                </div>
                <StageView
                  exercise={exercise}
                  kind={kind}
                  pov="side"
                  showMistake={showMistake}
                  frameRef={clockRef}
                  phases={phases}
                  totalDur={totalDur}
                  playing={playing}
                  speed={speed}
                />
              </div>

              <div className="overflow-hidden rounded-2xl border border-white/10">
                <div className="flex items-center justify-between bg-[#24211d] px-3.5 py-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <Eye size={13} className="text-[#e07b5a]" /> Front View (Symmetry &amp; Tracking)
                  </span>
                </div>
                <StageView
                  exercise={exercise}
                  kind={kind}
                  pov="front"
                  showMistake={showMistake}
                  frameRef={clockRef}
                  phases={phases}
                  totalDur={totalDur}
                  playing={playing}
                  speed={speed}
                />
              </div>
            </div>

            {/* Theater Phase Scrubber + Coaching Steps */}
            <div className="mt-4 rounded-2xl border border-white/10 bg-[#24211d] p-4">
              <div className="mb-2 flex items-center justify-between text-xs">
                <strong ref={modalPhaseNameRef}>{phases[0]?.name}</strong>
                <span ref={modalPhaseTimerRef} className="tabular-nums text-[#9a928a]">
                  0.0s
                </span>
              </div>
              <div className="flex h-2.5 gap-1.5">
                {phases.map((p, i) => (
                  <button
                    key={p.name}
                    type="button"
                    onClick={() => jumpToPhase(i)}
                    title={`Jump to ${p.name}`}
                    className="h-full overflow-hidden rounded"
                    style={{
                      flex: p.dur,
                      backgroundColor: 'rgba(255,255,255,0.1)',
                    }}
                  >
                    <div
                      ref={(el) => {
                        modalBarFillRefs.current[i] = el;
                      }}
                      className="h-full"
                      style={{ width: '0%', backgroundColor: '#e07b5a' }}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl border border-white/10 bg-[#24211d] p-4">
                <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#e07b5a]">
                  How to perform
                </p>
                <ol className="mt-2.5 space-y-2 text-xs leading-relaxed text-[#f3ede6]/90">
                  {exercise.steps.map((step, i) => (
                    <li key={i} className="flex gap-2">
                      <span className="tabular-nums font-semibold text-[#e07b5a]">
                        {i + 1}.
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
              <div className="rounded-2xl border border-white/10 bg-[#24211d] p-4 text-xs">
                <p className="font-medium uppercase tracking-[0.14em] text-[#e07b5a]">
                  Coaching Cue &amp; Progression
                </p>
                <p className="mt-2 text-sm text-[#f3ede6]">{exercise.cue}</p>
                <p className="mt-3 text-[#9a928a]">
                  <strong className="text-[#f3ede6]">Easier:</strong>{' '}
                  {exercise.regression}
                </p>
                <p className="mt-1.5 text-[#9a928a]">
                  <strong className="text-[#f3ede6]">Harder:</strong>{' '}
                  {exercise.progression}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
