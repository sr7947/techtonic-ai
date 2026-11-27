import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

export type MascotPersona = 'blue' | 'green' | 'yellow' | 'pink';

interface Mascot3DProps {
  persona?: MascotPersona;
  size?: number;
  isDragging?: boolean;
  className?: string;
}

const PERSONA_CONFIG: Record<
  MascotPersona,
  {
    name: string;
    bodyColor: number;
    accentColor: number;
    rimColor: number;
  }
> = {
  blue: {
    name: 'Wenzy Artist',
    bodyColor: 0x0ea5e9, // Vibrant sky/azure blue
    accentColor: 0x18181b, // Black beret
    rimColor: 0x38bdf8,
  },
  green: {
    name: 'Wenzy Froggy',
    bodyColor: 0x22c55e, // Fresh lime green
    accentColor: 0x15803d,
    rimColor: 0x4ade80,
  },
  yellow: {
    name: 'Wenzy Scholar',
    bodyColor: 0xfacc15, // Golden yellow
    accentColor: 0x18181b, // Black spectacles
    rimColor: 0xfef08a,
  },
  pink: {
    name: 'Wenzy Cool',
    bodyColor: 0xf43f5e, // Blossom pink/rose
    accentColor: 0x09090b, // Sunglasses
    rimColor: 0xfb7185,
  },
};

export const Mascot3D: React.FC<Mascot3DProps> = ({
  persona = 'blue',
  size = 80,
  isDragging = false,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      // Normalized screen coordinates -1 to 1
      mouseRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouseRef.current.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(size, size);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 50);
    camera.position.set(0, 0.1, 4.2);

    // -------------------------------------------------------------
    // LIGHTING (Studio velvety soft rim setup matching image)
    // -------------------------------------------------------------
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.4);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xfff7ed, 2.6);
    dirLight.position.set(2.5, 3.5, 3);
    scene.add(dirLight);

    const cfg = PERSONA_CONFIG[persona];
    const rimLight = new THREE.DirectionalLight(cfg.rimColor, 2.8);
    rimLight.position.set(-3, 2, -2.5);
    scene.add(rimLight);

    const bottomFillLight = new THREE.PointLight(0xffffff, 0.8, 8);
    bottomFillLight.position.set(0, -2, 1.5);
    scene.add(bottomFillLight);

    // Master Group for animations
    const mascotGroup = new THREE.Group();
    scene.add(mascotGroup);

    // -------------------------------------------------------------
    // 1. SQUISHY BLOB BODY
    // -------------------------------------------------------------
    const bodyGeometry = new THREE.SphereGeometry(1, 36, 36);
    const pos = bodyGeometry.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      let x = pos.getX(i);
      let y = pos.getY(i);
      let z = pos.getZ(i);

      // Wider base (chubby bottom)
      const taper = 1.0 - y * 0.16;
      x *= taper;
      z *= taper;

      // Cute flat seat
      if (y < -0.3) {
        y *= 0.82;
      }

      // If pink, give subtle top heart dip
      if (persona === 'pink' && y > 0.45) {
        const centerDist = Math.abs(x);
        if (centerDist < 0.28) {
          y -= (0.28 - centerDist) * 0.5;
        }
      }

      pos.setXYZ(i, x, y, z);
    }
    bodyGeometry.computeVertexNormals();

    const bodyMaterial = new THREE.MeshStandardMaterial({
      color: cfg.bodyColor,
      roughness: 0.45,
      metalness: 0.05,
    });
    const bodyMesh = new THREE.Mesh(bodyGeometry, bodyMaterial);
    mascotGroup.add(bodyMesh);

    // -------------------------------------------------------------
    // 2. EYES GROUP (Bead eyes with specular catchlights)
    // -------------------------------------------------------------
    const eyesGroup = new THREE.Group();
    mascotGroup.add(eyesGroup);

    const eyeGeom = new THREE.SphereGeometry(0.09, 16, 16);
    const eyeMat = new THREE.MeshStandardMaterial({
      color: 0x09090b,
      roughness: 0.08,
      metalness: 0.1,
    });

    const leftEye = new THREE.Mesh(eyeGeom, eyeMat);
    const rightEye = new THREE.Mesh(eyeGeom, eyeMat);

    // Specular highlight reflections
    const highlightGeom = new THREE.SphereGeometry(0.028, 10, 10);
    const highlightMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const leftHighlight = new THREE.Mesh(highlightGeom, highlightMat);
    leftHighlight.position.set(0.035, 0.04, 0.075);
    leftEye.add(leftHighlight);

    const rightHighlight = new THREE.Mesh(highlightGeom, highlightMat);
    rightHighlight.position.set(0.035, 0.04, 0.075);
    rightEye.add(rightHighlight);

    if (persona === 'green') {
      // Froggy raised sockets
      const socketGeom = new THREE.SphereGeometry(0.26, 20, 20);
      const socketMat = new THREE.MeshStandardMaterial({
        color: cfg.bodyColor,
        roughness: 0.45,
      });

      const leftSocket = new THREE.Mesh(socketGeom, socketMat);
      leftSocket.position.set(-0.35, 0.82, 0.25);
      mascotGroup.add(leftSocket);

      const rightSocket = new THREE.Mesh(socketGeom, socketMat);
      rightSocket.position.set(0.35, 0.82, 0.25);
      mascotGroup.add(rightSocket);

      // Big froggy eyes
      const frogWhiteGeom = new THREE.SphereGeometry(0.16, 16, 16);
      const frogWhiteMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.2,
      });

      const leftWhite = new THREE.Mesh(frogWhiteGeom, frogWhiteMat);
      leftWhite.position.set(0, 0.03, 0.15);
      leftSocket.add(leftWhite);

      const rightWhite = new THREE.Mesh(frogWhiteGeom, frogWhiteMat);
      rightWhite.position.set(0, 0.03, 0.15);
      rightSocket.add(rightWhite);

      leftEye.position.set(0, 0, 0.11);
      leftWhite.add(leftEye);

      rightEye.position.set(0, 0, 0.11);
      rightWhite.add(rightEye);
    } else {
      leftEye.position.set(-0.24, 0.05, 0.94);
      rightEye.position.set(0.24, 0.05, 0.94);
      eyesGroup.add(leftEye);
      eyesGroup.add(rightEye);
    }

    // -------------------------------------------------------------
    // 3. PERSONA-SPECIFIC ACCESSORIES (From the reference image!)
    // -------------------------------------------------------------
    if (persona === 'blue') {
      // French Artist Beret!
      const beretGroup = new THREE.Group();
      const beretCap = new THREE.Mesh(
        new THREE.CylinderGeometry(0.68, 0.54, 0.24, 28),
        new THREE.MeshStandardMaterial({
          color: 0x18181b,
          roughness: 0.85,
          metalness: 0.05,
        })
      );
      beretCap.scale.set(1, 0.7, 1);
      beretGroup.add(beretCap);

      // Little stem on the beret
      const stem = new THREE.Mesh(
        new THREE.CylinderGeometry(0.025, 0.03, 0.14, 10),
        new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.9 })
      );
      stem.position.set(0, 0.14, 0);
      beretGroup.add(stem);

      // Tilted artist beret on top-left of head
      beretGroup.rotation.z = 0.38;
      beretGroup.rotation.x = -0.15;
      beretGroup.position.set(-0.25, 0.86, 0.05);
      mascotGroup.add(beretGroup);
    } else if (persona === 'yellow') {
      // Scholar round wire spectacles!
      const glassesGroup = new THREE.Group();
      const frameMat = new THREE.MeshStandardMaterial({
        color: 0x09090b,
        roughness: 0.3,
        metalness: 0.6,
      });

      const torusGeom = new THREE.TorusGeometry(0.22, 0.032, 12, 32);
      const leftRing = new THREE.Mesh(torusGeom, frameMat);
      leftRing.position.set(-0.25, 0.05, 0.95);
      glassesGroup.add(leftRing);

      const rightRing = new THREE.Mesh(torusGeom, frameMat);
      rightRing.position.set(0.25, 0.05, 0.95);
      glassesGroup.add(rightRing);

      const bridge = new THREE.Mesh(
        new THREE.CylinderGeometry(0.028, 0.028, 0.22, 10),
        frameMat
      );
      bridge.rotation.z = Math.PI / 2;
      bridge.position.set(0, 0.05, 0.95);
      glassesGroup.add(bridge);

      mascotGroup.add(glassesGroup);
    } else if (persona === 'pink') {
      // Cool retro round sunglasses!
      const shadesGroup = new THREE.Group();
      const lensMat = new THREE.MeshStandardMaterial({
        color: 0x09090b,
        roughness: 0.1,
        metalness: 0.4,
      });

      const lensGeom = new THREE.CylinderGeometry(0.22, 0.22, 0.04, 24);
      lensGeom.rotateX(Math.PI / 2);

      const leftLens = new THREE.Mesh(lensGeom, lensMat);
      leftLens.position.set(-0.24, 0.05, 0.96);
      shadesGroup.add(leftLens);

      const rightLens = new THREE.Mesh(lensGeom, lensMat);
      rightLens.position.set(0.24, 0.05, 0.96);
      shadesGroup.add(rightLens);

      const bridge = new THREE.Mesh(
        new THREE.CylinderGeometry(0.03, 0.03, 0.2, 10),
        lensMat
      );
      bridge.rotation.z = Math.PI / 2;
      bridge.position.set(0, 0.05, 0.96);
      shadesGroup.add(bridge);

      mascotGroup.add(shadesGroup);
    }

    // -------------------------------------------------------------
    // RENDER / ANIMATION LOOP
    // -------------------------------------------------------------
    let animationFrameId: number;
    let clock = new THREE.Clock();
    let nextBlinkTime = 2.5;

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      const time = clock.getElapsedTime();

      // 1. Cute breathing and hovering motion
      const breath = Math.sin(time * 3.2);
      mascotGroup.position.y = Math.sin(time * 2.2) * 0.06;
      mascotGroup.scale.y = 1.0 + breath * 0.035;
      mascotGroup.scale.x = 1.0 - breath * 0.02;
      mascotGroup.scale.z = 1.0 - breath * 0.02;

      // 2. Interactive eye & head tracking (looks towards mouse cursor)
      const targetRotY = mouseRef.current.x * 0.32;
      const targetRotX = -mouseRef.current.y * 0.22;
      mascotGroup.rotation.y += (targetRotY - mascotGroup.rotation.y) * 0.08;
      mascotGroup.rotation.x += (targetRotX - mascotGroup.rotation.x) * 0.08;

      // 3. Periodic cute eye blinking
      if (time > nextBlinkTime) {
        const blinkProgress = (time - nextBlinkTime) / 0.18;
        if (blinkProgress < 1.0) {
          const blinkScale = Math.sin(blinkProgress * Math.PI);
          eyesGroup.scale.y = Math.max(0.1, 1.0 - blinkScale * 0.9);
        } else {
          eyesGroup.scale.y = 1.0;
          nextBlinkTime = time + 3.0 + Math.random() * 3.5;
        }
      }

      // If dragging, tilt with joyful dynamism
      if (isDragging) {
        mascotGroup.rotation.z = Math.sin(time * 12) * 0.12;
      } else {
        mascotGroup.rotation.z *= 0.9;
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationFrameId);
      renderer.dispose();
      bodyGeometry.dispose();
      bodyMaterial.dispose();
      eyeGeom.dispose();
      eyeMat.dispose();
      highlightGeom.dispose();
      highlightMat.dispose();
    };
  }, [persona, size, isDragging]);

  return (
    <canvas
      ref={canvasRef}
      width={size}
      height={size}
      className={`pointer-events-none select-none ${className}`}
      style={{ width: `${size}px`, height: `${size}px` }}
    />
  );
};
