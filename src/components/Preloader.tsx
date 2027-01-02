import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { sanctumAudio } from '../audio/SanctumAudioEngine';
import { isWebGLAvailable } from '../lib/webgl';

interface PreloaderProps {
  onDone: () => void;
}

const STAGES = [
  'initializing shaders',
  'pouring quantum sand',
  'baking portrait cubes',
  'calibrating hand rig',
  'arming spatial stream',
  'ready to launch',
];

const REEL_DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0];

/**
 * Generates a fine granular sand CanvasTexture (albedo + bump) so the sand looks tactile and real.
 */
function createSandTexture(): THREE.CanvasTexture {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#536806';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 6500; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const r = 0.6 + Math.random() * 1.4;
    const shade = Math.random();
    ctx.fillStyle =
      shade > 0.78
        ? 'rgba(182, 214, 24, 0.85)'
        : shade > 0.4
        ? 'rgba(102, 128, 8, 0.85)'
        : 'rgba(42, 56, 4, 0.9)';
    ctx.fillRect(x, y, r, r);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

/**
 * Exact bulb inner radius matching our glass LatheGeometry so sand sits flush against glass!
 */
function bulbRadius(y: number): number {
  const ay = Math.min(1, Math.abs(y) / 1.56);
  return 0.09 + Math.pow(Math.sin(ay * Math.PI * 0.5), 0.72) * 0.82;
}

export function Preloader({ onDone }: PreloaderProps) {
  const [stageIdx, setStageIdx] = useState(0);
  const [exiting, setExiting] = useState(false);
  const hostRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const r0Ref = useRef<HTMLSpanElement>(null);
  const r1Ref = useRef<HTMLSpanElement>(null);
  const r2Ref = useRef<HTMLSpanElement>(null);
  const pctLabelRef = useRef<HTMLSpanElement>(null);
  const doneRef = useRef(false);

  // Smooth 60fps TV-broadcast vertical odometer reel (~3.85s: 2.5 unhurried, luxurious flips!)
  useEffect(() => {
    const start = performance.now();
    const duration = 3850;
    let raf = 0;
    let smoothVal = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const target = t < 1 ? (1 - Math.pow(1 - t, 2.05)) * 100 : 100;
      smoothVal += (target - smoothVal) * 0.22;
      if (t >= 1 && smoothVal > 99.6) smoothVal = 100;

      const clamped = Math.min(100, Math.max(0, smoothVal));
      const intVal = Math.round(clamped);

      const ones = clamped % 10;
      const tensProgress = Math.floor(clamped / 10) % 10;
      const tensCarry = ones > 9 ? ones - 9 : 0;
      const tens = (tensProgress + tensCarry) % 10;

      const hundredsProgress = Math.floor(clamped / 100);
      const hundredsCarry = clamped >= 99 ? clamped - 99 : 0;
      const hundreds = Math.min(1, hundredsProgress === 1 ? 1 : hundredsCarry);

      const stepPct = 100 / REEL_DIGITS.length;
      if (r0Ref.current) r0Ref.current.style.transform = `translate3d(0, -${hundreds * stepPct}%, 0)`;
      if (r1Ref.current) r1Ref.current.style.transform = `translate3d(0, -${tens * stepPct}%, 0)`;
      if (r2Ref.current) r2Ref.current.style.transform = `translate3d(0, -${ones * stepPct}%, 0)`;
      if (barRef.current) barRef.current.style.width = `${clamped}%`;
      if (pctLabelRef.current) pctLabelRef.current.textContent = intVal >= 100 ? 'READY' : 'LOADING';

      const nextStage = Math.min(STAGES.length - 1, Math.floor((clamped / 100) * STAGES.length));
      setStageIdx((prev) => (prev === nextStage ? prev : nextStage));
      if (intVal > 0 && intVal % 20 === 0) {
        sanctumAudio.playLoadingTick(clamped / 100);
      }

      if (clamped < 100) {
        raf = requestAnimationFrame(tick);
      } else if (!doneRef.current) {
        doneRef.current = true;
        sanctumAudio.playLoadingComplete();
        setTimeout(() => {
          setExiting(true);
          setTimeout(onDone, 620);
        }, 320);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [onDone]);

  // Real physical vertical end-over-end flipping 3D hourglass with gravity-synced sand!
  useEffect(() => {
    const host = hostRef.current;
    if (!host || !isWebGLAvailable()) return;

    const scene = new THREE.Scene();
    const w = host.clientWidth || 340;
    const h = host.clientHeight || 390;
    const camera = new THREE.PerspectiveCamera(34, w / h, 0.1, 50);
    camera.position.set(0, 0.25, 7.35);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    host.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;

    const keyLight = new THREE.DirectionalLight('#ffffff', 2.8);
    keyLight.position.set(4, 6, 6);
    scene.add(keyLight);

    const rimCyan = new THREE.DirectionalLight('#38bdf8', 1.9);
    rimCyan.position.set(-5, 2, -4);
    scene.add(rimCyan);

    const sandGlow = new THREE.PointLight('#d2ff00', 8, 8);
    sandGlow.position.set(0, -0.5, 1.5);
    scene.add(sandGlow);

    // Outer subtle Y spin + inner vertical END-OVER-END flip (Z axis 0 -> PI -> 2PI)!
    const stageGroup = new THREE.Group();
    scene.add(stageGroup);

    const flipGroup = new THREE.Group();
    stageGroup.add(flipGroup);

    // Materials
    const darkMetalMat = new THREE.MeshStandardMaterial({
      color: '#202836',
      metalness: 0.94,
      roughness: 0.26,
    });
    const chromeMat = new THREE.MeshStandardMaterial({
      color: '#b6c4d6',
      metalness: 0.98,
      roughness: 0.14,
    });
    const trimLimeMat = new THREE.MeshStandardMaterial({
      color: '#d2ff00',
      emissive: '#a8e600',
      emissiveIntensity: 1.2,
      roughness: 0.25,
    });

    const sandTex = createSandTexture();
    const sandMat = new THREE.MeshStandardMaterial({
      map: sandTex,
      bumpMap: sandTex,
      bumpScale: 0.055,
      color: '#6b8508',
      emissive: '#334400',
      emissiveIntensity: 0.25,
      roughness: 0.96,
      metalness: 0.02,
      side: THREE.DoubleSide,
    });

    const createCap = (yPos: number, isTop: boolean) => {
      const cap = new THREE.Group();
      cap.position.y = yPos;
      cap.add(new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.18, 0.22, 64), darkMetalMat));
      const bevel = new THREE.Mesh(
        new THREE.CylinderGeometry(isTop ? 1.06 : 1.25, isTop ? 1.25 : 1.06, 0.12, 64),
        chromeMat
      );
      bevel.position.y = isTop ? 0.16 : -0.16;
      cap.add(bevel);
      const neonRing = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.015, 14, 72), trimLimeMat);
      neonRing.rotation.x = Math.PI / 2;
      neonRing.position.y = isTop ? -0.11 : 0.11;
      cap.add(neonRing);
      return cap;
    };

    flipGroup.add(createCap(1.66, true));
    flipGroup.add(createCap(-1.66, false));

    // 4 machined chrome vertical rods
    const rodGeo = new THREE.CylinderGeometry(0.036, 0.036, 3.3, 20);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const rod = new THREE.Mesh(rodGeo, chromeMat);
      rod.position.set(Math.cos(a) * 1.04, 0, Math.sin(a) * 1.04);
      flipGroup.add(rod);
    }

    // Outer glass shell (exact bulbRadius profile!)
    const glassPts: THREE.Vector2[] = [];
    for (let i = 0; i <= 48; i++) {
      const y = (i / 48 - 0.5) * 3.12;
      glassPts.push(new THREE.Vector2(bulbRadius(y) + 0.028, y));
    }
    const glassGeo = new THREE.LatheGeometry(glassPts, 72);
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: '#e0f7ff',
      metalness: 0.04,
      roughness: 0.05,
      transmission: 0.88,
      transparent: true,
      opacity: 0.9,
      ior: 1.52,
      thickness: 0.55,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    flipGroup.add(new THREE.Mesh(glassGeo, glassMat));

    // === REAL CONTOURED SAND BEDS (flush against inside glass wall!) ===
    // Rebuilt dynamically in world-space upright orientation so sand ALWAYS sits flat at the bottom
    // and forms a realistic funnel/mound aligned with gravity!
    const buildSandMoundGeo = (level: number, isUpperFunnel: boolean) => {
      // level in [0..1]: height inside a bulb (0..1.35)
      const hMax = 1.28 * Math.max(0.01, level);
      const pts: THREE.Vector2[] = [];
      const steps = 16;

      if (isUpperFunnel) {
        // Upper bulb draining: rests from y=0.06 up to y=0.06 + hMax with a funnel dip in center
        pts.push(new THREE.Vector2(0.02, 0.04));
        for (let i = 0; i <= steps; i++) {
          const y = 0.06 + (i / steps) * hMax;
          pts.push(new THREE.Vector2(Math.max(0.03, bulbRadius(y) - 0.015), y));
        }
        // Funnel top surface sloping inward toward the hole
        const topY = 0.06 + hMax;
        const dipY = Math.max(0.08, topY - 0.24 * Math.min(1, level + 0.15));
        pts.push(new THREE.Vector2(bulbRadius(topY) * 0.48, topY - 0.08));
        pts.push(new THREE.Vector2(0.015, dipY));
      } else {
        // Lower bulb filling: sits on the flat bottom cap y=-1.52 up to y=-1.52 + hMax with a peak mound
        pts.push(new THREE.Vector2(0.0, -1.52));
        for (let i = 0; i <= steps; i++) {
          const y = -1.52 + (i / steps) * hMax;
          pts.push(new THREE.Vector2(Math.max(0.03, bulbRadius(y) - 0.015), y));
        }
        // Natural repose cone peak at center
        const rimY = -1.52 + hMax;
        const peakY = Math.min(-0.18, rimY + 0.28 * Math.min(1, level + 0.15));
        pts.push(new THREE.Vector2(bulbRadius(rimY) * 0.45, (rimY + peakY) * 0.55));
        pts.push(new THREE.Vector2(0.0, peakY));
      }

      return new THREE.LatheGeometry(pts, 40);
    };

    // World-gravity aligned sand container (rotates with Y turntable, NOT upside down during flip)
    const gravitySandGroup = new THREE.Group();
    stageGroup.add(gravitySandGroup);

    const upperSandMesh = new THREE.Mesh(buildSandMoundGeo(0.9, true), sandMat);
    const lowerSandMesh = new THREE.Mesh(buildSandMoundGeo(0.1, false), sandMat);
    gravitySandGroup.add(upperSandMesh, lowerSandMesh);

    // === 850 FINE REALISTIC FALLING SAND GRAINS (strictly falling in world -Y!) ===
    const count = 850;
    const pPos = new Float32Array(count * 3);
    const pCol = new Float32Array(count * 3);
    const pSpeed = new Float32Array(count);
    const pAngle = new Float32Array(count);
    const pRadial = new Float32Array(count);

    const c1 = new THREE.Color('#7a9900');
    const c2 = new THREE.Color('#a8c900');
    const c3 = new THREE.Color('#3f5200');

    for (let i = 0; i < count; i++) {
      const y = -1.4 + Math.random() * 1.48;
      const a = Math.random() * Math.PI * 2;
      const rad = Math.random();
      pPos[i * 3] = Math.cos(a) * 0.025;
      pPos[i * 3 + 1] = y;
      pPos[i * 3 + 2] = Math.sin(a) * 0.025;
      pSpeed[i] = 0.025 + Math.random() * 0.04;
      pAngle[i] = a;
      pRadial[i] = rad;

      const c = i % 3 === 0 ? c2 : i % 5 === 0 ? c3 : c1;
      pCol[i * 3] = c.r;
      pCol[i * 3 + 1] = c.g;
      pCol[i * 3 + 2] = c.b;
    }

    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    pGeo.setAttribute('color', new THREE.BufferAttribute(pCol, 3));
    const pMat = new THREE.PointsMaterial({
      size: 0.03,
      color: '#95b800',
      transparent: true,
      opacity: 0.96,
      blending: THREE.NormalBlending,
      depthWrite: false,
    });
    const sandStream = new THREE.Points(pGeo, pMat);
    gravitySandGroup.add(sandStream);

    const onResize = () => {
      if (!host) return;
      const nw = host.clientWidth || 340;
      const nh = host.clientHeight || 390;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener('resize', onResize);

    const timer = new THREE.Timer();
    timer.connect(document);
    let raf = 0;
    let lastLevelQuant = -1;

    // Weighted, unhurried vertical 180° flips (~2.5 smooth rotations during loading)
    const DRAIN_TIME = 0.92;
    const FLIP_TIME = 0.62;
    const CYCLE = DRAIN_TIME + FLIP_TIME;

    // 5 rich high-contrast jewel/cyber sand palettes (sand bed + emissive + trim + stream!)
    const paletteCycle = [
      new THREE.Color('#6b8508'), // deep olive-lime
      new THREE.Color('#007a94'), // electric cyan-teal
      new THREE.Color('#702ec2'), // royal prism violet
      new THREE.Color('#b84f14'), // molten copper-amber
      new THREE.Color('#1d4ed8'), // deep ice-cobalt
    ];
    const emissiveCycle = [
      new THREE.Color('#334400'),
      new THREE.Color('#003542'),
      new THREE.Color('#33125c'),
      new THREE.Color('#4a1c04'),
      new THREE.Color('#0c2161'),
    ];
    const trimCycle = [
      new THREE.Color('#d2ff00'),
      new THREE.Color('#22f3ff'),
      new THREE.Color('#c084fc'),
      new THREE.Color('#ff8a3d'),
      new THREE.Color('#60a5fa'),
    ];
    const tmpColor = new THREE.Color();

    const animate = () => {
      timer.update();
      const t = Math.max(0, timer.getElapsed());

      // Smooth luxury studio turntable spin + calm float
      stageGroup.rotation.y = t * 0.82;
      stageGroup.position.y = Math.sin(t * 1.55) * 0.05;

      const cycleIndex = Math.floor(t / CYCLE);
      const localT = t % CYCLE;
      const isFlipping = localT > DRAIN_TIME;

      // Continuous flowing jewel-tone blend across sand, stream grains, neon trims & inner glow!
      const colorPhase = (t * 0.48) % paletteCycle.length;
      const colIdx = Math.floor(colorPhase);
      const nextIdx = (colIdx + 1) % paletteCycle.length;
      const blendT = colorPhase - colIdx;
      const smoothBlend = blendT * blendT * (3 - 2 * blendT);

      sandMat.color.copy(paletteCycle[colIdx]).lerp(paletteCycle[nextIdx], smoothBlend);
      sandMat.emissive.copy(emissiveCycle[colIdx]).lerp(emissiveCycle[nextIdx], smoothBlend);
      trimLimeMat.color.copy(trimCycle[colIdx]).lerp(trimCycle[nextIdx], smoothBlend);
      trimLimeMat.emissive.copy(trimCycle[colIdx]).lerp(trimCycle[nextIdx], smoothBlend);
      sandGlow.color.copy(trimCycle[colIdx]).lerp(trimCycle[nextIdx], smoothBlend);
      tmpColor.copy(paletteCycle[colIdx]).lerp(paletteCycle[nextIdx], smoothBlend).multiplyScalar(1.38);
      pMat.color.copy(tmpColor);

      let flipAngle = cycleIndex * Math.PI;
      let drainProgress = 0; // 0 = top full, 1 = bottom full

      if (!isFlipping) {
        drainProgress = localT / DRAIN_TIME;
      } else {
        const ft = (localT - DRAIN_TIME) / FLIP_TIME;
        // Smooth physical ease-in-out 180° end-over-end vertical flip!
        const easeFlip = ft < 0.5 ? 4 * ft * ft * ft : 1 - Math.pow(-2 * ft + 2, 3) / 2;
        flipAngle = cycleIndex * Math.PI + easeFlip * Math.PI;
        // Sand briefly settles flat during the flip
        drainProgress = Math.max(0, 1 - easeFlip);
      }

      flipGroup.rotation.z = flipAngle;

      // Update contoured sand bed geometry smoothly (quantized slightly to keep 60fps silky!)
      const levelQuant = Math.round(drainProgress * 28);
      if (levelQuant !== lastLevelQuant) {
        lastLevelQuant = levelQuant;
        const upperLvl = Math.max(0.02, 0.92 * (1 - drainProgress));
        const lowerLvl = Math.max(0.02, 0.92 * drainProgress);
        upperSandMesh.geometry.dispose();
        lowerSandMesh.geometry.dispose();
        upperSandMesh.geometry = buildSandMoundGeo(upperLvl, true);
        lowerSandMesh.geometry = buildSandMoundGeo(lowerLvl, false);
      }

      // Gravity-synced fine sand stream pouring STRAIGHT DOWN in world space
      const pouring = !isFlipping && drainProgress < 0.97;
      sandStream.visible = pouring || (isFlipping && Math.abs(Math.cos(flipAngle)) > 0.65);

      const posAttr = pGeo.getAttribute('position') as THREE.BufferAttribute;
      const botFloorY = -1.52 + 0.92 * drainProgress * 1.15;

      for (let i = 0; i < count; i++) {
        let py = posAttr.getY(i) - pSpeed[i] * (pouring ? 1.55 : 0.7);
        if (py < botFloorY) {
          py = 0.04 + Math.random() * 0.14;
        }

        // Tight vertical neck thread widening slightly as grains land on mound
        const fallDist = Math.max(0, 0.06 - py);
        const splashSpread = fallDist > 0.9 ? (fallDist - 0.9) * 0.24 : 0.018;
        const r = splashSpread * pRadial[i] + 0.008;
        const a = pAngle[i] + t * 0.9;
        posAttr.setXYZ(i, Math.cos(a) * r, py, Math.sin(a) * r);
      }
      posAttr.needsUpdate = true;

      // Sand bed opacity fades subtly mid-flip while body turns upside down
      const uprightness = Math.abs(Math.cos(flipAngle));
      gravitySandGroup.scale.set(1, 0.85 + uprightness * 0.15, 1);

      sandGlow.intensity = 6 + Math.sin(t * 4) * 1.5;

      renderer.render(scene, camera);
      raf = requestAnimationFrame(animate);
    };

    raf = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(raf);
      timer.dispose();
      window.removeEventListener('resize', onResize);
      envTex.dispose();
      pmrem.dispose();
      sandTex.dispose();
      glassGeo.dispose();
      glassMat.dispose();
      rodGeo.dispose();
      upperSandMesh.geometry.dispose();
      lowerSandMesh.geometry.dispose();
      pGeo.dispose();
      pMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col justify-between bg-[#030406] p-6 md:p-10 transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        exiting ? 'opacity-0 scale-110 pointer-events-none' : 'opacity-100 scale-100'
      }`}
      aria-label="Loading portfolio"
    >
      {/* Top telemetry bar */}
      <div className="flex items-center justify-between font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#8b93a7]">
        <span className="flex items-center gap-2">
          <span className="inline-block h-2 w-2 rounded-full bg-[#d2ff00] animate-pulse" />
          PAVAN.SYS // INIT
        </span>
        <span>BLR · RNSIT</span>
      </div>

      {/* Centered Realistic Flipping 3D Quantum Hourglass */}
      <div className="relative flex flex-col items-center justify-center">
        <div
          ref={hostRef}
          className="relative h-[320px] w-[300px] sm:h-[390px] sm:w-[360px]"
          aria-label="Realistic vertical 3D hourglass flipping end-over-end with gravity-synced sand"
        />

        {/* Thin gradient progress bar */}
        <div className="mt-1 w-64 max-w-[80vw]">
          <div className="h-[2px] w-full overflow-hidden bg-white/10">
            <div
              ref={barRef}
              className="h-full bg-gradient-to-r from-[#22f3ff] via-[#d2ff00] to-[#ff6a2b]"
              style={{ width: '0%' }}
            />
          </div>
          <div className="mt-3 flex items-center justify-between font-mono-tech text-[10px] uppercase tracking-[0.22em] text-[#8b93a7]">
            <span>{STAGES[stageIdx]}...</span>
            <span ref={pctLabelRef} className="text-[#d2ff00]">
              LOADING
            </span>
          </div>
        </div>
      </div>

      {/* Bottom 60fps TV-Broadcast Style Vertical Rolling Odometer */}
      <div className="flex items-end justify-between">
        <div className="flex items-baseline font-display font-bold leading-none tracking-tighter text-white">
          <span className="flex text-6xl sm:text-8xl md:text-9xl tabular-nums">
            <span className="relative inline-block h-[1.12em] w-[0.64em] overflow-hidden">
              <span ref={r0Ref} className="flex flex-col items-center will-change-transform">
                {REEL_DIGITS.map((n, i) => (
                  <span key={i} className="block h-[1.12em] leading-[1.12em]">
                    {n}
                  </span>
                ))}
              </span>
            </span>
            <span className="relative inline-block h-[1.12em] w-[0.64em] overflow-hidden">
              <span ref={r1Ref} className="flex flex-col items-center will-change-transform">
                {REEL_DIGITS.map((n, i) => (
                  <span key={i} className="block h-[1.12em] leading-[1.12em]">
                    {n}
                  </span>
                ))}
              </span>
            </span>
            <span className="relative inline-block h-[1.12em] w-[0.64em] overflow-hidden">
              <span ref={r2Ref} className="flex flex-col items-center will-change-transform">
                {REEL_DIGITS.map((n, i) => (
                  <span key={i} className="block h-[1.12em] leading-[1.12em]">
                    {n}
                  </span>
                ))}
              </span>
            </span>
          </span>
          <span className="ml-1.5 font-mono-tech text-xl text-[#d2ff00] md:text-3xl">%</span>
        </div>
        <div className="hidden text-right font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[#8b93a7] sm:block">
          <div>Developer · Builder · Innovator</div>
          <div className="mt-1 text-white/60">Build useful things. Explore what&apos;s possible.</div>
        </div>
      </div>
    </div>
  );
}
