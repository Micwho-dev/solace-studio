import * as THREE from 'three';

export type FigureBody = 'male' | 'female';

export const BASE_SKIN_HEX = '#cfc5ba';
export const TERRACOTTA_HEX = '#e07b5a';
export const DARK_APPAREL_HEX = '#2a2622';
export const OUTLINE_INK_HEX = '#141210';

const BASE_R = 0xcf / 255;
const BASE_G = 0xc5 / 255;
const BASE_B = 0xba / 255;

const TERRA_R = 0xe0 / 255;
const TERRA_G = 0x7b / 255;
const TERRA_B = 0x5a / 255;

export type AnatomicalMuscleId =
  | 'chest'
  | 'delts'
  | 'lats'
  | 'abs'
  | 'biceps'
  | 'triceps'
  | 'forearms'
  | 'glutes'
  | 'quads'
  | 'hamstrings'
  | 'calves';

export interface MuscleLobe {
  muscle: AnatomicalMuscleId;
  /** Longitudinal position [0..1] bottom -> top */
  tCenter: number;
  tSigma: number;
  /** Azimuthal angle around Y axis (0 = +X right, PI/2 = +Z front, PI = -X left, -PI/2 = -Z back) */
  thetaCenter: number;
  thetaSigma: number;
  /** Radial displacement in meters (+ = bulge out, - = groove/cleft) */
  amp: number;
  /** Muscle color tint weight [0..1] */
  tintWeight?: number;
}

export interface ProfileRing {
  t: number;
  rx: number;
  rz: number;
  xOff?: number;
  zOff?: number;
}

export interface VertexWeightGeometry {
  geometry: THREE.BufferGeometry;
  basePositions: Float32Array;
  muscleWeights: Partial<Record<AnatomicalMuscleId, Float32Array>>;
}

function shortestAngleDist(a: number, b: number): number {
  let d = a - b;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

/**
 * Generates a single continuous closed-manifold 3D anatomical mesh along Y in [-0.5, +0.5]
 * with sculpted Gaussian muscle lobes AND pre-baked per-vertex muscle weights so
 * terracotta highlights fade organically across the skin surface with zero floating seams.
 */
export function createHarmonicAnatomicalMesh(
  rings: ProfileRing[],
  lobes: MuscleLobe[],
  radialSegments = 36,
  lengthSegments = 28
): VertexWeightGeometry {
  const cols = radialSegments + 1;
  const rows = lengthSegments + 1;
  const vertCount = cols * rows;

  const positions = new Float32Array(vertCount * 3);
  const colors = new Float32Array(vertCount * 3);
  const weights: Partial<Record<AnatomicalMuscleId, Float32Array>> = {};

  const ensureWeightArray = (id: AnatomicalMuscleId) => {
    if (!weights[id]) weights[id] = new Float32Array(vertCount);
    return weights[id]!;
  };

  // Helper to sample linearly interpolated profile ring at t in [0..1]
  const sampleRing = (t: number) => {
    if (t <= rings[0].t) return rings[0];
    if (t >= rings[rings.length - 1].t) return rings[rings.length - 1];
    for (let i = 0; i < rings.length - 1; i++) {
      const a = rings[i];
      const b = rings[i + 1];
      if (t >= a.t && t <= b.t) {
        const u = (t - a.t) / Math.max(1e-5, b.t - a.t);
        const su = u * u * (3 - 2 * u);
        return {
          t,
          rx: a.rx + (b.rx - a.rx) * su,
          rz: a.rz + (b.rz - a.rz) * su,
          xOff: (a.xOff ?? 0) + ((b.xOff ?? 0) - (a.xOff ?? 0)) * su,
          zOff: (a.zOff ?? 0) + ((b.zOff ?? 0) - (a.zOff ?? 0)) * su,
        };
      }
    }
    return rings[0];
  };

  let vIdx = 0;
  for (let r = 0; r <= lengthSegments; r++) {
    const t = r / lengthSegments;
    const base = sampleRing(t);
    // Pin poles smoothly so caps close into organic rounded joint domes (no harsh cutoff)
    const capTaper =
      r === 0 || r === lengthSegments ? 0.08 : r === 1 || r === lengthSegments - 1 ? 0.72 : 1.0;

    for (let c = 0; c <= radialSegments; c++) {
      const theta = (c / radialSegments) * Math.PI * 2;
      const cosT = Math.cos(theta);
      const sinT = Math.sin(theta);

      let disp = 0;
      for (let l = 0; l < lobes.length; l++) {
        const lobe = lobes[l];
        const dt = (t - lobe.tCenter) / lobe.tSigma;
        const da = shortestAngleDist(theta, lobe.thetaCenter) / lobe.thetaSigma;
        const falloff = Math.exp(-0.5 * (dt * dt + da * da));
        disp += lobe.amp * falloff;

        if ((lobe.tintWeight ?? 1) > 0 && falloff > 0.03) {
          const arr = ensureWeightArray(lobe.muscle);
          const w = Math.min(1, falloff * (lobe.tintWeight ?? 1));
          if (w > arr[vIdx]) arr[vIdx] = w;
        }
      }

      const effRx = Math.max(0.004, (base.rx + disp) * capTaper);
      const effRz = Math.max(0.004, (base.rz + disp) * capTaper);

      const x = cosT * effRx + (base.xOff ?? 0);
      const y = t - 0.5;
      const z = sinT * effRz + (base.zOff ?? 0);

      positions[vIdx * 3] = x;
      positions[vIdx * 3 + 1] = y;
      positions[vIdx * 3 + 2] = z;

      colors[vIdx * 3] = BASE_R;
      colors[vIdx * 3 + 1] = BASE_G;
      colors[vIdx * 3 + 2] = BASE_B;

      vIdx++;
    }
  }

  const indices: number[] = [];
  for (let r = 0; r < lengthSegments; r++) {
    for (let c = 0; c < radialSegments; c++) {
      const a = r * cols + c;
      const b = a + 1;
      const d = (r + 1) * cols + c;
      const e = d + 1;
      indices.push(a, d, b);
      indices.push(b, d, e);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();

  return { geometry: geo, basePositions: positions, muscleWeights: weights };
}

/**
 * Updates vertex colors directly on continuous anatomical meshes:
 * primary muscles glow up to 100% terracotta (#e07b5a), secondary muscles up to ~40%.
 */
export function applyVertexMuscleTint(
  vwg: VertexWeightGeometry,
  primary: AnatomicalMuscleId[],
  secondary: AnatomicalMuscleId[],
  load: number
) {
  const colorAttr = vwg.geometry.getAttribute('color') as THREE.BufferAttribute;
  const colArr = colorAttr.array as Float32Array;
  const count = colorAttr.count;

  const pSet = primary;
  const sSet = secondary;

  for (let i = 0; i < count; i++) {
    let bestStrength = 0;

    for (let k = 0; k < pSet.length; k++) {
      const wArr = vwg.muscleWeights[pSet[k]];
      if (wArr) {
        const val = wArr[i] * (0.24 + 0.76 * load);
        if (val > bestStrength) bestStrength = val;
      }
    }
    for (let k = 0; k < sSet.length; k++) {
      const wArr = vwg.muscleWeights[sSet[k]];
      if (wArr) {
        const val = wArr[i] * (0.12 + 0.30 * load);
        if (val > bestStrength) bestStrength = val;
      }
    }

    const s = bestStrength > 1 ? 1 : bestStrength;
    colArr[i * 3] = BASE_R + (TERRA_R - BASE_R) * s;
    colArr[i * 3 + 1] = BASE_G + (TERRA_G - BASE_G) * s;
    colArr[i * 3 + 2] = BASE_B + (TERRA_B - BASE_B) * s;
  }

  colorAttr.needsUpdate = true;
}

/**
 * Heroic athletic featureless head (brow ridge + jaw/cheek planes, NO black visor/eyes/mouth).
 */
export function createHeroicHeadGeometry(figure: FigureBody = 'male'): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(1, 36, 28);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const f = figure === 'female';
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);

    x *= f ? 0.079 : 0.086;
    y *= f ? 0.108 : 0.114;
    z *= f ? 0.097 : 0.104;

    // Stylized jaw angle + defined chin facing +Z
    if (y < 0.0) {
      const jf = Math.min(1, -y / 0.11);
      x *= 1 - (f ? 0.38 : 0.34) * jf;
      if (z > 0) {
        z *= 1 - (f ? 0.16 : 0.14) * jf;
        z += 0.014 * (1 - 0.45 * jf);
      }
    }
    // Gentle flat facial brow/temple plane so light Sculpt reads clearly
    if (z > 0.07 && y > -0.045 && y < 0.065) {
      z = 0.07 + (z - 0.07) * 0.42;
    }

    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Adds a crisp ultra-thin dark studio ink rim shell (BackSide extruded normals)
 * so sculpted anatomy contours pop clearly against #1c1a17.
 */
export function createSilhouetteOutlineMesh(
  sourceGeo: THREE.BufferGeometry,
  scale = 1.032
): THREE.Mesh {
  const outlineMat = new THREE.MeshBasicMaterial({
    color: OUTLINE_INK_HEX,
    side: THREE.BackSide,
  });
  const m = new THREE.Mesh(sourceGeo, outlineMat);
  m.scale.set(scale, scale, scale);
  return m;
}

/**
 * Pre-built anatomical body definitions: lean heroic male V-taper OR athletic female silhouette
 * (defined shoulders, tapered waist, wider hips, strong glutes & legs).
 */
export function buildHeroTorsoGeometry(figure: FigureBody = 'male'): VertexWeightGeometry {
  const f = figure === 'female';
  const rings: ProfileRing[] = f
    ? [
        { t: 0.0, rx: 0.146, rz: 0.106 }, // wider hips / pelvic curve
        { t: 0.16, rx: 0.132, rz: 0.098 },
        { t: 0.32, rx: 0.094, rz: 0.078 }, // narrow tapered athletic waist
        { t: 0.54, rx: 0.132, rz: 0.094 },
        { t: 0.74, rx: 0.164, rz: 0.102, zOff: 0.008 }, // defined shoulders & athletic upper torso
        { t: 0.88, rx: 0.156, rz: 0.090 },
        { t: 0.96, rx: 0.096, rz: 0.064 },
        { t: 1.0, rx: 0.056, rz: 0.050 },
      ]
    : [
        { t: 0.0, rx: 0.125, rz: 0.095 },
        { t: 0.16, rx: 0.118, rz: 0.092 },
        { t: 0.30, rx: 0.112, rz: 0.086 },
        { t: 0.52, rx: 0.148, rz: 0.102 },
        { t: 0.74, rx: 0.194, rz: 0.114, zOff: 0.006 },
        { t: 0.88, rx: 0.184, rz: 0.098 },
        { t: 0.96, rx: 0.112, rz: 0.072 },
        { t: 1.0, rx: 0.062, rz: 0.056 },
      ];

  const lobes: MuscleLobe[] = [
    { muscle: 'chest', tCenter: 0.74, tSigma: 0.085, thetaCenter: Math.PI / 2 - 0.38, thetaSigma: 0.34, amp: f ? 0.022 : 0.024 },
    { muscle: 'chest', tCenter: 0.74, tSigma: 0.085, thetaCenter: Math.PI / 2 + 0.38, thetaSigma: 0.34, amp: f ? 0.022 : 0.024 },
    { muscle: 'chest', tCenter: 0.74, tSigma: 0.08, thetaCenter: Math.PI / 2, thetaSigma: 0.09, amp: -0.007, tintWeight: 0.7 },
    { muscle: 'lats', tCenter: 0.66, tSigma: 0.13, thetaCenter: 0.18, thetaSigma: 0.42, amp: f ? 0.014 : 0.022 },
    { muscle: 'lats', tCenter: 0.66, tSigma: 0.13, thetaCenter: Math.PI - 0.18, thetaSigma: 0.42, amp: f ? 0.014 : 0.022 },
    { muscle: 'lats', tCenter: 0.70, tSigma: 0.14, thetaCenter: -Math.PI / 2 - 0.35, thetaSigma: 0.38, amp: f ? 0.014 : 0.018 },
    { muscle: 'lats', tCenter: 0.70, tSigma: 0.14, thetaCenter: -Math.PI / 2 + 0.35, thetaSigma: 0.38, amp: f ? 0.014 : 0.018 },
    ...[0.24, 0.36, 0.48].flatMap((ty) => [
      { muscle: 'abs' as const, tCenter: ty, tSigma: 0.045, thetaCenter: Math.PI / 2 - 0.22, thetaSigma: 0.16, amp: f ? 0.011 : 0.014 },
      { muscle: 'abs' as const, tCenter: ty, tSigma: 0.045, thetaCenter: Math.PI / 2 + 0.22, thetaSigma: 0.16, amp: f ? 0.011 : 0.014 },
    ]),
    // Strong glutes
    { muscle: 'glutes', tCenter: 0.10, tSigma: 0.085, thetaCenter: -Math.PI / 2 - 0.34, thetaSigma: 0.36, amp: f ? 0.036 : 0.026 },
    { muscle: 'glutes', tCenter: 0.10, tSigma: 0.085, thetaCenter: -Math.PI / 2 + 0.34, thetaSigma: 0.36, amp: f ? 0.036 : 0.026 },
  ];

  return createHarmonicAnatomicalMesh(rings, lobes, 40, 32);
}

export function buildUpperArmGeometry(figure: FigureBody = 'male'): VertexWeightGeometry {
  const f = figure === 'female';
  const rings: ProfileRing[] = [
    { t: 0.0, rx: f ? 0.035 : 0.041, rz: f ? 0.035 : 0.041 },
    { t: 0.25, rx: f ? 0.040 : 0.047, rz: f ? 0.042 : 0.05 },
    { t: 0.55, rx: f ? 0.045 : 0.053, rz: f ? 0.048 : 0.056 },
    { t: 0.85, rx: f ? 0.055 : 0.064, rz: f ? 0.058 : 0.068 },
    { t: 1.0, rx: f ? 0.050 : 0.058, rz: f ? 0.052 : 0.06 },
  ];

  const lobes: MuscleLobe[] = [
    { muscle: 'delts', tCenter: 0.86, tSigma: 0.14, thetaCenter: 0, thetaSigma: 1.2, amp: f ? 0.015 : 0.018 },
    { muscle: 'delts', tCenter: 0.86, tSigma: 0.14, thetaCenter: Math.PI, thetaSigma: 1.2, amp: f ? 0.015 : 0.018 },
    { muscle: 'biceps', tCenter: 0.5, tSigma: 0.18, thetaCenter: Math.PI / 2, thetaSigma: 0.72, amp: f ? 0.012 : 0.016 },
    { muscle: 'triceps', tCenter: 0.56, tSigma: 0.18, thetaCenter: -Math.PI / 2, thetaSigma: 0.78, amp: f ? 0.012 : 0.015 },
  ];

  return createHarmonicAnatomicalMesh(rings, lobes, 28, 22);
}

export function buildForearmGeometry(figure: FigureBody = 'male'): VertexWeightGeometry {
  const f = figure === 'female';
  const rings: ProfileRing[] = [
    { t: 0.0, rx: f ? 0.028 : 0.032, rz: f ? 0.025 : 0.028 },
    { t: 0.35, rx: f ? 0.034 : 0.039, rz: f ? 0.031 : 0.035 },
    { t: 0.72, rx: f ? 0.044 : 0.052, rz: f ? 0.041 : 0.049 },
    { t: 0.94, rx: f ? 0.038 : 0.045, rz: f ? 0.037 : 0.044 },
    { t: 1.0, rx: f ? 0.035 : 0.041, rz: f ? 0.035 : 0.041 },
  ];

  const lobes: MuscleLobe[] = [
    { muscle: 'forearms', tCenter: 0.68, tSigma: 0.22, thetaCenter: Math.PI / 2, thetaSigma: 1.1, amp: f ? 0.006 : 0.008 },
    { muscle: 'forearms', tCenter: 0.68, tSigma: 0.22, thetaCenter: -Math.PI / 2, thetaSigma: 1.1, amp: f ? 0.005 : 0.006 },
  ];

  return createHarmonicAnatomicalMesh(rings, lobes, 24, 18);
}

export function buildThighGeometry(figure: FigureBody = 'male'): VertexWeightGeometry {
  const f = figure === 'female';
  const rings: ProfileRing[] = [
    { t: 0.0, rx: f ? 0.052 : 0.054, rz: f ? 0.054 : 0.056 },
    { t: 0.22, rx: f ? 0.070 : 0.072, rz: f ? 0.074 : 0.076 },
    { t: 0.58, rx: f ? 0.088 : 0.086, rz: f ? 0.092 : 0.09 },
    { t: 0.88, rx: f ? 0.098 : 0.092, rz: f ? 0.100 : 0.094 },
    { t: 1.0, rx: f ? 0.088 : 0.084, rz: f ? 0.090 : 0.086 },
  ];

  const lobes: MuscleLobe[] = [
    { muscle: 'quads', tCenter: 0.45, tSigma: 0.25, thetaCenter: Math.PI / 2, thetaSigma: 0.85, amp: f ? 0.017 : 0.018 },
    { muscle: 'quads', tCenter: 0.24, tSigma: 0.14, thetaCenter: Math.PI / 2 - 0.35, thetaSigma: 0.55, amp: 0.011 },
    { muscle: 'hamstrings', tCenter: 0.54, tSigma: 0.24, thetaCenter: -Math.PI / 2, thetaSigma: 0.85, amp: f ? 0.018 : 0.017 },
  ];

  return createHarmonicAnatomicalMesh(rings, lobes, 30, 24);
}

export function buildShinGeometry(figure: FigureBody = 'male'): VertexWeightGeometry {
  const f = figure === 'female';
  const rings: ProfileRing[] = [
    { t: 0.0, rx: f ? 0.034 : 0.036, rz: f ? 0.036 : 0.038 },
    { t: 0.32, rx: f ? 0.039 : 0.041, rz: f ? 0.042 : 0.044 },
    { t: 0.68, rx: f ? 0.055 : 0.058, rz: f ? 0.060 : 0.064, zOff: -0.008 },
    { t: 0.92, rx: f ? 0.050 : 0.053, rz: f ? 0.052 : 0.055 },
    { t: 1.0, rx: f ? 0.049 : 0.051, rz: f ? 0.050 : 0.052 },
  ];

  const lobes: MuscleLobe[] = [
    { muscle: 'calves', tCenter: 0.66, tSigma: 0.2, thetaCenter: -Math.PI / 2, thetaSigma: 0.88, amp: f ? 0.014 : 0.015 },
  ];

  return createHarmonicAnatomicalMesh(rings, lobes, 26, 20);
}
