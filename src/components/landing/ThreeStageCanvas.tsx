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
  norm3,
  sub3,
  v3,
  type CameraPOV,
  type MuscleGroup,
  type PhaseSpec,
  type Pose3D,
  type PropKind,
  type RigKind,
  type V3,
} from './exerciseRig3d';

export interface ThreeStageHandle {
  renderAtClock: (clock: number) => void;
  resetCameraToPov: (pov: CameraPOV) => void;
}

interface ThreeStageCanvasProps {
  exercise: WorkoutExercise;
  kind: RigKind;
  pov: CameraPOV;
  phases: PhaseSpec[];
  showMistake: boolean;
  onClockTick?: never;
  onUserOrbit?: () => void;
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

function setLimbTransform(
  mesh: THREE.Mesh,
  a: V3,
  b: V3,
  radiusScale = 1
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
  mesh.scale.set(radiusScale, length, radiusScale);
}

function setGuideLine(
  line: THREE.Line,
  pts?: [V3, V3],
  visible = true
) {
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
  function ThreeStageCanvas({ exercise, kind, pov, phases, showMistake }, ref) {
    const containerRef = useRef<HTMLDivElement>(null);
    const [badgeText, setBadgeText] = useState('');
    const [webglError, setWebglError] = useState(false);

    // Keep latest props in refs so imperative renders stay synchronized
    const latestProps = useRef({ exercise, kind, phases, showMistake });
    latestProps.current = { exercise, kind, phases, showMistake };

    // Camera spherical orbit state (interpolated smoothly)
    const camState = useRef({
      curTheta: POV_ANGLES[pov].theta,
      curPhi: POV_ANGLES[pov].phi,
      curDist: POV_ANGLES[pov].dist,
      targetTheta: POV_ANGLES[pov].theta,
      targetPhi: POV_ANGLES[pov].phi,
      targetDist: POV_ANGLES[pov].dist,
      lookTarget: new THREE.Vector3(0, 0.72, 0),
      isDragging: false,
      lastX: 0,
      lastY: 0,
      manualOrbit: false,
    });

    const sceneControllerRef = useRef<{
      applyClock: (clock: number) => void;
      renderNow: () => void;
    } | null>(null);

    // Reset target camera smoothly whenever POV button changes
    useEffect(() => {
      const preset = POV_ANGLES[pov];
      camState.current.targetTheta = preset.theta;
      camState.current.targetPhi = preset.phi;
      camState.current.targetDist = preset.dist;
      camState.current.manualOrbit = false;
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
          camState.current.manualOrbit = false;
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
      renderer.toneMappingExposure = 1.08;
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      renderer.domElement.style.display = 'block';
      container.innerHTML = '';
      container.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      scene.background = new THREE.Color('#1c1a17');
      scene.fog = new THREE.Fog('#1c1a17', 4.0, 9.5);

      const camera = new THREE.PerspectiveCamera(36, 4 / 3, 0.1, 25);

      // Studio 3-point lighting + subtle warm terracotta rim light
      const hemi = new THREE.HemisphereLight('#f6efe8', '#2a241e', 0.9);
      scene.add(hemi);

      const keyLight = new THREE.DirectionalLight('#fff4ea', 1.45);
      keyLight.position.set(2.4, 4.2, 2.8);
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

      const rimLight = new THREE.DirectionalLight('#e07b5a', 1.15);
      rimLight.position.set(-2.6, 2.2, -2.0);
      scene.add(rimLight);

      const fillLight = new THREE.DirectionalLight('#d8d0c7', 0.45);
      fillLight.position.set(-2.0, 1.5, 2.5);
      scene.add(fillLight);

      // Matte studio floor + calibration ring + soft shadow disc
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

      const ringGeo = new THREE.RingGeometry(0.95, 0.965, 64);
      ringGeo.rotateX(-Math.PI / 2);
      const ringMat = new THREE.MeshBasicMaterial({
        color: '#ffffff',
        transparent: true,
        opacity: 0.09,
        side: THREE.DoubleSide,
      });
      const floorRing = new THREE.Mesh(ringGeo, ringMat);
      floorRing.position.y = 0.002;
      scene.add(floorRing);

      const innerRingGeo = new THREE.RingGeometry(0.45, 0.46, 48);
      innerRingGeo.rotateX(-Math.PI / 2);
      const innerRing = new THREE.Mesh(innerRingGeo, ringMat);
      innerRing.position.y = 0.002;
      scene.add(innerRing);

      // Center axis crosshair subtle
      const gridMat = new THREE.LineBasicMaterial({
        color: '#ffffff',
        transparent: true,
        opacity: 0.06,
      });
      const axisPts = [
        new THREE.Vector3(-1.1, 0.002, 0),
        new THREE.Vector3(1.1, 0.002, 0),
        new THREE.Vector3(0, 0.002, -1.1),
        new THREE.Vector3(0, 0.002, 1.1),
      ];
      const axisGeo = new THREE.BufferGeometry().setFromPoints(axisPts);
      const axisLines = new THREE.LineSegments(axisGeo, gridMat);
      scene.add(axisLines);

      // Soft contact shadow disc tracking CoM
      const blobGeo = new THREE.CircleGeometry(0.42, 32);
      blobGeo.rotateX(-Math.PI / 2);
      const blobMat = new THREE.MeshBasicMaterial({
        color: '#000000',
        transparent: true,
        opacity: 0.34,
      });
      const contactBlob = new THREE.Mesh(blobGeo, blobMat);
      contactBlob.position.y = 0.003;
      scene.add(contactBlob);

      // Materials for sculpted mannequin & terracotta active muscles
      const bodyMat = new THREE.MeshStandardMaterial({
        color: '#dbd1c7',
        roughness: 0.56,
        metalness: 0.08,
      });
      const jointMat = new THREE.MeshStandardMaterial({
        color: '#cfc4b9',
        roughness: 0.48,
        metalness: 0.12,
      });
      const visorMat = new THREE.MeshStandardMaterial({
        color: '#2c2722',
        roughness: 0.35,
        metalness: 0.4,
      });

      const muscleMat = new THREE.MeshStandardMaterial({
        color: '#e07b5a',
        emissive: new THREE.Color('#e07b5a'),
        emissiveIntensity: 0.55,
        roughness: 0.4,
        metalness: 0.05,
        transparent: true,
        opacity: 0.72,
      });

      const makeLimbMesh = (rTop: number, rBot: number, mat = bodyMat) => {
        const geo = new THREE.CylinderGeometry(rTop, rBot, 1, 18);
        const m = new THREE.Mesh(geo, mat);
        m.castShadow = true;
        m.receiveShadow = true;
        return m;
      };
      const makeJointMesh = (r: number, mat = jointMat) => {
        const geo = new THREE.SphereGeometry(r, 18, 14);
        const m = new THREE.Mesh(geo, mat);
        m.castShadow = true;
        return m;
      };

      const mannequin = new THREE.Group();
      scene.add(mannequin);

      // Head + direction visor
      const headGroup = new THREE.Group();
      const headSphere = new THREE.Mesh(new THREE.SphereGeometry(0.105, 22, 18), bodyMat);
      headSphere.castShadow = true;
      const visor = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.032, 0.05), visorMat);
      visor.position.set(0, 0.015, 0.085);
      headGroup.add(headSphere, visor);
      mannequin.add(headGroup);

      // Torso & joints
      const neckMesh = makeLimbMesh(0.042, 0.048);
      const torsoUpperMesh = makeLimbMesh(0.115, 0.088);
      const torsoLowerMesh = makeLimbMesh(0.088, 0.095);
      const shoulderBar = makeLimbMesh(0.046, 0.046);
      const hipBar = makeLimbMesh(0.052, 0.052);
      const pelvisJoint = makeJointMesh(0.092, bodyMat);
      const chestJoint = makeJointMesh(0.096, bodyMat);

      const lShJoint = makeJointMesh(0.054);
      const rShJoint = makeJointMesh(0.054);
      const lElJoint = makeJointMesh(0.042);
      const rElJoint = makeJointMesh(0.042);
      const lHandJoint = makeJointMesh(0.036, jointMat);
      const rHandJoint = makeJointMesh(0.036, jointMat);

      const lHipJoint = makeJointMesh(0.058);
      const rHipJoint = makeJointMesh(0.058);
      const lKneeJoint = makeJointMesh(0.052);
      const rKneeJoint = makeJointMesh(0.052);
      const lAnkJoint = makeJointMesh(0.038);
      const rAnkJoint = makeJointMesh(0.038);

      const lUpperArm = makeLimbMesh(0.046, 0.038);
      const rUpperArm = makeLimbMesh(0.046, 0.038);
      const lForearm = makeLimbMesh(0.038, 0.029);
      const rForearm = makeLimbMesh(0.038, 0.029);

      const lThigh = makeLimbMesh(0.064, 0.049);
      const rThigh = makeLimbMesh(0.064, 0.049);
      const lShin = makeLimbMesh(0.048, 0.034);
      const rShin = makeLimbMesh(0.048, 0.034);
      const lFoot = makeLimbMesh(0.034, 0.028, visorMat);
      const rFoot = makeLimbMesh(0.034, 0.028, visorMat);

      mannequin.add(
        neckMesh,
        torsoUpperMesh,
        torsoLowerMesh,
        shoulderBar,
        hipBar,
        pelvisJoint,
        chestJoint,
        lShJoint,
        rShJoint,
        lElJoint,
        rElJoint,
        lHandJoint,
        rHandJoint,
        lHipJoint,
        rHipJoint,
        lKneeJoint,
        rKneeJoint,
        lAnkJoint,
        rAnkJoint,
        lUpperArm,
        rUpperArm,
        lForearm,
        rForearm,
        lThigh,
        rThigh,
        lShin,
        rShin,
        lFoot,
        rFoot
      );

      // Glowing Terracotta Muscle Highlight Sleeves
      const muscleGroup = new THREE.Group();
      scene.add(muscleGroup);
      const mQuadsL = makeLimbMesh(0.069, 0.054, muscleMat);
      const mQuadsR = makeLimbMesh(0.069, 0.054, muscleMat);
      const mHamsL = makeLimbMesh(0.067, 0.052, muscleMat);
      const mHamsR = makeLimbMesh(0.067, 0.052, muscleMat);
      const mGlutes = makeJointMesh(0.104, muscleMat);
      const mAbs = makeLimbMesh(0.095, 0.092, muscleMat);
      const mChest = makeLimbMesh(0.122, 0.098, muscleMat);
      const mLats = makeLimbMesh(0.118, 0.088, muscleMat);
      const mDeltL = makeJointMesh(0.064, muscleMat);
      const mDeltR = makeJointMesh(0.064, muscleMat);

      muscleGroup.add(
        mQuadsL,
        mQuadsR,
        mHamsL,
        mHamsR,
        mGlutes,
        mAbs,
        mChest,
        mLats,
        mDeltL,
        mDeltR
      );

      // Equipment Props Group (all pre-built for instant zero-lag switching)
      const propsGroup = new THREE.Group();
      scene.add(propsGroup);

      const darkMetalMat = new THREE.MeshStandardMaterial({
        color: '#342f2a',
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
        color: '#e07b5a',
        roughness: 0.4,
        metalness: 0.25,
      });
      const padMat = new THREE.MeshStandardMaterial({
        color: '#2e2924',
        roughness: 0.85,
        metalness: 0.05,
      });

      // 1. Parallettes pair
      const parallettesGroup = new THREE.Group();
      [-0.24, 0.24].forEach((px) => {
        const rail = new THREE.Mesh(
          new THREE.CylinderGeometry(0.02, 0.02, 0.42, 16),
          woodMat
        );
        rail.rotation.x = Math.PI / 2;
        rail.castShadow = true;
        parallettesGroup.add(rail);
        [-0.16, 0.16].forEach((pz) => {
          const leg = new THREE.Mesh(
            new THREE.CylinderGeometry(0.015, 0.017, 0.17, 12),
            darkMetalMat
          );
          leg.position.set(px, -0.09, pz);
          leg.castShadow = true;
          const foot = new THREE.Mesh(
            new THREE.BoxGeometry(0.13, 0.022, 0.045),
            darkMetalMat
          );
          foot.position.set(px, -0.17, pz);
          foot.receiveShadow = true;
          parallettesGroup.add(leg, foot);
        });
        rail.position.set(px, 0, 0);
      });
      propsGroup.add(parallettesGroup);

      // 2. Pull-up Bar Rig
      const barGroup = new THREE.Group();
      const topBar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.02, 0.02, 1.18, 16),
        chromeMat
      );
      topBar.rotation.z = Math.PI / 2;
      topBar.position.set(0, 2.02, 0);
      topBar.castShadow = true;
      barGroup.add(topBar);
      [-0.56, 0.56].forEach((ux) => {
        const post = new THREE.Mesh(
          new THREE.CylinderGeometry(0.024, 0.024, 2.04, 12),
          darkMetalMat
        );
        post.position.set(ux, 1.02, 0);
        post.castShadow = true;
        const base = new THREE.Mesh(
          new THREE.BoxGeometry(0.14, 0.03, 0.62),
          darkMetalMat
        );
        base.position.set(ux, 0.015, 0);
        barGroup.add(post, base);
      });
      propsGroup.add(barGroup);

      // 3. Gymnastic Rings pair + straps
      const ringsGroup = new THREE.Group();
      const ringLeft = new THREE.Mesh(
        new THREE.TorusGeometry(0.068, 0.014, 14, 28),
        accentMat
      );
      const ringRight = new THREE.Mesh(
        new THREE.TorusGeometry(0.068, 0.014, 14, 28),
        accentMat
      );
      ringLeft.rotation.y = Math.PI / 2;
      ringRight.rotation.y = Math.PI / 2;
      ringLeft.castShadow = true;
      ringRight.castShadow = true;
      const strapLeft = makeLimbMesh(0.008, 0.008, darkMetalMat);
      const strapRight = makeLimbMesh(0.008, 0.008, darkMetalMat);
      ringsGroup.add(ringLeft, ringRight, strapLeft, strapRight);
      propsGroup.add(ringsGroup);

      // 4. Barbell
      const barbellGroup = new THREE.Group();
      const bbShaft = new THREE.Mesh(
        new THREE.CylinderGeometry(0.015, 0.015, 1.46, 16),
        chromeMat
      );
      bbShaft.rotation.z = Math.PI / 2;
      bbShaft.castShadow = true;
      barbellGroup.add(bbShaft);
      [-0.54, 0.54].forEach((bx) => {
        const plate = new THREE.Mesh(
          new THREE.CylinderGeometry(0.16, 0.16, 0.045, 24),
          darkMetalMat
        );
        plate.rotation.z = Math.PI / 2;
        plate.position.set(bx, 0, 0);
        plate.castShadow = true;
        const trim = new THREE.Mesh(
          new THREE.TorusGeometry(0.11, 0.01, 10, 24),
          accentMat
        );
        trim.rotation.y = Math.PI / 2;
        trim.position.set(bx > 0 ? bx + 0.023 : bx - 0.023, 0, 0);
        barbellGroup.add(plate, trim);
      });
      propsGroup.add(barbellGroup);

      // 5. Dumbbells (single + pair)
      const makeDumbbell = () => {
        const g = new THREE.Group();
        const handle = new THREE.Mesh(
          new THREE.CylinderGeometry(0.014, 0.014, 0.22, 12),
          chromeMat
        );
        handle.rotation.z = Math.PI / 2;
        g.add(handle);
        [-0.1, 0.1].forEach((dx) => {
          const bell = new THREE.Mesh(
            new THREE.CylinderGeometry(0.065, 0.065, 0.055, 16),
            darkMetalMat
          );
          bell.rotation.z = Math.PI / 2;
          bell.position.set(dx, 0, 0);
          bell.castShadow = true;
          const stripe = new THREE.Mesh(
            new THREE.CylinderGeometry(0.067, 0.067, 0.012, 16),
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

      // 6. Flat Bench
      const benchGroup = new THREE.Group();
      const benchPad = new THREE.Mesh(
        new THREE.BoxGeometry(0.32, 0.08, 1.15),
        padMat
      );
      benchPad.position.set(0, 0.4, -0.14);
      benchPad.castShadow = true;
      benchPad.receiveShadow = true;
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

      // 7. Weighted Plate (on back for Weighted Push-up)
      const plateMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.14, 0.036, 24),
        accentMat
      );
      plateMesh.castShadow = true;
      propsGroup.add(plateMesh);

      // 8. Incline Plyo Box
      const boxMesh = new THREE.Mesh(
        new THREE.BoxGeometry(1, 1, 1),
        padMat
      );
      boxMesh.castShadow = true;
      boxMesh.receiveShadow = true;
      propsGroup.add(boxMesh);

      // 9. Yoga Mat, Cork Blocks, Yin Bolster, Wall, Erg
      const matMesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.68, 0.018, 1.72),
        padMat
      );
      matMesh.position.set(0, 0.009, -0.1);
      matMesh.receiveShadow = true;
      propsGroup.add(matMesh);

      const blocksGroup = new THREE.Group();
      [-0.21, 0.21].forEach((bx) => {
        const blk = new THREE.Mesh(
          new THREE.BoxGeometry(0.11, 0.13, 0.2),
          woodMat
        );
        blk.position.set(bx, 0.065, 0.48);
        blk.castShadow = true;
        blocksGroup.add(blk);
      });
      propsGroup.add(blocksGroup);

      const bolsterMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.11, 0.54, 18),
        accentMat
      );
      bolsterMesh.rotation.z = Math.PI / 2;
      bolsterMesh.position.set(0, 0.11, 0.1);
      bolsterMesh.castShadow = true;
      propsGroup.add(bolsterMesh);

      const wallMat = new THREE.MeshStandardMaterial({
        color: '#342f2a',
        roughness: 0.8,
        transparent: true,
        opacity: 0.45,
        side: THREE.DoubleSide,
      });
      const wallMesh = new THREE.Mesh(
        new THREE.BoxGeometry(1.3, 2.0, 0.05),
        wallMat
      );
      propsGroup.add(wallMesh);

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
      const ergChain = makeLimbMesh(0.006, 0.006, chromeMat);
      ergGroup.add(ergRail, ergSeat, ergWheel, ergChain);
      propsGroup.add(ergGroup);

      // Alignment Guide & Mistake Guide 3D Dashed Lines
      const guideGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(),
        new THREE.Vector3(),
      ]);
      const guideMat = new THREE.LineDashedMaterial({
        color: '#e07b5a',
        dashSize: 0.05,
        gapSize: 0.035,
        transparent: true,
        opacity: 0.8,
      });
      const guideLine = new THREE.Line(guideGeo, guideMat);
      scene.add(guideLine);

      const mistakeGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(),
        new THREE.Vector3(),
      ]);
      const mistakeMat = new THREE.LineDashedMaterial({
        color: '#f87171',
        dashSize: 0.045,
        gapSize: 0.03,
        transparent: true,
        opacity: 0.9,
      });
      const mistakeLine = new THREE.Line(mistakeGeo, mistakeMat);
      scene.add(mistakeLine);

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
        wallMesh.visible = p === 'wall';
        ergGroup.visible = p === 'erg';
      };

      const applyPoseToScene = (pose: Pose3D, showErr: boolean) => {
        setBadgeText(pose.muscleBadgeText);

        // Head & Visor
        headGroup.position.set(pose.head.x, pose.head.y, pose.head.z);
        headGroup.lookAt(pose.lookAt.x, pose.lookAt.y, pose.lookAt.z);

        const pelvisPos = pose.pelvis;
        const waist = lerp3(pose.pelvis, pose.chest, 0.45);
        setLimbTransform(neckMesh, pose.chest, pose.neck);
        setLimbTransform(torsoLowerMesh, pelvisPos, waist);
        setLimbTransform(torsoUpperMesh, waist, pose.chest);
        setLimbTransform(shoulderBar, pose.lShoulder, pose.rShoulder);
        setLimbTransform(hipBar, pose.lHip, pose.rHip);

        pelvisJoint.position.set(pose.pelvis.x, pose.pelvis.y, pose.pelvis.z);
        chestJoint.position.set(pose.chest.x, pose.chest.y, pose.chest.z);
        lShJoint.position.set(pose.lShoulder.x, pose.lShoulder.y, pose.lShoulder.z);
        rShJoint.position.set(pose.rShoulder.x, pose.rShoulder.y, pose.rShoulder.z);
        lElJoint.position.set(pose.lElbow.x, pose.lElbow.y, pose.lElbow.z);
        rElJoint.position.set(pose.rElbow.x, pose.rElbow.y, pose.rElbow.z);
        lHandJoint.position.set(pose.lHand.x, pose.lHand.y, pose.lHand.z);
        rHandJoint.position.set(pose.rHand.x, pose.rHand.y, pose.rHand.z);
        lHipJoint.position.set(pose.lHip.x, pose.lHip.y, pose.lHip.z);
        rHipJoint.position.set(pose.rHip.x, pose.rHip.y, pose.rHip.z);
        lKneeJoint.position.set(pose.lKnee.x, pose.lKnee.y, pose.lKnee.z);
        rKneeJoint.position.set(pose.rKnee.x, pose.rKnee.y, pose.rKnee.z);
        lAnkJoint.position.set(pose.lAnkle.x, pose.lAnkle.y, pose.lAnkle.z);
        rAnkJoint.position.set(pose.rAnkle.x, pose.rAnkle.y, pose.rAnkle.z);

        setLimbTransform(lUpperArm, pose.lShoulder, pose.lElbow);
        setLimbTransform(rUpperArm, pose.rShoulder, pose.rElbow);
        setLimbTransform(lForearm, pose.lElbow, pose.lHand);
        setLimbTransform(rForearm, pose.rElbow, pose.rHand);

        setLimbTransform(lThigh, pose.lHip, pose.lKnee);
        setLimbTransform(rThigh, pose.rHip, pose.rKnee);
        setLimbTransform(lShin, pose.lKnee, pose.lAnkle);
        setLimbTransform(rShin, pose.rKnee, pose.rAnkle);
        setLimbTransform(lFoot, pose.lAnkle, pose.lToe);
        setLimbTransform(rFoot, pose.rAnkle, pose.rToe);

        // Contact blob follows center of mass projection on floor
        const comX = lerp(pose.pelvis.x, pose.chest.x, 0.45);
        const comZ = lerp(pose.pelvis.z, pose.chest.z, 0.45);
        contactBlob.position.set(comX, 0.003, comZ);

        // Muscle glow overlays
        const has = (m: MuscleGroup) => pose.activeMuscles.includes(m);
        muscleMat.opacity = 0.25 + pose.muscleOpacity * 0.65;
        muscleMat.emissiveIntensity = 0.25 + pose.muscleOpacity * 0.9;

        mQuadsL.visible = has('quads');
        mQuadsR.visible = has('quads');
        if (has('quads')) {
          const qOff = v3(0, 0.012, 0.014);
          setLimbTransform(mQuadsL, add3(lerp3(pose.lHip, pose.lKnee, 0.15), qOff), add3(lerp3(pose.lHip, pose.lKnee, 0.85), qOff));
          setLimbTransform(mQuadsR, add3(lerp3(pose.rHip, pose.rKnee, 0.15), qOff), add3(lerp3(pose.rHip, pose.rKnee, 0.85), qOff));
        }

        mHamsL.visible = has('hamstrings');
        mHamsR.visible = has('hamstrings');
        if (has('hamstrings')) {
          const hOff = v3(0, -0.01, -0.018);
          setLimbTransform(mHamsL, add3(lerp3(pose.lHip, pose.lKnee, 0.15), hOff), add3(lerp3(pose.lHip, pose.lKnee, 0.85), hOff));
          setLimbTransform(mHamsR, add3(lerp3(pose.rHip, pose.rKnee, 0.15), hOff), add3(lerp3(pose.rHip, pose.rKnee, 0.85), hOff));
        }

        mGlutes.visible = has('glutes');
        if (has('glutes')) {
          mGlutes.position.set(pose.pelvis.x, pose.pelvis.y, pose.pelvis.z - 0.025);
        }

        mAbs.visible = has('abs');
        if (has('abs')) {
          setLimbTransform(mAbs, lerp3(pose.pelvis, pose.chest, 0.12), lerp3(pose.pelvis, pose.chest, 0.6));
        }

        mChest.visible = has('chest');
        if (has('chest')) {
          setLimbTransform(mChest, lerp3(pose.pelvis, pose.chest, 0.56), pose.chest);
        }

        mLats.visible = has('lats');
        if (has('lats')) {
          setLimbTransform(mLats, lerp3(pose.pelvis, pose.chest, 0.38), pose.chest);
        }

        mDeltL.visible = has('delts');
        mDeltR.visible = has('delts');
        if (has('delts')) {
          mDeltL.position.set(pose.lShoulder.x, pose.lShoulder.y, pose.lShoulder.z);
          mDeltR.position.set(pose.rShoulder.x, pose.rShoulder.y, pose.rShoulder.z);
        }

        // Dynamic Equipment Positioning
        setPropVisibility(pose.prop);
        if (pose.prop === 'parallettes' && pose.propPos) {
          parallettesGroup.position.set(0, pose.propPos.y, pose.propPos.z);
        }
        if (pose.prop === 'rings_high' || pose.prop === 'rings_low') {
          const lh = pose.lHand;
          const rh = pose.rHand;
          ringLeft.position.set(lh.x, lh.y - 0.03, lh.z);
          ringRight.position.set(rh.x, rh.y - 0.03, rh.z);
          setLimbTransform(strapLeft, v3(lh.x, lh.y + 0.02, lh.z), v3(lh.x, 2.25, lh.z));
          setLimbTransform(strapRight, v3(rh.x, rh.y + 0.02, rh.z), v3(rh.x, 2.25, rh.z));
        }
        if (pose.prop === 'barbell' || pose.prop === 'bench_barbell') {
          const mid = lerp3(pose.lHand, pose.rHand, 0.5);
          barbellGroup.position.set(mid.x, mid.y, mid.z);
        }
        if (pose.prop === 'dumbbell_single' && pose.propPos) {
          db1.position.set(pose.propPos.x, pose.propPos.y, pose.propPos.z);
          db1.rotation.set(0, 0, Math.PI / 2); // vertical goblet
        }
        if (pose.prop === 'dumbbell_pair' || pose.prop === 'bench_dumbbell') {
          db1.position.set(pose.lHand.x, pose.lHand.y, pose.lHand.z);
          db1.rotation.set(0, Math.PI / 2, 0);
          db2.position.set(pose.rHand.x, pose.rHand.y, pose.rHand.z);
          db2.rotation.set(0, Math.PI / 2, 0);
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
          wallMesh.position.set(0, 1.0, pose.propPos.z);
        }
        if (pose.prop === 'erg' && pose.propPos && pose.propPos2) {
          ergSeat.position.set(0, 0.28, pose.propPos2.z);
          setLimbTransform(ergChain, v3(0, 0.58, 0.62), pose.propPos);
        }

        // Alignment Guide & Optional Mistake Overlay
        setGuideLine(guideLine, pose.guide, true);
        setGuideLine(mistakeLine, pose.mistakeGuide, showErr);

        // Smooth focus target
        camState.current.lookTarget.lerp(
          new THREE.Vector3(pose.focusTarget.x, pose.focusTarget.y, pose.focusTarget.z),
          0.18
        );
      };

      const renderScene = () => {
        const w = container.clientWidth || 400;
        const h = container.clientHeight || 300;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);

        const cs = camState.current;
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
      };

      let lastClock = 0;
      const applyClock = (clock: number) => {
        lastClock = clock;
        const { exercise: curEx, kind: curKind, phases: curPhases, showMistake: curErr } =
          latestProps.current;
        const evalState = evaluateClock(clock, curPhases);
        const pose = computePose3D(curKind, evalState.t, curEx, evalState.cycle01);
        applyPoseToScene(pose, curErr);
        renderScene();
      };

      sceneControllerRef.current = {
        applyClock,
        renderNow: () => applyClock(lastClock),
      };

      // Background smooth camera damping loop so dragging/POV transitions remain silky even when paused
      let camRaf = 0;
      const camLoop = () => {
        const cs = camState.current;
        if (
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

      // Resize observer for responsive mobile & full-screen modal sizing
      const ro = new ResizeObserver(() => renderScene());
      ro.observe(container);

      // Initial draw
      applyClock(0);

      // Pointer drag-to-orbit 360°
      const el = renderer.domElement;
      const onDown = (e: PointerEvent) => {
        camState.current.isDragging = true;
        camState.current.manualOrbit = true;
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
          if (obj instanceof THREE.Mesh || obj instanceof THREE.Line || obj instanceof THREE.LineSegments) {
            obj.geometry?.dispose();
            const m = obj.material;
            if (Array.isArray(m)) m.forEach((x) => x.dispose());
            else m?.dispose();
          }
        });
        renderer.dispose();
      };
    }, []);

    // Trigger instant redraw when showMistake / exercise / kind changes even if paused
    useEffect(() => {
      sceneControllerRef.current?.renderNow();
    }, [showMistake, exercise.id, kind]);

    if (webglError) {
      return (
        <div
          className="flex aspect-[4/3] w-full flex-col items-center justify-center p-6 text-center text-xs text-[#9a928a]"
          style={{ background: '#1c1a17' }}
        >
          <p className="font-medium text-[#f3ede6]">{exercise.name}</p>
          <p className="mt-1">Tempo {exercise.tempo} · {exercise.cue}</p>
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

        {/* Subtle 3D Muscle + Orbit HUD */}
        <div className="pointer-events-none absolute inset-x-3 bottom-2.5 flex items-center justify-between gap-2 text-[10px]">
          {badgeText && (
            <span
              className="rounded-full border px-2.5 py-0.5 font-medium"
              style={{
                backgroundColor: 'rgba(28, 26, 23, 0.78)',
                borderColor: 'rgba(224, 123, 90, 0.35)',
                color: '#e07b5a',
              }}
            >
              {badgeText}
            </span>
          )}
          <span
            className="hidden rounded-full border px-2 py-0.5 sm:inline-block"
            style={{
              backgroundColor: 'rgba(28, 26, 23, 0.72)',
              borderColor: 'rgba(255, 255, 255, 0.1)',
              color: '#9a928a',
            }}
          >
            3D Studio · Drag to orbit 360°
          </span>
        </div>
      </div>
    );
  }
);
