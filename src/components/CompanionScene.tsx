import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { isWebGLAvailable } from '../lib/webgl';

/**
 * Idea #3: A creative 3D companion object (sleek hovering crystal drone / origami octahedron)
 * that smoothly flies across and down the entire website as you scroll.
 */
export function CompanionScene() {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host || !isWebGLAvailable()) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, window.innerWidth / Math.max(1, window.innerHeight), 0.1, 100);
    camera.position.z = 10;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    host.appendChild(renderer.domElement);

    const drone = new THREE.Group();
    scene.add(drone);

    // Core faceted crystal body
    const core = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.42, 0),
      new THREE.MeshStandardMaterial({
        color: '#0e131d',
        emissive: '#d2ff00',
        emissiveIntensity: 0.35,
        metalness: 0.92,
        roughness: 0.18,
      })
    );
    core.scale.set(0.9, 1.35, 0.9);
    drone.add(core);

    // Glowing edge cage
    const cage = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.58, 0),
      new THREE.MeshBasicMaterial({ color: '#d2ff00', wireframe: true, transparent: true, opacity: 0.85 })
    );
    drone.add(cage);

    // Two orbiting halo rings
    const ring1 = new THREE.Mesh(
      new THREE.TorusGeometry(0.76, 0.014, 8, 48),
      new THREE.MeshBasicMaterial({ color: '#22f3ff', transparent: true, opacity: 0.72 })
    );
    ring1.rotation.x = Math.PI * 0.38;
    drone.add(ring1);

    const ring2 = new THREE.Mesh(
      new THREE.TorusGeometry(0.95, 0.01, 8, 48),
      new THREE.MeshBasicMaterial({ color: '#ff6a2b', transparent: true, opacity: 0.5 })
    );
    ring2.rotation.y = Math.PI * 0.32;
    drone.add(ring2);

    // Subtle trail dot satellites
    const wingGeo = new THREE.TetrahedronGeometry(0.14, 0);
    const wingMat = new THREE.MeshBasicMaterial({ color: '#22f3ff' });
    const leftWing = new THREE.Mesh(wingGeo, wingMat);
    leftWing.position.set(-0.98, 0.12, 0);
    const rightWing = new THREE.Mesh(wingGeo, wingMat);
    rightWing.position.set(0.98, -0.12, 0);
    drone.add(leftWing, rightWing);

    const light1 = new THREE.PointLight('#d2ff00', 22, 16);
    light1.position.set(2, 2, 4);
    const light2 = new THREE.DirectionalLight('#22f3ff', 2);
    light2.position.set(-3, 2, 5);
    scene.add(light1, light2, new THREE.AmbientLight('#ffffff', 0.4));

    const pointer = { x: 0, y: 0 };
    let scrollNorm = 0;

    const onScroll = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      scrollNorm = Math.min(1, Math.max(0, window.scrollY / max));
    };

    const onMove = (e: MouseEvent) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };

    const onResize = () => {
      camera.aspect = window.innerWidth / Math.max(1, window.innerHeight);
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('resize', onResize);
    onScroll();

    const timer = new THREE.Timer();
    timer.connect(document);
    let raf = 0;

    const tick = () => {
      timer.update();
      const t = Math.max(0, timer.getElapsed());
      // Sinuous travel across & down the viewport tied to scroll progress!
      const aspect = window.innerWidth / Math.max(1, window.innerHeight);
      const halfW = Math.min(6.4, 3.6 * aspect);
      const targetX = Math.sin(scrollNorm * Math.PI * 3.2 + 0.5) * halfW + pointer.x * 0.65;
      const targetY = (2.6 - scrollNorm * 5.2) + Math.sin(t * 1.4) * 0.25 + pointer.y * 0.4;
      const targetZ = Math.cos(scrollNorm * Math.PI * 2) * 1.2;

      drone.position.x += (targetX - drone.position.x) * 0.055;
      drone.position.y += (targetY - drone.position.y) * 0.055;
      drone.position.z += (targetZ - drone.position.z) * 0.055;

      // Bank toward movement direction
      drone.rotation.z = -(targetX - drone.position.x) * 0.35;
      drone.rotation.x = (targetY - drone.position.y) * 0.22;

      core.rotation.y = t * 1.2 + scrollNorm * 8;
      cage.rotation.y = -t * 0.8 - scrollNorm * 6;
      cage.rotation.x = t * 0.45;
      ring1.rotation.z = t * 1.6;
      ring2.rotation.x = t * 1.1;

      renderer.render(scene, camera);
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      timer.dispose();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={hostRef}
      className="pointer-events-none fixed inset-0 z-[15] mix-blend-screen opacity-45"
      aria-hidden="true"
    />
  );
}
