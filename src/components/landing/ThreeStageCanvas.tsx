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
  createAnatomyMaterials,
  createContouredSegmentGeometry,
  createScaledSphereGeo,
  createSculptedHeadGeometry,
  TERRACOTTA_HEX,
  updateMuscleHighlights,
} from './anatomyMeshBuilder';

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
    { exercise, kind, pov, phases, showMistake, autoOrbit = false },
    ref
  ) {
    const containerRef = useRef<HTMLDivElement>(null);
    const calloutLayerRef = useRef<SVGGElement>(null);
    const [webglError, setWebglError] = useState(false);

    const latestProps = useRef({ exercise, kind, phases, showMistake, autoOrbit });
    latestProps.current = { exercise, kind, phases, showMistake, autoOrbit };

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

      // ---------- Sculpted Muscular Athletic Anatomy Mannequin ----------
      const anatomyMats = createAnatomyMaterials();
      const mannequin = new THREE.Group();
      scene.add(mannequin);

      const castShadows = <T extends THREE.Mesh>(m: T): T => {
        m.castShadow = true;
        m.receiveShadow = true;
        return m;
      };

      // Smooth featureless head (NO black visor/eyes/mouth)
      const headMesh = castShadows(
        new THREE.Mesh(createSculptedHeadGeometry(), anatomyMats.baseSkin)
      );
      mannequin.add(headMesh);

      // Neck with clean trapezius slope
      const neckGeo = createContouredSegmentGeometry([
        { t: 0, rx: 0.072, rz: 0.056 },
        { t: 0.35, rx: 0.052, rz: 0.048 },
        { t: 1, rx: 0.046, rz: 0.046 },
      ]);
      const neckMesh = castShadows(new THREE.Mesh(neckGeo, anatomyMats.baseSkin));

      // Tapered V-torso ribcage & waist + abdominal core
      const torsoUpperGeo = createContouredSegmentGeometry([
        { t: 0, rx: 0.112, rz: 0.088 },
        { t: 0.35, rx: 0.145, rz: 0.105 },
        { t: 0.72, rx: 0.182, rz: 0.116, zOff: -0.004 },
        { t: 0.94, rx: 0.165, rz: 0.095 },
        { t: 1, rx: 0.09, rz: 0.065 },
      ]);
      const torsoUpperMesh = castShadows(
        new THREE.Mesh(torsoUpperGeo, anatomyMats.muscles.lats)
      );

      // Tapered waist / abdomen (lights up for Abs)
      const torsoAbsGeo = createContouredSegmentGeometry([
        { t: 0, rx: 0.118, rz: 0.092 },
        { t: 0.45, rx: 0.108, rz: 0.084 },
        { t: 0.85, rx: 0.118, rz: 0.092 },
        { t: 1, rx: 0.125, rz: 0.094 },
      ]);
      const torsoAbsMesh = castShadows(
        new THREE.Mesh(torsoAbsGeo, anatomyMats.muscles.abs)
      );

      // Sculpted pectoral mounds & abs blocks attached seamlessly to chest frame
      const chestRigGroup = new THREE.Group();
      const pecGeo = createScaledSphereGeo(0.082, 0.058, 0.044);
      const pecL = castShadows(new THREE.Mesh(pecGeo, anatomyMats.muscles.chest));
      const pecR = castShadows(new THREE.Mesh(pecGeo, anatomyMats.muscles.chest));
      pecL.position.set(-0.072, -0.045, 0.072);
      pecL.rotation.set(0.15, -0.18, 0.08);
      pecR.position.set(0.072, -0.045, 0.072);
      pecR.rotation.set(0.15, 0.18, -0.08);
      // Trap bridge domes at clavicle
      const trapGeo = createScaledSphereGeo(0.085, 0.05, 0.058);
      const trapL = castShadows(new THREE.Mesh(trapGeo, anatomyMats.baseSkin));
      const trapR = castShadows(new THREE.Mesh(trapGeo, anatomyMats.baseSkin));
      trapL.position.set(-0.075, 0.015, -0.01);
      trapR.position.set(0.075, 0.015, -0.01);
      chestRigGroup.add(pecL, pecR, trapL, trapR);

      // Defined Ab Wall sculpted relief flush inside torso
      const absBlockGroup = new THREE.Group();
      const abGeo = createScaledSphereGeo(0.036, 0.028, 0.022, 16, 12);
      [-0.034, 0.034].forEach((ax) => {
        [0.06, 0.0, -0.06].forEach((ay) => {
          const ab = castShadows(new THREE.Mesh(abGeo, anatomyMats.muscles.abs));
          ab.position.set(ax, ay, 0.078);
          absBlockGroup.add(ab);
        });
      });

      // Athletic Dark Shorts Pelvis Basin (#2a2622) + Sculpted Glutes
      const shortsPelvisGeo = createContouredSegmentGeometry([
        { t: 0, rx: 0.128, rz: 0.098 },
        { t: 0.55, rx: 0.132, rz: 0.104 },
        { t: 1, rx: 0.118, rz: 0.092 },
      ]);
      const shortsPelvis = castShadows(
        new THREE.Mesh(shortsPelvisGeo, anatomyMats.apparel)
      );
      const gluteGeo = createScaledSphereGeo(0.068, 0.078, 0.064);
      const gluteL = castShadows(new THREE.Mesh(gluteGeo, anatomyMats.muscles.glutes));
      const gluteR = castShadows(new THREE.Mesh(gluteGeo, anatomyMats.muscles.glutes));
      const shortsCuffGeo = createContouredSegmentGeometry([
        { t: 0, rx: 0.08, rz: 0.08 },
        { t: 1, rx: 0.084, rz: 0.084 },
      ]);
      const shortsCuffL = castShadows(
        new THREE.Mesh(shortsCuffGeo, anatomyMats.apparel)
      );
      const shortsCuffR = castShadows(
        new THREE.Mesh(shortsCuffGeo, anatomyMats.apparel)
      );

      // Muscular Rounded 3D Deltoids + Biceps/Triceps Upper Arms + Forearms + Wrist Wraps + Fists
      const deltGeo = createScaledSphereGeo(0.064, 0.076, 0.066);
      const deltL = castShadows(new THREE.Mesh(deltGeo, anatomyMats.muscles.delts));
      const deltR = castShadows(new THREE.Mesh(deltGeo, anatomyMats.muscles.delts));

      const upperArmCoreGeo = createContouredSegmentGeometry([
        { t: 0, rx: 0.044, rz: 0.046 },
        { t: 0.45, rx: 0.052, rz: 0.056 },
        { t: 0.88, rx: 0.048, rz: 0.05 },
        { t: 1, rx: 0.042, rz: 0.042 },
      ]);
      const lUpperArm = castShadows(
        new THREE.Mesh(upperArmCoreGeo, anatomyMats.muscles.triceps)
      );
      const rUpperArm = castShadows(
        new THREE.Mesh(upperArmCoreGeo, anatomyMats.muscles.triceps)
      );
      // Biceps peak integrated smoothly along anterior humerus
      const bicepGeo = createScaledSphereGeo(0.044, 0.078, 0.048);
      const lBicep = castShadows(new THREE.Mesh(bicepGeo, anatomyMats.muscles.biceps));
      const rBicep = castShadows(new THREE.Mesh(bicepGeo, anatomyMats.muscles.biceps));

      const elbowGeo = createScaledSphereGeo(0.042, 0.042, 0.042);
      const lElbow = castShadows(new THREE.Mesh(elbowGeo, anatomyMats.baseSkin));
      const rElbow = castShadows(new THREE.Mesh(elbowGeo, anatomyMats.baseSkin));

      // Strong tapered forearm + dark athletic wrist wrap
      const forearmGeo = createContouredSegmentGeometry([
        { t: 0, rx: 0.043, rz: 0.043 },
        { t: 0.34, rx: 0.05, rz: 0.048 },
        { t: 0.78, rx: 0.036, rz: 0.033 },
        { t: 1, rx: 0.032, rz: 0.028 },
      ]);
      const lForearm = castShadows(new THREE.Mesh(forearmGeo, anatomyMats.baseSkin));
      const rForearm = castShadows(new THREE.Mesh(forearmGeo, anatomyMats.baseSkin));

      const wrapGeo = createContouredSegmentGeometry([
        { t: 0, rx: 0.036, rz: 0.032 },
        { t: 1, rx: 0.034, rz: 0.03 },
      ]);
      const lWrap = castShadows(new THREE.Mesh(wrapGeo, anatomyMats.apparel));
      const rWrap = castShadows(new THREE.Mesh(wrapGeo, anatomyMats.apparel));

      // Closed Athletic Fists (grips bar/dumbbell straight through palm center!)
      const makeFist = () => {
        const fg = new THREE.Group();
        const palm = castShadows(
          new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.068, 0.052), anatomyMats.baseSkin)
        );
        const fingers = castShadows(
          new THREE.Mesh(createScaledSphereGeo(0.032, 0.034, 0.034), anatomyMats.baseSkin)
        );
        fingers.position.set(0, -0.015, 0.016);
        fg.add(palm, fingers);
        return fg;
      };
      const lFist = makeFist();
      const rFist = makeFist();

      // Muscular Legs: Quads (anterior sweep) + Hamstrings (posterior belly) + Calves + Minimalist Dark Shoes
      const thighGeo = createContouredSegmentGeometry([
        { t: 0, rx: 0.058, rz: 0.056 },
        { t: 0.32, rx: 0.074, rz: 0.072, zOff: 0.01 },
        { t: 0.68, rx: 0.084, rz: 0.082, zOff: 0.008 },
        { t: 1, rx: 0.08, rz: 0.078 },
      ]);
      const lThigh = castShadows(new THREE.Mesh(thighGeo, anatomyMats.muscles.quads));
      const rThigh = castShadows(new THREE.Mesh(thighGeo, anatomyMats.muscles.quads));

      // Posterior hamstring contour nested flush inside rear of thigh (no floating plane!)
      const hamGeo = createScaledSphereGeo(0.064, 0.145, 0.056);
      const lHam = castShadows(new THREE.Mesh(hamGeo, anatomyMats.muscles.hamstrings));
      const rHam = castShadows(new THREE.Mesh(hamGeo, anatomyMats.muscles.hamstrings));

      const kneeGeo = createScaledSphereGeo(0.055, 0.055, 0.056);
      const lKnee = castShadows(new THREE.Mesh(kneeGeo, anatomyMats.baseSkin));
      const rKnee = castShadows(new THREE.Mesh(kneeGeo, anatomyMats.baseSkin));

      // Strong calves (tapered gastrocnemius silhouette)
      const shinGeo = createContouredSegmentGeometry([
        { t: 0, rx: 0.038, rz: 0.04 },
        { t: 0.38, rx: 0.044, rz: 0.048, zOff: -0.006 },
        { t: 0.68, rx: 0.056, rz: 0.062, zOff: -0.012 },
        { t: 1, rx: 0.05, rz: 0.052 },
      ]);
      const lShin = castShadows(new THREE.Mesh(shinGeo, anatomyMats.muscles.calves));
      const rShin = castShadows(new THREE.Mesh(shinGeo, anatomyMats.muscles.calves));

      const shoeGeo = createContouredSegmentGeometry([
        { t: 0, rx: 0.042, rz: 0.032 },
        { t: 0.55, rx: 0.048, rz: 0.042 },
        { t: 1, rx: 0.042, rz: 0.045 },
      ]);
      const lShoe = castShadows(new THREE.Mesh(shoeGeo, anatomyMats.apparel));
      const rShoe = castShadows(new THREE.Mesh(shoeGeo, anatomyMats.apparel));

      mannequin.add(
        neckMesh,
        torsoUpperMesh,
        torsoAbsMesh,
        chestRigGroup,
        absBlockGroup,
        shortsPelvis,
        gluteL,
        gluteR,
        shortsCuffL,
        shortsCuffR,
        deltL,
        deltR,
        lUpperArm,
        rUpperArm,
        lBicep,
        rBicep,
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
        lHam,
        rHam,
        lKnee,
        rKnee,
        lShin,
        rShin,
        lShoe,
        rShoe
      );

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

      const wallMesh = new THREE.Mesh(
        new THREE.BoxGeometry(1.3, 2.0, 0.05),
        new THREE.MeshStandardMaterial({
          color: '#322d28',
          roughness: 0.85,
          transparent: true,
          opacity: 0.45,
          side: THREE.DoubleSide,
        })
      );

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
        wallMesh,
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
        wallMesh.visible = p === 'wall';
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
              <text x="${tx.toFixed(1)}" y="${(ey + 3).toFixed(1)}" text-anchor="${anchorAttr}" font-size="9.5" font-weight="500" fill="#f3ede6" font-family="Inter, system-ui, sans-serif">${c.label}</text>
            </g>
          `;
        });
        layer.innerHTML = html;
      };

      let lastPose: Pose3D | null = null;

      const applyPoseToScene = (pose: Pose3D, showErr: boolean) => {
        lastPose = pose;

        // In-mesh muscle color lerp (#cfc5ba -> #e07b5a)
        updateMuscleHighlights(
          anatomyMats,
          pose.primaryMuscles ?? pose.activeMuscles,
          pose.secondaryMuscles ?? [],
          pose.muscleLoad ?? 0.5
        );

        // Head (featureless sculpted face pointing toward lookAt)
        headMesh.position.set(pose.head.x, pose.head.y, pose.head.z);
        headMesh.lookAt(pose.lookAt.x, pose.lookAt.y, pose.lookAt.z);

        // Torso & Spine (3 continuous sculpted segments)
        const waist = lerp3(pose.pelvis, pose.chest, 0.44);
        const pelvBase = lerp3(pose.pelvis, waist, 0.25);
        setLimbTransform(neckMesh, add3(pose.chest, mul3(norm3(sub3(pose.chest, pose.pelvis)), -0.02)), pose.neck);
        setLimbTransform(torsoUpperMesh, waist, pose.chest);
        setLimbTransform(torsoAbsMesh, pose.pelvis, waist);
        setLimbTransform(shortsPelvis, add3(pose.pelvis, v3(0, -0.03, 0)), pelvBase);

        // Attach pectoral group & abs relief seamlessly to chest/waist transform
        setLimbTransform(chestRigGroup, waist, pose.chest);
        chestRigGroup.position.set(pose.chest.x, pose.chest.y, pose.chest.z);
        chestRigGroup.scale.set(1, 1, 1);

        const abCenter = lerp3(pose.pelvis, pose.chest, 0.36);
        setLimbTransform(absBlockGroup, pose.pelvis, waist);
        absBlockGroup.position.set(abCenter.x, abCenter.y, abCenter.z);
        absBlockGroup.scale.set(1, 1, 1);

        // Glutes inside pelvic shorts back contour
        const backVec = norm3(
          new THREE.Vector3(0, 0, -1)
            .applyQuaternion(torsoUpperMesh.quaternion)
        );
        const gluteBase = add3(pose.pelvis, v3(backVec.x * 0.04, backVec.y * 0.04 - 0.01, backVec.z * 0.04));
        gluteL.position.set(gluteBase.x - 0.058, gluteBase.y, gluteBase.z);
        gluteR.position.set(gluteBase.x + 0.058, gluteBase.y, gluteBase.z);

        // Athletic shorts cuffs around upper thighs
        setLimbTransform(shortsCuffL, pose.lHip, lerp3(pose.lHip, pose.lKnee, 0.42));
        setLimbTransform(shortsCuffR, pose.rHip, lerp3(pose.rHip, pose.rKnee, 0.42));

        // Deltoids, Upper Arms, Biceps, Forearms, Wrist Wraps & Closed Fists
        deltL.position.set(pose.lShoulder.x, pose.lShoulder.y, pose.lShoulder.z);
        deltR.position.set(pose.rShoulder.x, pose.rShoulder.y, pose.rShoulder.z);
        setLimbTransform(lUpperArm, pose.lShoulder, pose.lElbow);
        setLimbTransform(rUpperArm, pose.rShoulder, pose.rElbow);

        setLimbTransform(lBicep, lerp3(pose.lShoulder, pose.lElbow, 0.25), lerp3(pose.lShoulder, pose.lElbow, 0.8));
        lBicep.scale.set(1, 1, 1);
        setLimbTransform(rBicep, lerp3(pose.rShoulder, pose.rElbow, 0.25), lerp3(pose.rShoulder, pose.rElbow, 0.8));
        rBicep.scale.set(1, 1, 1);

        lElbow.position.set(pose.lElbow.x, pose.lElbow.y, pose.lElbow.z);
        rElbow.position.set(pose.rElbow.x, pose.rElbow.y, pose.rElbow.z);

        setLimbTransform(lForearm, pose.lElbow, pose.lHand);
        setLimbTransform(rForearm, pose.rElbow, pose.rHand);

        // Wrist wraps near distal forearm
        setLimbTransform(lWrap, lerp3(pose.lElbow, pose.lHand, 0.72), pose.lHand);
        setLimbTransform(rWrap, lerp3(pose.rElbow, pose.rHand, 0.72), pose.rHand);

        // Closed Fists aligned cleanly along forearm direction
        lFist.position.set(pose.lHand.x, pose.lHand.y, pose.lHand.z);
        lFist.quaternion.copy(lForearm.quaternion);
        rFist.position.set(pose.rHand.x, pose.rHand.y, pose.rHand.z);
        rFist.quaternion.copy(rForearm.quaternion);

        // Thighs, Hamstrings, Knees, Shins/Calves, Shoes
        setLimbTransform(lThigh, pose.lKnee, pose.lHip);
        setLimbTransform(rThigh, pose.rKnee, pose.rHip);
        setLimbTransform(lHam, lerp3(pose.lKnee, pose.lHip, 0.2), lerp3(pose.lKnee, pose.lHip, 0.85));
        lHam.position.addScaledVector(
          new THREE.Vector3(0, 0, -0.022).applyQuaternion(lThigh.quaternion),
          1
        );
        lHam.scale.set(1, 1, 1);
        setLimbTransform(rHam, lerp3(pose.rKnee, pose.rHip, 0.2), lerp3(pose.rKnee, pose.rHip, 0.85));
        rHam.position.addScaledVector(
          new THREE.Vector3(0, 0, -0.022).applyQuaternion(rThigh.quaternion),
          1
        );
        rHam.scale.set(1, 1, 1);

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
          wallMesh.position.set(0, 1.0, pose.propPos.z);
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
        renderer.dispose();
      };
    }, []);

    useEffect(() => {
      sceneControllerRef.current?.renderNow();
    }, [showMistake, exercise.id, kind, autoOrbit]);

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
