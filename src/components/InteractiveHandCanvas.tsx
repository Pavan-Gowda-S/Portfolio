import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { isWebGLAvailable } from '../lib/webgl';

/**
 * Idea #1: Addictive cursor-reactive articulated 3D hand holding a glowing polyhedral core.
 * Move the cursor around — the wrist tilts, every finger phalanx curls/flexes organically,
 * and the levitating core responds with momentum and neon rim lighting.
 */
export function InteractiveHandCanvas() {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host || !isWebGLAvailable()) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, host.clientWidth / Math.max(1, host.clientHeight), 0.1, 100);
    camera.position.set(0, 0.55, 6.2);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(host.clientWidth, host.clientHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    host.appendChild(renderer.domElement);

    // Lighting
    const ambient = new THREE.AmbientLight('#1f2937', 1.4);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight('#ffffff', 2.4);
    keyLight.position.set(4, 5, 6);
    scene.add(keyLight);

    const limeRim = new THREE.PointLight('#d2ff00', 18, 12);
    limeRim.position.set(-2.5, 1.5, 2.5);
    scene.add(limeRim);

    const cyanRim = new THREE.PointLight('#22f3ff', 14, 12);
    cyanRim.position.set(2.5, 0.5, 2.2);
    scene.add(cyanRim);

    // Shared sleek dark chrome + wireframe materials
    const metalMat = new THREE.MeshStandardMaterial({
      color: '#171b24',
      metalness: 0.9,
      roughness: 0.24,
    });

    const jointMat = new THREE.MeshStandardMaterial({
      color: '#d2ff00',
      emissive: '#d2ff00',
      emissiveIntensity: 0.9,
      metalness: 0.4,
      roughness: 0.25,
    });

    const wireMat = new THREE.MeshBasicMaterial({
      color: '#22f3ff',
      wireframe: true,
      transparent: true,
      opacity: 0.16,
    });

    // Articulated hand root
    const handRoot = new THREE.Group();
    handRoot.position.set(0, -1.15, 0);
    scene.add(handRoot);

    // Wrist cuff
    const wristGeo = new THREE.CylinderGeometry(0.62, 0.72, 0.72, 16);
    const wrist = new THREE.Mesh(wristGeo, metalMat);
    wrist.position.y = -0.36;
    handRoot.add(wrist);

    const wristRing = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.032, 10, 32), jointMat);
    wristRing.rotation.x = Math.PI / 2;
    wristRing.position.y = -0.05;
    handRoot.add(wristRing);

    // Sculpted palm (sleek chamfered plate)
    const palmGroup = new THREE.Group();
    handRoot.add(palmGroup);

    const palmGeo = new THREE.BoxGeometry(1.72, 1.28, 0.34, 4, 4, 2);
    const palm = new THREE.Mesh(palmGeo, metalMat);
    palm.position.y = 0.65;
    palmGroup.add(palm);

    const palmWire = new THREE.Mesh(palmGeo, wireMat);
    palmWire.scale.setScalar(1.03);
    palmWire.position.y = 0.65;
    palmGroup.add(palmWire);

    // Palm glowing energy socket
    const socket = new THREE.Mesh(
      new THREE.TorusGeometry(0.42, 0.025, 12, 32),
      new THREE.MeshBasicMaterial({ color: '#22f3ff' })
    );
    socket.position.set(0, 0.72, 0.2);
    palmGroup.add(socket);

    // Build 5 articulated multi-jointed fingers
    interface FingerRig {
      basePivot: THREE.Group;
      midPivot: THREE.Group;
      tipPivot: THREE.Group;
      phaseOffset: number;
      baseCurl: number;
      splay: number;
      isThumb: boolean;
    }

    const fingerConfigs = [
      // Thumb
      { x: -0.96, y: 0.42, z: 0.14, splay: 0.72, l1: 0.56, l2: 0.46, l3: 0.34, r: 0.125, isThumb: true, phase: 0.2, baseCurl: 0.42 },
      // Index
      { x: -0.66, y: 1.28, z: 0, splay: 0.14, l1: 0.68, l2: 0.52, l3: 0.38, r: 0.105, isThumb: false, phase: 0.6, baseCurl: 0.38 },
      // Middle
      { x: -0.22, y: 1.34, z: 0, splay: 0.03, l1: 0.76, l2: 0.58, l3: 0.42, r: 0.11, isThumb: false, phase: 1.1, baseCurl: 0.34 },
      // Ring
      { x: 0.22, y: 1.31, z: 0, splay: -0.05, l1: 0.71, l2: 0.54, l3: 0.4, r: 0.102, isThumb: false, phase: 1.6, baseCurl: 0.4 },
      // Pinky
      { x: 0.66, y: 1.22, z: 0, splay: -0.16, l1: 0.56, l2: 0.42, l3: 0.32, r: 0.088, isThumb: false, phase: 2.2, baseCurl: 0.46 },
    ];

    const fingers: FingerRig[] = [];

    for (const cfg of fingerConfigs) {
      const basePivot = new THREE.Group();
      basePivot.position.set(cfg.x, cfg.y, cfg.z);
      basePivot.rotation.z = cfg.splay;
      if (cfg.isThumb) basePivot.rotation.y = 0.65;
      palmGroup.add(basePivot);

      const knuckle = new THREE.Mesh(new THREE.SphereGeometry(cfg.r * 1.08, 12, 12), jointMat);
      basePivot.add(knuckle);

      const seg1 = new THREE.Mesh(new THREE.CapsuleGeometry(cfg.r * 0.9, cfg.l1, 6, 12), metalMat);
      seg1.position.y = cfg.l1 * 0.5;
      basePivot.add(seg1);

      const midPivot = new THREE.Group();
      midPivot.position.y = cfg.l1;
      basePivot.add(midPivot);

      const j2 = new THREE.Mesh(new THREE.SphereGeometry(cfg.r * 0.92, 10, 10), jointMat);
      midPivot.add(j2);

      const seg2 = new THREE.Mesh(new THREE.CapsuleGeometry(cfg.r * 0.82, cfg.l2, 6, 12), metalMat);
      seg2.position.y = cfg.l2 * 0.5;
      midPivot.add(seg2);

      const tipPivot = new THREE.Group();
      tipPivot.position.y = cfg.l2;
      midPivot.add(tipPivot);

      const j3 = new THREE.Mesh(new THREE.SphereGeometry(cfg.r * 0.78, 10, 10), jointMat);
      tipPivot.add(j3);

      const seg3 = new THREE.Mesh(new THREE.CapsuleGeometry(cfg.r * 0.7, cfg.l3, 6, 12), metalMat);
      seg3.position.y = cfg.l3 * 0.5;
      tipPivot.add(seg3);

      fingers.push({
        basePivot,
        midPivot,
        tipPivot,
        phaseOffset: cfg.phase,
        baseCurl: cfg.baseCurl,
        splay: cfg.splay,
        isThumb: cfg.isThumb,
      });
    }

    // Levitating glowing object held above the palm!
    const orbGroup = new THREE.Group();
    orbGroup.position.set(0, 1.85, 0.95);
    handRoot.add(orbGroup);

    const coreGeo = new THREE.IcosahedronGeometry(0.56, 1);
    const core = new THREE.Mesh(
      coreGeo,
      new THREE.MeshPhysicalMaterial({
        color: '#22f3ff',
        emissive: '#0c5c70',
        emissiveIntensity: 0.75,
        metalness: 0.25,
        roughness: 0.1,
        transmission: 0.45,
        thickness: 0.8,
        flatShading: true,
      })
    );
    orbGroup.add(core);

    const coreWire = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.68, 0),
      new THREE.MeshBasicMaterial({ color: '#d2ff00', wireframe: true, transparent: true, opacity: 0.75 })
    );
    orbGroup.add(coreWire);

    const orbitRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.9, 0.015, 8, 64),
      new THREE.MeshBasicMaterial({ color: '#ff6a2b', transparent: true, opacity: 0.7 })
    );
    orbGroup.add(orbitRing);

    // Floating dust particles around the orb
    const pCount = 80;
    const pPos = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 1.0 + Math.random() * 1.9;
      pPos[i * 3] = Math.cos(a) * r;
      pPos[i * 3 + 1] = -0.6 + Math.random() * 3.4;
      pPos[i * 3 + 2] = (Math.random() - 0.5) * 2.2;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    const particles = new THREE.Points(
      pGeo,
      new THREE.PointsMaterial({ color: '#d2ff00', size: 0.045, transparent: true, opacity: 0.65 })
    );
    handRoot.add(particles);

    // Pointer tracking
    const target = { x: 0, y: 0, active: false };
    const current = { x: 0, y: 0 };

    const onMove = (e: MouseEvent) => {
      const rect = host.getBoundingClientRect();
      target.x = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      target.y = -(((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1);
      target.x = Math.max(-1.4, Math.min(1.4, target.x));
      target.y = Math.max(-1.4, Math.min(1.4, target.y));
      target.active = true;
    };

    const onLeave = () => {
      target.active = false;
    };

    const onResize = () => {
      if (!host) return;
      camera.aspect = host.clientWidth / Math.max(1, host.clientHeight);
      camera.updateProjectionMatrix();
      renderer.setSize(host.clientWidth, host.clientHeight);
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    host.addEventListener('mouseleave', onLeave);
    window.addEventListener('resize', onResize);

    let raf = 0;
    const timer = new THREE.Timer();
    timer.connect(document);

    const animate = () => {
      timer.update();
      const t = Math.max(0, timer.getElapsed());
      const tx = target.active ? target.x : Math.sin(t * 0.6) * 0.35;
      const ty = target.active ? target.y : Math.cos(t * 0.45) * 0.2;

      current.x += (tx - current.x) * 0.09;
      current.y += (ty - current.y) * 0.09;

      // Tilt wrist & hand toward cursor
      handRoot.rotation.y = current.x * 0.55;
      handRoot.rotation.x = -current.y * 0.28 + 0.16;
      handRoot.position.y = -1.18 + Math.sin(t * 1.4) * 0.08 + current.y * 0.12;

      // Addictive individual finger curl reacting to cursor X/Y + wave phase!
      const cursorEnergy = Math.min(1, Math.hypot(current.x, current.y));
      fingers.forEach((f, idx) => {
        const wave = Math.sin(t * 2.2 + f.phaseOffset) * 0.1;
        const dxBias = (idx - 2) * current.x * 0.26;
        const grip = Math.max(0.08, Math.min(1.35, f.baseCurl + (1 - current.y) * 0.28 + dxBias + wave + cursorEnergy * 0.12));

        f.basePivot.rotation.x = grip * (f.isThumb ? 0.65 : 0.72);
        f.midPivot.rotation.x = grip * 0.88;
        f.tipPivot.rotation.x = grip * 0.65;
        f.basePivot.rotation.z = f.splay + current.x * (idx - 2) * 0.04;
      });

      // Orb floats and spins dynamically with cursor
      orbGroup.position.x = current.x * 0.45;
      orbGroup.position.y = 1.88 + current.y * 0.38 + Math.sin(t * 2.1) * 0.12;
      orbGroup.position.z = 0.96 + cursorEnergy * 0.25;
      core.rotation.x = t * 0.8 + current.y * 1.5;
      core.rotation.y = t * 1.1 + current.x * 1.8;
      coreWire.rotation.x = -t * 0.6;
      coreWire.rotation.y = -t * 0.9;
      orbitRing.rotation.x = Math.PI * 0.35 + current.y * 0.8;
      orbitRing.rotation.y = t * 1.2 + current.x;

      // Move accent lights with cursor
      limeRim.position.set(-2.4 + current.x * 2.2, 1.5 + current.y * 1.8, 2.6);
      cyanRim.position.set(2.4 + current.x * 1.5, 0.8 - current.y * 1.6, 2.2);
      particles.rotation.y = t * 0.16;

      renderer.render(scene, camera);
      raf = requestAnimationFrame(animate);
    };

    raf = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(raf);
      timer.dispose();
      window.removeEventListener('mousemove', onMove);
      host.removeEventListener('mouseleave', onLeave);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
      pGeo.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={hostRef}
      data-cursor="PLAY"
      className="relative h-[420px] w-full overflow-hidden rounded-sm border border-white/10 bg-[radial-gradient(circle_at_50%_45%,rgba(34,243,255,0.12),rgba(4,5,8,0.96)_70%)] sm:h-[480px]"
      aria-label="Interactive 3D robotic hand responding to mouse movement while balancing a glowing polyhedral core"
    >
      <div className="pointer-events-none absolute top-3 left-3 font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#d2ff00]">
        HAND_RIG.3D // MOVE CURSOR
      </div>
      <div className="pointer-events-none absolute right-3 bottom-3 font-mono-tech text-[9px] uppercase tracking-[0.18em] text-white/55">
        5-FINGER KINEMATICS · LIVE
      </div>
    </div>
  );
}
