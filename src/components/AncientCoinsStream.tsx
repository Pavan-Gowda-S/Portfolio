import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { usePerformanceTier } from '../perf/PerformanceProvider';
import { perfRegistry } from '../perf/perfRegistry';
import { useInViewport } from '../perf/useInViewport';
import { sanctumAudio } from '../audio/SanctumAudioEngine';
import { isWebGLAvailable } from '../lib/webgl';

interface CoinParticle {
  // Base parametric position along the diagonal stream (t in 0..1)
  t: number;
  speed: number;
  // Perpendicular ribbon offsets (spread across river width & Z-depth)
  perpOffset: number;
  zBase: number;
  scale: number;
  // Spring-displaced physics offset & velocity in world space
  ox: number;
  oy: number;
  oz: number;
  vx: number;
  vy: number;
  vz: number;
  // Individual tumbling orientation & angular velocity
  rx: number;
  ry: number;
  rz: number;
  vrx: number;
  vry: number;
  vrz: number;
  // Extra spin impulse imparted when disturbed by cursor
  spinBoost: number;
}

/** Create a chamfered octagonal-square 3D ingot geometry matching the Punch-Marked Karshapana coin */
function createSquareIngotGeometry(halfSize: number, thickness: number): THREE.BufferGeometry {
  const s = halfSize;
  const c = s * 0.28; // chamfered corners
  const shape = new THREE.Shape();
  shape.moveTo(-s + c, -s);
  shape.lineTo(s - c, -s);
  shape.lineTo(s, -s + c);
  shape.lineTo(s, s - c);
  shape.lineTo(s - c, s);
  shape.lineTo(-s + c, s);
  shape.lineTo(-s, s - c);
  shape.lineTo(-s, -s + c);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: thickness * 0.22,
    bevelSize: s * 0.045,
    bevelSegments: 2,
  });
  geo.center();

  // Remap front/back cap UVs cleanly to [0..1] so coin-silver.png maps edge-to-edge on BOTH faces!
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  const span = (s + s * 0.045) * 2;
  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i);
    const py = pos.getY(i);
    uv.setXY(i, px / span + 0.5, py / span + 0.5);
  }
  uv.needsUpdate = true;
  return geo;
}

/** Soft volumetric radial golden glow sprite attached to the cursor light */
function createGlowSpriteTexture(): THREE.CanvasTexture {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(255, 224, 138, 0.55)');
  grad.addColorStop(0.28, 'rgba(255, 178, 66, 0.22)');
  grad.addColorStop(0.62, 'rgba(180, 108, 22, 0.06)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Interactive 3D Diagonal River of Ancient Architectural Coins
 * - 320 real thick 3D beveled instanced coins (80 each of Hoysala Gold Lion,
 *   Punch-Marked Silver Karshapana square ingot, Temple Lotus Gold Pagoda,
 *   and Oxidized Bronze Elephant).
 * - Low ambient light on pitch-black #050505 with a warm golden PointLight +
 *   volumetric glow tracking the pointer across `window`.
 * - Radial repulsion wake + damped spring-return physics at locked 60fps.
 */
export function AncientCoinsStream() {
  const hostRef = useRef<HTMLDivElement>(null);
  const perf = usePerformanceTier();
  const isActive = useInViewport(hostRef, { rootMargin: '150px 0px' });
  const isActiveRef = useRef(isActive);
  isActiveRef.current = isActive;

  useEffect(() => {
    const host = hostRef.current;
    if (!host || !isWebGLAvailable()) return;

    const renderer = new THREE.WebGLRenderer({
      antialias: perf.antialias,
      alpha: false,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, perf.maxDpr));
    renderer.setClearColor(0x050505, 1);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.86;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    host.appendChild(renderer.domElement);
    perfRegistry.registerRenderer('about-coins', renderer);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x050505, 0.062);

    // Subtle metallic studio environment reflections (eclipse shadow-until-lit!)
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.06).texture;
    scene.environmentIntensity = 0.09;

    const camera = new THREE.PerspectiveCamera(44, 1, 0.1, 60);
    camera.position.set(0, 0, 12.5);

    // === ECLIPSE SHADOW-UNTIL-LIT LIGHTING (~15-20% base intensity) ===
    const ambient = new THREE.AmbientLight(0x281f14, 0.08);
    scene.add(ambient);

    const faintRim = new THREE.DirectionalLight(0x7d95bc, 0.07);
    faintRim.position.set(-8, 6, 4);
    scene.add(faintRim);

    // Bright cursor-following warm golden PointLight with tight smooth falloff radius
    const cursorLight = new THREE.PointLight(0xffcb66, 54, 8.8, 1.75);
    cursorLight.position.set(0, 0, 2.2);
    scene.add(cursorLight);

    // Secondary soft warm fill near cursor to reveal carved coin relief inside the wake
    const cursorFill = new THREE.PointLight(0xffa438, 16, 6.0, 1.9);
    cursorFill.position.set(0, 0, 3.4);
    scene.add(cursorFill);

    // Subtle golden bank-reflection accent glow at the right edge where the coin river bounces downward
    const bankGlow = new THREE.PointLight(0xffbd55, 4.5, 5.2, 1.8);
    bankGlow.position.set(8.8, -0.3, 1.6);
    scene.add(bankGlow);

    // Subtle volumetric golden halo sprite around the cursor light
    const glowTex = createGlowSpriteTexture();
    const glowSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTex,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        opacity: 0.72,
      })
    );
    glowSprite.scale.set(5.6, 5.6, 1);
    glowSprite.position.set(0, 0, 0.8);
    scene.add(glowSprite);

    // === LOAD ALL 4 HIGH-RES EXTRACTED COIN TEXTURES & NORMAL MAPS ===
    const loader = new THREE.TextureLoader();
    const loadPair = (name: string) => {
      const map = loader.load(`/coins/${name}.png`);
      map.colorSpace = THREE.SRGBColorSpace;
      map.anisotropy = 4;
      const normalMap = loader.load(`/coins/${name}-normal.png`);
      normalMap.anisotropy = 4;
      return { map, normalMap };
    };

    const lionTex = loadPair('coin-lion');
    const silverTex = loadPair('coin-silver');
    const lotusTex = loadPair('coin-lotus');
    const elephantTex = loadPair('coin-elephant');

    // === REAL 3D BEVELED GEOMETRIES ===
    const perTypeCount = perf.tier === 1 ? 80 : perf.tier === 2 ? 48 : 24;
    const roundSegs = Math.max(12, perf.geometrySegments);
    const roundGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.088, roundSegs, 1, false);
    // Align cylinder flat face toward +Z so coins show carvings toward viewer cleanly
    roundGeo.rotateX(Math.PI / 2);

    const squareGeo = createSquareIngotGeometry(0.37, 0.095);

    const makeRoundMaterials = (
      pair: { map: THREE.Texture; normalMap: THREE.Texture },
      rimColor: number,
      metalness: number,
      roughness: number
    ) => {
      const rimMat = new THREE.MeshStandardMaterial({
        color: rimColor,
        metalness,
        roughness: roughness + 0.06,
      });
      const faceMat = new THREE.MeshStandardMaterial({
        map: pair.map,
        normalMap: pair.normalMap,
        normalScale: new THREE.Vector2(1.45, 1.45),
        metalness,
        roughness,
        alphaTest: 0.2,
      });
      // CylinderGeometry groups: [0] side wall, [1] top cap, [2] bottom cap
      return [rimMat, faceMat, faceMat];
    };

    const silverRimMat = new THREE.MeshStandardMaterial({
      color: 0xbac0c8,
      metalness: 0.94,
      roughness: 0.30,
    });
    const silverFaceMat = new THREE.MeshStandardMaterial({
      map: silverTex.map,
      normalMap: silverTex.normalMap,
      normalScale: new THREE.Vector2(1.5, 1.5),
      metalness: 0.92,
      roughness: 0.28,
      alphaTest: 0.2,
    });

    const configs = [
      {
        geo: roundGeo,
        mat: makeRoundMaterials(lionTex, 0xc89632, 0.92, 0.28),
        count: perTypeCount,
      },
      {
        geo: squareGeo,
        // ExtrudeGeometry groups: [0] front/back caps, [1] chamfered sides
        mat: [silverFaceMat, silverRimMat],
        count: perTypeCount,
      },
      {
        geo: roundGeo,
        mat: makeRoundMaterials(lotusTex, 0xd4a442, 0.90, 0.31),
        count: perTypeCount,
      },
      {
        geo: roundGeo,
        mat: makeRoundMaterials(elephantTex, 0x6f5539, 0.85, 0.42),
        count: perTypeCount,
      },
    ];

    const groups: { mesh: THREE.InstancedMesh; particles: CoinParticle[] }[] = [];

    for (const cfg of configs) {
      const mesh = new THREE.InstancedMesh(cfg.geo, cfg.mat, cfg.count);
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      scene.add(mesh);

      const particles: CoinParticle[] = [];
      for (let i = 0; i < cfg.count; i++) {
        // Slightly wider spread so scaled coins breathe cleanly through the open center channel
        const u1 = Math.random() - 0.5;
        const u2 = Math.random() - 0.5;
        const perp = (u1 + u2) * 3.85;
        particles.push({
          t: Math.random(),
          speed: 0.032 + Math.random() * 0.024,
          perpOffset: perp,
          zBase: (Math.random() - 0.5) * 4.8,
          // ~60% of previous live scale so every relief remains sharp & recognizable without overpowering text
          scale: 0.43 + Math.random() * 0.35,
          ox: 0,
          oy: 0,
          oz: 0,
          vx: 0,
          vy: 0,
          vz: 0,
          rx: Math.random() * Math.PI * 2,
          ry: Math.random() * Math.PI * 2,
          rz: Math.random() * Math.PI * 2,
          vrx: (Math.random() - 0.5) * 0.65,
          vry: (Math.random() - 0.5) * 0.65,
          vrz: (Math.random() - 0.5) * 0.42,
          spinBoost: 0,
        });
      }
      groups.push({ mesh, particles });
    }

    // Track viewport dimensions & pointer on `window` so interaction works right over foreground text!
    let hostRect = host.getBoundingClientRect();
    let pointerActive = 0;
    let targetMouseNdc = new THREE.Vector2(0, 0);
    let smoothMouseWorld = new THREE.Vector3(0, 0, 0);
    let lastMouseWorld = new THREE.Vector3(0, 0, 0);
    let pointerVel = new THREE.Vector2(0, 0);

    const raycaster = new THREE.Raycaster();
    const zPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    const hitPoint = new THREE.Vector3();

    const onPointerMove = (e: PointerEvent) => {
      hostRect = host.getBoundingClientRect();
      // Only activate strong wake lighting when cursor is vertically near/inside this section
      const inside =
        e.clientY >= hostRect.top - 120 && e.clientY <= hostRect.bottom + 120;
      pointerActive = inside ? 1 : 0;
      if (!inside) return;

      const nx = ((e.clientX - hostRect.left) / Math.max(1, hostRect.width)) * 2 - 1;
      const ny = -(((e.clientY - hostRect.top) / Math.max(1, hostRect.height)) * 2 - 1);
      targetMouseNdc.set(nx, ny);
    };

    const resize = () => {
      const w = host.clientWidth || window.innerWidth;
      const h = host.clientHeight || window.innerHeight;
      renderer.setSize(w, h, false);
      renderer.domElement.style.width = `${w}px`;
      renderer.domElement.style.height = `${h}px`;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      hostRect = host.getBoundingClientRect();
    };
    resize();

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('resize', resize);

    // Pre-allocated temp objects (zero GC allocations inside 60fps loop!)
    const dummy = new THREE.Object3D();
    let rafId = 0;
    let lastTime = performance.now();

    // Smooth C-Curve spline river sweeping cleanly through the open gap between Left bio & Right timeline columns!
    const riverCurve = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(-1.2, 8.6, -1.0),   // descends softly from center below #morph chakra
        new THREE.Vector3(-0.2, 5.0, 0.3),    // enters upper open channel between columns
        new THREE.Vector3(1.1, 2.2, 0.9),     // densest path right through the open column gap!
        new THREE.Vector3(3.4, 0.2, 0.5),     // drifts gracefully right toward bank edge
        new THREE.Vector3(8.9, -0.7, 0.0),    // banks smoothly off right edge
        new THREE.Vector3(4.2, -2.6, -0.2),   // reflects diagonally down-left into center channel
        new THREE.Vector3(0.6, -5.0, 0.5),    // sweeps back down through open lower gap
        new THREE.Vector3(-1.8, -8.8, -1.0),  // exits seamlessly downward into #projects
      ],
      false,
      'catmullrom',
      0.55
    );
    const pt = new THREE.Vector3();
    const tan = new THREE.Vector3();
    const upVec = new THREE.Vector3(0, 0, 1);
    const perpVec = new THREE.Vector3();

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      if (!isActiveRef.current) {
        perfRegistry.markLoopIdle('about-coins');
        lastTime = now;
        return;
      }
      perfRegistry.markLoopActive('about-coins');
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      // Project pointer cleanly onto world Z=0 plane
      raycaster.setFromCamera(targetMouseNdc, camera);
      if (raycaster.ray.intersectPlane(zPlane, hitPoint)) {
        const lerpF = 1 - Math.exp(-10.5 * dt);
        smoothMouseWorld.lerp(hitPoint, lerpF);
      }

      pointerVel.set(
        (smoothMouseWorld.x - lastMouseWorld.x) / Math.max(0.008, dt),
        (smoothMouseWorld.y - lastMouseWorld.y) / Math.max(0.008, dt)
      );
      lastMouseWorld.copy(smoothMouseWorld);
      const pSpeed = Math.min(18, pointerVel.length());
      if (pointerActive && pSpeed > 2.2) {
        sanctumAudio.playCoinTouch();
      } else if (Math.random() < 0.008) {
        sanctumAudio.playCoinAmbientClink();
      }

      // Move cursor light + soft volumetric halo (dims gently when idle!)
      cursorLight.position.set(smoothMouseWorld.x, smoothMouseWorld.y, 2.15);
      cursorFill.position.set(smoothMouseWorld.x, smoothMouseWorld.y, 3.4);
      glowSprite.position.set(smoothMouseWorld.x, smoothMouseWorld.y, 0.7);
      const targetLightI = pointerActive ? 48 + pSpeed * 2.6 : 12;
      cursorLight.intensity += (targetLightI - cursorLight.intensity) * (1 - Math.exp(-6.5 * dt));
      cursorFill.intensity += ((pointerActive ? 14 : 3.5) - cursorFill.intensity) * (1 - Math.exp(-6.5 * dt));
      glowSprite.material.opacity += ((pointerActive ? 0.72 : 0.14) - glowSprite.material.opacity) * (1 - Math.exp(-6.0 * dt));
      bankGlow.intensity = 7.5 + Math.sin(now * 0.002) * 2.2;

      const springK = 14.5;
      const damping = Math.exp(-4.2 * dt);
      const repulseR = 3.25;
      const repulseR2 = repulseR * repulseR;

      for (const { mesh, particles } of groups) {
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];

          // Advance smoothly along the continuous S-curve (entry -> right-edge bounce -> exit to #projects!)
          p.t = (p.t + p.speed * 0.78 * dt) % 1;
          riverCurve.getPoint(p.t, pt);
          riverCurve.getTangent(p.t, tan);
          // Perpendicular vector in XY plane for natural river width ribbon
          perpVec.crossVectors(tan, upVec).normalize();

          const wave = Math.sin(p.t * Math.PI * 3.0 + p.zBase * 0.5) * 0.35;
          const baseX = pt.x + perpVec.x * (p.perpOffset * 0.72 + wave);
          const baseY = pt.y + perpVec.y * (p.perpOffset * 0.72 + wave);
          const baseZ = pt.z + p.zBase * 0.85;

          const curX = baseX + p.ox;
          const curY = baseY + p.oy;
          const curZ = baseZ + p.oz;

          // Smooth radial repulsion wake around 3D-projected pointer
          if (pointerActive > 0.5) {
            const dx = curX - smoothMouseWorld.x;
            const dy = curY - smoothMouseWorld.y;
            const dz = (curZ - 0) * 0.35;
            const d2 = dx * dx + dy * dy + dz * dz;
            if (d2 < repulseR2 && d2 > 0.0001) {
              const d = Math.sqrt(d2);
              const falloff = 1 - d / repulseR;
              const strength = falloff * falloff * (34 + pSpeed * 1.9) * dt;
              const invD = 1 / d;
              p.vx += dx * invD * strength;
              p.vy += dy * invD * strength;
              p.vz += (dz >= 0 ? 1 : -1) * falloff * 6.5 * dt;
              p.spinBoost = Math.min(4.2, p.spinBoost + falloff * 0.9);
            }
          }

          // Subtle extra tumble spin impulse as coins bank off the right reflective edge (~t=0.52)
          const nearBank = Math.exp(-Math.pow((p.t - 0.52) * 14, 2));
          if (nearBank > 0.1) p.spinBoost = Math.max(p.spinBoost, nearBank * 0.9);

          // Damped spring-return forces pulling scattered coins smoothly back into the river
          p.vx += -p.ox * springK * dt;
          p.vy += -p.oy * springK * dt;
          p.vz += -p.oz * springK * dt;
          p.vx *= damping;
          p.vy *= damping;
          p.vz *= damping;

          p.ox += p.vx * dt;
          p.oy += p.vy * dt;
          p.oz += p.vz * dt;

          // Continuous organic 3-axis tumbling + wake spin boost
          const spinMul = 1 + p.spinBoost;
          p.rx += p.vrx * spinMul * dt;
          p.ry += p.vry * spinMul * dt;
          p.rz += p.vrz * spinMul * dt;
          p.spinBoost *= Math.exp(-2.8 * dt);

          // Smooth scale-in at top entry (#morph handoff) & scale-out at bottom exit (#projects handoff!)
          const entryFade = THREE.MathUtils.smoothstep(p.t, 0.0, 0.10);
          const exitFade = 1 - THREE.MathUtils.smoothstep(p.t, 0.90, 1.0);
          const endScale = p.scale * (0.25 + 0.75 * Math.min(entryFade, exitFade));

          dummy.position.set(baseX + p.ox, baseY + p.oy, baseZ + p.oz);
          dummy.rotation.set(p.rx, p.ry, p.rz);
          dummy.scale.setScalar(endScale);
          dummy.updateMatrix();
          mesh.setMatrixAt(i, dummy.matrix);
        }
        mesh.instanceMatrix.needsUpdate = true;
      }

      renderer.render(scene, camera);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      perfRegistry.markLoopIdle('about-coins');
      perfRegistry.unregisterRenderer('about-coins');
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', resize);
      roundGeo.dispose();
      squareGeo.dispose();
      glowTex.dispose();
      glowSprite.material.dispose();
      pmrem.dispose();
      [lionTex, silverTex, lotusTex, elephantTex].forEach((pair) => {
        pair.map.dispose();
        pair.normalMap.dispose();
      });
      groups.forEach(({ mesh }) => {
        if (Array.isArray(mesh.material)) mesh.material.forEach((m) => m.dispose());
        else mesh.material.dispose();
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === host) host.removeChild(renderer.domElement);
    };
  }, [perf.tier, perf.maxDpr, perf.antialias, perf.geometrySegments]);

  return (
    <div
      ref={hostRef}
      className="pointer-events-none absolute inset-0 h-full w-full overflow-hidden"
      style={{
        maskImage:
          'linear-gradient(to bottom, transparent 0%, black 14%, black 86%, transparent 100%)',
        WebkitMaskImage:
          'linear-gradient(to bottom, transparent 0%, black 14%, black 86%, transparent 100%)',
      }}
      aria-hidden="true"
    />
  );
}
