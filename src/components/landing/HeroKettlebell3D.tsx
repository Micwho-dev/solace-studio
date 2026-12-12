import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import type { MotionValue } from 'motion/react';
import { HERO_MODEL_CONFIG, HERO_SEQUENCE_CONFIG } from './heroConfig';

interface HeroKettlebell3DProps {
  /** Scrubbed normalized scroll progress [0..1] */
  progress: MotionValue<number>;
  /** Static reduced-motion mode renders a single still frame */
  reducedMotion: boolean;
  /** Optional className for container sizing */
  className?: string;
}

function clamp01(v: number): number {
  return v <= 0 ? 0 : v >= 1 ? 1 : v;
}

function smoothStep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / Math.max(edge1 - edge0, 0.0001));
  return t * t * (3 - 2 * t);
}

/**
 * Procedural cast-iron + terracotta kettlebell sculpture when no external .glb is supplied.
 */
function buildProceduralKettlebell(): THREE.Group {
  const group = new THREE.Group();

  const ironMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#23201d'),
    roughness: 0.42,
    metalness: 0.44,
  });

  const terracottaMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#e07b5a'),
    roughness: 0.34,
    metalness: 0.36,
  });

  const rimBandMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#f2eee7'),
    roughness: 0.55,
    metalness: 0.18,
  });

  // 1. Main bell sphere with slightly flattened studio base
  const bellGeo = new THREE.SphereGeometry(0.68, 40, 32);
  const posAttr = bellGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const y = posAttr.getY(i);
    if (y < -0.52) {
      posAttr.setY(i, -0.52 - (y + 0.52) * 0.15);
    }
  }
  bellGeo.computeVertexNormals();
  const bellMesh = new THREE.Mesh(bellGeo, ironMat);
  bellMesh.position.y = -0.22;
  group.add(bellMesh);

  // 2. Terracotta neck collar connecting bell and handle horns
  const collarGeo = new THREE.CylinderGeometry(0.29, 0.36, 0.14, 32);
  const collarMesh = new THREE.Mesh(collarGeo, terracottaMat);
  collarMesh.position.y = 0.36;
  group.add(collarMesh);

  // 3. Sculpted arched kettlebell handle (TubeGeometry along a smooth catmull-rom horn arch)
  const archCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.34, 0.28, 0),
    new THREE.Vector3(-0.44, 0.62, 0),
    new THREE.Vector3(-0.28, 0.94, 0),
    new THREE.Vector3(0, 1.0, 0),
    new THREE.Vector3(0.28, 0.94, 0),
    new THREE.Vector3(0.44, 0.62, 0),
    new THREE.Vector3(0.34, 0.28, 0),
  ]);
  const handleGeo = new THREE.TubeGeometry(archCurve, 44, 0.095, 20, false);
  const handleMesh = new THREE.Mesh(handleGeo, ironMat);
  group.add(handleMesh);

  // 4. Front & back terracotta crest medallion inlaid on the bell face
  const crestGeo = new THREE.TorusGeometry(0.21, 0.022, 14, 36);
  const frontCrest = new THREE.Mesh(crestGeo, terracottaMat);
  frontCrest.position.set(0, -0.2, 0.64);
  frontCrest.rotation.x = 0.08;
  group.add(frontCrest);

  const innerDotGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.03, 24);
  innerDotGeo.rotateX(Math.PI / 2);
  const innerDot = new THREE.Mesh(innerDotGeo, rimBandMat);
  innerDot.position.set(0, -0.2, 0.65);
  group.add(innerDot);

  // Slightly angle the resting pose so handle & bell catch rim highlights immediately
  group.rotation.y = 0.32;
  return group;
}

function StaticKettlebellFallback() {
  return (
    <svg
      viewBox="0 0 120 132"
      aria-hidden="true"
      className="h-full w-full drop-shadow-[0_14px_24px_rgba(0,0,0,0.4)]"
    >
      <defs>
        <radialGradient id="solace-kb-body" cx="38%" cy="32%" r="65%">
          <stop offset="0%" stopColor="#3c3732" />
          <stop offset="65%" stopColor="#1f1c19" />
          <stop offset="100%" stopColor="#12100e" />
        </radialGradient>
        <linearGradient id="solace-kb-terracotta" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#f09a7d" />
          <stop offset="100%" stopColor="#c4623f" />
        </linearGradient>
      </defs>
      {/* Handle */}
      <path
        d="M36 48 C30 22, 42 10, 60 10 C78 10, 90 22, 84 48"
        fill="none"
        stroke="#2a2623"
        strokeWidth="12"
        strokeLinecap="round"
      />
      <path
        d="M37 46 C32 23, 43 12, 60 12 C75 12, 85 21, 83 40"
        fill="none"
        stroke="rgba(224,123,90,0.45)"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      {/* Terracotta Collar */}
      <rect x="42" y="42" width="36" height="8" rx="4" fill="url(#solace-kb-terracotta)" />
      {/* Bell */}
      <path
        d="M24 84 C24 60, 40 48, 60 48 C80 48, 96 60, 96 84 C96 105, 84 118, 74 121 L46 121 C36 118, 24 105, 24 84 Z"
        fill="url(#solace-kb-body)"
        stroke="rgba(224,123,90,0.35)"
        strokeWidth="1.5"
      />
      {/* Subtle crest ring */}
      <circle
        cx="60"
        cy="86"
        r="13"
        fill="none"
        stroke="url(#solace-kb-terracotta)"
        strokeWidth="2.4"
      />
    </svg>
  );
}

export function HeroKettlebell3D({
  progress,
  reducedMotion,
  className = '',
}: HeroKettlebell3DProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(progress);
  progressRef.current = progress;

  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const container = hostRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const canvas = renderer.domElement;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    canvas.style.pointerEvents = 'none';
    canvas.setAttribute('aria-hidden', 'true');
    container.appendChild(canvas);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglFailed(true);
    };
    canvas.addEventListener('webglcontextlost', handleContextLost, false);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, HERO_MODEL_CONFIG.dprMax));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 30);
    camera.position.set(0, 0.12, 4.15);

    // Three-point warm SOLACE studio lighting
    const hemiLight = new THREE.HemisphereLight('#f2eee7', '#1a1715', 0.95);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#fff6ed', 2.4);
    keyLight.position.set(2.8, 3.6, 4.2);
    scene.add(keyLight);

    const terracottaRim = new THREE.DirectionalLight('#e07b5a', 2.8);
    terracottaRim.position.set(-3.4, 2.2, -2.5);
    scene.add(terracottaRim);

    const warmUnderFill = new THREE.PointLight('#e07b5a', 1.4, 8);
    warmUnderFill.position.set(1.6, -2.2, 2.4);
    scene.add(warmUnderFill);

    const rootPivot = new THREE.Group();
    scene.add(rootPivot);

    let activeModel: THREE.Object3D = buildProceduralKettlebell();
    rootPivot.add(activeModel);

    // Optional external .glb hot-swap loader
    let unmounted = false;
    if (HERO_MODEL_CONFIG.glbPath) {
      const loader = new GLTFLoader();
      loader.load(
        HERO_MODEL_CONFIG.glbPath,
        (gltf) => {
          if (unmounted) return;
          const loaded = gltf.scene;
          const box = new THREE.Box3().setFromObject(loaded);
          const size = new THREE.Vector3();
          const center = new THREE.Vector3();
          box.getSize(size);
          box.getCenter(center);
          const maxAxis = Math.max(size.x, size.y, size.z, 0.001);
          const normScale = 1.75 / maxAxis;
          loaded.scale.setScalar(normScale);
          loaded.position.sub(center.multiplyScalar(normScale));

          rootPivot.remove(activeModel);
          activeModel = loaded;
          rootPivot.add(activeModel);
        },
        undefined,
        () => {
          // Keep procedural kettlebell silently if .glb path fails
        }
      );
    }

    const resize = () => {
      const w = Math.max(container.clientWidth, 40);
      const h = Math.max(container.clientHeight, 40);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    resize();

    const resizeObserver = new ResizeObserver(() => {
      resize();
      if (reducedMotion) renderSingleFrame(0);
    });
    resizeObserver.observe(container);

    // Subtle pointer tilt state
    let targetMouseX = 0;
    let targetMouseY = 0;
    let currentMouseX = 0;
    let currentMouseY = 0;

    const onPointerMove = (e: PointerEvent) => {
      if (reducedMotion) return;
      const nx = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      const ny = (e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1;
      targetMouseX = Math.max(-1, Math.min(1, nx));
      targetMouseY = Math.max(-1, Math.min(1, ny));
    };

    const onPointerLeave = () => {
      targetMouseX = 0;
      targetMouseY = 0;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerleave', onPointerLeave, { passive: true });

    let inViewport = true;
    let tabVisible = !document.hidden;
    let rafId = 0;
    let startTime = performance.now();

    function renderSingleFrame(nowMs: number) {
      const rawP = reducedMotion ? 1 : progressRef.current.get();
      const { modelEnterStart, modelLanded } = HERO_SEQUENCE_CONFIG.phases;
      const enterT = reducedMotion ? 1 : smoothStep(modelEnterStart, modelLanded, rawP);

      // Keep internal mesh at uniform 1.0 scale (outer slot handles 0.6 -> 1.0 so no double-shrinking occurs)
      rootPivot.scale.setScalar(1);

      // Scroll-driven settle rotation + idle State 2 rotation & float
      const elapsedSec = (nowMs - startTime) * 0.001;
      const idleBlend = reducedMotion ? 0 : smoothStep(modelLanded - 0.06, modelLanded + 0.14, rawP);

      currentMouseX += (targetMouseX - currentMouseX) * 0.08;
      currentMouseY += (targetMouseY - currentMouseY) * 0.08;

      const baseYaw = -0.45 + enterT * 0.58;
      const idleYaw = idleBlend * elapsedSec * HERO_MODEL_CONFIG.idleRotateSpeed;
      const floatY =
        idleBlend * Math.sin(elapsedSec * 1.45) * HERO_MODEL_CONFIG.idleFloatAmplitude;

      rootPivot.position.y = -0.04 + floatY;
      rootPivot.rotation.y =
        baseYaw + idleYaw + currentMouseX * HERO_MODEL_CONFIG.mouseTiltRadians;
      rootPivot.rotation.x =
        0.2 - enterT * 0.12 + currentMouseY * (HERO_MODEL_CONFIG.mouseTiltRadians * 0.6);

      renderer.render(scene, camera);
    }

    const loop = (nowMs: number) => {
      if (unmounted || !inViewport || !tabVisible || reducedMotion) {
        rafId = 0;
        return;
      }
      renderSingleFrame(nowMs);
      rafId = window.requestAnimationFrame(loop);
    };

    const syncLoopState = () => {
      if (reducedMotion) {
        renderSingleFrame(performance.now());
        return;
      }
      if (inViewport && tabVisible && !rafId) {
        startTime = performance.now();
        rafId = window.requestAnimationFrame(loop);
      } else if ((!inViewport || !tabVisible) && rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        inViewport = Boolean(entry?.isIntersecting);
        syncLoopState();
      },
      { threshold: 0.01 }
    );
    io.observe(container);

    const onVisibilityChange = () => {
      tabVisible = !document.hidden;
      syncLoopState();
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    // Ensure progress changes trigger render even right after static mount
    const unsubscribeProgress = progress.on('change', () => {
      if (!rafId && inViewport && tabVisible) {
        renderSingleFrame(performance.now());
      }
    });

    renderSingleFrame(performance.now());
    syncLoopState();

    return () => {
      unmounted = true;
      unsubscribeProgress();
      if (rafId) window.cancelAnimationFrame(rafId);
      io.disconnect();
      resizeObserver.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerleave', onPointerLeave);
      canvas.removeEventListener('webglcontextlost', handleContextLost);

      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });
      renderer.dispose();
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    };
  }, [progress, reducedMotion]);

  if (webglFailed) {
    return (
      <div
        className={`pointer-events-none select-none ${className}`}
        aria-hidden="true"
      >
        <StaticKettlebellFallback />
      </div>
    );
  }

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className={`pointer-events-none relative select-none ${className}`}
    />
  );
}
