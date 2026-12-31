import { useEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * Idea #5: Continuous diagonal spatial flow of sleek 3D obsidian capsules & tech prisms
 * (inspired by oryzo.ai's floating coffee beans). Move your cursor across them — they scatter,
 * spin, and ripple away physically, then gracefully rejoin the flowing diagonal stream!
 */
export function SpatialStreamCanvas() {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(48, host.clientWidth / Math.max(1, host.clientHeight), 0.1, 100);
    camera.position.z = 11;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(host.clientWidth, host.clientHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    host.appendChild(renderer.domElement);

    const amb = new THREE.AmbientLight('#1f2937', 1.4);
    const key = new THREE.DirectionalLight('#d2ff00', 1.8);
    key.position.set(5, 6, 8);
    const rim = new THREE.DirectionalLight('#22f3ff', 1.6);
    rim.position.set(-6, -4, 6);
    scene.add(amb, key, rim);

    const count = 72;
    const capsuleGeo = new THREE.CapsuleGeometry(0.18, 0.28, 6, 12);
    const mat = new THREE.MeshStandardMaterial({
      color: '#202634',
      metalness: 0.78,
      roughness: 0.24,
    });

    const mesh = new THREE.InstancedMesh(capsuleGeo, mat, count);
    const color = new THREE.Color();
    const palette = ['#2b3140', '#3d4558', '#d2ff00', '#22f3ff', '#ff6a2b'];
    for (let i = 0; i < count; i++) {
      // Mostly glossy dark capsules with glowing accent prisms mixed in
      const pick = i % 9 === 0 ? palette[2] : i % 11 === 0 ? palette[3] : i % 17 === 0 ? palette[4] : palette[i % 2];
      color.set(pick);
      mesh.setColorAt(i, color);
    }
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    scene.add(mesh);

    interface Particle {
      x: number;
      y: number;
      z: number;
      ox: number;
      oy: number;
      vx: number;
      vy: number;
      rx: number;
      ry: number;
      vrx: number;
      vry: number;
      scale: number;
      speed: number;
    }

    const items: Particle[] = Array.from({ length: count }, () => {
      const x = (Math.random() - 0.5) * 26;
      const y = (Math.random() - 0.5) * 14;
      return {
        x,
        y,
        z: -4 + Math.random() * 5.5,
        ox: 0,
        oy: 0,
        vx: 0,
        vy: 0,
        rx: Math.random() * Math.PI * 2,
        ry: Math.random() * Math.PI * 2,
        vrx: (Math.random() - 0.5) * 1.4,
        vry: (Math.random() - 0.5) * 1.4,
        scale: 0.55 + Math.random() * 0.95,
        speed: 0.02 + Math.random() * 0.028,
      };
    });

    const pointer = { x: -999, y: -999, active: false };
    const dummy = new THREE.Object3D();

    const onMove = (e: MouseEvent) => {
      const rect = host.getBoundingClientRect();
      if (e.clientY < rect.top - 120 || e.clientY > rect.bottom + 120) {
        pointer.active = false;
        return;
      }
      const nx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      const ny = -(((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1);
      // Map NDC roughly to z=0 plane
      pointer.x = nx * 10.5;
      pointer.y = ny * 5.2;
      pointer.active = true;
    };

    const onResize = () => {
      camera.aspect = host.clientWidth / Math.max(1, host.clientHeight);
      camera.updateProjectionMatrix();
      renderer.setSize(host.clientWidth, host.clientHeight);
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('resize', onResize);

    let raf = 0;
    const tick = () => {
      for (let i = 0; i < count; i++) {
        const p = items[i];
        // Continuous diagonal spatial flow (top-left -> bottom-right)
        p.x += p.speed * 1.15;
        p.y -= p.speed * 0.65;

        if (p.x > 13.5) p.x = -13.5;
        if (p.y < -7.5) p.y = 7.5;

        // Cursor disturbance impulse — spills apart and springs back!
        const wx = p.x + p.ox;
        const wy = p.y + p.oy;
        if (pointer.active) {
          const dx = wx - pointer.x;
          const dy = wy - pointer.y;
          const dist = Math.hypot(dx, dy);
          const radius = 3.2;
          if (dist < radius && dist > 0.001) {
            const f = (1 - dist / radius) * 0.24;
            p.vx += (dx / dist) * f;
            p.vy += (dy / dist) * f;
            p.vrx += f * 0.4;
            p.vry += f * 0.4;
          }
        }

        // Spring back toward diagonal current
        p.vx += -p.ox * 0.032;
        p.vy += -p.oy * 0.032;
        p.vx *= 0.89;
        p.vy *= 0.89;
        p.ox += p.vx;
        p.oy += p.vy;

        p.rx += 0.012 + p.vrx * 0.04;
        p.ry += 0.015 + p.vry * 0.04;
        p.vrx *= 0.94;
        p.vry *= 0.94;

        dummy.position.set(p.x + p.ox, p.y + p.oy, p.z);
        dummy.rotation.set(p.rx, p.ry, 0.55);
        dummy.scale.setScalar(p.scale);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      }

      mesh.instanceMatrix.needsUpdate = true;
      renderer.render(scene, camera);
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('resize', onResize);
      capsuleGeo.dispose();
      mat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={hostRef}
      className="pointer-events-none absolute inset-0 overflow-hidden opacity-70"
      aria-hidden="true"
    />
  );
}
