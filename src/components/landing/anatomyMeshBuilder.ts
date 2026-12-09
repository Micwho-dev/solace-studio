import * as THREE from 'three';

export const BASE_SKIN_HEX = '#cfc5ba';
export const TERRACOTTA_HEX = '#e07b5a';
export const DARK_APPAREL_HEX = '#2a2622';

const BASE_COLOR = new THREE.Color(BASE_SKIN_HEX);
const TERRACOTTA_COLOR = new THREE.Color(TERRACOTTA_HEX);
const BLACK_COLOR = new THREE.Color('#000000');

export type AnatomicalMuscleId =
  | 'chest'
  | 'delts'
  | 'lats'
  | 'abs'
  | 'biceps'
  | 'triceps'
  | 'glutes'
  | 'quads'
  | 'hamstrings'
  | 'calves';

export interface AnatomyMaterials {
  baseSkin: THREE.MeshStandardMaterial;
  apparel: THREE.MeshStandardMaterial;
  muscles: Record<AnatomicalMuscleId, THREE.MeshStandardMaterial>;
}

export function createAnatomyMaterials(): AnatomyMaterials {
  const baseSkin = new THREE.MeshStandardMaterial({
    color: BASE_SKIN_HEX,
    roughness: 0.58,
    metalness: 0.04,
  });

  const apparel = new THREE.MeshStandardMaterial({
    color: DARK_APPAREL_HEX,
    roughness: 0.78,
    metalness: 0.08,
  });

  const makeMuscleMat = () =>
    new THREE.MeshStandardMaterial({
      color: BASE_SKIN_HEX,
      emissive: new THREE.Color('#000000'),
      emissiveIntensity: 0,
      roughness: 0.54,
      metalness: 0.04,
    });

  return {
    baseSkin,
    apparel,
    muscles: {
      chest: makeMuscleMat(),
      delts: makeMuscleMat(),
      lats: makeMuscleMat(),
      abs: makeMuscleMat(),
      biceps: makeMuscleMat(),
      triceps: makeMuscleMat(),
      glutes: makeMuscleMat(),
      quads: makeMuscleMat(),
      hamstrings: makeMuscleMat(),
      calves: makeMuscleMat(),
    },
  };
}

/**
 * Updates muscle materials directly on the sculpted body meshes themselves
 * (no floating planes or overlay sleeves). Primary = 100%, Secondary = ~40%.
 */
export function updateMuscleHighlights(
  mats: AnatomyMaterials,
  primary: AnatomicalMuscleId[],
  secondary: AnatomicalMuscleId[],
  load: number
) {
  const pSet = new Set(primary);
  const sSet = new Set(secondary);

  (Object.keys(mats.muscles) as AnatomicalMuscleId[]).forEach((key) => {
    const mat = mats.muscles[key];
    let strength = 0;
    if (pSet.has(key)) {
      strength = 0.22 + 0.78 * load;
    } else if (sSet.has(key)) {
      strength = 0.1 + 0.3 * load;
    }
    mat.color.lerpColors(BASE_COLOR, TERRACOTTA_COLOR, strength);
    mat.emissive.lerpColors(BLACK_COLOR, TERRACOTTA_COLOR, strength);
    mat.emissiveIntensity = strength * 0.42;
  });
}

/**
 * Smooth featureless sculpted head (egg cranium + subtle jawline/chin taper, NO visor/eyes/mouth).
 */
export function createSculptedHeadGeometry(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(1, 36, 28);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);

    // Cranium taller than wide, slightly deeper front-to-back
    x *= 0.088;
    y *= 0.114;
    z *= 0.102;

    // Gentle jawline & chin taper below cheekbone level (front = +Z)
    if (y < -0.01) {
      const jawFactor = Math.min(1, (-y - 0.01) / 0.1);
      x *= 1 - 0.28 * jawFactor;
      if (z > 0) {
        z *= 1 - 0.12 * jawFactor;
        z += 0.012 * (1 - jawFactor * 0.5);
      }
    }
    // Slight brow plane flatness on upper front face so lighting reads cleanly
    if (y > -0.01 && y < 0.05 && z > 0.075) {
      z = 0.075 + (z - 0.075) * 0.45;
    }

    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Smooth anatomical lofted geometry from y = -0.5 to y = +0.5 along Y axis
 * so limb segments orient via setLimbTransform without flat cylinder caps or seams.
 */
export function createContouredSegmentGeometry(
  rings: Array<{ t: number; rx: number; rz: number; xOff?: number; zOff?: number }>,
  radialSegments = 24
): THREE.BufferGeometry {
  const ringCount = rings.length;
  const cols = radialSegments + 1;
  const positions: number[] = [];
  const indices: number[] = [];

  for (let r = 0; r < ringCount; r++) {
    const ring = rings[r];
    const y = ring.t - 0.5;
    for (let c = 0; c <= radialSegments; c++) {
      const theta = (c / radialSegments) * Math.PI * 2;
      const x = Math.cos(theta) * ring.rx + (ring.xOff ?? 0);
      const z = Math.sin(theta) * ring.rz + (ring.zOff ?? 0);
      positions.push(x, y, z);
    }
  }

  for (let r = 0; r < ringCount - 1; r++) {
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
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Helper to create a smooth sculpted ellipsoid/dome scaled cleanly.
 */
export function createScaledSphereGeo(
  rx: number,
  ry: number,
  rz: number,
  wSeg = 22,
  hSeg = 16
): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(1, wSeg, hSeg);
  geo.scale(rx, ry, rz);
  return geo;
}
