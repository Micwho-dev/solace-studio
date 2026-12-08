import { useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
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
  | 'lsit'
  | 'handstand'
  | 'plank_pike'
  | 'supine_core'
  | 'yoga_flow'
  | 'yin_rest'
  | 'hiit_erg'
  | 'hiit_march'
  | 'mobility_stretch';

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

interface RigFrame {
  foot: [Pt, Pt];
  shin: [Pt, Pt];
  thigh: [Pt, Pt];
  torso: [Pt, Pt];
  arm: [Pt, Pt];
  head: Pt;
  muscleLine?: [Pt, Pt];
  muscleCircle?: { x: number; y: number; r: number };
  muscleLabel?: { text: string; x: number; y: number };
  muscleLabel2?: { text: string; x: number; y: number };
  guide?: [Pt, Pt];
  prop?: 'dumbbell' | 'barbell' | 'bench' | 'incline_box' | 'rings' | 'bar' | 'parallettes' | 'mat' | 'wall';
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
  if (n.includes('push-up') || n.includes('push up') || n.includes('climber'))
    return 'pushup';
  if (n.includes('l-sit') || n.includes('hollow') || n.includes('dragon flag'))
    return 'lsit';
  if (
    n.includes('handstand') ||
    n.includes('frog stand') ||
    n.includes('planche')
  )
    return 'handstand';
  if (
    n.includes('pull-up') ||
    n.includes('pull up') ||
    n.includes('front lever') ||
    n.includes('muscle-up')
  )
    return 'pullup';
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
  if (n.includes('yin') || n.includes('savasana') || n.includes('pigeon') || n.includes('child'))
    return 'yin_rest';
  if (n.includes('sun salutation') || n.includes('warrior') || n.includes('triangle') || n.includes('downward') || n.includes('swan'))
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
  if (kind === 'lsit' || kind === 'handstand' || kind === 'yin_rest') {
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

function computePose(kind: RigKind, t: number, ex: WorkoutExercise): RigFrame {
  const mOpacity = 0.32 + 0.68 * t;
  const label1 = ex.primaryMuscles[0] ?? 'Primary';
  const label2 = ex.secondaryMuscles[0] ?? '';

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
        prop: ex.name.toLowerCase().includes('barbell') ? 'barbell' : 'dumbbell',
        propPos: ex.name.toLowerCase().includes('barbell')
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
      const hand = { x: 274, y: 290 };
      const hip = lerpPt({ x: 196, y: 158 }, { x: 204, y: 166 }, t);
      const shoulder = lerpPt({ x: 252, y: 224 }, { x: 278, y: 252 }, t);
      const head = lerpPt({ x: 266, y: 244 }, { x: 296, y: 274 }, t);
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
        muscleOpacity: mOpacity,
      };
    }

    case 'pushup': {
      const isIncline = ex.name.toLowerCase().includes('incline');
      const isDecline = ex.name.toLowerCase().includes('decline');
      const toe = { x: 108, y: isDecline ? 248 : 288 };
      const hand = { x: 280, y: isIncline ? 236 : 290 };
      const topShoulderY = isIncline ? 176 : isDecline ? 228 : 228;
      const botShoulderY = isIncline ? 214 : 268;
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
        prop: isIncline || isDecline ? 'incline_box' : undefined,
        propPos: isIncline ? { x: 262, y: 236 } : { x: 92, y: 248 },
        propPos2: isIncline ? { x: 304, y: 294 } : { x: 128, y: 294 },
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
        prop: 'bar',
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
      const hand = { x: 202, y: 286 };
      const isPlanche = ex.name.toLowerCase().includes('planche');
      if (isPlanche) {
        const shoulder = { x: 214, y: 230 };
        const hip = lerpPt({ x: 170, y: 234 }, { x: 152, y: 224 }, t);
        const knee = lerpPt({ x: 180, y: 266 }, { x: 112, y: 226 }, t);
        const ankle = lerpPt({ x: 162, y: 280 }, { x: 84, y: 228 }, t);
        return {
          foot: [ankle, { x: ankle.x - 8, y: ankle.y }],
          shin: [ankle, knee],
          thigh: [knee, hip],
          torso: [hip, shoulder],
          arm: [shoulder, hand],
          head: { x: 238, y: 228 },
          muscleCircle: { x: shoulder.x, y: shoulder.y, r: 13 },
          muscleLabel: { text: label1, x: 226, y: 194 },
          guide: [
            { x: ankle.x, y: 226 },
            { x: 256, y: 226 },
          ],
          muscleOpacity: mOpacity,
        };
      }
      const shoulder = { x: 202, y: 226 };
      const hip = lerpPt({ x: 164, y: 170 }, { x: 200, y: 158 }, t);
      const knee = lerpPt({ x: 150, y: 212 }, { x: 199, y: 102 }, t);
      const ankle = lerpPt({ x: 144, y: 250 }, { x: 198, y: 48 }, t);
      return {
        foot: [ankle, { x: ankle.x + 12, y: ankle.y }],
        shin: [ankle, knee],
        thigh: [knee, hip],
        torso: [hip, shoulder],
        arm: [shoulder, hand],
        head: { x: 214, y: 246 },
        muscleCircle: { x: shoulder.x, y: shoulder.y, r: 12 },
        muscleLabel: { text: label1, x: 224, y: 220 },
        guide: [
          { x: 201, y: 288 },
          { x: 200, y: 42 },
        ],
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
        prop: 'mat',
        muscleOpacity: 0.35 + 0.55 * t,
      };
    }

    case 'yoga_flow': {
      const foot = { x: 122, y: 288 };
      const hand = { x: 274, y: 288 };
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
        prop: 'mat',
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
        prop: 'mat',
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
      // mobility_stretch: deep lunge / thoracic open / couch stretch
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
        prop: 'mat',
        muscleOpacity: mOpacity,
      };
    }
  }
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
  const [clock, setClock] = useState(0);
  const lastRef = useRef<number | null>(null);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const apply = () => {
      setReduceMotion(mq.matches);
      if (mq.matches) {
        setPlaying(false);
        // Static peak-load frame matching rdl-demo.html convention
        setClock(phases[0]?.dur ?? 1.5);
      } else {
        setPlaying(true);
        setClock(0);
      }
      lastRef.current = null;
    };
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, [exercise.id, phases]);

  useEffect(() => {
    if (!playing) {
      lastRef.current = null;
      return;
    }
    let rafId = 0;
    const tick = (now: number) => {
      if (lastRef.current !== null) {
        const dt = (now - lastRef.current) / 1000;
        setClock((prev) => (prev + dt) % totalDur);
      }
      lastRef.current = now;
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [playing, totalDur]);

  let acc = 0;
  let phaseIdx = 0;
  for (; phaseIdx < phases.length; phaseIdx++) {
    if (clock < acc + phases[phaseIdx].dur) break;
    acc += phases[phaseIdx].dur;
  }
  phaseIdx = Math.min(phaseIdx, phases.length - 1);
  const activePhase = phases[phaseIdx];
  const local = Math.min((clock - acc) / activePhase.dur, 1);
  const eased = phaseIdx === 2 ? easeOut(local) : easeInOut(local);
  const poseT = lerp(activePhase.from, activePhase.to, eased);
  const frame = computePose(kind, poseT, exercise);

  const badgeText = `${exercise.name.split('(')[0].trim()} · ${exercise.tempo}`;

  return (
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
      {/* Top overlay bar */}
      <div className="pointer-events-none absolute inset-x-3 top-3 z-10 flex items-center justify-between gap-2">
        <span
          className="min-w-0 truncate rounded-full border px-3 py-1 text-[10px] font-medium uppercase tracking-[0.12em]"
          style={{
            backgroundColor: 'rgba(20, 18, 16, 0.82)',
            borderColor: 'rgba(255, 255, 255, 0.16)',
            color: '#f3ede6',
          }}
        >
          {badgeText}
        </span>

        <button
          type="button"
          onClick={() => setPlaying((p) => !p)}
          aria-pressed={!playing}
          className="pointer-events-auto inline-flex min-h-[34px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 text-xs font-semibold transition-transform hover:scale-[1.03] active:scale-[0.98]"
          style={{
            backgroundColor: '#e07b5a',
            color: '#1c1a17',
          }}
        >
          {playing ? <Pause size={12} /> : <Play size={12} />}
          {playing ? 'Pause guide' : 'Play guide'}
        </button>
      </div>

      {/* Side-view Biomechanical SVG Stage */}
      <svg
        viewBox="0 0 400 320"
        aria-hidden="true"
        className="block aspect-[4/3] w-full"
        style={{
          background: 'radial-gradient(120% 90% at 50% 0%, #2e2a25, #1c1a17)',
        }}
      >
        {/* Studio floor + soft shadow */}
        <line x1="40" y1="296" x2="360" y2="296" stroke="#ffffff22" strokeWidth="2" />
        <ellipse cx="195" cy="297" rx="68" ry="5" fill="#00000055" />

        {/* Optional studio equipment props */}
        {frame.prop === 'bench' && (
          <g>
            <rect x="112" y="232" width="166" height="10" rx="4" fill="#3a342e" />
            <line x1="136" y1="242" x2="136" y2="294" stroke="#3a342e" strokeWidth="6" />
            <line x1="256" y1="242" x2="256" y2="294" stroke="#3a342e" strokeWidth="6" />
          </g>
        )}
        {frame.prop === 'incline_box' && frame.propPos && frame.propPos2 && (
          <rect
            x={frame.propPos.x}
            y={frame.propPos.y}
            width={Math.max(frame.propPos2.x - frame.propPos.x, 28)}
            height={Math.max(frame.propPos2.y - frame.propPos.y, 16)}
            rx="4"
            fill="#3a342e"
            stroke="#ffffff1a"
            strokeWidth="1.5"
          />
        )}
        {frame.prop === 'bar' && frame.propPos && (
          <g>
            <line x1="120" y1={frame.propPos.y} x2="280" y2={frame.propPos.y} stroke="#bfb4a8" strokeWidth="4" />
            <line x1="130" y1={frame.propPos.y} x2="130" y2="296" stroke="#ffffff1c" strokeWidth="2" />
            <line x1="270" y1={frame.propPos.y} x2="270" y2="296" stroke="#ffffff1c" strokeWidth="2" />
          </g>
        )}
        {frame.prop === 'rings' && frame.propPos && (
          <g>
            <line x1={frame.propPos.x} y1="24" x2={frame.propPos.x} y2={frame.propPos.y - 8} stroke="#9a928a" strokeWidth="2.5" />
            <circle cx={frame.propPos.x} cy={frame.propPos.y} r="10" fill="none" stroke="#e07b5a" strokeWidth="3" />
          </g>
        )}
        {frame.prop === 'parallettes' && frame.propPos && (
          <g>
            <line x1={frame.propPos.x - 24} y1={frame.propPos.y} x2={frame.propPos.x + 24} y2={frame.propPos.y} stroke="#cfc5ba" strokeWidth="4" strokeLinecap="round" />
            <line x1={frame.propPos.x - 16} y1={frame.propPos.y} x2={frame.propPos.x - 16} y2="294" stroke="#9a928a" strokeWidth="3" />
            <line x1={frame.propPos.x + 16} y1={frame.propPos.y} x2={frame.propPos.x + 16} y2="294" stroke="#9a928a" strokeWidth="3" />
          </g>
        )}
        {frame.prop === 'mat' && (
          <rect x="74" y="291" width="248" height="5" rx="2.5" fill="#3a342e" />
        )}

        {/* Dashed terracotta neutral-alignment guide */}
        {frame.guide && (
          <line
            x1={frame.guide[0].x}
            y1={frame.guide[0].y}
            x2={frame.guide[1].x}
            y2={frame.guide[1].y}
            stroke="#e07b5a"
            strokeWidth="1.5"
            strokeDasharray="5 5"
            opacity="0.7"
          />
        )}

        {/* Neutral athletic mannequin */}
        <g strokeLinecap="round" strokeLinejoin="round" fill="none">
          <line
            x1={frame.foot[0].x}
            y1={frame.foot[0].y}
            x2={frame.foot[1].x}
            y2={frame.foot[1].y}
            stroke="#bfb4a8"
            strokeWidth="9"
          />
          <line
            x1={frame.shin[0].x}
            y1={frame.shin[0].y}
            x2={frame.shin[1].x}
            y2={frame.shin[1].y}
            stroke="#cfc5ba"
            strokeWidth="13"
          />
          <line
            x1={frame.thigh[0].x}
            y1={frame.thigh[0].y}
            x2={frame.thigh[1].x}
            y2={frame.thigh[1].y}
            stroke="#d9cfc5"
            strokeWidth="16"
          />
          {frame.muscleLine && (
            <line
              x1={frame.muscleLine[0].x}
              y1={frame.muscleLine[0].y}
              x2={frame.muscleLine[1].x}
              y2={frame.muscleLine[1].y}
              stroke="#e07b5a"
              strokeWidth="7"
              opacity={frame.muscleOpacity}
            />
          )}
          <line
            x1={frame.torso[0].x}
            y1={frame.torso[0].y}
            x2={frame.torso[1].x}
            y2={frame.torso[1].y}
            stroke="#d9cfc5"
            strokeWidth="22"
          />
          <line
            x1={frame.arm[0].x}
            y1={frame.arm[0].y}
            x2={frame.arm[1].x}
            y2={frame.arm[1].y}
            stroke="#cfc5ba"
            strokeWidth="9"
          />
        </g>

        {frame.muscleCircle && (
          <circle
            cx={frame.muscleCircle.x}
            cy={frame.muscleCircle.y}
            r={frame.muscleCircle.r}
            fill="#e07b5a"
            opacity={frame.muscleOpacity * 0.85}
          />
        )}

        <circle cx={frame.head.x} cy={frame.head.y} r="14" fill="#d9cfc5" />

        {/* Dumbbell or Barbell plates */}
        {(frame.prop === 'dumbbell' || frame.prop === 'barbell') && frame.propPos && (
          <g transform={`translate(${frame.propPos.x} ${frame.propPos.y})`}>
            <circle
              r={frame.prop === 'barbell' ? 14 : 11}
              fill="#3a342e"
              stroke="#e07b5a"
              strokeWidth="2.5"
            />
            <circle r="4" fill="#e07b5a" />
          </g>
        )}

        {/* Active muscle callout labels */}
        {frame.muscleLabel && (
          <text
            x={Math.max(12, Math.min(frame.muscleLabel.x, 310))}
            y={Math.max(46, Math.min(frame.muscleLabel.y, 282))}
            fontSize="11"
            fill="#e07b5a"
            fontFamily="Inter, system-ui, sans-serif"
          >
            {frame.muscleLabel.text}
          </text>
        )}
        {frame.muscleLabel2 && (
          <text
            x={Math.max(12, Math.min(frame.muscleLabel2.x, 310))}
            y={Math.max(46, Math.min(frame.muscleLabel2.y, 282))}
            fontSize="11"
            fill="#e07b5a"
            fontFamily="Inter, system-ui, sans-serif"
          >
            {frame.muscleLabel2.text}
          </text>
        )}
      </svg>

      {/* Segmented Tempo Phase Progress Footer */}
      <div className="px-4 pb-4 pt-2">
        <div className="mb-2 flex items-baseline justify-between gap-2">
          <strong className="text-xs font-semibold text-[#f3ede6]">
            {activePhase.name}
          </strong>
          <span className="tabular-nums text-[11px] text-[#9a928a]">
            {reduceMotion && !playing
              ? 'Static frame (reduced motion)'
              : `${Math.min(clock - acc, activePhase.dur).toFixed(1)}s`}
          </span>
        </div>

        <div className="flex h-1.5 gap-1">
          {phases.map((p, i) => {
            const widthPct = i < phaseIdx ? 100 : i === phaseIdx ? local * 100 : 0;
            return (
              <div
                key={p.name}
                className="overflow-hidden rounded"
                style={{ flex: p.dur, backgroundColor: 'rgba(255,255,255,0.09)' }}
              >
                <div
                  className="h-full"
                  style={{ width: `${widthPct}%`, backgroundColor: '#e07b5a' }}
                />
              </div>
            );
          })}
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
  );
}
