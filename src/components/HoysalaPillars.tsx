import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { usePerformanceTier } from '../perf/PerformanceProvider';
import { perfRegistry } from '../perf/perfRegistry';

function CarvedPillarSide({ side }: { side: 'left' | 'right' }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const perf = usePerformanceTier();

  useEffect(() => {
    const host = hostRef.current;
    if (!host || perf.isMobileViewport) return;

    const scene = new THREE.Scene();
    const w = host.clientWidth || 104;
    const h = host.clientHeight || window.innerHeight;

    const camera = new THREE.PerspectiveCamera(28, w / h, 0.1, 50);
    camera.position.set(0, 0, 14.2);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: perf.antialias,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, perf.maxDpr));
    renderer.setSize(w, h);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    host.appendChild(renderer.domElement);
    const id = `hoysala-pillar-${side}`;
    perfRegistry.registerRenderer(id, renderer);

    const loader = new THREE.TextureLoader();
    const colorMap = loader.load('/hoysala-pillar.jpg');
    colorMap.colorSpace = THREE.SRGBColorSpace;
    colorMap.wrapS = THREE.RepeatWrapping;
    colorMap.wrapT = THREE.RepeatWrapping;
    // Wrap 3x around cylinder so every viewing angle shows crisp full carvings!
    colorMap.repeat.set(3, 1.45);
    colorMap.anisotropy = 4;

    const normalMap = loader.load('/hoysala-normal.png');
    normalMap.wrapS = THREE.RepeatWrapping;
    normalMap.wrapT = THREE.RepeatWrapping;
    normalMap.repeat.set(3, 1.45);

    // Tall 3D cylindrical temple pillar wrapping Pavan's EXACT uploaded Hoysala carving!
    const geo = new THREE.CylinderGeometry(0.95, 0.95, 9.6, perf.geometrySegments, 1, true);
    const mat = new THREE.MeshStandardMaterial({
      map: colorMap,
      normalMap,
      normalScale: new THREE.Vector2(2.2, 2.2),
      roughness: 0.62,
      metalness: 0.28,
      color: '#cfd4dc',
    });

    const pillar = new THREE.Mesh(geo, mat);
    scene.add(pillar);

    // Calm resting ambient + soft grazing key (stays visible yet subtle while reading!)
    const ambient = new THREE.AmbientLight('#464d59', 1.28);
    scene.add(ambient);

    const keyGraze = new THREE.DirectionalLight('#ffe4b5', 0.92);
    keyGraze.position.set(side === 'left' ? 3 : -3, 3.5, 4.5);
    scene.add(keyGraze);

    // Soft side rim separating stone edge gracefully from obsidian background
    const edgeRim = new THREE.DirectionalLight('#68a6ff', 0.95);
    edgeRim.position.set(side === 'left' ? 4 : -4, 2, 2.5);
    scene.add(edgeRim);

    // Warm temple-lamp cursor spotlight (calm at rest, full surge on hover or scroll!)
    const lamp = new THREE.PointLight('#ffbd4a', 4.2, 7.2, 1.45);
    lamp.position.set(side === 'left' ? 1.1 : -1.1, 0, 2.25);
    scene.add(lamp);

    // Secondary electric-cyan accent spark when cursor sweeps directly onto this border!
    const accent = new THREE.PointLight('#d2ff00', 0.8, 4.5, 1.6);
    accent.position.set(0, 0, 1.8);
    scene.add(accent);

    let scrollNorm = 0;
    let scrollPulse = 0;
    let targetLampY = 0;
    let currentLampY = 0;
    let targetProximity = 0;
    let proximity = 0;

    const onScroll = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      scrollNorm = Math.min(1, Math.max(0, window.scrollY / max));
      scrollPulse = 1; // keep warm scroll glow active while scrolling!
    };

    const onMove = (e: MouseEvent) => {
      const vw = Math.max(1, window.innerWidth);
      const vh = Math.max(1, window.innerHeight);
      const ny = (e.clientY / vh) * 2 - 1;
      targetLampY = -ny * 4.2;

      // Tighter border radius (260px): moving in the middle stays calm; near border ignites brightly!
      const distToEdge = side === 'left' ? e.clientX : vw - e.clientX;
      targetProximity = Math.max(0, 1 - distToEdge / 260);
    };

    const onResize = () => {
      if (!host) return;
      const nw = host.clientWidth || 104;
      const nh = host.clientHeight || window.innerHeight;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('resize', onResize);
    onScroll();

    const clock = new THREE.Clock();
    let raf = 0;

    const animate = () => {
      raf = requestAnimationFrame(animate);
      if (document.hidden) {
        perfRegistry.markLoopIdle(id);
        return;
      }
      perfRegistry.markLoopActive(id);
      const t = clock.getElapsedTime();

      // Mirrored 3D rotation driven by scroll up/down + slow alive breathing turn
      const dir = side === 'left' ? 1 : -1;
      pillar.rotation.y = dir * (scrollNorm * Math.PI * 2.2 + t * 0.08);
      // Subtle texture scroll offset so carvings glide vertically too!
      colorMap.offset.y = scrollNorm * 0.4;
      normalMap.offset.y = scrollNorm * 0.4;

      currentLampY += (targetLampY - currentLampY) * 0.1;
      proximity += (targetProximity - proximity) * 0.08;
      scrollPulse *= 0.94;

      lamp.position.y = currentLampY;
      // Calmer when cursor is still or mid-screen; full glow on scroll & direct pillar hover!
      lamp.intensity = 4.2 + scrollPulse * 4.5 + proximity * 24.3 + Math.sin(t * 2.5) * 0.6;
      accent.position.y = currentLampY + 0.35;
      accent.intensity = 0.4 + scrollPulse * 0.9 + proximity * 6.2;

      // Subtle opacity lift on hover or scroll
      if (host) {
        host.style.opacity = String(Math.min(1, 0.66 + scrollPulse * 0.12 + proximity * 0.34));
      }

      renderer.render(scene, camera);
    };

    raf = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(raf);
      perfRegistry.markLoopIdle(id);
      perfRegistry.unregisterRenderer(id);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('resize', onResize);
      geo.dispose();
      mat.dispose();
      colorMap.dispose();
      normalMap.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, [side, perf.isMobileViewport, perf.tier, perf.reducedMotion, perf.maxDpr, perf.antialias, perf.geometrySegments]);

  return (
    <div
      ref={hostRef}
      className={`pointer-events-none fixed top-16 bottom-0 z-[28] hidden w-[78px] transition-opacity duration-300 md:block lg:w-[98px] 2xl:w-[118px] ${
        side === 'left'
          ? 'left-0 [mask-image:linear-gradient(to_right,black_76%,transparent_100%)]'
          : 'right-0 [mask-image:linear-gradient(to_left,black_76%,transparent_100%)]'
      }`}
      style={{
        opacity: 0.72,
        backgroundImage: 'url(/hoysala-pillar.jpg)',
        backgroundSize: 'cover',
        backgroundPosition: 'center top',
      }}
      aria-hidden="true"
    />
  );
}

/**
 * Symmetrical Left & Right 3D Normal-Mapped Hoysala Carved Temple Boundary Pillars
 * using Pavan's exact uploaded carving texture.
 * - Calmly visible (~46% soft obsidian-edge fade) at rest
 * - Rotates physically in 3D as you scroll up and down
 * - Ignites in dramatic golden-amber 3D relief lighting when moving cursor near either border!
 */
export function HoysalaPillars() {
  return (
    <>
      {/* Slim lightweight CSS architectural side rails on mobile (< 768px, zero JS/WebGL!) */}
      <div
        className="pointer-events-none fixed top-16 bottom-0 left-0 z-[28] w-4 opacity-50 md:hidden"
        style={{
          backgroundImage: 'url(/hoysala-pillar.jpg)',
          backgroundSize: '180% auto',
          backgroundPosition: 'center top',
          backgroundRepeat: 'repeat-y',
          maskImage: 'linear-gradient(to right, black 55%, transparent 100%)',
          WebkitMaskImage: 'linear-gradient(to right, black 55%, transparent 100%)',
        }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none fixed top-16 right-0 bottom-0 z-[28] w-4 opacity-50 md:hidden"
        style={{
          backgroundImage: 'url(/hoysala-pillar.jpg)',
          backgroundSize: '180% auto',
          backgroundPosition: 'center top',
          backgroundRepeat: 'repeat-y',
          maskImage: 'linear-gradient(to left, black 55%, transparent 100%)',
          WebkitMaskImage: 'linear-gradient(to left, black 55%, transparent 100%)',
        }}
        aria-hidden="true"
      />
      <CarvedPillarSide side="left" />
      <CarvedPillarSide side="right" />
    </>
  );
}
