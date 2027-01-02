import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { usePerformanceTier } from '../perf/PerformanceProvider';
import { perfRegistry } from '../perf/perfRegistry';
import { useInViewport } from '../perf/useInViewport';
import { sanctumAudio } from '../audio/SanctumAudioEngine';
import { isWebGLAvailable } from '../lib/webgl';
import { DEFAULT_CURSOR_MODE } from '../config/cursorConfig';

gsap.registerPlugin(ScrollTrigger);

const STAGE_LABELS = [
  'STAGE 01 // CHAKRA SEAL',
  'STAGE 02 // X-BRACE UNLOCKING',
  'STAGE 03 // RECESSED DOME',
  'STAGE 04 // LOTUS ARCH OPENING',
  'STAGE 05 // SANCTUARY EMERGING',
  'STAGE 06 // PAVAN · HELLO · GOWDA',
] as const;

const STAGE_KEYS = ['1', '2', '2.5', '3', '3.5', '4'] as const;

/**
 * Create one seamless, solid 3D semicircular stone door half mapped pixel-for-pixel
 * to Pavan's carved Hoysala mandala (`stage1.jpg`).
 * ZERO center seam line — both halves mate completely flush when closed!
 */
function createSeamlessChakraDoorHalf(
  side: -1 | 1,
  size: number,
  depth: number,
  frontMat: THREE.MeshStandardMaterial,
  edgeMat: THREE.MeshStandardMaterial
) {
  const group = new THREE.Group();
  const r = size / 2;
  const segs = 72;
  const startAngle = side === -1 ? Math.PI / 2 : -Math.PI / 2;

  const frontGeo = new THREE.CircleGeometry(r, segs, startAngle, Math.PI);
  const frontMesh = new THREE.Mesh(frontGeo, frontMat);
  frontMesh.position.z = depth / 2;
  group.add(frontMesh);

  const backGeo = new THREE.CircleGeometry(r, segs, startAngle, Math.PI);
  const backMesh = new THREE.Mesh(backGeo, edgeMat);
  backMesh.rotation.y = Math.PI;
  backMesh.position.z = -depth / 2;
  group.add(backMesh);

  const innerWallGeo = new THREE.PlaneGeometry(depth, size);
  const innerWall = new THREE.Mesh(innerWallGeo, edgeMat);
  innerWall.rotation.y = side === -1 ? Math.PI / 2 : -Math.PI / 2;
  group.add(innerWall);

  const outerRimGeo = new THREE.CylinderGeometry(
    r,
    r,
    depth,
    segs,
    1,
    true,
    side === -1 ? Math.PI : 0,
    Math.PI
  );
  outerRimGeo.rotateX(Math.PI / 2);
  const outerRim = new THREE.Mesh(outerRimGeo, edgeMat);
  group.add(outerRim);

  return group;
}

/** Build a circularly masked pair of left/right semicircular halves for any stage texture (ZERO square corners!) */
function buildSplitLayer(size: number, mat: THREE.MeshStandardMaterial, z: number) {
  const group = new THREE.Group();
  group.position.z = z;
  group.visible = false;

  const r = size / 2;
  const segs = 72;
  const lGeo = new THREE.CircleGeometry(r, segs, Math.PI / 2, Math.PI);
  const left = new THREE.Mesh(lGeo, mat);

  const rGeo = new THREE.CircleGeometry(r, segs, -Math.PI / 2, Math.PI);
  const right = new THREE.Mesh(rGeo, mat);

  group.add(left, right);
  return { group, left, right };
}

export function GeometrySplitSection() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const glimpseCanvasRef = useRef<HTMLCanvasElement>(null);
  const perf = usePerformanceTier();
  const isActive = useInViewport(sectionRef, { rootMargin: '150px 0px' });
  const isActiveRef = useRef(isActive);
  isActiveRef.current = isActive;
  const [stageIdx, setStageIdx] = useState(0);
  const [pct, setPct] = useState(0);

  const targetProgressRef = useRef(0);
  const smoothProgressRef = useRef(0);
  const mouseTargetRef = useRef({ x: 0, y: 0 });
  const mouseSmoothRef = useRef({ x: 0, y: 0 });
  const mouseActiveRef = useRef(0);
  const scrollPulseRef = useRef(0);
  const trailRef = useRef<{ x: number; y: number; life: number; vx: number; vy: number }[]>([]);
  const lastPxRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const trigger = ScrollTrigger.create({
      trigger: el,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: (self) => {
        targetProgressRef.current = self.progress;
        scrollPulseRef.current = 1;
      },
    });
    return () => trigger.kill();
  }, []);

  useEffect(() => {
    const host = hostRef.current;
    if (!host || !isWebGLAvailable()) return;

    const renderer = new THREE.WebGLRenderer({
      antialias: perf.antialias,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, perf.maxDpr));
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.16;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    host.appendChild(renderer.domElement);
    perfRegistry.registerRenderer('hoysala-chakra', renderer);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 30);
    camera.position.set(0, 0, 5.4);

    // === EXACT ORIGINAL HOYSALA PILLAR-MATCHED SINGLE-COLOR LIGHTING RIG ===
    const ambient = new THREE.AmbientLight('#4d5563', 1.38);
    scene.add(ambient);

    const keyGraze = new THREE.DirectionalLight('#ffe4b5', 1.05);
    keyGraze.position.set(2.4, 3.0, 4.8);
    scene.add(keyGraze);

    const edgeRim = new THREE.DirectionalLight('#68a6ff', 0.85);
    edgeRim.position.set(-3.4, 1.8, 2.8);
    scene.add(edgeRim);

    const lamp = new THREE.PointLight('#ffbd4a', 5.8, 9.0, 1.35);
    lamp.position.set(0, 0, 2.35);
    scene.add(lamp);

    const accent = new THREE.PointLight('#d2ff00', 0.55, 5.2, 1.5);
    accent.position.set(0, 0, 2.0);
    scene.add(accent);

    // === LOAD ALL 6 EXACT SEQUENTIAL HOYSALA ARCHITECTURE TEXTURES ===
    const loader = new THREE.TextureLoader();
    const loadTex = (url: string) => {
      const t = loader.load(url);
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 4;
      return t;
    };

    const tex1 = loadTex('/mandala/stage1.jpg');
    const tex2 = loadTex('/mandala/stage2.jpg');
    const tex3 = loadTex('/mandala/stage3.jpg');
    const tex4 = loadTex('/mandala/stage4.jpg');
    const tex5 = loadTex('/mandala/stage5.jpg');
    const tex6 = loadTex('/mandala/stage6.jpg');
    const norm1 = loader.load('/mandala/normal1.png');
    const norm6 = loader.load('/mandala/normal6.png');

    const makeMat = (
      map: THREE.Texture,
      normal: THREE.Texture,
      transparent = true,
      color = '#d8dce3',
      nScale = 2.0
    ) =>
      new THREE.MeshStandardMaterial({
        map,
        normalMap: normal,
        normalScale: new THREE.Vector2(nScale, nScale),
        roughness: 0.60,
        metalness: 0.28,
        color,
        transparent,
        opacity: transparent ? 0 : 1,
      });

    const m1 = makeMat(tex1, norm1, false, '#d8dce3', 2.2);
    const edgeMat = new THREE.MeshStandardMaterial({
      color: '#181a1f',
      roughness: 0.88,
      metalness: 0.24,
    });
    const m2 = makeMat(tex2, norm1, true, '#d8dce3', 2.0);
    const m3 = makeMat(tex3, norm1, true, '#d8dce3', 2.0);
    const m4 = makeMat(tex4, norm1, true, '#d8dce3', 2.0);
    const m5 = makeMat(tex5, norm6, true, '#dce0e6', 2.0);
    const m6 = makeMat(tex6, norm6, true, '#e6e8ec', 2.1);

    const root = new THREE.Group();
    scene.add(root);

    // ONE SINGLE SHARED ROTATING RIG: locks ALL 6 stage split seams 100% parallel at every angle!
    const chakraRig = new THREE.Group();
    root.add(chakraRig);

    const DOOR_SIZE = 3.2;
    const DOOR_DEPTH = 0.22;

    // 1) STAGE 6 (Final carved sanctuary, circularly framed with crisp soft edges!)
    const s6Plane = new THREE.Mesh(
      new THREE.CircleGeometry(DOOR_SIZE * 0.505, 80),
      m6
    );
    s6Plane.position.set(0, 0, -0.82);
    s6Plane.visible = false;
    chakraRig.add(s6Plane);

    // 2) STAGES 5, 4, 3, 2 — mounted inside the SAME chakraRig so split seams stay perfectly synchronized!
    const s5 = buildSplitLayer(DOOR_SIZE, m5, -0.64);
    const s4 = buildSplitLayer(DOOR_SIZE, m4, -0.48);
    const s3 = buildSplitLayer(DOOR_SIZE, m3, -0.32);
    const s2 = buildSplitLayer(DOOR_SIZE, m2, -0.16);
    chakraRig.add(s5.group, s4.group, s3.group, s2.group);

    // 3) STAGE 1 — Front seamless unbroken rotating chakra halves (NO center line!)
    const s1Spinner = new THREE.Group();
    s1Spinner.position.z = 0;
    chakraRig.add(s1Spinner);

    const leftDoor = createSeamlessChakraDoorHalf(-1, DOOR_SIZE, DOOR_DEPTH, m1, edgeMat);
    const rightDoor = createSeamlessChakraDoorHalf(1, DOOR_SIZE, DOOR_DEPTH, m1, edgeMat);
    s1Spinner.add(leftDoor, rightDoor);

    const resize = () => {
      const w = host.clientWidth || window.innerWidth;
      const h = host.clientHeight || window.innerHeight;
      renderer.setSize(w, h, false);
      renderer.domElement.style.width = `${w}px`;
      renderer.domElement.style.height = `${h}px`;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();

      // FIT ENTIRE CHAKRA CLEANLY INSIDE THE VIEWPORT (never going off-screen!)
      const vFov = THREE.MathUtils.degToRad(camera.fov);
      const visH = 2 * Math.tan(vFov / 2) * camera.position.z;
      const visW = visH * camera.aspect;
      const target = Math.min(visW * 0.72, visH * 0.76);
      root.userData.baseScale = Math.max(0.55, target / DOOR_SIZE);
    };
    resize();
    window.addEventListener('resize', resize);

    let rafId = 0;
    let lastTime = performance.now();
    let lastStage = -1;
    let lastPct = -1;

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      if (!isActiveRef.current) {
        perfRegistry.markLoopIdle('hoysala-chakra');
        lastTime = now;
        return;
      }
      perfRegistry.markLoopActive('hoysala-chakra');
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const tSec = now * 0.001;

      // Slow, silky, ceremonial scroll damping across all 6 stages
      smoothProgressRef.current += (targetProgressRef.current - smoothProgressRef.current) * (1 - Math.exp(-4.0 * dt));
      const p = Math.max(0, Math.min(1, smoothProgressRef.current));

      const mLerp = 1 - Math.exp(-6.5 * dt);
      mouseSmoothRef.current.x += (mouseTargetRef.current.x - mouseSmoothRef.current.x) * mLerp;
      mouseSmoothRef.current.y += (mouseTargetRef.current.y - mouseSmoothRef.current.y) * mLerp;
      scrollPulseRef.current *= Math.exp(-2.8 * dt);

      // === 100% SYNCHRONIZED ANTI-CLOCKWISE (+Z) 6-STAGE FLOW ===
      // ALL 6 stages share `chakraRig.rotation.z`, rotating monotonically anti-clockwise
      // from 0° -> +360° (2π) by p = 0.88, then locking dead-upright (≡ 0°) for Stage 6!
      // Every split seam stays 100% parallel & aligned with zero scissor-crossing!
      const rigTurn = THREE.MathUtils.smoothstep(p, 0.0, 0.88);
      const rigEase = rigTurn * rigTurn * (3 - 2 * rigTurn);
      const aliveBreath = Math.sin(tSec * 0.25) * 0.012 * (1 - rigTurn);
      chakraRig.rotation.z = rigEase * Math.PI * 2 + aliveBreath;

      // Stage 1 splits cleanly straight outward along the shared rig axis
      const s1Open = THREE.MathUtils.smoothstep(p, 0.14, 0.36);
      const s1E = s1Open * s1Open * (3 - 2 * s1Open);
      const sl1 = s1E * (DOOR_SIZE * 0.88);
      s1Spinner.rotation.z = 0;
      leftDoor.position.set(-sl1, 0, s1E * 0.18);
      leftDoor.rotation.y = -s1E * 0.38;
      rightDoor.position.set(sl1, 0, s1E * 0.18);
      rightDoor.rotation.y = s1E * 0.38;

      const animateSplit = (
        layer: { group: THREE.Group; left: THREE.Mesh; right: THREE.Mesh },
        mat: THREE.MeshStandardMaterial,
        fadeInA: number,
        fadeInB: number,
        openA: number,
        openB: number,
        zBase: number
      ) => {
        const show = p > fadeInA - 0.02 && p < openB + 0.06;
        layer.group.visible = show;
        if (!show) return;
        const fIn = THREE.MathUtils.smoothstep(p, fadeInA, fadeInB);
        const op = THREE.MathUtils.smoothstep(p, openA, openB);
        const opE = op * op * (3 - 2 * op);

        mat.opacity = fIn * (1 - THREE.MathUtils.smoothstep(op, 0.62, 1.0));
        // Locked strictly to chakraRig axis (rotation.z = 0 locally) so seams align seamlessly!
        layer.group.rotation.z = 0;
        layer.group.position.z = zBase + fIn * 0.12 - opE * 0.06;

        const slide = opE * (DOOR_SIZE * 0.62);
        layer.left.position.x = -slide;
        layer.right.position.x = slide;
      };

      animateSplit(s2, m2, 0.10, 0.22, 0.26, 0.44, -0.18);
      animateSplit(s3, m3, 0.26, 0.38, 0.42, 0.60, -0.34);
      animateSplit(s4, m4, 0.42, 0.54, 0.58, 0.76, -0.50);
      animateSplit(s5, m5, 0.58, 0.70, 0.74, 0.90, -0.66);

      // Final Stage 6 architectural reveal locked strictly on the shared rig axis
      const s6In = THREE.MathUtils.smoothstep(p, 0.72, 0.92);
      const s6Ease = s6In * s6In * (3 - 2 * s6In);
      s6Plane.visible = s6In > 0.01;
      if (s6Plane.visible) {
        m6.opacity = s6In;
        s6Plane.rotation.z = 0;
        s6Plane.position.z = -0.82 + s6Ease * 0.74;
        s6Plane.scale.setScalar(0.86 + s6Ease * 0.14);
      }

      // Cool dynamic zoom-in → hold → slight zoom-out breath across the journey
      const zoomWave = Math.sin(p * Math.PI) * 0.12;
      const baseScale = (root.userData.baseScale as number) || 0.85;
      root.scale.setScalar(baseScale * (0.94 + zoomWave));

      // Pure original single-color warm temple-gold lighting on the chakra
      const mx = mouseSmoothRef.current.x;
      const my = mouseSmoothRef.current.y;
      const active = mouseActiveRef.current;

      lamp.position.set(mx * 2.0, my * 1.8, 2.35);
      lamp.intensity =
        5.8 +
        scrollPulseRef.current * 5.2 +
        active * 14.0 +
        Math.sin(tSec * 2.2) * 0.5;
      accent.position.set(mx * 2.0 + 0.3, my * 1.8 + 0.3, 2.0);
      accent.intensity = 0.45 + scrollPulseRef.current * 0.9 + active * 3.8;

      // Crisp localized chromatic RGB edge-glimpse trail (skipped on Tier 3 to save fill-rate!)
      const gc = glimpseCanvasRef.current;
      if (gc && perf.postProcessing !== 'none') {
        const gCtx = gc.getContext('2d');
        const cw = host.clientWidth || window.innerWidth;
        const ch = host.clientHeight || window.innerHeight;
        if (gc.width !== cw || gc.height !== ch) {
          gc.width = cw;
          gc.height = ch;
        }
        if (gCtx) {
          gCtx.clearRect(0, 0, cw, ch);
          const trail = trailRef.current;
          gCtx.globalCompositeOperation = 'lighter';
          for (let i = trail.length - 1; i >= 0; i--) {
            const pt = trail[i];
            pt.life -= dt * 2.3;
            if (pt.life <= 0) {
              trail.splice(i, 1);
              continue;
            }
            const a = pt.life * pt.life * 0.34;
            const r = 42 + (1 - pt.life) * 28;
            // Tight chromatic dispersion trio (offset red/orange, green/lime, cyan)
            const ox = Math.max(-10, Math.min(10, pt.vx * 0.25));
            const oy = Math.max(-10, Math.min(10, pt.vy * 0.25));

            const drawChannel = (x: number, y: number, col: string) => {
              const grad = gCtx.createRadialGradient(x, y, 2, x, y, r);
              grad.addColorStop(0, col);
              grad.addColorStop(1, 'rgba(0,0,0,0)');
              gCtx.fillStyle = grad;
              gCtx.beginPath();
              gCtx.arc(x, y, r, 0, Math.PI * 2);
              gCtx.fill();
            };

            drawChannel(pt.x - ox - 4, pt.y - oy - 2, `rgba(255, 110, 48, ${a})`);
            drawChannel(pt.x, pt.y, `rgba(110, 255, 140, ${a * 0.85})`);
            drawChannel(pt.x + ox + 4, pt.y + oy + 2, `rgba(48, 232, 255, ${a * 0.78})`);

            // Layered restrained prismatic rainbow fluid dispersion + subtle water caustic ring
            if (DEFAULT_CURSOR_MODE === 'prismatic-water') {
              const pHue = (tSec * 52 + i * 24) % 360;
              drawChannel(pt.x + ox * 1.4, pt.y - oy * 0.9, `hsla(${pHue}, 76%, 68%, ${a * 0.55})`);
              drawChannel(pt.x - ox * 0.8, pt.y + oy * 1.2, `hsla(${(pHue + 95) % 360}, 72%, 72%, ${a * 0.42})`);

              const ripR = 26 + (1 - pt.life) * 68;
              gCtx.strokeStyle = `hsla(${(pHue + 180) % 360}, 62%, 78%, ${a * 0.34})`;
              gCtx.lineWidth = 1.05;
              gCtx.beginPath();
              gCtx.arc(pt.x, pt.y, ripR, 0, Math.PI * 2);
              gCtx.stroke();
            }
          }
          gCtx.globalCompositeOperation = 'source-over';
        }
      }

      camera.position.x = mx * 0.22 * mouseActiveRef.current;
      camera.position.y = my * 0.16 * mouseActiveRef.current;
      camera.position.z = 5.4 - Math.sin(p * Math.PI * 0.9) * 0.42;
      camera.lookAt(0, 0, -0.18);

      renderer.render(scene, camera);

      const sIdx = Math.min(5, Math.floor(p * 6));
      const curPct = Math.round(p * 100);

      if (sIdx !== lastStage) {
        lastStage = sIdx;
        setStageIdx(sIdx);
        if (sIdx === 2) sanctumAudio.playVaultUnlock();
        else if (sIdx === 3) sanctumAudio.playLotusApexOpen();
        else if (sIdx === 4 || sIdx === 5) sanctumAudio.playSanctuaryDoorsOpen();
      }
      if (Math.abs(targetProgressRef.current - smoothProgressRef.current) > 0.002) {
        const angVel = ((targetProgressRef.current - smoothProgressRef.current) * 360) / Math.max(0.016, dt);
        sanctumAudio.updateChakraRotation(angVel * 0.25, p * 360);
      }
      if (curPct !== lastPct) {
        lastPct = curPct;
        setPct(curPct);
      }
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      perfRegistry.markLoopIdle('hoysala-chakra');
      perfRegistry.unregisterRenderer('hoysala-chakra');
      window.removeEventListener('resize', resize);
      [tex1, tex2, tex3, tex4, tex5, tex6, norm1, norm6].forEach((t) => t.dispose());
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === host) host.removeChild(renderer.domElement);
    };
  }, [perf.maxDpr, perf.antialias, perf.postProcessing]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    mouseTargetRef.current.x = (px / Math.max(1, rect.width)) * 2 - 1;
    mouseTargetRef.current.y = -((py / Math.max(1, rect.height)) * 2 - 1);
    mouseActiveRef.current = 1;

    const prev = lastPxRef.current;
    const vx = prev ? px - prev.x : 0;
    const vy = prev ? py - prev.y : 0;
    if (!prev || Math.hypot(vx, vy) > 5) {
      const trail = trailRef.current;
      trail.push({ x: px, y: py, life: 1, vx, vy });
      if (trail.length > 18) trail.shift();
      lastPxRef.current = { x: px, y: py };
    }
  };

  const handlePointerLeave = () => {
    mouseActiveRef.current = 0;
    lastPxRef.current = null;
  };

  return (
    <section
      ref={sectionRef}
      id="morph"
      className="relative h-[660vh] w-full bg-[#040508]"
      aria-label="6-stage counter-rotating Hoysala chakra opening continuously with waving Red Panda and highlighted Pavan Gowda reveal"
    >
      <div
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className="sticky top-0 flex h-screen w-full items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_50%_50%,#0e1014_0%,#050609_62%,#040508_100%)]"
      >
        {/* Full-bleed WebGL canvas with soft radial feather blending seamlessly into obsidian */}
        <div
          ref={hostRef}
          className="absolute inset-0 h-full w-full"
          style={{
            maskImage:
              'radial-gradient(circle at 50% 50%, black 44%, rgba(0,0,0,0.82) 64%, rgba(0,0,0,0.22) 82%, transparent 98%)',
            WebkitMaskImage:
              'radial-gradient(circle at 50% 50%, black 44%, rgba(0,0,0,0.82) 64%, rgba(0,0,0,0.22) 82%, transparent 98%)',
          }}
          aria-hidden="true"
        />

        {/* Crisp localized chromatic RGB edge-glimpse overlay (catches ONLY the raised carved ridges under cursor!) */}
        <canvas
          ref={glimpseCanvasRef}
          className="pointer-events-none absolute inset-0 z-10 h-full w-full mix-blend-color-dodge"
          style={{
            maskImage:
              'radial-gradient(circle at 50% 50%, black 42%, rgba(0,0,0,0.65) 62%, transparent 86%)',
            WebkitMaskImage:
              'radial-gradient(circle at 50% 50%, black 42%, rgba(0,0,0,0.65) 62%, transparent 86%)',
          }}
          aria-hidden="true"
        />

        {/* Pure unbroken 3D circular architecture across ALL 6 stages — ZERO overlapping DOM boxes or early HELLO! */}
        {/* Subtle Top Stage Telemetry Label */}
        <div className="pointer-events-none absolute top-22 left-1/2 z-30 -translate-x-1/2 rounded-full border border-[#e8c67d]/30 bg-[#040508]/75 px-4 py-1 text-center font-mono-tech text-[10px] uppercase tracking-[0.26em] text-[#e8c67d] backdrop-blur-sm">
          {STAGE_LABELS[stageIdx]}
        </div>

        {/* Bottom 6-Stage Continuous Progress Bar */}
        <div className="pointer-events-none absolute bottom-6 left-1/2 z-30 flex -translate-x-1/2 flex-col items-center gap-1.5 rounded-full border border-white/10 bg-[#040508]/75 px-5 py-2 backdrop-blur-sm">
          <div className="relative h-[1.5px] w-56 overflow-hidden rounded-full bg-white/15 sm:w-72">
            <div
              className="h-full bg-gradient-to-r from-[#ffbd4a] via-[#d2ff00] to-[#22f3ff]"
              style={{ width: `${pct}%` }}
            />
          </div>
          <div className="flex w-56 justify-between font-mono-tech text-[9px] uppercase tracking-[0.16em] text-[#a59b8a]/85 sm:w-72">
            {STAGE_KEYS.map((k, i) => (
              <span key={k} className={i === stageIdx ? 'text-[#e8c67d] font-bold' : 'opacity-55'}>
                {k}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
