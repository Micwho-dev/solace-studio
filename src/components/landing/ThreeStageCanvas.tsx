import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import * as THREE from 'three';
import type { WorkoutExercise } from '../../lib/trainingTracks';
import {
  add3,
  computePose3D,
  evaluateClock,
  lerp,
  lerp3,
  mul3,
  norm3,
  sub3,
  v3,
  type CameraPOV,
  type PhaseSpec,
  type Pose3D,
  type PropKind,
  type RigKind,
  type V3,
} from './exerciseRig3d';
import {
  applyVertexMuscleTint,
  BASE_SKIN_HEX,
  buildForearmGeometry,
  buildHeroTorsoGeometry,
  buildShinGeometry,
  buildThighGeometry,
  buildUpperArmGeometry,
  createHeroicHeadGeometry,
  createSilhouetteOutlineMesh,
  DARK_APPAREL_HEX,
  TERRACOTTA_HEX,
  type FigureBody,
} from './anatomyMeshBuilder';

export interface ThreeStageHandle {
  renderAtClock: (clock: number) => void;
  resetCameraToPov: (pov: CameraPOV) => void;
}

interface ThreeStageCanvasProps {
  exercise: WorkoutExercise;
  kind: RigKind;
  pov: CameraPOV;
  figure?: FigureBody;
  phases: PhaseSpec[];
  showMistake: boolean;
  autoOrbit?: boolean;
}

const POV_ANGLES: Record<CameraPOV, { theta: number; phi: number; dist: number }> = {
  side: { theta: Math.PI / 2, phi: 1.38, dist: 3.18 },
  threeQuarter: { theta: 0.64, phi: 1.24, dist: 3.22 },
  front: { theta: 0, phi: 1.36, dist: 3.18 },
};

const UP_VEC = new THREE.Vector3(0, 1, 0);
const TMP_A = new THREE.Vector3();
const TMP_B = new THREE.Vector3();
const TMP_DIR = new THREE.Vector3();
const TMP_R = new THREE.Vector3();
const TMP_F = new THREE.Vector3();
const TMP_MAT = new THREE.Matrix4();
const TMP_PROJ = new THREE.Vector3();

function setLimbTransform(
  mesh: THREE.Object3D,
  a: V3,
  b: V3,
  rxScale = 1,
  rzScale = rxScale
) {
  TMP_A.set(a.x, a.y, a.z);
  TMP_B.set(b.x, b.y, b.z);
  TMP_DIR.subVectors(TMP_B, TMP_A);
  const length = TMP_DIR.length();
  if (length < 1e-4) {
    mesh.visible = false;
    return;
  }
  mesh.visible = true;
  mesh.position.copy(TMP_A).addScaledVector(TMP_DIR, 0.5);
  TMP_DIR.normalize();
  mesh.quaternion.setFromUnitVectors(UP_VEC, TMP_DIR);
  mesh.scale.set(rxScale, length, rzScale);
}

/**
 * Gimbal-free orthonormal basis transform (`right`, `up`, `forward`) so
 * inverted poses (Handstand) and axial spine twists (Mobility/Yoga/Criss-Cross)
 * keep exact anatomical front/back alignment without 180-degree flipping.
 */
function setOrientedLimbTransform(
  mesh: THREE.Object3D,
  a: V3,
  b: V3,
  rightVec: V3
) {
  TMP_A.set(a.x, a.y, a.z);
  TMP_B.set(b.x, b.y, b.z);
  TMP_DIR.subVectors(TMP_B, TMP_A);
  const length = TMP_DIR.length();
  if (length < 1e-4) {
    mesh.visible = false;
    return;
  }
  mesh.visible = true;
  mesh.position.copy(TMP_A).addScaledVector(TMP_DIR, 0.5);
  TMP_DIR.normalize();

  TMP_R.set(rightVec.x, rightVec.y, rightVec.z);
  TMP_R.addScaledVector(TMP_DIR, -TMP_R.dot(TMP_DIR));
  if (TMP_R.lengthSq() < 1e-5) {
    TMP_R.set(1, 0, 0).addScaledVector(TMP_DIR, -TMP_DIR.x);
  }
  TMP_R.normalize();

  TMP_F.crossVectors(TMP_R, TMP_DIR).normalize();
  TMP_MAT.makeBasis(TMP_R, TMP_DIR, TMP_F);
  mesh.quaternion.setFromRotationMatrix(TMP_MAT);
  mesh.scale.set(1, length, 1);
}

function setGuideLine(line: THREE.Line, pts?: [V3, V3], visible = true) {
  if (!pts || !visible) {
    line.visible = false;
    return;
  }
  line.visible = true;
  const posAttr = line.geometry.getAttribute('position') as THREE.BufferAttribute;
  posAttr.setXYZ(0, pts[0].x, pts[0].y, pts[0].z);
  posAttr.setXYZ(1, pts[1].x, pts[1].y, pts[1].z);
  posAttr.needsUpdate = true;
  line.computeLineDistances();
}

export const ThreeStageCanvas = forwardRef<ThreeStageHandle, ThreeStageCanvasProps>(
  function ThreeStageCanvas(
    { exercise, kind, pov, figure = 'male', phases, showMistake, autoOrbit = false },
    ref
  ) {
    const containerRef = useRef<HTMLDivElement>(null);
    const calloutLayerRef = useRef<SVGGElement>(null);
    const [webglError, setWebglError] = useState(false);

    const latestProps = useRef({ exercise, kind, figure, phases, showMistake, autoOrbit });
    latestProps.current = { exercise, kind, figure, phases, showMistake, autoOrbit };
    const povRef = useRef(pov);
    povRef.current = pov;

    const camState = useRef({
      curTheta: POV_ANGLES[pov].theta,
      curPhi: POV_ANGLES[pov].phi,
      curDist: POV_ANGLES[pov].dist,
      targetTheta: POV_ANGLES[pov].theta,
      targetPhi: POV_ANGLES[pov].phi,
      targetDist: POV_ANGLES[pov].dist,
      lookTarget: new THREE.Vector3(0, 0.78, 0),
      isDragging: false,
      lastX: 0,
      lastY: 0,
    });

    const sceneControllerRef = useRef<{
      applyClock: (clock: number) => void;
      renderNow: () => void;
    } | null>(null);

    useEffect(() => {
      const preset = POV_ANGLES[pov];
      camState.current.targetTheta = preset.theta;
      camState.current.targetPhi = preset.phi;
      camState.current.targetDist = preset.dist;
    }, [pov]);

    useImperativeHandle(
      ref,
      () => ({
        renderAtClock: (clock: number) => {
          sceneControllerRef.current?.applyClock(clock);
        },
        resetCameraToPov: (targetPov: CameraPOV) => {
          const preset = POV_ANGLES[targetPov];
          camState.current.targetTheta = preset.theta;
          camState.current.targetPhi = preset.phi;
          camState.current.targetDist = preset.dist;
        },
      }),
      []
    );

    useEffect(() => {
      const container = containerRef.current;
      if (!container) return;

      let renderer: THREE.WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({
          antialias: true,
          alpha: false,
          powerPreference: 'high-performance',
        });
      } catch {
        setWebglError(true);
        return;
      }

      setWebglError(false);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.05;
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      renderer.domElement.style.display = 'block';
      container.innerHTML = '';
      container.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      scene.background = new THREE.Color('#1c1a17');
      scene.fog = new THREE.Fog('#1c1a17', 4.2, 9.8);

      const camera = new THREE.PerspectiveCamera(35, 4 / 3, 0.1, 25);

      // Studio lighting matching #1c1a17 dark space + #e07b5a rim accent
      const hemi = new THREE.HemisphereLight('#f6efe8', '#2a241e', 0.88);
      scene.add(hemi);

      const keyLight = new THREE.DirectionalLight('#fff5eb', 1.45);
      keyLight.position.set(2.3, 4.2, 2.8);
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 0.5;
      keyLight.shadow.camera.far = 10;
      keyLight.shadow.camera.left = -1.8;
      keyLight.shadow.camera.right = 1.8;
      keyLight.shadow.camera.top = 2.4;
      keyLight.shadow.camera.bottom = -1.2;
      keyLight.shadow.bias = -0.0005;
      scene.add(keyLight);

      const rimLight = new THREE.DirectionalLight(TERRACOTTA_HEX, 1.05);
      rimLight.position.set(-2.5, 2.1, -2.1);
      scene.add(rimLight);

      const fillLight = new THREE.DirectionalLight('#dcd4cb', 0.48);
      fillLight.position.set(-2.0, 1.4, 2.5);
      scene.add(fillLight);

      // Matte studio floor + soft concentric calibration ring
      const floorGeo = new THREE.CircleGeometry(3.2, 56);
      floorGeo.rotateX(-Math.PI / 2);
      const floorMat = new THREE.MeshStandardMaterial({
        color: '#201d19',
        roughness: 0.94,
        metalness: 0.04,
      });
      const floor = new THREE.Mesh(floorGeo, floorMat);
      floor.receiveShadow = true;
      scene.add(floor);

      const ringMat = new THREE.MeshBasicMaterial({
        color: '#ffffff',
        transparent: true,
        opacity: 0.08,
        side: THREE.DoubleSide,
      });
      const outerRingGeo = new THREE.RingGeometry(0.95, 0.964, 64);
      outerRingGeo.rotateX(-Math.PI / 2);
      const outerRing = new THREE.Mesh(outerRingGeo, ringMat);
      outerRing.position.y = 0.002;
      scene.add(outerRing);

      const innerRingGeo = new THREE.RingGeometry(0.46, 0.47, 48);
      innerRingGeo.rotateX(-Math.PI / 2);
      const innerRing = new THREE.Mesh(innerRingGeo, ringMat);
      innerRing.position.y = 0.002;
      scene.add(innerRing);

      // Soft contact shadow disc
      const blobGeo = new THREE.CircleGeometry(0.42, 32);
      blobGeo.rotateX(-Math.PI / 2);
      const blobMat = new THREE.MeshBasicMaterial({
        color: '#000000',
        transparent: true,
        opacity: 0.36,
      });
      const contactBlob = new THREE.Mesh(blobGeo, blobMat);
      contactBlob.position.y = 0.003;
      scene.add(contactBlob);

      // ---------- Continuous Sculpted Heroic Anatomy Mannequin ----------
      const skinVertexMat = new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.54,
        metalness: 0.04,
      });
      const skinPlainMat = new THREE.MeshStandardMaterial({
        color: BASE_SKIN_HEX,
        roughness: 0.54,
        metalness: 0.04,
      });
      const apparelMat = new THREE.MeshStandardMaterial({
        color: DARK_APPAREL_HEX,
        roughness: 0.78,
        metalness: 0.06,
      });

      const mannequin = new THREE.Group();
      scene.add(mannequin);

      const withRim = <T extends THREE.Mesh>(m: T, outlineScale = 1.03): T => {
        m.castShadow = true;
        m.receiveShadow = true;
        m.add(createSilhouetteOutlineMesh(m.geometry, outlineScale));
        return m;
      };

      // Pre-build both Male & Female anatomy mesh packs for 0ms instant toggle
      const buildFigurePack = (body: FigureBody) => ({
        headGeo: createHeroicHeadGeometry(body),
        torsoVwg: buildHeroTorsoGeometry(body),
        upperArmVwg: buildUpperArmGeometry(body),
        forearmVwg: buildForearmGeometry(body),
        thighVwg: buildThighGeometry(body),
        shinVwg: buildShinGeometry(body),
      });
      const packs = {
        male: buildFigurePack('male'),
        female: buildFigurePack('female'),
      };
      let activeFigure: FigureBody = latestProps.current.figure;
      const initPack = packs[activeFigure];

      // Heroic featureless head (subtle brow & jawline, NO black visor/eyes/mouth)
      const headMesh = withRim(
        new THREE.Mesh(initPack.headGeo, skinPlainMat),
        1.032
      );
      mannequin.add(headMesh);

      // Continuous trapezius neck bridge
      const neckGeo = new THREE.CylinderGeometry(0.048, 0.072, 1, 22);
      const neckMesh = withRim(new THREE.Mesh(neckGeo, skinPlainMat), 1.028);

      // Continuous Torso (pecs, lats, serratus ribs, 6-pack abs, glutes in ONE seamless mesh!)
      const torsoMesh = withRim(
        new THREE.Mesh(initPack.torsoVwg.geometry, skinVertexMat),
        1.026
      );

      // Loose tapered Athletic Shorts (#2a2622) at pelvis & upper thighs
      const shortsPelvisGeo = new THREE.CylinderGeometry(0.128, 0.145, 1, 28);
      const shortsPelvis = withRim(
        new THREE.Mesh(shortsPelvisGeo, apparelMat),
        1.022
      );
      const shortsCuffGeo = new THREE.CylinderGeometry(0.088, 0.098, 1, 24);
      const shortsCuffL = withRim(
        new THREE.Mesh(shortsCuffGeo, apparelMat),
        1.024
      );
      const shortsCuffR = withRim(
        new THREE.Mesh(shortsCuffGeo, apparelMat),
        1.024
      );

      // Muscular Rounded Deltoids + Biceps/Triceps Upper Arms + Forearms + Wrist Wraps + Fists
      const lUpperArm = withRim(
        new THREE.Mesh(initPack.upperArmVwg.geometry, skinVertexMat),
        1.03
      );
      const rUpperArm = withRim(
        new THREE.Mesh(initPack.upperArmVwg.geometry, skinVertexMat),
        1.03
      );

      const elbowGeo = new THREE.SphereGeometry(0.041, 18, 14);
      const lElbow = new THREE.Mesh(elbowGeo, skinPlainMat);
      const rElbow = new THREE.Mesh(elbowGeo, skinPlainMat);

      const lForearm = withRim(
        new THREE.Mesh(initPack.forearmVwg.geometry, skinVertexMat),
        1.032
      );
      const rForearm = withRim(
        new THREE.Mesh(initPack.forearmVwg.geometry, skinVertexMat),
        1.032
      );

      // Matte Dark Wrist Wraps (#2a2622)
      const wrapGeo = new THREE.CylinderGeometry(0.036, 0.034, 1, 18);
      const lWrap = new THREE.Mesh(wrapGeo, apparelMat);
      const rWrap = new THREE.Mesh(wrapGeo, apparelMat);

      // Closed Athletic Fists (bar/dumbbell passes directly through fist center!)
      const makeFist = () => {
        const fg = new THREE.Group();
        const palm = withRim(
          new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.068, 0.052), skinPlainMat),
          1.035
        );
        const fingers = new THREE.Mesh(
          new THREE.SphereGeometry(0.033, 14, 12),
          skinPlainMat
        );
        fingers.scale.set(0.95, 1.0, 1.0);
        fingers.position.set(0, -0.014, 0.015);
        fg.add(palm, fingers);
        return fg;
      };
      const lFist = makeFist();
      const rFist = makeFist();

      // Strong Sculpted Legs (Continuous Teardrop Quads + Hamstrings + Calves + Minimalist Dark Shoes)
      const lThigh = withRim(
        new THREE.Mesh(initPack.thighVwg.geometry, skinVertexMat),
        1.028
      );
      const rThigh = withRim(
        new THREE.Mesh(initPack.thighVwg.geometry, skinVertexMat),
        1.028
      );

      const kneeGeo = new THREE.SphereGeometry(0.052, 18, 14);
      const lKnee = new THREE.Mesh(kneeGeo, skinPlainMat);
      const rKnee = new THREE.Mesh(kneeGeo, skinPlainMat);

      const lShin = withRim(
        new THREE.Mesh(initPack.shinVwg.geometry, skinVertexMat),
        1.03
      );
      const rShin = withRim(
        new THREE.Mesh(initPack.shinVwg.geometry, skinVertexMat),
        1.03
      );

      const shoeGeo = new THREE.CylinderGeometry(0.044, 0.046, 1, 18);
      const lShoe = withRim(new THREE.Mesh(shoeGeo, apparelMat), 1.025);
      const rShoe = withRim(new THREE.Mesh(shoeGeo, apparelMat), 1.025);

      // Optional warm-up mini-band loop around lower thighs above knees (Female squat variation cue)
      const miniBandMat = new THREE.MeshStandardMaterial({
        color: TERRACOTTA_HEX,
        roughness: 0.65,
        metalness: 0.05,
        transparent: true,
        opacity: 0.85,
      });
      const miniBandMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.075, 0.075, 1, 20, 1, true),
        miniBandMat
      );
      miniBandMesh.visible = false;
      mannequin.add(miniBandMesh);

      const swapMeshGeometry = (mesh: THREE.Mesh, nextGeo: THREE.BufferGeometry) => {
        mesh.geometry = nextGeo;
        const rim = mesh.children[0];
        if (rim instanceof THREE.Mesh) rim.geometry = nextGeo;
      };

      const ensureFigureGeometry = (fig: FigureBody) => {
        if (fig === activeFigure) return packs[activeFigure];
        activeFigure = fig;
        const next = packs[fig];
        swapMeshGeometry(headMesh, next.headGeo);
        swapMeshGeometry(torsoMesh, next.torsoVwg.geometry);
        swapMeshGeometry(lUpperArm, next.upperArmVwg.geometry);
        swapMeshGeometry(rUpperArm, next.upperArmVwg.geometry);
        swapMeshGeometry(lForearm, next.forearmVwg.geometry);
        swapMeshGeometry(rForearm, next.forearmVwg.geometry);
        swapMeshGeometry(lThigh, next.thighVwg.geometry);
        swapMeshGeometry(rThigh, next.thighVwg.geometry);
        swapMeshGeometry(lShin, next.shinVwg.geometry);
        swapMeshGeometry(rShin, next.shinVwg.geometry);
        return next;
      };

      mannequin.add(
        neckMesh,
        torsoMesh,
        shortsPelvis,
        shortsCuffL,
        shortsCuffR,
        lUpperArm,
        rUpperArm,
        lElbow,
        rElbow,
        lForearm,
        rForearm,
        lWrap,
        rWrap,
        lFist,
        rFist,
        lThigh,
        rThigh,
        lKnee,
        rKnee,
        lShin,
        rShin,
        lShoe,
        rShoe
      );

      const castShadows = <T extends THREE.Mesh>(m: T): T => {
        m.castShadow = true;
        m.receiveShadow = true;
        return m;
      };

      // ---------- Equipment Props ----------
      const propsGroup = new THREE.Group();
      scene.add(propsGroup);

      const darkMetalMat = new THREE.MeshStandardMaterial({
        color: '#322d28',
        roughness: 0.45,
        metalness: 0.65,
      });
      const woodMat = new THREE.MeshStandardMaterial({
        color: '#d8cbbd',
        roughness: 0.62,
        metalness: 0.08,
      });
      const chromeMat = new THREE.MeshStandardMaterial({
        color: '#cfc7be',
        roughness: 0.28,
        metalness: 0.8,
      });
      const accentMat = new THREE.MeshStandardMaterial({
        color: TERRACOTTA_HEX,
        roughness: 0.42,
        metalness: 0.2,
      });
      const padMat = new THREE.MeshStandardMaterial({
        color: '#2a2622',
        roughness: 0.85,
        metalness: 0.06,
      });

      // Parallettes
      const parallettesGroup = new THREE.Group();
      [-0.24, 0.24].forEach((px) => {
        const rail = castShadows(
          new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.42, 16), woodMat)
        );
        rail.rotation.x = Math.PI / 2;
        rail.position.set(px, 0, 0);
        parallettesGroup.add(rail);
        [-0.16, 0.16].forEach((pz) => {
          const leg = castShadows(
            new THREE.Mesh(
              new THREE.CylinderGeometry(0.015, 0.017, 0.17, 12),
              darkMetalMat
            )
          );
          leg.position.set(px, -0.09, pz);
          const foot = new THREE.Mesh(
            new THREE.BoxGeometry(0.13, 0.022, 0.045),
            darkMetalMat
          );
          foot.position.set(px, -0.17, pz);
          foot.receiveShadow = true;
          parallettesGroup.add(leg, foot);
        });
      });
      propsGroup.add(parallettesGroup);

      // Pull-up Rig
      const barGroup = new THREE.Group();
      const topBar = castShadows(
        new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.18, 16), chromeMat)
      );
      topBar.rotation.z = Math.PI / 2;
      topBar.position.set(0, 2.02, 0);
      barGroup.add(topBar);
      [-0.56, 0.56].forEach((ux) => {
        const post = castShadows(
          new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 2.04, 12), darkMetalMat)
        );
        post.position.set(ux, 1.02, 0);
        const base = new THREE.Mesh(
          new THREE.BoxGeometry(0.14, 0.03, 0.62),
          darkMetalMat
        );
        base.position.set(ux, 0.015, 0);
        barGroup.add(post, base);
      });
      propsGroup.add(barGroup);

      // Rings
      const ringsGroup = new THREE.Group();
      const ringLeft = castShadows(
        new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.014, 14, 28), accentMat)
      );
      const ringRight = castShadows(
        new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.014, 14, 28), accentMat)
      );
      ringLeft.rotation.y = Math.PI / 2;
      ringRight.rotation.y = Math.PI / 2;
      const strapLeft = new THREE.Mesh(
        new THREE.CylinderGeometry(0.008, 0.008, 1, 8),
        darkMetalMat
      );
      const strapRight = new THREE.Mesh(
        new THREE.CylinderGeometry(0.008, 0.008, 1, 8),
        darkMetalMat
      );
      ringsGroup.add(ringLeft, ringRight, strapLeft, strapRight);
      propsGroup.add(ringsGroup);

      // Barbell
      const barbellGroup = new THREE.Group();
      const bbShaft = castShadows(
        new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.46, 16), chromeMat)
      );
      bbShaft.rotation.z = Math.PI / 2;
      barbellGroup.add(bbShaft);
      [-0.54, 0.54].forEach((bx) => {
        const plate = castShadows(
          new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.045, 24), darkMetalMat)
        );
        plate.rotation.z = Math.PI / 2;
        plate.position.set(bx, 0, 0);
        const trim = new THREE.Mesh(
          new THREE.TorusGeometry(0.11, 0.01, 10, 24),
          accentMat
        );
        trim.rotation.y = Math.PI / 2;
        trim.position.set(bx > 0 ? bx + 0.023 : bx - 0.023, 0, 0);
        barbellGroup.add(plate, trim);
      });
      propsGroup.add(barbellGroup);

      // Dumbbells (handle passes cleanly through closed fist center!)
      const makeDumbbell = () => {
        const g = new THREE.Group();
        const handle = new THREE.Mesh(
          new THREE.CylinderGeometry(0.014, 0.014, 0.24, 14),
          chromeMat
        );
        handle.rotation.z = Math.PI / 2;
        g.add(handle);
        [-0.095, 0.095].forEach((dx) => {
          const bell = castShadows(
            new THREE.Mesh(
              new THREE.CylinderGeometry(0.062, 0.062, 0.052, 16),
              darkMetalMat
            )
          );
          bell.rotation.z = Math.PI / 2;
          bell.position.set(dx, 0, 0);
          const stripe = new THREE.Mesh(
            new THREE.CylinderGeometry(0.064, 0.064, 0.011, 16),
            accentMat
          );
          stripe.rotation.z = Math.PI / 2;
          stripe.position.set(dx, 0, 0);
          g.add(bell, stripe);
        });
        return g;
      };
      const db1 = makeDumbbell();
      const db2 = makeDumbbell();
      propsGroup.add(db1, db2);

      // Flat Bench
      const benchGroup = new THREE.Group();
      const benchPad = castShadows(
        new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.08, 1.15), padMat)
      );
      benchPad.position.set(0, 0.4, -0.14);
      const benchLegF = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 0.36, 0.06),
        darkMetalMat
      );
      benchLegF.position.set(0, 0.18, 0.28);
      const benchLegB = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 0.36, 0.06),
        darkMetalMat
      );
      benchLegB.position.set(0, 0.18, -0.56);
      benchGroup.add(benchPad, benchLegF, benchLegB);
      propsGroup.add(benchGroup);

      // Weighted plate, box, mat, blocks, bolster, wall, erg
      const plateMesh = castShadows(
        new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.036, 24), accentMat)
      );
      const boxMesh = castShadows(new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), padMat));
      const matMesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.68, 0.018, 1.72),
        padMat
      );
      matMesh.position.set(0, 0.009, -0.1);
      matMesh.receiveShadow = true;

      const blocksGroup = new THREE.Group();
      [-0.21, 0.21].forEach((bx) => {
        const blk = castShadows(
          new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.13, 0.2), woodMat)
        );
        blk.position.set(bx, 0.065, 0.48);
        blocksGroup.add(blk);
      });

      const bolsterMesh = castShadows(
        new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.54, 18), accentMat)
      );
      bolsterMesh.rotation.z = Math.PI / 2;
      bolsterMesh.position.set(0, 0.11, 0.1);

      // Architectural Wall Panel (opaque matte stone-charcoal with crisp edge trim for Wall Handstand / Couch / Ankle)
      const wallGroup = new THREE.Group();
      const wallSlab = new THREE.Mesh(
        new THREE.BoxGeometry(1.15, 2.15, 0.06),
        new THREE.MeshStandardMaterial({
          color: '#3a342e',
          roughness: 0.85,
          metalness: 0.06,
        })
      );
      wallSlab.position.set(0, 1.075, 0);
      wallSlab.receiveShadow = true;
      wallSlab.castShadow = true;
      const wallTrim = new THREE.Mesh(
        new THREE.BoxGeometry(1.17, 0.04, 0.072),
        accentMat
      );
      wallTrim.position.set(0, 0.02, 0);
      const wallEdge = new THREE.Mesh(
        new THREE.BoxGeometry(1.16, 2.16, 0.01),
        new THREE.MeshBasicMaterial({ color: '#cfc5ba', transparent: true, opacity: 0.18 })
      );
      wallEdge.position.set(0, 1.08, 0.028);
      wallGroup.add(wallSlab, wallTrim, wallEdge);

      const ergGroup = new THREE.Group();
      const ergRail = new THREE.Mesh(
        new THREE.BoxGeometry(0.12, 0.08, 1.45),
        darkMetalMat
      );
      ergRail.position.set(0, 0.22, 0);
      const ergSeat = new THREE.Mesh(
        new THREE.BoxGeometry(0.28, 0.06, 0.24),
        accentMat
      );
      const ergWheel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.22, 0.22, 0.1, 24),
        darkMetalMat
      );
      ergWheel.rotation.z = Math.PI / 2;
      ergWheel.position.set(0, 0.44, 0.72);
      const ergChain = new THREE.Mesh(
        new THREE.CylinderGeometry(0.006, 0.006, 1, 8),
        chromeMat
      );
      ergGroup.add(ergRail, ergSeat, ergWheel, ergChain);

      propsGroup.add(
        plateMesh,
        boxMesh,
        matMesh,
        blocksGroup,
        bolsterMesh,
        wallGroup,
        ergGroup
      );

      // Dashed Spine Alignment Guide & Mistake Warning Guide
      const guideLine = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(),
          new THREE.Vector3(),
        ]),
        new THREE.LineDashedMaterial({
          color: TERRACOTTA_HEX,
          dashSize: 0.045,
          gapSize: 0.032,
          transparent: true,
          opacity: 0.8,
        })
      );
      const mistakeLine = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(),
          new THREE.Vector3(),
        ]),
        new THREE.LineDashedMaterial({
          color: '#f87171',
          dashSize: 0.045,
          gapSize: 0.03,
          transparent: true,
          opacity: 0.9,
        })
      );
      scene.add(guideLine, mistakeLine);

      const setPropVisibility = (p: PropKind) => {
        parallettesGroup.visible = p === 'parallettes';
        barGroup.visible = p === 'bar';
        ringsGroup.visible = p === 'rings_high' || p === 'rings_low';
        barbellGroup.visible = p === 'barbell' || p === 'bench_barbell';
        db1.visible =
          p === 'dumbbell_single' || p === 'dumbbell_pair' || p === 'bench_dumbbell';
        db2.visible = p === 'dumbbell_pair' || p === 'bench_dumbbell';
        benchGroup.visible = p === 'bench_barbell' || p === 'bench_dumbbell';
        plateMesh.visible = p === 'weighted_plate';
        boxMesh.visible =
          p === 'incline_box_hands' ||
          p === 'incline_box_feet' ||
          p === 'incline_box_rear_foot';
        matMesh.visible = p === 'mat' || p === 'blocks' || p === 'bolster';
        blocksGroup.visible = p === 'blocks';
        bolsterMesh.visible = p === 'bolster';
        wallGroup.visible = p === 'wall';
        ergGroup.visible = p === 'erg';
      };

      const projectCallouts = (pose: Pose3D) => {
        const layer = calloutLayerRef.current;
        if (!layer) return;
        const callouts = pose.callouts ?? [];
        const load = pose.muscleLoad ?? 0;
        const opacity = 0.4 + 0.6 * load;

        let html = '';
        let prevEy = -999;
        callouts.slice(0, 2).forEach((c, idx) => {
          TMP_PROJ.set(c.anchor.x, c.anchor.y, c.anchor.z).project(camera);
          if (TMP_PROJ.z < -1 || TMP_PROJ.z > 1) return;

          const sx = Math.max(24, Math.min(376, (TMP_PROJ.x * 0.5 + 0.5) * 400));
          const sy = Math.max(20, Math.min(280, (-TMP_PROJ.y * 0.5 + 0.5) * 300));
          // Point toward whichever side has plenty of room for the full text label
          const placeRight = sx <= 195;
          const ex = placeRight
            ? Math.min(276, sx + 40)
            : Math.max(124, sx - 40);
          let ey = Math.max(24, Math.min(274, sy + (idx === 0 ? -14 : 18)));
          if (Math.abs(ey - prevEy) < 26) {
            ey = prevEy + (ey >= prevEy ? 28 : -28);
            ey = Math.max(24, Math.min(274, ey));
          }
          prevEy = ey;

          const tx = placeRight ? ex + 5 : ex - 5;
          const anchorAttr = placeRight ? 'start' : 'end';
          const lineOpacity = c.role === 'primary' ? opacity : opacity * 0.72;

          html += `
            <g opacity="${lineOpacity.toFixed(2)}">
              <circle cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="2.6" fill="${TERRACOTTA_HEX}" />
              <polyline points="${sx.toFixed(1)},${sy.toFixed(1)} ${ex.toFixed(1)},${ey.toFixed(1)}" fill="none" stroke="${TERRACOTTA_HEX}" stroke-width="1" />
              <text x="${tx.toFixed(1)}" y="${(ey + 3).toFixed(1)}" text-anchor="${anchorAttr}" font-size="9.5" font-weight="500" fill="#f3ede6" stroke="#1c1a17" stroke-width="3" paint-order="stroke" stroke-linejoin="round" font-family="Inter, system-ui, sans-serif">${c.label}</text>
            </g>
          `;
        });
        layer.innerHTML = html;
      };

      let lastPose: Pose3D | null = null;

      const applyPoseToScene = (pose: Pose3D, showErr: boolean, fig: FigureBody) => {
        lastPose = pose;
        const pack = ensureFigureGeometry(fig);

        const prim = pose.primaryMuscles ?? pose.activeMuscles;
        const sec = pose.secondaryMuscles ?? [];
        const load = pose.muscleLoad ?? 0.5;

        // Per-vertex anatomical color fade (#cfc5ba -> #e07b5a) directly inside skin surface!
        applyVertexMuscleTint(pack.torsoVwg, prim, sec, load);
        applyVertexMuscleTint(pack.upperArmVwg, prim, sec, load);
        applyVertexMuscleTint(pack.forearmVwg, prim, sec, load);
        applyVertexMuscleTint(pack.thighVwg, prim, sec, load);
        applyVertexMuscleTint(pack.shinVwg, prim, sec, load);

        // Continuous Torso (pelvis -> chest/shoulders) + Neck + Shorts with explicit basis & twist
        const torsoAxis = norm3(sub3(pose.chest, pose.pelvis));
        const shRight = norm3(sub3(pose.rShoulder, pose.lShoulder));
        const hipRight = norm3(sub3(pose.rHip, pose.lHip));

        // Match head `up` axis cleanly to spine so Handstand & supine poses orient head anatomically
        headMesh.up.set(torsoAxis.x, torsoAxis.y, torsoAxis.z);
        headMesh.position.set(pose.head.x, pose.head.y, pose.head.z);
        headMesh.lookAt(pose.lookAt.x, pose.lookAt.y, pose.lookAt.z);

        const torsoTop = add3(pose.chest, mul3(torsoAxis, 0.08));
        const torsoBot = add3(pose.pelvis, mul3(torsoAxis, -0.05));
        setOrientedLimbTransform(torsoMesh, torsoBot, torsoTop, shRight);
        setOrientedLimbTransform(
          neckMesh,
          add3(pose.chest, mul3(torsoAxis, 0.02)),
          add3(pose.neck, mul3(torsoAxis, 0.055)),
          shRight
        );

        const shortsTop = add3(pose.pelvis, mul3(torsoAxis, 0.04));
        const shortsBot = add3(pose.pelvis, mul3(torsoAxis, -0.10));
        setOrientedLimbTransform(shortsPelvis, shortsBot, shortsTop, hipRight);
        setLimbTransform(shortsCuffL, pose.lHip, lerp3(pose.lHip, pose.lKnee, 0.44), fig === 'female' ? 1.08 : 1);
        setLimbTransform(shortsCuffR, pose.rHip, lerp3(pose.rHip, pose.rKnee, 0.44), fig === 'female' ? 1.08 : 1);

        if (pose.hasKneeBand) {
          const lBand = lerp3(pose.lKnee, pose.lHip, 0.24);
          const rBand = lerp3(pose.rKnee, pose.rHip, 0.24);
          setLimbTransform(miniBandMesh, lBand, rBand);
        } else {
          miniBandMesh.visible = false;
        }

        // Continuous Sculpted Upper Arms (Elbow -> Shoulder+delt cap), Forearms, Wrist Wraps & Closed Fists
        const lDeltTip = add3(pose.lShoulder, mul3(norm3(sub3(pose.lShoulder, pose.lElbow)), 0.045));
        const rDeltTip = add3(pose.rShoulder, mul3(norm3(sub3(pose.rShoulder, pose.rElbow)), 0.045));
        setLimbTransform(lUpperArm, pose.lElbow, lDeltTip);
        setLimbTransform(rUpperArm, pose.rElbow, rDeltTip);

        lElbow.position.set(pose.lElbow.x, pose.lElbow.y, pose.lElbow.z);
        rElbow.position.set(pose.rElbow.x, pose.rElbow.y, pose.rElbow.z);

        setLimbTransform(lForearm, pose.lHand, pose.lElbow);
        setLimbTransform(rForearm, pose.rHand, pose.rElbow);

        setLimbTransform(lWrap, lerp3(pose.lElbow, pose.lHand, 0.74), pose.lHand);
        setLimbTransform(rWrap, lerp3(pose.rElbow, pose.rHand, 0.74), pose.rHand);

        lFist.position.set(pose.lHand.x, pose.lHand.y, pose.lHand.z);
        lFist.quaternion.copy(lForearm.quaternion);
        rFist.position.set(pose.rHand.x, pose.rHand.y, pose.rHand.z);
        rFist.quaternion.copy(rForearm.quaternion);

        // Strong Legs: Quads/Hamstrings Thigh + Knee + Calf Shin + Shoes
        setLimbTransform(lThigh, pose.lKnee, pose.lHip);
        setLimbTransform(rThigh, pose.rKnee, pose.rHip);

        lKnee.position.set(pose.lKnee.x, pose.lKnee.y, pose.lKnee.z);
        rKnee.position.set(pose.rKnee.x, pose.rKnee.y, pose.rKnee.z);

        setLimbTransform(lShin, pose.lAnkle, pose.lKnee);
        setLimbTransform(rShin, pose.rAnkle, pose.rKnee);
        setLimbTransform(lShoe, pose.lAnkle, pose.lToe);
        setLimbTransform(rShoe, pose.rAnkle, pose.rToe);

        // Ground contact shadow projection
        const comX = lerp(pose.pelvis.x, pose.chest.x, 0.45);
        const comZ = lerp(pose.pelvis.z, pose.chest.z, 0.45);
        contactBlob.position.set(comX, 0.003, comZ);

        // Props anchored directly through closed fists
        setPropVisibility(pose.prop);
        if (pose.prop === 'parallettes' && pose.propPos) {
          parallettesGroup.position.set(0, pose.propPos.y, pose.propPos.z);
          parallettesGroup.scale.set(1, Math.max(0.75, pose.propPos.y / 0.18), 1);
        }
        if (pose.prop === 'rings_high' || pose.prop === 'rings_low') {
          const lh = pose.lHand;
          const rh = pose.rHand;
          ringLeft.position.set(lh.x, lh.y - 0.02, lh.z);
          ringRight.position.set(rh.x, rh.y - 0.02, rh.z);
          setLimbTransform(strapLeft, v3(lh.x, lh.y + 0.04, lh.z), v3(lh.x, 2.25, lh.z));
          setLimbTransform(strapRight, v3(rh.x, rh.y + 0.04, rh.z), v3(rh.x, 2.25, rh.z));
        }
        if (pose.prop === 'barbell' || pose.prop === 'bench_barbell') {
          const mid = lerp3(pose.lHand, pose.rHand, 0.5);
          barbellGroup.position.set(mid.x, mid.y, mid.z);
        }
        if (pose.prop === 'dumbbell_single' && pose.propPos) {
          // Goblet Squat: dumbbell upright between both closed palms
          db1.position.set(pose.propPos.x, pose.propPos.y, pose.propPos.z);
          db1.rotation.set(0, 0, Math.PI / 2);
        }
        if (pose.prop === 'dumbbell_pair' || pose.prop === 'bench_dumbbell') {
          // Handle passes directly through closed fist center, oriented cleanly
          db1.position.set(pose.lHand.x, pose.lHand.y, pose.lHand.z);
          db2.position.set(pose.rHand.x, pose.rHand.y, pose.rHand.z);
          if (pose.prop === 'bench_dumbbell') {
            db1.rotation.set(0, 0, 0);
            db2.rotation.set(0, 0, 0);
          } else {
            db1.rotation.set(0, Math.PI / 2, 0);
            db2.rotation.set(0, Math.PI / 2, 0);
          }
        }
        if (pose.prop === 'weighted_plate' && pose.propPos) {
          plateMesh.position.set(pose.propPos.x, pose.propPos.y, pose.propPos.z);
          const dir = norm3(sub3(pose.chest, pose.pelvis));
          plateMesh.quaternion.setFromUnitVectors(UP_VEC, v3(0, dir.z, -dir.y));
        }
        if (
          (pose.prop === 'incline_box_hands' ||
            pose.prop === 'incline_box_feet' ||
            pose.prop === 'incline_box_rear_foot') &&
          pose.propBoxCenter &&
          pose.propBoxSize
        ) {
          boxMesh.position.set(pose.propBoxCenter.x, pose.propBoxCenter.y, pose.propBoxCenter.z);
          boxMesh.scale.set(pose.propBoxSize.x, pose.propBoxSize.y, pose.propBoxSize.z);
        }
        if (pose.prop === 'wall' && pose.propPos) {
          wallGroup.position.set(0, 0, pose.propPos.z);
        }
        if (pose.prop === 'erg' && pose.propPos && pose.propPos2) {
          ergSeat.position.set(0, 0.28, pose.propPos2.z);
          setLimbTransform(ergChain, v3(0, 0.58, 0.62), pose.propPos);
        }

        // Alignment & mistake guides (zero overshoot above skull)
        setGuideLine(guideLine, pose.guide, true);
        setGuideLine(mistakeLine, pose.mistakeGuide, showErr);

        camState.current.lookTarget.lerp(
          new THREE.Vector3(pose.focusTarget.x, pose.focusTarget.y, pose.focusTarget.z),
          0.35
        );
        camState.current.targetDist = pose.focusDist ?? POV_ANGLES[povRef.current].dist;
      };

      const renderScene = () => {
        const w = container.clientWidth || 400;
        const h = container.clientHeight || 300;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);

        const cs = camState.current;
        if (latestProps.current.autoOrbit && !cs.isDragging) {
          cs.targetTheta += 0.0045;
        }
        cs.curTheta = lerp(cs.curTheta, cs.targetTheta, 0.16);
        cs.curPhi = lerp(cs.curPhi, cs.targetPhi, 0.16);
        cs.curDist = lerp(cs.curDist, cs.targetDist, 0.16);

        const sinPhi = Math.sin(cs.curPhi);
        const cx = cs.lookTarget.x + cs.curDist * sinPhi * Math.sin(cs.curTheta);
        const cy = cs.lookTarget.y + cs.curDist * Math.cos(cs.curPhi);
        const cz = cs.lookTarget.z + cs.curDist * sinPhi * Math.cos(cs.curTheta);
        camera.position.set(cx, Math.max(0.2, cy), cz);
        camera.lookAt(cs.lookTarget);

        renderer.render(scene, camera);
        if (lastPose) {
          projectCallouts(lastPose);
        }
      };

      let lastClock = 0;
      const applyClock = (clock: number) => {
        lastClock = clock;
        const { exercise: curEx, kind: curKind, figure: curFig, phases: curPhases, showMistake: curErr } =
          latestProps.current;
        const evalState = evaluateClock(clock, curPhases);
        const pose = computePose3D(curKind, evalState.t, curEx, evalState.cycle01, curFig);
        applyPoseToScene(pose, curErr, curFig);
        renderScene();
      };

      sceneControllerRef.current = {
        applyClock,
        renderNow: () => applyClock(lastClock),
      };

      let camRaf = 0;
      const camLoop = () => {
        const cs = camState.current;
        if (
          latestProps.current.autoOrbit ||
          Math.abs(cs.curTheta - cs.targetTheta) > 0.002 ||
          Math.abs(cs.curPhi - cs.targetPhi) > 0.002 ||
          Math.abs(cs.curDist - cs.targetDist) > 0.002 ||
          cs.isDragging
        ) {
          renderScene();
        }
        camRaf = requestAnimationFrame(camLoop);
      };
      camRaf = requestAnimationFrame(camLoop);

      const ro = new ResizeObserver(() => renderScene());
      ro.observe(container);

      applyClock(0);

      const el = renderer.domElement;
      const onDown = (e: PointerEvent) => {
        camState.current.isDragging = true;
        camState.current.lastX = e.clientX;
        camState.current.lastY = e.clientY;
        el.setPointerCapture(e.pointerId);
      };
      const onMove = (e: PointerEvent) => {
        if (!camState.current.isDragging) return;
        const dx = e.clientX - camState.current.lastX;
        const dy = e.clientY - camState.current.lastY;
        camState.current.lastX = e.clientX;
        camState.current.lastY = e.clientY;
        camState.current.targetTheta -= dx * 0.011;
        camState.current.targetPhi = Math.max(
          0.35,
          Math.min(1.52, camState.current.targetPhi - dy * 0.008)
        );
      };
      const onUp = (e: PointerEvent) => {
        camState.current.isDragging = false;
        if (el.hasPointerCapture(e.pointerId)) {
          el.releasePointerCapture(e.pointerId);
        }
      };
      el.addEventListener('pointerdown', onDown);
      el.addEventListener('pointermove', onMove);
      el.addEventListener('pointerup', onUp);
      el.addEventListener('pointercancel', onUp);

      return () => {
        cancelAnimationFrame(camRaf);
        ro.disconnect();
        el.removeEventListener('pointerdown', onDown);
        el.removeEventListener('pointermove', onMove);
        el.removeEventListener('pointerup', onUp);
        el.removeEventListener('pointercancel', onUp);
        sceneControllerRef.current = null;
        scene.traverse((obj) => {
          if (
            obj instanceof THREE.Mesh ||
            obj instanceof THREE.Line ||
            obj instanceof THREE.LineSegments
          ) {
            obj.geometry?.dispose();
            const m = obj.material;
            if (Array.isArray(m)) m.forEach((x) => x.dispose());
            else m?.dispose();
          }
        });
        Object.values(packs).forEach((p) => {
          p.headGeo.dispose();
          p.torsoVwg.geometry.dispose();
          p.upperArmVwg.geometry.dispose();
          p.forearmVwg.geometry.dispose();
          p.thighVwg.geometry.dispose();
          p.shinVwg.geometry.dispose();
        });
        renderer.dispose();
      };
    }, []);

    useEffect(() => {
      sceneControllerRef.current?.renderNow();
    }, [showMistake, exercise.id, kind, autoOrbit, figure]);

    if (webglError) {
      return (
        <div
          className="flex aspect-[4/3] w-full flex-col items-center justify-center p-6 text-center text-xs text-[#9a928a]"
          style={{ background: '#1c1a17' }}
        >
          <p className="font-medium text-[#f3ede6]">{exercise.name}</p>
          <p className="mt-1">
            Tempo {exercise.tempo} · {exercise.cue}
          </p>
        </div>
      );
    }

    return (
      <div className="relative aspect-[4/3] w-full select-none overflow-hidden bg-[#1c1a17]">
        <div
          ref={containerRef}
          aria-hidden="true"
          className="h-full w-full cursor-grab touch-none active:cursor-grabbing"
        />

        {/* Dynamic Terracotta Leader-Line Muscle Callouts projected directly from 3D anchors */}
        <svg
          viewBox="0 0 400 300"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          <g ref={calloutLayerRef} />
        </svg>

        <div className="pointer-events-none absolute bottom-2 right-3 hidden sm:block">
          <span
            className="rounded-full border px-2 py-0.5 text-[10px]"
            style={{
              backgroundColor: 'rgba(28, 26, 23, 0.72)',
              borderColor: 'rgba(255, 255, 255, 0.1)',
              color: '#9a928a',
            }}
          >
            3D Anatomy · Drag to orbit 360°
          </span>
        </div>
      </div>
    );
  }
);
