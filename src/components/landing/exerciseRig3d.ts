import type { WorkoutExercise } from '../../lib/trainingTracks';
import type { AnatomicalMuscleId, FigureBody } from './anatomyMeshBuilder';

export type { FigureBody };

export interface V3 {
  x: number;
  y: number;
  z: number;
}

export type RigKind =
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
  | 'frog_stand'
  | 'planche'
  | 'handstand'
  | 'plank_pike'
  | 'supine_core'
  | 'yoga_flow'
  | 'yin_rest'
  | 'hiit_erg'
  | 'hiit_march'
  | 'cat_cow'
  | 'hip_9090'
  | 'mobility_stretch';

export type CameraPOV = 'side' | 'threeQuarter' | 'front';

export interface PhaseSpec {
  name: string;
  dur: number;
  from: number;
  to: number;
}

export type MuscleGroup = AnatomicalMuscleId;

export interface MuscleCallout {
  label: string;
  anchor: V3;
  role: 'primary' | 'secondary';
}

export type PropKind =
  | 'none'
  | 'dumbbell_single'
  | 'dumbbell_pair'
  | 'barbell'
  | 'bench_barbell'
  | 'bench_dumbbell'
  | 'incline_box_hands'
  | 'incline_box_feet'
  | 'incline_box_rear_foot'
  | 'rings_high'
  | 'rings_low'
  | 'bar'
  | 'parallettes'
  | 'mat'
  | 'blocks'
  | 'bolster'
  | 'wall'
  | 'erg'
  | 'weighted_plate';

export interface Pose3D {
  pelvis: V3;
  chest: V3;
  neck: V3;
  head: V3;
  lookAt: V3;
  lShoulder: V3;
  rShoulder: V3;
  lElbow: V3;
  rElbow: V3;
  lHand: V3;
  rHand: V3;
  lHip: V3;
  rHip: V3;
  lKnee: V3;
  rKnee: V3;
  lAnkle: V3;
  rAnkle: V3;
  lToe: V3;
  rToe: V3;
  activeMuscles: MuscleGroup[];
  primaryMuscles?: MuscleGroup[];
  secondaryMuscles?: MuscleGroup[];
  callouts?: MuscleCallout[];
  muscleOpacity: number;
  muscleLoad?: number;
  prop: PropKind;
  propPos?: V3;
  propPos2?: V3;
  propRotZ?: number;
  propRotX?: number;
  propBoxCenter?: V3;
  propBoxSize?: V3;
  guide?: [V3, V3];
  mistakeGuide?: [V3, V3];
  mistakeLabel?: string;
  muscleBadgeText: string;
  focusTarget: V3;
  focusDist?: number;
  hasKneeBand?: boolean;
}

// ---------- Vector & IK helpers ----------
export const v3 = (x: number, y: number, z: number): V3 => ({ x, y, z });
export const add3 = (a: V3, b: V3): V3 => ({ x: a.x + b.x, y: a.y + b.y, z: a.z + b.z });
export const sub3 = (a: V3, b: V3): V3 => ({ x: a.x - b.x, y: a.y - b.y, z: a.z - b.z });
export const mul3 = (a: V3, s: number): V3 => ({ x: a.x * s, y: a.y * s, z: a.z * s });
export const dot3 = (a: V3, b: V3): number => a.x * b.x + a.y * b.y + a.z * b.z;
export const len3 = (a: V3): number => Math.hypot(a.x, a.y, a.z);
export const cross3 = (a: V3, b: V3): V3 => ({
  x: a.y * b.z - a.z * b.y,
  y: a.z * b.x - a.x * b.z,
  z: a.x * b.y - a.y * b.x,
});
export const norm3 = (a: V3): V3 => {
  const l = len3(a);
  return l > 1e-6 ? { x: a.x / l, y: a.y / l, z: a.z / l } : { x: 0, y: 1, z: 0 };
};
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const lerp3 = (a: V3, b: V3, t: number): V3 => ({
  x: lerp(a.x, b.x, t),
  y: lerp(a.y, b.y, t),
  z: lerp(a.z, b.z, t),
});
export const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

export const easeInOut = (x: number) => {
  const c = clamp(x, 0, 1);
  // Minimum-jerk fifth-order smootherstep for fluid athletic acceleration/deceleration
  return c * c * c * (c * (c * 6 - 15) + 10);
};
export const easeOut = (x: number) => {
  const c = clamp(x, 0, 1);
  return 1 - Math.pow(1 - c, 3);
};

/**
 * Exact 2-bone analytical Inverse Kinematics solver in 3D space.
 * Guarantees constant bone lengths (zero stretching) and locks end effectors
 * onto hands/feet/props while bending along the anatomical pole vector.
 */
export function solveTwoBoneIK(
  root: V3,
  target: V3,
  l1: number,
  l2: number,
  poleHint: V3
): { mid: V3; end: V3 } {
  const delta = sub3(target, root);
  const rawDist = len3(delta);
  const minDist = Math.abs(l1 - l2) + 0.008;
  const maxDist = l1 + l2 - 0.006;
  const dist = clamp(rawDist, minDist, maxDist);
  const dir = rawDist > 1e-5 ? mul3(delta, 1 / rawDist) : v3(0, -1, 0);

  const cosAngle = clamp(
    (l1 * l1 + dist * dist - l2 * l2) / (2 * l1 * dist),
    -1,
    1
  );
  const sinAngle = Math.sqrt(Math.max(0, 1 - cosAngle * cosAngle));

  // Orthogonalize pole hint against dir
  let proj = sub3(poleHint, mul3(dir, dot3(poleHint, dir)));
  if (len3(proj) < 1e-4) {
    const fallback = Math.abs(dir.z) < 0.9 ? v3(0, 0, 1) : v3(1, 0, 0);
    proj = sub3(fallback, mul3(dir, dot3(fallback, dir)));
  }
  const bendDir = norm3(proj);

  const mid = add3(
    root,
    add3(mul3(dir, l1 * cosAngle), mul3(bendDir, l1 * sinAngle))
  );
  const end = add3(root, mul3(dir, dist));
  return { mid, end };
}

// Anatomical bone dimensions in meters (~1.72m neutral athletic mannequin)
const BONE = {
  hipHalf: 0.105,
  shHalf: 0.225,
  torso: 0.49,
  neck: 0.088,
  headOffset: 0.132,
  thigh: 0.41,
  shin: 0.40,
  upperArm: 0.28,
  forearm: 0.26,
  footLen: 0.15,
};

export function classifyExercise(ex: WorkoutExercise): RigKind {
  const id = ex.id.toLowerCase();
  const n = ex.name.toLowerCase();

  if (n.includes('romanian deadlift') || id.includes('rdl')) return 'rdl';
  if (n.includes('cat-cow')) return 'cat_cow';
  if (n.includes('90/90')) return 'hip_9090';
  if (n.includes('dragon pose')) return 'yin_rest';
  if (
    n.includes('lunge') ||
    n.includes('split squat') ||
    n.includes('couch') ||
    n.includes('greatest stretch')
  )
    return 'lunge';
  if (n.includes('squat') || n.includes('chair pose') || n.includes('ankle'))
    return 'squat';
  if (n.includes('bench press')) return 'bench';
  if (n.includes('overhead press') || n.includes('shoulder press')) return 'ohp';
  if (n.includes('row') && !n.includes('rower')) return 'row';
  if (n.includes('pike push')) return 'pike_pushup';
  if (n.includes('dip')) return 'dip';
  if (n.includes('front lever')) return 'front_lever';
  if (n.includes('frog stand')) return 'frog_stand';
  if (n.includes('planche')) return 'planche';
  if (n.includes('handstand')) return 'handstand';
  if (n.includes('l-sit') || n.includes('hollow')) return 'lsit';
  if (
    n.includes('pull-up') ||
    n.includes('pull up') ||
    n.includes('dead hang')
  )
    return 'pullup';
  if (n.includes('plank to pike')) return 'plank_pike';
  if (n.includes('plank') && !n.includes('plank-to-push')) return 'plank_pike';
  if (n.includes('push-up') || n.includes('push up') || n.includes('climber'))
    return 'pushup';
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
    n.includes('child') ||
    n.includes('sphinx') ||
    n.includes('butterfly')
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

export function getPhasesForExercise(ex: WorkoutExercise, kind: RigKind): PhaseSpec[] {
  if (kind === 'rdl' || ex.tempo.startsWith('3-1-1') || ex.tempo.startsWith('3-2-1')) {
    const pauseDur = ex.tempo.startsWith('3-2-1') ? 2.0 : 1.0;
    return [
      { name: 'Lower: eccentric control', dur: 3.0, from: 0, to: 1 },
      { name: 'Pause: peak tension', dur: pauseDur, from: 1, to: 1 },
      { name: 'Drive: concentric squeeze', dur: 1.0, from: 1, to: 0 },
      { name: 'Lockout: reset', dur: 0.4, from: 0, to: 0 },
    ];
  }
  if (
    kind === 'lsit' ||
    kind === 'frog_stand' ||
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
  if (kind === 'cat_cow') {
    return [
      { name: 'Cat flex -> Windmill reach', dur: 2.2, from: 0, to: 1 },
      { name: 'Hold open thoracic twist', dur: 0.9, from: 1, to: 1 },
      { name: 'Return -> Cow extension', dur: 1.8, from: 1, to: 0 },
      { name: 'Neutral tabletop breath', dur: 0.4, from: 0, to: 0 },
    ];
  }
  if (kind === 'hip_9090') {
    return [
      { name: 'Bear-sit -> Switch 90/90', dur: 2.0, from: 0, to: 1 },
      { name: 'End-range hip hold', dur: 0.9, from: 1, to: 1 },
      { name: 'Rotate to opposite 90/90', dur: 2.0, from: 1, to: 0 },
      { name: 'Reset seated posture', dur: 0.4, from: 0, to: 0 },
    ];
  }
  return [
    { name: 'Lower / Lengthen', dur: 2.0, from: 0, to: 1 },
    { name: 'Pause / Control', dur: 0.8, from: 1, to: 1 },
    { name: 'Drive / Return', dur: 1.1, from: 1, to: 0 },
    { name: 'Top / Neutral', dur: 0.4, from: 0, to: 0 },
  ];
}

export function evaluateClock(
  clock: number,
  phases: PhaseSpec[]
): { phaseIdx: number; phase: PhaseSpec; t: number; localElapsed: number; cycle01: number } {
  let totalDur = 0;
  for (const p of phases) totalDur += p.dur;
  const wrapped = ((clock % totalDur) + totalDur) % totalDur;

  let acc = 0;
  let idx = 0;
  for (; idx < phases.length; idx++) {
    if (wrapped < acc + phases[idx].dur) break;
    acc += phases[idx].dur;
  }
  idx = Math.min(idx, phases.length - 1);
  const phase = phases[idx];
  const local = clamp((wrapped - acc) / phase.dur, 0, 1);
  const eased = easeInOut(local);
  const t = lerp(phase.from, phase.to, eased);

  return {
    phaseIdx: idx,
    phase,
    t,
    localElapsed: wrapped - acc,
    cycle01: wrapped / (totalDur || 1),
  };
}

/**
 * Helper to construct a clean upright or hinged standing skeleton given ankles,
 * knees, pelvis, and torso forward lean angle (radians, + = leaning toward +Z).
 */
function buildSpineFromPelvis(
  pelvis: V3,
  torsoDir: V3,
  headTiltDir?: V3,
  twistRad = 0
): { chest: V3; neck: V3; head: V3; lookAt: V3; lShoulder: V3; rShoulder: V3; lHip: V3; rHip: V3 } {
  const up = norm3(torsoDir);
  const chest = add3(pelvis, mul3(up, BONE.torso));
  const neck = add3(chest, mul3(up, BONE.neck));
  const head = add3(neck, mul3(up, BONE.headOffset));
  const hipRight = v3(1, 0, 0);
  // Rodrigues axial twist around spine `up` for thoracic rotations / CARs / Criss-Cross
  const cosA = Math.cos(twistRad);
  const sinA = Math.sin(twistRad);
  const kCross = cross3(up, hipRight);
  const shRight =
    Math.abs(twistRad) > 1e-4
      ? norm3(add3(mul3(hipRight, cosA), mul3(kCross, sinA)))
      : hipRight;

  const lShoulder = add3(chest, mul3(shRight, -BONE.shHalf));
  const rShoulder = add3(chest, mul3(shRight, BONE.shHalf));
  const lHip = add3(pelvis, mul3(hipRight, -BONE.hipHalf));
  const rHip = add3(pelvis, mul3(hipRight, BONE.hipHalf));
  const lookVec = headTiltDir ?? v3(0, 0, 1);
  const lookAt = add3(head, norm3(lookVec));

  return { chest, neck, head, lookAt, lShoulder, rShoulder, lHip, rHip };
}

function parseMuscleToken(label: string): AnatomicalMuscleId[] {
  const s = label.toLowerCase();
  const out: AnatomicalMuscleId[] = [];
  if (s.includes('pectoral') || s.includes('chest')) out.push('chest');
  if (s.includes('delt') || s.includes('shoulder') || (s.includes('rotator') && !s.includes('hip'))) out.push('delts');
  if (s.includes('lat') || s.includes('back') || s.includes('rhomboid') || s.includes('trap') || s.includes('erector') || s.includes('thoracic') || s.includes('lumbar')) out.push('lats');
  if (s.includes('core') || s.includes('ab') || s.includes('oblique') || s.includes('pelvic') || s.includes('hip flexor') || s.includes('psoas')) out.push('abs');
  if (s.includes('bicep') || s.includes('brachialis')) out.push('biceps');
  if (s.includes('forearm') || s.includes('grip')) out.push('forearms');
  if (s.includes('tricep')) out.push('triceps');
  if (s.includes('glute') || s.includes('hip rotator')) out.push('glutes');
  if (s.includes('quad')) out.push('quads');
  if (s.includes('hamstring') || s.includes('posterior chain')) out.push('hamstrings');
  if (s.includes('calv') || s.includes('calf') || s.includes('soleus')) out.push('calves');
  return out;
}

function getMuscleAnchor3D(m: AnatomicalMuscleId, pose: Pose3D): V3 {
  switch (m) {
    case 'quads':
      return lerp3(pose.rHip, pose.rKnee, 0.52);
    case 'hamstrings':
      return add3(lerp3(pose.rHip, pose.rKnee, 0.5), v3(0, 0, -0.04));
    case 'glutes':
      return add3(pose.pelvis, v3(0.04, 0, -0.06));
    case 'abs':
      return add3(lerp3(pose.pelvis, pose.chest, 0.38), v3(0, 0, 0.06));
    case 'chest':
      return add3(lerp3(pose.pelvis, pose.chest, 0.82), v3(0.06, 0, 0.07));
    case 'lats':
      return add3(lerp3(pose.pelvis, pose.chest, 0.70), v3(0.02, 0, -0.14));
    case 'delts':
      return pose.rShoulder;
    case 'biceps':
      return add3(lerp3(pose.rShoulder, pose.rElbow, 0.5), v3(0, 0.02, 0.02));
    case 'triceps':
      return add3(lerp3(pose.rShoulder, pose.rElbow, 0.5), v3(0, -0.02, -0.02));
    case 'forearms':
      return lerp3(pose.rElbow, pose.rHand, 0.4);
    case 'calves':
      return lerp3(pose.rKnee, pose.rAnkle, 0.35);
  }
}

/**
 * Computes exact 3D pose (in studio meters, floor y = 0, facing +Z),
 * enriching muscles & callouts directly from exercise metadata.
 */
export function computePose3D(
  kind: RigKind,
  t: number,
  ex: WorkoutExercise,
  cycle01 = 0,
  figure: FigureBody = 'male'
): Pose3D {
  const pose = computeRawPose3D(kind, t, ex, cycle01, figure);

  const primarySet = new Set<AnatomicalMuscleId>();
  ex.primaryMuscles.forEach((m) => parseMuscleToken(m).forEach((id) => primarySet.add(id)));
  if (primarySet.size === 0) {
    pose.activeMuscles.forEach((id) => primarySet.add(id));
  }

  const secondarySet = new Set<AnatomicalMuscleId>();
  ex.secondaryMuscles.forEach((m) =>
    parseMuscleToken(m).forEach((id) => {
      if (!primarySet.has(id)) secondarySet.add(id);
    })
  );
  if (secondarySet.size === 0) {
    pose.activeMuscles.forEach((id) => {
      if (!primarySet.has(id)) secondarySet.add(id);
    });
  }

  const cleanCalloutLabel = (raw: string) =>
    raw.replace(/\s*\([^)]*\)/g, '').trim() || raw;

  const callouts: MuscleCallout[] = [];
  const pLabel = ex.primaryMuscles[0];
  if (pLabel) {
    const pId = parseMuscleToken(pLabel)[0] ?? pose.activeMuscles[0] ?? 'quads';
    callouts.push({
      label: cleanCalloutLabel(pLabel),
      anchor: getMuscleAnchor3D(pId, pose),
      role: 'primary',
    });
  }
  const sLabel = ex.secondaryMuscles[0];
  if (sLabel) {
    const sId = parseMuscleToken(sLabel)[0] ?? pose.activeMuscles[1] ?? 'abs';
    callouts.push({
      label: cleanCalloutLabel(sLabel),
      anchor: getMuscleAnchor3D(sId, pose),
      role: 'secondary',
    });
  }

  return {
    ...pose,
    primaryMuscles: Array.from(primarySet),
    secondaryMuscles: Array.from(secondarySet),
    muscleLoad: clamp(t, 0, 1),
    callouts,
  };
}

function computeRawPose3D(
  kind: RigKind,
  t: number,
  ex: WorkoutExercise,
  cycle01 = 0,
  figure: FigureBody = 'male'
): Pose3D {
  const isFemVar = figure === 'female' && ex.womenVariation !== null;
  const mOpacity = 0.3 + 0.7 * t;
  const nLower = ex.name.toLowerCase();
  const label1 = ex.primaryMuscles[0] ?? 'Primary';

  const usesBarbell = nLower.includes('barbell') || nLower.includes('pendlay');
  const usesRings = nLower.includes('ring');
  const usesParallettes =
    nLower.includes('parallette') ||
    nLower.includes('l-sit') ||
    nLower.includes('planche') ||
    nLower.includes('frog') ||
    nLower.includes('pseudo') ||
    nLower.includes('archer');
  const usesBlocks =
    nLower.includes('triangle') ||
    nLower.includes('pigeon') ||
    nLower.includes('sphinx') ||
    nLower.includes('blocks');
  const usesWall = nLower.includes('wall') || nLower.includes('couch');

  switch (kind) {
    case 'rdl': {
      const stance = isFemVar ? 0.17 : 0.14;
      const lAnkle = v3(-stance, 0.06, 0);
      const rAnkle = v3(stance, 0.06, 0);
      const lToe = v3(-stance - 0.01, 0.03, BONE.footLen);
      const rToe = v3(stance + 0.01, 0.03, BONE.footLen);

      // Shin stays ~9 deg forward (soft unlocked knee)
      const shinFwd = 0.065;
      const shinH = Math.sqrt(BONE.shin * BONE.shin - shinFwd * shinFwd);
      const lKnee = v3(-stance, lAnkle.y + shinH, shinFwd);
      const rKnee = v3(stance, rAnkle.y + shinH, shinFwd);

      // Hip travels straight BACK (-Z) as torso hinges
      const hipBack = lerp(0.05, 0.28, t);
      const thighH = Math.sqrt(Math.max(BONE.thigh * BONE.thigh - hipBack * hipBack, 0.04));
      const pelvis = v3(0, lKnee.y + thighH, lKnee.z - hipBack);

      const theta = lerp(0.08, (72 * Math.PI) / 180, t);
      const torsoDir = v3(0, Math.cos(theta), Math.sin(theta));
      const lookDir = v3(0, Math.cos(theta + 0.15), Math.sin(theta + 0.15));
      const sp = buildSpineFromPelvis(pelvis, torsoDir, lookDir);

      // Hands stay brushed against front of thighs/shins (mid-shin at bottom)
      const handDist = usesBarbell ? 0.24 : 0.20;
      const lTarget = v3(-handDist, lerp(pelvis.y - 0.18, 0.34, t), lerp(0.11, 0.14, t));
      const rTarget = v3(handDist, lerp(pelvis.y - 0.18, 0.34, t), lerp(0.11, 0.14, t));
      const lArm = solveTwoBoneIK(sp.lShoulder, lTarget, BONE.upperArm, BONE.forearm, v3(-0.15, 0.2, -1));
      const rArm = solveTwoBoneIK(sp.rShoulder, rTarget, BONE.upperArm, BONE.forearm, v3(0.15, 0.2, -1));

      return {
        ...sp,
        pelvis,
        lElbow: lArm.mid,
        rElbow: rArm.mid,
        lHand: lArm.end,
        rHand: rArm.end,
        lKnee,
        rKnee,
        lAnkle,
        rAnkle,
        lToe,
        rToe,
        activeMuscles: ['hamstrings', 'glutes'],
        muscleOpacity: mOpacity,
        prop: usesBarbell ? 'barbell' : 'dumbbell_pair',
        propPos: lerp3(lArm.end, rArm.end, 0.5),
        propPos2: rArm.end,
        guide: [add3(pelvis, v3(0, 0.05, -0.11)), add3(sp.neck, v3(0, 0.04, -0.10))],
        mistakeGuide: [pelvis, add3(sp.chest, v3(0, -0.06, 0.06))],
        mistakeLabel: 'Avoid rounded lumbar',
        muscleBadgeText: 'Hamstrings · Glutes',
        focusTarget: v3(0, 0.78, 0.05),
      };
    }

    case 'squat': {
      const stance = nLower.includes('chair') ? 0.11 : isFemVar ? 0.215 : 0.18;
      const footOut = isFemVar ? 0.068 : 0.035;
      const lAnkle = v3(-stance, 0.06, 0);
      const rAnkle = v3(stance, 0.06, 0);
      const lToe = v3(-stance - footOut, 0.03, BONE.footLen);
      const rToe = v3(stance + footOut, 0.03, BONE.footLen);

      const isAnkleRock = nLower.includes('ankle rock');
      const shinAngle = lerp(0.08, isAnkleRock ? 0.58 : 0.44, t);
      const thighAngle = lerp(0.08, isAnkleRock ? 1.1 : isFemVar ? 1.56 : 1.48, t);
      const kneeOut = isFemVar ? 0.064 : 0.04;

      const lKnee = v3(
        -stance - lerp(0, kneeOut, t),
        lAnkle.y + BONE.shin * Math.cos(shinAngle),
        BONE.shin * Math.sin(shinAngle)
      );
      const rKnee = v3(
        stance + lerp(0, kneeOut, t),
        rAnkle.y + BONE.shin * Math.cos(shinAngle),
        BONE.shin * Math.sin(shinAngle)
      );

      const pelvis = v3(
        0,
        lKnee.y + BONE.thigh * Math.cos(thighAngle),
        lKnee.z - BONE.thigh * Math.sin(thighAngle)
      );

      const torsoAngle = lerp(0.05, usesBarbell ? 0.52 : 0.36, t);
      const torsoDir = v3(0, Math.cos(torsoAngle), Math.sin(torsoAngle));
      const sp = buildSpineFromPelvis(pelvis, torsoDir, v3(0, 0.1, 1));

      let lTarget: V3;
      let rTarget: V3;
      let lPole = v3(-0.3, -0.6, 0.6);
      let rPole = v3(0.3, -0.6, 0.6);
      let prop: PropKind = 'dumbbell_single';
      let propPos: V3;

      if (usesBarbell) {
        prop = 'barbell';
        propPos = add3(sp.chest, v3(0, 0.05, -0.05));
        lTarget = add3(propPos, v3(-0.34, 0, 0));
        rTarget = add3(propPos, v3(0.34, 0, 0));
        lPole = v3(-0.5, -0.7, -0.4);
        rPole = v3(0.5, -0.7, -0.4);
      } else if (nLower.includes('chair')) {
        prop = 'mat';
        lTarget = add3(sp.lShoulder, mul3(norm3(v3(-0.08, 0.85, 0.45)), BONE.upperArm + BONE.forearm));
        rTarget = add3(sp.rShoulder, mul3(norm3(v3(0.08, 0.85, 0.45)), BONE.upperArm + BONE.forearm));
        propPos = lTarget;
      } else if (usesWall) {
        prop = 'wall';
        lTarget = v3(-0.18, lerp(1.12, 1.02, t), 0.38);
        rTarget = v3(0.18, lerp(1.12, 1.02, t), 0.38);
        propPos = v3(0, 0, 0.46);
      } else {
        // Goblet Squat: cup top collar of vertical dumbbell tightly between both palms
        prop = 'dumbbell_single';
        propPos = add3(sp.chest, v3(0, -0.04, 0.23));
        lTarget = add3(propPos, v3(-0.072, 0.075, 0));
        rTarget = add3(propPos, v3(0.072, 0.075, 0));
      }

      const lArm = solveTwoBoneIK(sp.lShoulder, lTarget, BONE.upperArm, BONE.forearm, lPole);
      const rArm = solveTwoBoneIK(sp.rShoulder, rTarget, BONE.upperArm, BONE.forearm, rPole);

      return {
        ...sp,
        pelvis,
        lElbow: lArm.mid,
        rElbow: rArm.mid,
        lHand: lArm.end,
        rHand: rArm.end,
        lKnee,
        rKnee,
        lAnkle,
        rAnkle,
        lToe,
        rToe,
        activeMuscles: ['quads', 'glutes'],
        muscleOpacity: mOpacity,
        prop,
        propPos,
        guide: [add3(pelvis, v3(0, 0.05, -0.11)), add3(sp.neck, v3(0, 0.04, -0.10))],
        mistakeGuide: [v3(-stance, pelvis.y, pelvis.z), v3(-0.04, lKnee.y, lKnee.z)],
        mistakeLabel: 'Heels flat · no knee cave',
        muscleBadgeText: `${label1} · Control`,
        focusTarget: v3(0, 0.72, 0.08),
        hasKneeBand: isFemVar && !nLower.includes('chair') && !isAnkleRock,
      };
    }

    case 'lunge': {
      const isRearElevated = nLower.includes('bulgarian');
      const isCouch = nLower.includes('couch');
      const drop = lerp(0, isCouch ? 0.08 : 0.31, t);

      // Front foot planted forward
      const lAnkle = v3(-0.13, 0.06, 0.36);
      const lToe = v3(-0.13, 0.03, 0.51);
      // Rear foot back on floor, on plyo box, or raised against wall
      const rearY = isRearElevated ? 0.38 : isCouch ? 0.42 : 0.06;
      const rAnkle = v3(0.13, rearY, -0.44);
      const rToe = v3(0.13, isCouch ? 0.54 : rearY - 0.03, -0.52);

      const hipY = lerp(0.84, 0.52, t);
      const pelvis = v3(0, hipY, -0.02);
      const torsoLean = isCouch ? -0.05 : 0.14;
      const torsoDir = v3(0, Math.cos(torsoLean), Math.sin(torsoLean));
      const sp = buildSpineFromPelvis(pelvis, torsoDir, v3(0, 0.1, 1));

      const lLeg = solveTwoBoneIK(sp.lHip, lAnkle, BONE.thigh, BONE.shin, v3(-0.05, 0.3, 1));
      const rLeg = solveTwoBoneIK(sp.rHip, rAnkle, BONE.thigh, BONE.shin, v3(0.05, -0.35, 1));

      // World's Greatest Stretch rotates top arm skyward
      const isWgs = nLower.includes('greatest');
      const lTarget = add3(sp.lShoulder, v3(-0.06, -0.48, 0.04));
      const rTarget = isWgs
        ? lerp3(add3(sp.rShoulder, v3(0.06, -0.46, 0.25)), add3(sp.rShoulder, v3(0.12, 0.48, 0.06)), t)
        : add3(sp.rShoulder, v3(0.06, -0.48, 0.04));

      const lArm = solveTwoBoneIK(sp.lShoulder, lTarget, BONE.upperArm, BONE.forearm, v3(-0.3, 0, -1));
      const rArm = solveTwoBoneIK(sp.rShoulder, rTarget, BONE.upperArm, BONE.forearm, v3(0.3, 0, -1));

      return {
        ...sp,
        pelvis,
        lKnee: lLeg.mid,
        rKnee: rLeg.mid,
        lAnkle: lLeg.end,
        rAnkle: rLeg.end,
        lToe,
        rToe,
        lElbow: lArm.mid,
        rElbow: rArm.mid,
        lHand: lArm.end,
        rHand: rArm.end,
        activeMuscles: ['quads', 'glutes'],
        muscleOpacity: mOpacity,
        prop: isRearElevated ? 'incline_box_rear_foot' : isCouch ? 'wall' : 'dumbbell_pair',
        propPos: isRearElevated ? v3(0.13, 0.18, -0.48) : isCouch ? v3(0, 0, -0.58) : lArm.end,
        propPos2: rArm.end,
        propBoxCenter: v3(0, 0.18, -0.52),
        propBoxSize: v3(0.46, 0.36, 0.36),
        guide: [pelvis, sp.neck],
        mistakeLabel: drop > 0.01 ? 'Vertical shin stack' : undefined,
        muscleBadgeText: `${label1} · Stability`,
        focusTarget: v3(0, 0.68, 0),
      };
    }

    case 'bench': {
      // Athlete lies SUPINE on 3D flat bench (bench pad y = 0.42, top body y = 0.49)
      const benchY = 0.49;
      const pelvis = v3(0, benchY, 0.12);
      const chest = v3(0, benchY + 0.01, -0.34);
      const neck = v3(0, benchY + 0.02, -0.43);
      const head = v3(0, benchY + 0.04, -0.55);
      const lShoulder = v3(-BONE.shHalf, benchY + 0.01, -0.34);
      const rShoulder = v3(BONE.shHalf, benchY + 0.01, -0.34);
      const lHip = v3(-BONE.hipHalf, benchY, 0.12);
      const rHip = v3(BONE.hipHalf, benchY, 0.12);

      // Feet planted flat on floor
      const lAnkle = v3(-0.18, 0.06, 0.56);
      const rAnkle = v3(0.18, 0.06, 0.56);
      const lToe = v3(-0.20, 0.03, 0.70);
      const rToe = v3(0.20, 0.03, 0.70);
      const lLeg = solveTwoBoneIK(lHip, lAnkle, BONE.thigh, BONE.shin, v3(-0.1, 1, 0.4));
      const rLeg = solveTwoBoneIK(rHip, rAnkle, BONE.thigh, BONE.shin, v3(0.1, 1, 0.4));

      // Press straight UP (+Y) from sternal bar line (t=0 lockout y=0.98 -> t=1 chest y=0.58)
      const handY = lerp(0.98, 0.58, t);
      const handZ = lerp(-0.34, -0.28, t);
      const gripHalf = usesBarbell ? 0.30 : 0.24;
      const lTarget = v3(-gripHalf, handY, handZ);
      const rTarget = v3(gripHalf, handY, handZ);
      // 45-degree elbow tuck (toward +Z hips and -Y floor)
      const lArm = solveTwoBoneIK(lShoulder, lTarget, BONE.upperArm, BONE.forearm, v3(-0.75, -0.5, 0.65));
      const rArm = solveTwoBoneIK(rShoulder, rTarget, BONE.upperArm, BONE.forearm, v3(0.75, -0.5, 0.65));

      return {
        pelvis,
        chest,
        neck,
        head,
        lookAt: add3(head, v3(0, 1, 0)),
        lShoulder,
        rShoulder,
        lHip,
        rHip,
        lElbow: lArm.mid,
        rElbow: rArm.mid,
        lHand: lArm.end,
        rHand: rArm.end,
        lKnee: lLeg.mid,
        rKnee: rLeg.mid,
        lAnkle: lLeg.end,
        rAnkle: rLeg.end,
        lToe,
        rToe,
        activeMuscles: ['chest', 'delts'],
        muscleOpacity: mOpacity,
        prop: usesBarbell ? 'bench_barbell' : 'bench_dumbbell',
        propPos: lArm.end,
        propPos2: rArm.end,
        guide: [v3(0, 1.02, -0.34), v3(0, 0.52, -0.28)],
        mistakeGuide: [lShoulder, v3(-0.46, 0.52, -0.34)],
        mistakeLabel: 'Tuck elbows ~45°',
        muscleBadgeText: 'Pectorals · Triceps',
        focusTarget: v3(0, 0.58, -0.05),
      };
    }

    case 'ohp': {
      const stance = 0.14;
      const lAnkle = v3(-stance, 0.06, 0);
      const rAnkle = v3(stance, 0.06, 0);
      const lToe = v3(-stance, 0.03, BONE.footLen);
      const rToe = v3(stance, 0.03, BONE.footLen);
      const lKnee = v3(-stance, 0.45, 0.02);
      const rKnee = v3(stance, 0.45, 0.02);
      const pelvis = v3(0, 0.85, 0);
      const sp = buildSpineFromPelvis(pelvis, v3(0, 1, 0), v3(0, 0.05, 1));

      const gripHalf = usesBarbell ? 0.28 : 0.23;
      const handY = lerp(1.40, 1.88, t);
      const handZ = lerp(0.11, 0.01, t);
      const lTarget = v3(-gripHalf, handY, handZ);
      const rTarget = v3(gripHalf, handY, handZ);
      const lArm = solveTwoBoneIK(sp.lShoulder, lTarget, BONE.upperArm, BONE.forearm, v3(-0.4, -0.5, 0.75));
      const rArm = solveTwoBoneIK(sp.rShoulder, rTarget, BONE.upperArm, BONE.forearm, v3(0.4, -0.5, 0.75));

      return {
        ...sp,
        pelvis,
        lKnee,
        rKnee,
        lAnkle,
        rAnkle,
        lToe,
        rToe,
        lElbow: lArm.mid,
        rElbow: rArm.mid,
        lHand: lArm.end,
        rHand: rArm.end,
        activeMuscles: ['delts'],
        muscleOpacity: mOpacity,
        prop: usesBarbell ? 'barbell' : 'dumbbell_pair',
        propPos: lerp3(lArm.end, rArm.end, 0.5),
        propPos2: rArm.end,
        guide: [pelvis, sp.neck],
        mistakeGuide: [v3(0, 0.85, 0), v3(0, 1.4, -0.14)],
        mistakeLabel: 'No lumbar hyperextension',
        muscleBadgeText: 'Deltoids · Triceps',
        focusTarget: v3(0, 1.12, 0),
      };
    }

    case 'row': {
      const stance = 0.14;
      const lAnkle = v3(-stance, 0.06, -0.04);
      const rAnkle = v3(stance, 0.06, -0.04);
      const lToe = v3(-stance, 0.03, 0.11);
      const rToe = v3(stance, 0.03, 0.11);
      const lKnee = v3(-stance, 0.44, 0.08);
      const rKnee = v3(stance, 0.44, 0.08);
      const pelvis = v3(0, 0.78, -0.16);
      const torsoDir = norm3(v3(0, 0.56, 0.83)); // 56 deg hinge
      const sp = buildSpineFromPelvis(pelvis, torsoDir, norm3(v3(0, -0.2, 1)));

      const gripHalf = usesBarbell ? 0.27 : 0.22;
      const pullStart = v3(0, 0.42, 0.24);
      const pullEnd = v3(0, 0.84, 0.08);
      const midPull = lerp3(pullStart, pullEnd, t);
      const lArm = solveTwoBoneIK(sp.lShoulder, add3(midPull, v3(-gripHalf, 0, 0)), BONE.upperArm, BONE.forearm, v3(-0.35, 0.5, -0.8));
      const rArm = solveTwoBoneIK(sp.rShoulder, add3(midPull, v3(gripHalf, 0, 0)), BONE.upperArm, BONE.forearm, v3(0.35, 0.5, -0.8));

      return {
        ...sp,
        pelvis,
        lKnee,
        rKnee,
        lAnkle,
        rAnkle,
        lToe,
        rToe,
        lElbow: lArm.mid,
        rElbow: rArm.mid,
        lHand: lArm.end,
        rHand: rArm.end,
        activeMuscles: ['lats', 'delts'],
        muscleOpacity: mOpacity,
        prop: usesBarbell ? 'barbell' : 'dumbbell_pair',
        propPos: lerp3(lArm.end, rArm.end, 0.5),
        propPos2: rArm.end,
        guide: [add3(pelvis, v3(0, 0.05, -0.11)), add3(sp.neck, v3(0, 0.04, -0.10))],
        muscleBadgeText: 'Lats · Mid-Back',
        focusTarget: v3(0, 0.74, 0.05),
      };
    }

    case 'pushup': {
      const femLadder = isFemVar && ex.id.includes('cal-') && ex.id.includes('pushup');
      const isIncline = femLadder ? ex.id.includes('-beg-') : nLower.includes('incline');
      const isDecline = femLadder ? false : nLower.includes('decline');
      const isWeighted = nLower.includes('weighted');
      const isDiamond = femLadder ? false : nLower.includes('diamond');
      const isArcher = femLadder ? ex.id.includes('-adv-') : nLower.includes('archer');
      const handHalf = isDiamond ? 0.09 : isArcher ? 0.34 : 0.23;

      const footY = isDecline ? 0.40 : 0.05;
      const handY = isIncline ? 0.40 : usesRings ? 0.19 : usesParallettes ? 0.18 : 0.04;
      const handZ = isIncline ? 0.46 : 0.48;
      const footZ = -0.82;

      const lToe = v3(-0.10, footY, footZ);
      const rToe = v3(0.10, footY, footZ);
      const lAnkle = v3(-0.10, footY + 0.06, footZ + 0.04);
      const rAnkle = v3(0.10, footY + 0.06, footZ + 0.04);

      const topShY = isIncline ? 0.90 : usesRings || usesParallettes ? 0.68 : 0.54;
      const botShY = isIncline ? 0.56 : usesRings || usesParallettes ? 0.32 : 0.20;
      const shY = lerp(topShY, botShY, t);
      const shZ = usesParallettes ? handZ + lerp(0, 0.08, t) : handZ - 0.02;

      // Rigid plank line from ankle -> pelvis -> shoulder!
      const anchorPt = lAnkle;
      const shMid = v3(0, shY, shZ);
      const plankVec = norm3(sub3(shMid, anchorPt));
      const pelvis = add3(anchorPt, mul3(plankVec, BONE.shin + BONE.thigh));
      const lKnee = add3(anchorPt, mul3(plankVec, BONE.shin));
      const rKnee = v3(0.10, lKnee.y, lKnee.z);
      lKnee.x = -0.10;

      const sp = buildSpineFromPelvis(pelvis, plankVec, v3(0, -0.35, 0.9));

      // Lock hands onto floor / parallettes / rings / box!
      const lHand = v3(-handHalf, handY, handZ);
      const rHand = v3(handHalf, handY, handZ);
      const lArm = solveTwoBoneIK(sp.lShoulder, lHand, BONE.upperArm, BONE.forearm, v3(-0.65, 0.45, -0.7));
      const rArm = solveTwoBoneIK(sp.rShoulder, rHand, BONE.upperArm, BONE.forearm, v3(0.65, 0.45, -0.7));

      return {
        ...sp,
        pelvis,
        lKnee,
        rKnee,
        lAnkle,
        rAnkle,
        lToe,
        rToe,
        lElbow: lArm.mid,
        rElbow: rArm.mid,
        lHand: lArm.end,
        rHand: rArm.end,
        activeMuscles: ['chest', 'delts', 'abs'],
        muscleOpacity: mOpacity,
        prop: usesRings
          ? 'rings_low'
          : usesParallettes
            ? 'parallettes'
            : isWeighted
              ? 'weighted_plate'
              : isIncline
                ? 'incline_box_hands'
                : isDecline
                  ? 'incline_box_feet'
                  : 'mat',
        propPos: isWeighted ? add3(lerp3(pelvis, sp.chest, 0.68), v3(0, 0.09, 0)) : v3(0, handY, handZ),
        propPos2: rHand,
        propBoxCenter: isIncline ? v3(0, 0.19, handZ + 0.06) : v3(0, 0.19, footZ - 0.06),
        propBoxSize: v3(0.60, 0.38, 0.38),
        guide: [anchorPt, sp.neck],
        mistakeGuide: [anchorPt, add3(pelvis, v3(0, -0.16, 0))],
        mistakeLabel: 'No hip sag · 45° elbows',
        muscleBadgeText: 'Chest · Anterior Delts',
        focusTarget: v3(0, 0.38, -0.12),
      };
    }

    case 'pike_pushup': {
      const handY = usesParallettes ? 0.18 : 0.04;
      const handZ = 0.40;
      const lAnkle = v3(-0.14, 0.06, -0.58);
      const rAnkle = v3(0.14, 0.06, -0.58);
      const lToe = v3(-0.14, 0.03, -0.44);
      const rToe = v3(0.14, 0.03, -0.44);

      const pelvis = lerp3(v3(0, 0.88, -0.12), v3(0, 0.84, -0.02), t);
      const lLeg = solveTwoBoneIK(v3(-0.11, pelvis.y, pelvis.z), lAnkle, BONE.thigh, BONE.shin, v3(0, 0.3, 1));
      const rLeg = solveTwoBoneIK(v3(0.11, pelvis.y, pelvis.z), rAnkle, BONE.thigh, BONE.shin, v3(0, 0.3, 1));

      const chestTarget = lerp3(v3(0, 0.50, 0.24), v3(0, 0.32, 0.42), t);
      const torsoDir = norm3(sub3(chestTarget, pelvis));
      const sp = buildSpineFromPelvis(pelvis, torsoDir, v3(0, -1, 0));

      const lArm = solveTwoBoneIK(sp.lShoulder, v3(-0.22, handY, handZ), BONE.upperArm, BONE.forearm, v3(-0.4, 0.5, -0.8));
      const rArm = solveTwoBoneIK(sp.rShoulder, v3(0.22, handY, handZ), BONE.upperArm, BONE.forearm, v3(0.4, 0.5, -0.8));

      return {
        ...sp,
        pelvis,
        lKnee: lLeg.mid,
        rKnee: rLeg.mid,
        lAnkle: lLeg.end,
        rAnkle: rLeg.end,
        lToe,
        rToe,
        lElbow: lArm.mid,
        rElbow: rArm.mid,
        lHand: lArm.end,
        rHand: rArm.end,
        activeMuscles: ['delts', 'chest'],
        muscleOpacity: mOpacity,
        prop: usesParallettes ? 'parallettes' : 'mat',
        propPos: v3(0, handY, handZ),
        guide: [v3(0, handY, handZ + 0.16), sp.head],
        mistakeLabel: 'Head moves forward of hands',
        muscleBadgeText: 'Shoulders · Triceps',
        focusTarget: v3(0, 0.48, 0),
      };
    }

    case 'dip': {
      const ringY = 1.24;
      const gripHalf = 0.27;
      const drop = lerp(0, 0.30, t);
      const pelvis = v3(0, 1.18 - drop, -0.02);
      const torsoLean = lerp(0.12, 0.26, t);
      const torsoDir = v3(0, Math.cos(torsoLean), Math.sin(torsoLean));
      const sp = buildSpineFromPelvis(pelvis, torsoDir, v3(0, -0.1, 1));

      // Clean athletic hang: knees gently flexed backward with ankles crossed behind hips
      const lAnkle = v3(-0.08, 0.46 - drop * 0.65, -0.26);
      const rAnkle = v3(0.08, 0.46 - drop * 0.65, -0.26);
      const lLeg = solveTwoBoneIK(sp.lHip, lAnkle, BONE.thigh, BONE.shin, v3(0, 0.15, 1));
      const rLeg = solveTwoBoneIK(sp.rHip, rAnkle, BONE.thigh, BONE.shin, v3(0, 0.15, 1));

      const lHand = v3(-gripHalf, ringY, 0.04);
      const rHand = v3(gripHalf, ringY, 0.04);
      const lArm = solveTwoBoneIK(sp.lShoulder, lHand, BONE.upperArm, BONE.forearm, v3(-0.25, 0.25, -1));
      const rArm = solveTwoBoneIK(sp.rShoulder, rHand, BONE.upperArm, BONE.forearm, v3(0.25, 0.25, -1));

      return {
        ...sp,
        pelvis,
        lKnee: lLeg.mid,
        rKnee: rLeg.mid,
        lAnkle: lLeg.end,
        rAnkle: rLeg.end,
        lToe: add3(lAnkle, v3(0, -0.08, -0.08)),
        rToe: add3(rAnkle, v3(0, -0.08, -0.08)),
        lElbow: lArm.mid,
        rElbow: rArm.mid,
        lHand: lArm.end,
        rHand: rArm.end,
        activeMuscles: ['chest', 'delts'],
        muscleOpacity: mOpacity,
        prop: 'rings_high',
        propPos: lHand,
        propPos2: rHand,
        guide: [sp.chest, v3(0, ringY, 0.04)],
        mistakeLabel: 'Keep rings tucked tight',
        muscleBadgeText: 'Pectorals · Triceps · Rings',
        focusTarget: v3(0, 1.12, 0),
      };
    }

    case 'pullup': {
      const barY = 2.04;
      const gripHalf = 0.28;
      const pull = lerp(0, 0.44, t);
      const pelvis = v3(0, 1.06 + pull, -0.02);
      const chestLean = lerp(0.04, -0.18, t);
      const torsoDir = v3(0, Math.cos(chestLean), Math.sin(chestLean));
      const sp = buildSpineFromPelvis(pelvis, torsoDir, v3(0, 0.15, 1));

      // Textbook hollow-body hang: straight legs extending smoothly down with toes softly forward
      const lAnkle = v3(-0.08, pelvis.y - 0.78, 0.10);
      const rAnkle = v3(0.08, pelvis.y - 0.78, 0.10);
      const lLeg = solveTwoBoneIK(sp.lHip, lAnkle, BONE.thigh, BONE.shin, v3(0, 0.1, 1));
      const rLeg = solveTwoBoneIK(sp.rHip, rAnkle, BONE.thigh, BONE.shin, v3(0, 0.1, 1));

      const lHand = v3(-gripHalf, barY, 0);
      const rHand = v3(gripHalf, barY, 0);
      const lArm = solveTwoBoneIK(sp.lShoulder, lHand, BONE.upperArm, BONE.forearm, v3(-0.6, -0.2, 0.75));
      const rArm = solveTwoBoneIK(sp.rShoulder, rHand, BONE.upperArm, BONE.forearm, v3(0.6, -0.2, 0.75));

      return {
        ...sp,
        pelvis,
        lKnee: lLeg.mid,
        rKnee: rLeg.mid,
        lAnkle: lLeg.end,
        rAnkle: rLeg.end,
        lToe: add3(lAnkle, v3(0, -0.08, 0.10)),
        rToe: add3(rAnkle, v3(0, -0.08, 0.10)),
        lElbow: lArm.mid,
        rElbow: rArm.mid,
        lHand: lArm.end,
        rHand: rArm.end,
        activeMuscles: ['lats', 'delts'],
        muscleOpacity: mOpacity,
        prop: usesRings ? 'rings_high' : 'bar',
        propPos: lHand,
        propPos2: rHand,
        guide: [v3(0, barY, 0), v3(0, 0.9, 0)],
        mistakeLabel: 'Drive elbows down to ribs',
        muscleBadgeText: usesRings ? 'Lats · Gymnastic Rings' : 'Lats · Upper Back',
        focusTarget: v3(0, 1.30, 0),
      };
    }

    case 'front_lever': {
      const barY = 2.02;
      const gripHalf = 0.25;
      const lHand = v3(-gripHalf, barY, 0.14);
      const rHand = v3(gripHalf, barY, 0.14);

      const angle = lerp(1.35, 0.0, t); // 0 = horizontal front lever!
      const shoulderZ = lerp(0.10, -0.04, t);
      const shoulderY = lerp(1.50, 1.54, t);
      const torsoDir = norm3(v3(0, -Math.sin(angle), -Math.cos(angle)));
      const chest = v3(0, shoulderY, shoulderZ);
      const pelvis = add3(chest, mul3(torsoDir, BONE.torso));
      const neck = add3(chest, mul3(torsoDir, -BONE.neck));
      const head = add3(neck, mul3(torsoDir, -BONE.headOffset));

      const lShoulder = v3(-BONE.shHalf, chest.y, chest.z);
      const rShoulder = v3(BONE.shHalf, chest.y, chest.z);
      const lHip = v3(-BONE.hipHalf, pelvis.y, pelvis.z);
      const rHip = v3(BONE.hipHalf, pelvis.y, pelvis.z);

      const isTuck = nLower.includes('tuck');
      const lKneeDir = isTuck ? norm3(v3(0, 0.82, -0.57)) : torsoDir;
      const rKneeDir = lKneeDir;
      const lShinDir = isTuck ? norm3(v3(0, -0.62, -0.78)) : torsoDir;
      const rShinDir = lShinDir;
      const lKnee = add3(lHip, mul3(lKneeDir, BONE.thigh));
      const rKnee = add3(rHip, mul3(rKneeDir, BONE.thigh));
      const lAnkle = add3(lKnee, mul3(lShinDir, BONE.shin));
      const rAnkle = add3(rKnee, mul3(rShinDir, BONE.shin));

      const lArm = solveTwoBoneIK(lShoulder, lHand, BONE.upperArm, BONE.forearm, v3(-0.2, 0, -1));
      const rArm = solveTwoBoneIK(rShoulder, rHand, BONE.upperArm, BONE.forearm, v3(0.2, 0, -1));

      return {
        pelvis,
        chest,
        neck,
        head,
        lookAt: add3(head, v3(0, 1, 0.2)),
        lShoulder,
        rShoulder,
        lHip,
        rHip,
        lElbow: lArm.mid,
        rElbow: rArm.mid,
        lHand: lArm.end,
        rHand: rArm.end,
        lKnee,
        rKnee,
        lAnkle,
        rAnkle,
        lToe: add3(lAnkle, v3(0, 0.08, -0.08)),
        rToe: add3(rAnkle, v3(0, 0.08, -0.08)),
        activeMuscles: ['lats', 'abs'],
        muscleOpacity: mOpacity,
        prop: 'bar',
        propPos: lHand,
        guide: [v3(0, 1.54, 0.2), v3(0, 1.54, -1.0)],
        mistakeLabel: 'Keep arms locked straight',
        muscleBadgeText: 'Lats · Anterior Core',
        focusTarget: v3(0, 1.48, -0.2),
      };
    }

    case 'frog_stand': {
      // Exact Frog Stand balance from reference: bent-elbow shelf + knees tucked onto upper arms/triceps
      const handY = usesParallettes ? 0.18 : 0.04;
      const handZ = 0.22;
      const gripHalf = 0.20;
      const lHand = v3(-gripHalf, handY, handZ);
      const rHand = v3(gripHalf, handY, handZ);

      const lean = lerp(0.06, 0.18, t);
      const chest = v3(0, handY + lerp(0.40, 0.36, t), handZ + lean);
      const torsoPitch = lerp(-0.32, -0.05, t); // pitches toward horizontal parallel to floor
      const backVec = norm3(v3(0, Math.sin(torsoPitch), -Math.cos(torsoPitch)));
      const pelvis = add3(chest, mul3(backVec, BONE.torso));
      const neck = add3(chest, mul3(backVec, -BONE.neck));
      const head = add3(neck, mul3(backVec, -BONE.headOffset));

      const lShoulder = v3(-BONE.shHalf, chest.y, chest.z);
      const rShoulder = v3(BONE.shHalf, chest.y, chest.z);
      const lHip = v3(-BONE.hipHalf, pelvis.y, pelvis.z);
      const rHip = v3(BONE.hipHalf, pelvis.y, pelvis.z);

      // Elbows bend back slightly to create stable tricep shelf
      const lArm = solveTwoBoneIK(lShoulder, lHand, BONE.upperArm, BONE.forearm, v3(-0.35, 0.25, -1));
      const rArm = solveTwoBoneIK(rShoulder, rHand, BONE.upperArm, BONE.forearm, v3(0.35, 0.25, -1));

      // Knees flare wide and perch cleanly onto the triceps/elbows with full proportional limb lengths
      const lKneeHint = lerp3(v3(-0.22, handY + 0.14, handZ - 0.14), add3(lArm.mid, v3(-0.04, 0.05, 0.01)), t);
      const rKneeHint = lerp3(v3(0.22, handY + 0.14, handZ - 0.14), add3(rArm.mid, v3(0.04, 0.05, 0.01)), t);
      const lKnee = add3(lHip, mul3(norm3(sub3(lKneeHint, lHip)), BONE.thigh));
      const rKnee = add3(rHip, mul3(norm3(sub3(rKneeHint, rHip)), BONE.thigh));
      const lAnkleHint = lerp3(v3(-0.14, handY + 0.03, handZ - 0.56), add3(lKnee, v3(0.02, -0.05, -0.38)), t);
      const rAnkleHint = lerp3(v3(0.14, handY + 0.03, handZ - 0.56), add3(rKnee, v3(-0.02, -0.05, -0.38)), t);
      const lAnkle = add3(lKnee, mul3(norm3(sub3(lAnkleHint, lKnee)), BONE.shin));
      const rAnkle = add3(rKnee, mul3(norm3(sub3(rAnkleHint, rKnee)), BONE.shin));

      return {
        pelvis,
        chest,
        neck,
        head,
        lookAt: add3(head, v3(0, -0.55, 0.8)),
        lShoulder,
        rShoulder,
        lHip,
        rHip,
        lElbow: lArm.mid,
        rElbow: rArm.mid,
        lHand: lArm.end,
        rHand: rArm.end,
        lKnee,
        rKnee,
        lAnkle,
        rAnkle,
        lToe: add3(lAnkle, v3(0, -0.02, -0.10)),
        rToe: add3(rAnkle, v3(0, -0.02, -0.10)),
        activeMuscles: ['delts', 'abs'],
        muscleOpacity: mOpacity,
        prop: usesParallettes ? 'parallettes' : 'mat',
        propPos: v3(0, handY, handZ),
        guide: [v3(0, pelvis.y, pelvis.z - 0.15), v3(0, pelvis.y, chest.z + 0.1)],
        mistakeLabel: 'Rest knees high on triceps shelf',
        muscleBadgeText: 'Anterior Delts · Core Balance',
        focusTarget: v3(0, 0.36, 0.02),
      };
    }

    case 'planche': {
      // Frog Stand / Tuck Planche / Straddle Planche on Twin Parallettes
      const handY = 0.18;
      const handZ = 0.18;
      const gripHalf = 0.24;
      const lHand = v3(-gripHalf, handY, handZ);
      const rHand = v3(gripHalf, handY, handZ);

      const lean = lerp(0.10, 0.30, t);
      const chest = v3(0, 0.68 - lean * 0.15, handZ + lean);
      const torsoPitch = lerp(-0.35, -0.04, t);
      const backVec = norm3(v3(0, Math.sin(torsoPitch), -Math.cos(torsoPitch)));
      const pelvis = add3(chest, mul3(backVec, BONE.torso));
      const neck = add3(chest, mul3(backVec, -BONE.neck));
      const head = add3(neck, mul3(backVec, -BONE.headOffset));

      const lShoulder = v3(-BONE.shHalf, chest.y, chest.z);
      const rShoulder = v3(BONE.shHalf, chest.y, chest.z);
      const lHip = v3(-BONE.hipHalf, pelvis.y, pelvis.z);
      const rHip = v3(BONE.hipHalf, pelvis.y, pelvis.z);

      const isFullOrStraddle = nLower.includes('straddle') || nLower.includes('advanced');
      const lThighDir = isFullOrStraddle
        ? norm3(v3(-0.42, -0.05, -0.90))
        : norm3(lerp3(v3(-0.2, 0.4, -0.85), v3(-0.1, 0.82, -0.56), t));
      const rThighDir = v3(-lThighDir.x, lThighDir.y, lThighDir.z);
      const lKnee = add3(lHip, mul3(lThighDir, BONE.thigh));
      const rKnee = add3(rHip, mul3(rThighDir, BONE.thigh));
      const lShinDir = isFullOrStraddle
        ? norm3(v3(-0.36, -0.06, -0.93))
        : norm3(lerp3(v3(0.1, -0.35, -0.93), v3(0.06, -0.58, -0.81), t));
      const rShinDir = v3(-lShinDir.x, lShinDir.y, lShinDir.z);
      const lAnkle = add3(lKnee, mul3(lShinDir, BONE.shin));
      const rAnkle = add3(rKnee, mul3(rShinDir, BONE.shin));

      const lArm = solveTwoBoneIK(lShoulder, lHand, BONE.upperArm, BONE.forearm, v3(-0.3, 0, -1));
      const rArm = solveTwoBoneIK(rShoulder, rHand, BONE.upperArm, BONE.forearm, v3(0.3, 0, -1));

      return {
        pelvis,
        chest,
        neck,
        head,
        lookAt: add3(head, v3(0, -0.2, 1)),
        lShoulder,
        rShoulder,
        lHip,
        rHip,
        lElbow: lArm.mid,
        rElbow: rArm.mid,
        lHand: lArm.end,
        rHand: rArm.end,
        lKnee,
        rKnee,
        lAnkle,
        rAnkle,
        lToe: add3(lAnkle, v3(0, -0.04, -0.10)),
        rToe: add3(rAnkle, v3(0, -0.04, -0.10)),
        activeMuscles: ['delts', 'abs'],
        muscleOpacity: mOpacity,
        prop: 'parallettes',
        propPos: v3(0, handY, handZ),
        guide: [v3(0, pelvis.y, pelvis.z - 0.3), v3(0, pelvis.y, chest.z + 0.25)],
        mistakeLabel: 'Protract scapulae · lock elbows',
        muscleBadgeText: 'Anterior Delts · Parallettes',
        focusTarget: v3(0, 0.50, -0.02),
      };
    }

    case 'lsit': {
      // Twin Parallettes L-Sit (or Hollow Hold on Mat)
      const isHollow = nLower.includes('hollow');
      if (isHollow) {
        const pelvis = v3(0, 0.10, 0);
        const tilt = lerp(0.08, 0.32, t);
        const chest = add3(pelvis, mul3(norm3(v3(0, Math.sin(tilt), -Math.cos(tilt))), BONE.torso));
        const sp = buildSpineFromPelvis(pelvis, sub3(chest, pelvis), v3(0, 0.5, 1));
        const legTilt = lerp(0.15, 0.42, t);
        const legDir = norm3(v3(0, Math.sin(legTilt), Math.cos(legTilt)));
        const lKnee = add3(sp.lHip, mul3(legDir, BONE.thigh));
        const rKnee = add3(sp.rHip, mul3(legDir, BONE.thigh));
        const lAnkle = add3(lKnee, mul3(legDir, BONE.shin));
        const rAnkle = add3(rKnee, mul3(legDir, BONE.shin));
        const overheadDir = norm3(v3(0, 0.35, -0.94));
        const lHand = add3(sp.lShoulder, mul3(overheadDir, 0.48));
        const rHand = add3(sp.rShoulder, mul3(overheadDir, 0.48));
        return {
          ...sp,
          pelvis,
          lKnee,
          rKnee,
          lAnkle,
          rAnkle,
          lToe: add3(lAnkle, v3(0, 0.10, 0.06)),
          rToe: add3(rAnkle, v3(0, 0.10, 0.06)),
          lElbow: lerp3(sp.lShoulder, lHand, 0.52),
          rElbow: lerp3(sp.rShoulder, rHand, 0.52),
          lHand,
          rHand,
          activeMuscles: ['abs'],
          muscleOpacity: mOpacity,
          prop: 'mat',
          mistakeLabel: 'Press lower back into mat',
          muscleBadgeText: 'Deep Anterior Core',
          focusTarget: v3(0, 0.25, 0),
        };
      }

      const handY = 0.28;
      const breath = Math.sin(cycle01 * Math.PI * 2) * 0.006 * t;
      const lift = lerp(0, 0.08, t);
      const pelvis = v3(0, 0.22 + lift + breath, 0);
      const sp = buildSpineFromPelvis(pelvis, norm3(v3(0, 1, 0.02)), v3(0, -0.02, 1));
      const lHand = v3(-0.24, handY, 0.02);
      const rHand = v3(0.24, handY, 0.02);
      const lArm = solveTwoBoneIK(sp.lShoulder, lHand, BONE.upperArm, BONE.forearm, v3(-0.18, 0, -1));
      const rArm = solveTwoBoneIK(sp.rShoulder, rHand, BONE.upperArm, BONE.forearm, v3(0.18, 0, -1));

      // Textbook L-Sit on tall parallettes: straight locked arms, upright torso, legs extended 90-deg forward
      const lAnkleTarget = lerp3(
        v3(-0.10, 0.10, 0.76),
        v3(-0.10, pelvis.y + 0.03 + breath, 0.80),
        t
      );
      const rAnkleTarget = v3(-lAnkleTarget.x, lAnkleTarget.y, lAnkleTarget.z);
      const lLeg = solveTwoBoneIK(
        sp.lHip,
        lAnkleTarget,
        BONE.thigh,
        BONE.shin,
        v3(-0.02, 1, 0.15)
      );
      const rLeg = solveTwoBoneIK(
        sp.rHip,
        rAnkleTarget,
        BONE.thigh,
        BONE.shin,
        v3(0.02, 1, 0.15)
      );

      return {
        ...sp,
        pelvis,
        lKnee: lLeg.mid,
        rKnee: rLeg.mid,
        lAnkle: lLeg.end,
        rAnkle: rLeg.end,
        lToe: add3(lLeg.end, v3(0, 0.10, 0.04)),
        rToe: add3(rLeg.end, v3(0, 0.10, 0.04)),
        lElbow: lArm.mid,
        rElbow: rArm.mid,
        lHand: lArm.end,
        rHand: rArm.end,
        activeMuscles: ['abs', 'quads'],
        muscleOpacity: mOpacity,
        prop: 'parallettes',
        propPos: v3(0, handY, 0.02),
        guide: [sp.lHip, lLeg.end],
        mistakeLabel: 'Depress shoulders · lock knees straight',
        muscleBadgeText: 'L-Sit · Anterior Core & Quads',
        focusTarget: v3(0, 0.44, 0.24),
      };
    }

    case 'handstand': {
      const handY = !usesWall && usesParallettes ? 0.18 : 0.04;
      const wallZ = -0.44;
      // Chest-to-wall walk-up: t=0 is 90-deg L-Handstand (hands +0.36z, feet on wall -0.40z);
      // t=1 walks hands close to wall (-0.18z) & feet climb smoothly up the wall to full vertical stack!
      const handZ = usesWall ? lerp(0.36, -0.18, t) : 0;
      const lHand = v3(-0.22, handY, handZ);
      const rHand = v3(0.22, handY, handZ);

      const torsoPitch = lerp(usesWall ? 0.05 : 0.28, 0.0, t);
      const chest = v3(0, handY + 0.51, handZ);
      const torsoDir = norm3(v3(0, Math.cos(torsoPitch), -Math.sin(torsoPitch)));
      const pelvis = add3(chest, mul3(torsoDir, BONE.torso));
      const neck = add3(chest, v3(0, -BONE.neck, 0));
      const head = add3(neck, v3(0, -BONE.headOffset, -0.02));
      const lShoulder = v3(-BONE.shHalf, chest.y, chest.z);
      const rShoulder = v3(BONE.shHalf, chest.y, chest.z);
      const lHip = v3(-BONE.hipHalf, pelvis.y, pelvis.z);
      const rHip = v3(BONE.hipHalf, pelvis.y, pelvis.z);

      const legTiltBack = lerp(usesWall ? 1.48 : 0.42, 0.0, t);
      const legUp = norm3(v3(0, Math.cos(legTiltBack), -Math.sin(legTiltBack)));
      const lKnee = add3(lHip, mul3(legUp, BONE.thigh));
      const rKnee = add3(rHip, mul3(legUp, BONE.thigh));
      const lAnkle = add3(lKnee, mul3(legUp, BONE.shin));
      const rAnkle = add3(rKnee, mul3(legUp, BONE.shin));
      const lToe = add3(lAnkle, mul3(legUp, 0.11));
      const rToe = add3(rAnkle, mul3(legUp, 0.11));

      const lArm = solveTwoBoneIK(lShoulder, lHand, BONE.upperArm, BONE.forearm, v3(-0.3, 0, 1));
      const rArm = solveTwoBoneIK(rShoulder, rHand, BONE.upperArm, BONE.forearm, v3(0.3, 0, 1));

      const guideTopY = Math.max(pelvis.y, lAnkle.y);

      return {
        pelvis,
        chest,
        neck,
        head,
        lookAt: v3(0, handY, handZ - 0.35),
        lShoulder,
        rShoulder,
        lHip,
        rHip,
        lElbow: lArm.mid,
        rElbow: rArm.mid,
        lHand: lArm.end,
        rHand: rArm.end,
        lKnee,
        rKnee,
        lAnkle,
        rAnkle,
        lToe,
        rToe,
        activeMuscles: ['delts', 'abs'],
        muscleOpacity: mOpacity,
        prop: usesWall ? 'wall' : usesParallettes ? 'parallettes' : 'mat',
        propPos: usesWall ? v3(0, 0, wallZ) : v3(0, handY, handZ),
        guide: [v3(0, handY, handZ), v3(0, guideTopY, handZ)],
        mistakeLabel: 'Tuck ribs in · stack hips',
        muscleBadgeText: usesWall ? 'Wall Handstand · Shoulders' : 'Freestanding Handstand',
        focusTarget: v3(0, 1.04, usesWall ? -0.14 : 0),
        focusDist: 4.15,
      };
    }

    case 'plank_pike': {
      const lToe = v3(-0.11, 0.04, -0.78);
      const rToe = v3(0.11, 0.04, -0.78);
      const lAnkle = v3(-0.11, 0.09, -0.74);
      const rAnkle = v3(0.11, 0.09, -0.74);
      const lHand = v3(-0.22, 0.04, 0.48);
      const rHand = v3(0.22, 0.04, 0.48);

      const pelvis = lerp3(v3(0, 0.34, -0.14), v3(0, 0.90, -0.16), t);
      const chest = lerp3(v3(0, 0.50, 0.34), v3(0, 0.46, 0.32), t);
      const sp = buildSpineFromPelvis(pelvis, sub3(chest, pelvis), v3(0, -0.5, 1));
      const lLeg = solveTwoBoneIK(sp.lHip, lAnkle, BONE.thigh, BONE.shin, v3(0, 0.2, 1));
      const rLeg = solveTwoBoneIK(sp.rHip, rAnkle, BONE.thigh, BONE.shin, v3(0, 0.2, 1));
      const lArm = solveTwoBoneIK(sp.lShoulder, lHand, BONE.upperArm, BONE.forearm, v3(-0.3, 0.3, -1));
      const rArm = solveTwoBoneIK(sp.rShoulder, rHand, BONE.upperArm, BONE.forearm, v3(0.3, 0.3, -1));

      return {
        ...sp,
        pelvis,
        lKnee: lLeg.mid,
        rKnee: rLeg.mid,
        lAnkle: lLeg.end,
        rAnkle: rLeg.end,
        lToe,
        rToe,
        lElbow: lArm.mid,
        rElbow: rArm.mid,
        lHand: lArm.end,
        rHand: rArm.end,
        activeMuscles: ['abs', 'delts'],
        muscleOpacity: mOpacity,
        prop: 'mat',
        guide: [v3(0, 0.1, -0.74), pelvis],
        muscleBadgeText: 'Deep Core · Scapulae',
        focusTarget: v3(0, 0.45, -0.12),
      };
    }

    case 'supine_core': {
      const pelvis = v3(0, 0.10, 0);
      const curl = lerp(0.06, 0.58, t);
      const torsoDir = norm3(v3(0, Math.sin(curl), -Math.cos(curl)));
      const sp = buildSpineFromPelvis(pelvis, torsoDir, v3(0, 0.5, 1));

      const alt = Math.sin(cycle01 * Math.PI * 2);
      const lExt = nLower.includes('stretch') || nLower.includes('criss') ? clamp(0.5 + 0.5 * alt, 0, 1) : t;
      const rExt = nLower.includes('stretch') || nLower.includes('criss') ? clamp(0.5 - 0.5 * alt, 0, 1) : t;

      const lAnkleTarget = lerp3(v3(-0.11, 0.40, 0.56), v3(-0.11, 0.34, 0.77), lExt);
      const rAnkleTarget = lerp3(v3(0.11, 0.40, 0.56), v3(0.11, 0.34, 0.77), rExt);
      const lLeg = solveTwoBoneIK(sp.lHip, lAnkleTarget, BONE.thigh, BONE.shin, v3(0, 1, 0.3));
      const rLeg = solveTwoBoneIK(sp.rHip, rAnkleTarget, BONE.thigh, BONE.shin, v3(0, 1, 0.3));

      const pump = Math.sin(cycle01 * Math.PI * 10) * 0.05;
      const lHand = add3(sp.lShoulder, v3(-0.04, -0.12 + pump, 0.42));
      const rHand = add3(sp.rShoulder, v3(0.04, -0.12 + pump, 0.42));

      return {
        ...sp,
        pelvis,
        lKnee: lLeg.mid,
        rKnee: rLeg.mid,
        lAnkle: lLeg.end,
        rAnkle: rLeg.end,
        lToe: add3(lLeg.end, v3(0, 0.06, 0.10)),
        rToe: add3(rLeg.end, v3(0, 0.06, 0.10)),
        lElbow: lerp3(sp.lShoulder, lHand, 0.52),
        rElbow: lerp3(sp.rShoulder, rHand, 0.52),
        lHand,
        rHand,
        activeMuscles: ['abs'],
        muscleOpacity: mOpacity,
        prop: 'mat',
        muscleBadgeText: 'Transverse Abdominis',
        focusTarget: v3(0, 0.25, 0.08),
      };
    }

    case 'yin_rest': {
      const breath = Math.sin(cycle01 * Math.PI * 2) * 0.025 + t * 0.03;
      const isSphinx = nLower.includes('sphinx');
      const pelvis = isSphinx ? v3(0, 0.10, -0.12) : v3(0, 0.22, -0.36);
      const torsoDir = isSphinx
        ? norm3(v3(0, 0.48 + breath, 0.88))
        : norm3(v3(0, 0.14 + breath, 0.99));
      const sp = buildSpineFromPelvis(pelvis, torsoDir, v3(0, isSphinx ? 0.2 : -0.8, 1));

      const lKnee = isSphinx ? v3(-0.12, 0.08, -0.50) : v3(-0.22, 0.07, -0.06);
      const rKnee = isSphinx ? v3(0.12, 0.08, -0.50) : v3(0.22, 0.07, -0.06);
      const lAnkle = isSphinx ? v3(-0.12, 0.07, -0.86) : v3(-0.08, 0.06, -0.44);
      const rAnkle = isSphinx ? v3(0.12, 0.07, -0.86) : v3(0.08, 0.06, -0.44);

      const lHand = isSphinx ? v3(-0.18, 0.05, 0.52) : v3(-0.16, 0.05, 0.54);
      const rHand = isSphinx ? v3(0.18, 0.05, 0.52) : v3(0.16, 0.05, 0.54);
      const lArm = solveTwoBoneIK(sp.lShoulder, lHand, BONE.upperArm, BONE.forearm, v3(-0.2, 0, -1));
      const rArm = solveTwoBoneIK(sp.rShoulder, rHand, BONE.upperArm, BONE.forearm, v3(0.2, 0, -1));

      return {
        ...sp,
        pelvis,
        lKnee,
        rKnee,
        lAnkle,
        rAnkle,
        lToe: add3(lAnkle, v3(0, -0.02, -0.10)),
        rToe: add3(rAnkle, v3(0, -0.02, -0.10)),
        lElbow: lArm.mid,
        rElbow: rArm.mid,
        lHand: lArm.end,
        rHand: rArm.end,
        activeMuscles: ['lats', 'glutes'],
        muscleOpacity: 0.3 + 0.4 * (0.5 + 0.5 * Math.sin(cycle01 * Math.PI * 2)),
        prop: nLower.includes('child') ? 'bolster' : usesBlocks ? 'blocks' : 'mat',
        propPos: v3(0, 0.11, 0.10),
        muscleBadgeText: 'Slow Nasal Breath · Restore',
        focusTarget: v3(0, 0.24, 0),
      };
    }

    case 'yoga_flow': {
      // Smooth Vinyasa: Downward-Facing Dog (t=0) <-> Upward Dog / Cobra (t=1)
      const lToe = v3(-0.13, 0.04, -0.68);
      const rToe = v3(0.13, 0.04, -0.68);
      const lAnkle = v3(-0.13, 0.10, -0.64);
      const rAnkle = v3(0.13, 0.10, -0.64);
      const handY = usesBlocks ? 0.14 : 0.04;
      const lHand = v3(-0.21, handY, 0.48);
      const rHand = v3(0.21, handY, 0.48);

      const pelvis = lerp3(v3(0, 0.88, -0.18), v3(0, 0.20, -0.08), t);
      const chest = lerp3(v3(0, 0.46, 0.24), v3(0, 0.52, 0.38), t);
      const sp = buildSpineFromPelvis(
        pelvis,
        sub3(chest, pelvis),
        lerp3(v3(0, -0.7, 0.4), v3(0, 0.5, 0.8), t)
      );
      const lLeg = solveTwoBoneIK(sp.lHip, lAnkle, BONE.thigh, BONE.shin, v3(0, 0.2, 1));
      const rLeg = solveTwoBoneIK(sp.rHip, rAnkle, BONE.thigh, BONE.shin, v3(0, 0.2, 1));
      const lArm = solveTwoBoneIK(sp.lShoulder, lHand, BONE.upperArm, BONE.forearm, v3(-0.2, 0.2, -1));
      const rArm = solveTwoBoneIK(sp.rShoulder, rHand, BONE.upperArm, BONE.forearm, v3(0.2, 0.2, -1));

      return {
        ...sp,
        pelvis,
        lKnee: lLeg.mid,
        rKnee: rLeg.mid,
        lAnkle: lLeg.end,
        rAnkle: rLeg.end,
        lToe,
        rToe,
        lElbow: lArm.mid,
        rElbow: rArm.mid,
        lHand: lArm.end,
        rHand: rArm.end,
        activeMuscles: ['lats', 'hamstrings'],
        muscleOpacity: mOpacity,
        prop: usesBlocks ? 'blocks' : 'mat',
        propPos: v3(0, 0.07, 0.48),
        muscleBadgeText: 'Spinal Breath Flow',
        focusTarget: v3(0, 0.45, -0.08),
      };
    }

    case 'hiit_erg': {
      // Rower / Bike Ergometer: smooth seat slide + hip hinge + pull to ribs
      const lAnkle = v3(-0.11, 0.20, 0.50);
      const rAnkle = v3(0.11, 0.20, 0.50);
      const seatZ = lerp(0.12, -0.34, t);
      const pelvis = v3(0, 0.34, seatZ);
      const torsoPitch = lerp(0.32, -0.26, t);
      const torsoDir = v3(0, Math.cos(torsoPitch), Math.sin(torsoPitch));
      const sp = buildSpineFromPelvis(pelvis, torsoDir, v3(0, 0.1, 1));

      const lLeg = solveTwoBoneIK(sp.lHip, lAnkle, BONE.thigh, BONE.shin, v3(-0.1, 1, 0.2));
      const rLeg = solveTwoBoneIK(sp.rHip, rAnkle, BONE.thigh, BONE.shin, v3(0.1, 1, 0.2));

      const handPos = lerp3(v3(0, 0.62, 0.52), v3(0, 0.72, -0.18), t);
      const lArm = solveTwoBoneIK(sp.lShoulder, add3(handPos, v3(-0.14, 0, 0)), BONE.upperArm, BONE.forearm, v3(-0.3, -0.3, -1));
      const rArm = solveTwoBoneIK(sp.rShoulder, add3(handPos, v3(0.14, 0, 0)), BONE.upperArm, BONE.forearm, v3(0.3, -0.3, -1));

      return {
        ...sp,
        pelvis,
        lKnee: lLeg.mid,
        rKnee: rLeg.mid,
        lAnkle: lLeg.end,
        rAnkle: rLeg.end,
        lToe: add3(lAnkle, v3(0, 0.06, 0.11)),
        rToe: add3(rAnkle, v3(0, 0.06, 0.11)),
        lElbow: lArm.mid,
        rElbow: rArm.mid,
        lHand: lArm.end,
        rHand: rArm.end,
        activeMuscles: ['quads', 'lats'],
        muscleOpacity: mOpacity,
        prop: 'erg',
        propPos: handPos,
        propPos2: pelvis,
        muscleBadgeText: 'Full-Body Erg Drive',
        focusTarget: v3(0, 0.58, 0.05),
      };
    }

    case 'hiit_march': {
      // Smooth continuous alternating march / punch rhythm
      const swing = Math.sin(cycle01 * Math.PI * 2);
      const lRaise = clamp(swing, 0, 1);
      const rRaise = clamp(-swing, 0, 1);
      const pelvis = v3(0, 0.86, 0);
      const sp = buildSpineFromPelvis(pelvis, v3(0, 1, 0.04), v3(0, 0.05, 1));

      const lAnkle = v3(-0.13, lerp(0.06, 0.48, lRaise), lerp(0, 0.22, lRaise));
      const rAnkle = v3(0.13, lerp(0.06, 0.48, rRaise), lerp(0, 0.22, rRaise));
      const lLeg = solveTwoBoneIK(sp.lHip, lAnkle, BONE.thigh, BONE.shin, v3(0, 0.2, 1));
      const rLeg = solveTwoBoneIK(sp.rHip, rAnkle, BONE.thigh, BONE.shin, v3(0, 0.2, 1));

      // Contralateral arm punch / drive
      const lHand = v3(-0.20, lerp(1.06, 1.32, rRaise), lerp(0.12, 0.46, rRaise));
      const rHand = v3(0.20, lerp(1.06, 1.32, lRaise), lerp(0.12, 0.46, lRaise));
      const lArm = solveTwoBoneIK(sp.lShoulder, lHand, BONE.upperArm, BONE.forearm, v3(-0.4, -0.6, -0.5));
      const rArm = solveTwoBoneIK(sp.rShoulder, rHand, BONE.upperArm, BONE.forearm, v3(0.4, -0.6, -0.5));

      return {
        ...sp,
        pelvis,
        lKnee: lLeg.mid,
        rKnee: rLeg.mid,
        lAnkle: lLeg.end,
        rAnkle: rLeg.end,
        lToe: add3(lAnkle, v3(0, -0.02, 0.14)),
        rToe: add3(rAnkle, v3(0, -0.02, 0.14)),
        lElbow: lArm.mid,
        rElbow: rArm.mid,
        lHand: lArm.end,
        rHand: rArm.end,
        activeMuscles: ['quads', 'abs'],
        muscleOpacity: 0.4 + 0.6 * Math.abs(swing),
        prop: 'mat',
        muscleBadgeText: 'Low-Impact Tempo',
        focusTarget: v3(0, 0.88, 0.05),
      };
    }

    case 'cat_cow': {
      // Quadruped on mat: Cat flexion dome -> Cow arch -> Thoracic Windmill open reach
      const catPeak = Math.sin(clamp(t * 2.1, 0, 1) * Math.PI);
      const windmill = easeInOut(clamp((t - 0.42) / 0.58, 0, 1));
      const cowArch = (1 - t) * 0.12;

      const pelvis = v3(0, 0.49 + catPeak * 0.04, -0.32);
      const lKnee = v3(-0.14, 0.08, -0.32);
      const rKnee = v3(0.14, 0.08, -0.32);
      const lAnkle = v3(-0.14, 0.06, -0.71);
      const rAnkle = v3(0.14, 0.06, -0.71);
      const lToe = v3(-0.14, 0.03, -0.82);
      const rToe = v3(0.14, 0.03, -0.82);

      const torsoDir = norm3(v3(0, catPeak * 0.22 - cowArch, 1));
      const twistRad = windmill * 0.72;
      const headLook = lerp3(
        v3(0, -0.65 - catPeak * 0.30, 0.45 - catPeak * 0.65),
        v3(0.75, 0.30, 0.15),
        windmill
      );
      const sp = buildSpineFromPelvis(pelvis, torsoDir, headLook, twistRad);

      const lHandPlant = v3(-0.20, 0.04, 0.20);
      const rHandPlant = v3(0.20, 0.04, 0.20);
      const rHandSky = add3(sp.rShoulder, v3(0.24, 0.42, 0.04));
      const rHandTarget = lerp3(rHandPlant, rHandSky, windmill);

      const lArm = solveTwoBoneIK(sp.lShoulder, lHandPlant, BONE.upperArm, BONE.forearm, v3(-0.25, 0.15, -1));
      const rArm = solveTwoBoneIK(sp.rShoulder, rHandTarget, BONE.upperArm, BONE.forearm, v3(0.35, 0.2, -0.8));

      return {
        ...sp,
        pelvis,
        lKnee,
        rKnee,
        lAnkle,
        rAnkle,
        lToe,
        rToe,
        lElbow: lArm.mid,
        rElbow: rArm.mid,
        lHand: lArm.end,
        rHand: rArm.end,
        activeMuscles: ['lats', 'chest'],
        muscleOpacity: mOpacity,
        prop: 'mat',
        guide: [sp.chest, rArm.end],
        mistakeLabel: 'Keep hips stacked over knees',
        muscleBadgeText: 'Cat-Cow · Thoracic Windmill',
        focusTarget: v3(0, 0.42, -0.06),
      };
    }

    case 'hip_9090': {
      // Seated 90/90 windshield-wiper hip transitions on the mat
      const w = lerp(-1, 1, t);
      const midLift = 1 - Math.abs(w);
      const uprightTilt = -0.22;
      const pelvis = v3(0, 0.11, -0.04);
      const sp = buildSpineFromPelvis(
        pelvis,
        norm3(v3(0, Math.cos(uprightTilt), Math.sin(uprightTilt))),
        v3(w * 0.22, 0.02, 1),
        w * 0.14
      );

      // Smoothly interpolate legs between Left-90/90 (w=-1), Bear-Sit lift (w=0), and Right-90/90 (w=1)
      const bearAnkleL = v3(-0.22, 0.06, 0.44);
      const bearAnkleR = v3(0.22, 0.06, 0.44);
      const bearKneeL = v3(-0.30, 0.30, 0.24);
      const bearKneeR = v3(0.30, 0.30, 0.24);

      const leftTurnKneeL = v3(-0.18, 0.08, 0.33);
      const leftTurnAnkleL = v3(0.18, 0.06, 0.38);
      const leftTurnKneeR = v3(0.35, 0.08, 0.02);
      const leftTurnAnkleR = v3(0.42, 0.06, -0.32);

      const rightTurnKneeL = v3(-0.35, 0.08, 0.02);
      const rightTurnAnkleL = v3(-0.42, 0.06, -0.32);
      const rightTurnKneeR = v3(0.18, 0.08, 0.33);
      const rightTurnAnkleR = v3(-0.18, 0.06, 0.38);

      const sR = Math.max(0, w);
      const sL = Math.max(0, -w);
      const lAnkle = sR > 0 ? lerp3(bearAnkleL, rightTurnAnkleL, sR) : lerp3(bearAnkleL, leftTurnAnkleL, sL);
      const rAnkle = sR > 0 ? lerp3(bearAnkleR, rightTurnAnkleR, sR) : lerp3(bearAnkleR, leftTurnAnkleR, sL);

      const lKneeTarget = sR > 0 ? lerp3(bearKneeL, rightTurnKneeL, sR) : lerp3(bearKneeL, leftTurnKneeL, sL);
      const rKneeTarget = sR > 0 ? lerp3(bearKneeR, rightTurnKneeR, sR) : lerp3(bearKneeR, leftTurnKneeR, sL);

      const lLeg = solveTwoBoneIK(sp.lHip, lAnkle, BONE.thigh, BONE.shin, sub3(lKneeTarget, pelvis));
      const rLeg = solveTwoBoneIK(sp.rHip, rAnkle, BONE.thigh, BONE.shin, sub3(rKneeTarget, pelvis));

      const handsFree = nLower.includes('hands-free') || nLower.includes('pails');
      const lHandTarget = handsFree ? add3(sp.chest, v3(-0.16, -0.10, 0.30)) : v3(-0.24, 0.05, -0.26);
      const rHandTarget = handsFree ? add3(sp.chest, v3(0.16, -0.10, 0.30)) : v3(0.24, 0.05, -0.26);
      const lArm = solveTwoBoneIK(sp.lShoulder, lHandTarget, BONE.upperArm, BONE.forearm, v3(-0.4, -0.2, -0.8));
      const rArm = solveTwoBoneIK(sp.rShoulder, rHandTarget, BONE.upperArm, BONE.forearm, v3(0.4, -0.2, -0.8));

      return {
        ...sp,
        pelvis,
        lKnee: lLeg.mid,
        rKnee: rLeg.mid,
        lAnkle: lLeg.end,
        rAnkle: rLeg.end,
        lToe: add3(lLeg.end, v3(0, -0.02, 0.10)),
        rToe: add3(rLeg.end, v3(0, -0.02, 0.10)),
        lElbow: lArm.mid,
        rElbow: rArm.mid,
        lHand: lArm.end,
        rHand: rArm.end,
        activeMuscles: ['glutes', 'abs'],
        muscleOpacity: 0.35 + 0.65 * Math.max(Math.abs(w), midLift * 0.5),
        prop: 'mat',
        guide: [lLeg.mid, rLeg.mid],
        mistakeLabel: 'Stay tall without rounding spine',
        muscleBadgeText: '90/90 Hip Capsule Switch',
        focusTarget: v3(0, 0.30, 0.06),
      };
    }

    default: {
      // Standing Full-Body CARs: locked ribcage + neck nod + slow overhead shoulder capsule circle
      const pelvis = v3(0, 0.85, 0);
      const lAnkle = v3(-0.15, 0.06, 0);
      const rAnkle = v3(0.15, 0.06, 0);
      const headCircleX = Math.sin(cycle01 * Math.PI * 2) * 0.18;
      const headCircleY = -0.10 + Math.cos(cycle01 * Math.PI * 2) * 0.12;
      const sp = buildSpineFromPelvis(pelvis, v3(0, 1, 0.02), v3(headCircleX, headCircleY, 1), 0);
      const lLeg = solveTwoBoneIK(sp.lHip, lAnkle, BONE.thigh, BONE.shin, v3(-0.1, 0, 1));
      const rLeg = solveTwoBoneIK(sp.rHip, rAnkle, BONE.thigh, BONE.shin, v3(0.1, 0, 1));

      // Smooth 360-deg glenohumeral CAR sweep (straight arm tracing largest outer circle beside ribcage)
      const angle = cycle01 * Math.PI * 2;
      const rHand = add3(
        sp.rShoulder,
        v3(0.08 + 0.10 * Math.sin(angle), 0.44 * Math.sin(angle - Math.PI / 2), 0.44 * Math.cos(angle - Math.PI / 2))
      );
      const lHand = add3(sp.lShoulder, v3(-0.08, -0.46, 0.04));

      return {
        ...sp,
        pelvis,
        lKnee: lLeg.mid,
        rKnee: rLeg.mid,
        lAnkle: lLeg.end,
        rAnkle: rLeg.end,
        lToe: add3(lAnkle, v3(0, -0.03, BONE.footLen)),
        rToe: add3(rAnkle, v3(0, -0.03, BONE.footLen)),
        lElbow: lerp3(sp.lShoulder, lHand, 0.52),
        rElbow: lerp3(sp.rShoulder, rHand, 0.52),
        lHand,
        rHand,
        activeMuscles: ['delts', 'lats'],
        muscleOpacity: mOpacity,
        prop: 'mat',
        guide: [sp.rShoulder, rHand],
        muscleBadgeText: 'Standing Shoulder & Neck CARs',
        focusTarget: v3(0, 0.96, 0),
      };
    }
  }
}
