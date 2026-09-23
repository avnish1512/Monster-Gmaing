'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js';
import { RotateCw, Sparkles } from 'lucide-react';

export default function PS5Controller3D() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState(0);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let animationFrameId: number;
    let isDisposed = false;

    // ── Three.js Scene Setup ──────────────────────────────────────────
    const scene = new THREE.Scene();

    const width = container.clientWidth || 760;
    const height = container.clientHeight || 500;

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 1000);
    camera.position.set(0, 0.2, 13.2);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.35;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    // ── Studio Lighting (PlayStation Aesthetic) ──────────────────────
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.5);
    scene.add(ambientLight);

    // Key Light (Crisp White from front-top-right)
    const keyLight = new THREE.DirectionalLight(0xffffff, 3.8);
    keyLight.position.set(7, 9, 9);
    scene.add(keyLight);

    // Fill Light (PlayStation Signature Cyan from left-bottom)
    const fillLight = new THREE.DirectionalLight(0x22e5ff, 3.0);
    fillLight.position.set(-9, -2, 7);
    scene.add(fillLight);

    // Rim Light (Warm Gold/Amber from behind-top)
    const rimLight = new THREE.DirectionalLight(0xffb020, 3.6);
    rimLight.position.set(0, 8, -9);
    scene.add(rimLight);

    // Soft Front Center Light
    const frontLight = new THREE.DirectionalLight(0xffffff, 1.8);
    frontLight.position.set(0, 1, 10);
    scene.add(frontLight);

    // ── Groups for Animation & User Interaction ─────────────────────
    const rootGroup = new THREE.Group();
    const pivotGroup = new THREE.Group();
    rootGroup.add(pivotGroup);
    scene.add(rootGroup);

    // DualSense Lightbar Cyan LED Glow
    const lightbarLed = new THREE.PointLight(0x22e5ff, 4.2, 6);
    lightbarLed.position.set(0, 0.7, 1.2);
    pivotGroup.add(lightbarLed);

    // Default showcase angle: slight forward tilt + angle to showcase curves
    const DEFAULT_ROT_X = 0.32;
    const DEFAULT_ROT_Y = -0.36;
    const DEFAULT_ROT_Z = 0.06;

    pivotGroup.rotation.set(DEFAULT_ROT_X, DEFAULT_ROT_Y, DEFAULT_ROT_Z);

    let targetRotX = DEFAULT_ROT_X;
    let targetRotY = DEFAULT_ROT_Y;
    let targetRotZ = DEFAULT_ROT_Z;

    // Mouse drag state
    let isDragging = false;
    let prevMouseX = 0;
    let prevMouseY = 0;

    // Cursor parallax
    let mouseNormX = 0;
    let mouseNormY = 0;

    // ── Load Textures & 3D Model ────────────────────────────────────
    const textureLoader = new THREE.TextureLoader();
    const normalMap = textureLoader.load('/ps5-model/4K-ps5_controller_texture_normal.png');
    const roughnessMap = textureLoader.load('/ps5-model/4K-ps5_controller_texture_roughness.png');
    const aoMap = textureLoader.load('/ps5-model/4K-ps5_controller_texture_ambientocclusion.png');

    const loader = new FBXLoader();
    loader.setResourcePath('/ps5-model/');

    loader.load(
      '/ps5-model/dual+sense.fbx',
      (object) => {
        if (isDisposed) return;

        // Hide stray ground plane from Blender that breaks bounding box
        object.traverse((child) => {
          if (child.name === 'Plane') {
            child.visible = false;
          }
        });

        // Compute actual controller bounding box
        const box = new THREE.Box3();
        object.traverse((child) => {
          if ((child as THREE.Mesh).isMesh && child.visible) {
            box.expandByObject(child);
          }
        });

        const size = new THREE.Vector3();
        box.getSize(size);
        const center = new THREE.Vector3();
        box.getCenter(center);

        // Normalize scale to fit nicely in hero view (~10.2 units)
        const maxDim = Math.max(size.x, size.y, size.z);
        const targetSize = 10.2;
        const scale = targetSize / (maxDim || 1);

        object.scale.setScalar(scale);
        object.position.set(-center.x * scale, -center.y * scale, -center.z * scale);
        object.updateMatrixWorld(true);

        // Enhanced PBR Materials
        object.traverse((child) => {
          if ((child as THREE.Mesh).isMesh && child.visible) {
            const mesh = child as THREE.Mesh;
            mesh.castShadow = true;
            mesh.receiveShadow = true;

            const isShell = mesh.name === 'Cube003' || mesh.name.includes('Plane009');
            const isDarkPart =
              mesh.name.includes('Sphere') ||
              mesh.name.includes('Cylinder') ||
              mesh.name === 'Cube' ||
              mesh.name.includes('Plane005');

            if (Array.isArray(mesh.material)) {
              mesh.material = mesh.material.map((mat) => {
                const colorProp = 'color' in mat ? (mat as any).color : null;
                const isBlack =
                  mat.name.includes('016') ||
                  mat.name.includes('001') ||
                  mat.name.includes('020') ||
                  (colorProp && colorProp.r < 0.1);
                return new THREE.MeshStandardMaterial({
                  color: isBlack ? new THREE.Color(0x111318) : new THREE.Color(0xf4f6fa),
                  roughness: isBlack ? 0.45 : 0.32,
                  metalness: isBlack ? 0.12 : 0.06,
                  normalMap: normalMap,
                  normalScale: new THREE.Vector2(0.7, 0.7),
                  roughnessMap: roughnessMap,
                  aoMap: aoMap,
                  aoMapIntensity: 0.6,
                });
              });
            } else if (mesh.material) {
              const prevMat = mesh.material as THREE.MeshPhongMaterial;
              const isBlack = isDarkPart || (prevMat.color && prevMat.color.r < 0.1);

              mesh.material = new THREE.MeshStandardMaterial({
                color: isBlack ? new THREE.Color(0x111318) : new THREE.Color(0xf4f6fa),
                roughness: isBlack ? 0.45 : 0.32,
                metalness: isBlack ? 0.12 : 0.06,
                map: prevMat.map || null,
                normalMap: normalMap,
                normalScale: new THREE.Vector2(0.7, 0.7),
                roughnessMap: roughnessMap,
                aoMap: aoMap,
                aoMapIntensity: 0.6,
              });
            }
          }
        });

        pivotGroup.add(object);
        setLoading(false);
      },
      (xhr) => {
        if (xhr.total > 0) {
          const pct = Math.round((xhr.loaded / xhr.total) * 100);
          setProgress(pct);
        }
      },
      (error) => {
        console.error('Error loading PS5 controller 3D model:', error);
        setLoading(false);
        setLoadError(true);
      }
    );

    // ── Interaction Event Listeners ─────────────────────────────────
    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      prevMouseX = e.clientX;
      prevMouseY = e.clientY;
      setHasInteracted(true);
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      mouseNormX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouseNormY = -(((e.clientY - rect.top) / rect.height) * 2 - 1);

      if (isDragging) {
        const deltaX = e.clientX - prevMouseX;
        const deltaY = e.clientY - prevMouseY;

        targetRotY += deltaX * 0.009;
        targetRotX += deltaY * 0.009;

        // Clamp vertical tilt to prevent awkward inverted view
        targetRotX = Math.max(-1.1, Math.min(1.1, targetRotX));

        prevMouseX = e.clientX;
        prevMouseY = e.clientY;
      }
    };

    const onPointerUp = () => {
      isDragging = false;
    };

    const onDoubleClick = () => {
      targetRotX = DEFAULT_ROT_X;
      targetRotY = DEFAULT_ROT_Y;
      targetRotZ = DEFAULT_ROT_Z;
    };

    const domElement = renderer.domElement;
    domElement.style.touchAction = 'none';
    domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    domElement.addEventListener('dblclick', onDoubleClick);

    // ── Resize Observer ─────────────────────────────────────────────
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = entry.contentRect.width;
        const h = entry.contentRect.height;
        if (w > 0 && h > 0) {
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h);
        }
      }
    });
    resizeObserver.observe(container);

    // ── Render & Animation Loop ─────────────────────────────────────
    let clock = new THREE.Clock();

    const animate = () => {
      if (isDisposed) return;
      animationFrameId = requestAnimationFrame(animate);

      const elapsedTime = clock.getElapsedTime();

      // Smooth damping toward target rotation
      pivotGroup.rotation.x += (targetRotX - pivotGroup.rotation.x) * 0.08;
      pivotGroup.rotation.y += (targetRotY - pivotGroup.rotation.y) * 0.08;
      pivotGroup.rotation.z += (targetRotZ - pivotGroup.rotation.z) * 0.08;

      // Floating bobbing and subtle breathing sway
      if (!isDragging) {
        rootGroup.position.y = Math.sin(elapsedTime * 1.5) * 0.2;
        rootGroup.position.x = Math.cos(elapsedTime * 1.0) * 0.08;

        // Subtle cursor parallax when not interacting
        if (!hasInteracted) {
          targetRotX = DEFAULT_ROT_X + mouseNormY * 0.15;
          targetRotY = DEFAULT_ROT_Y + mouseNormX * 0.25;
        }
      }

      renderer.render(scene, camera);
    };

    animate();

    // ── Cleanup ─────────────────────────────────────────────────────
    return () => {
      isDisposed = true;
      cancelAnimationFrame(animationFrameId);
      resizeObserver.disconnect();

      domElement.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      domElement.removeEventListener('dblclick', onDoubleClick);

      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          mesh.geometry?.dispose();
          if (Array.isArray(mesh.material)) {
            mesh.material.forEach((m) => m?.dispose());
          } else {
            mesh.material?.dispose();
          }
        }
      });

      normalMap?.dispose();
      roughnessMap?.dispose();
      aoMap?.dispose();

      renderer.dispose();
      if (domElement.parentElement === container) {
        container.removeChild(domElement);
      }
    };
  }, [hasInteracted]);

  if (loadError) {
    // Graceful fallback to high-res image
    return (
      <div className="relative w-full max-w-[650px] aspect-[16/10] flex items-center justify-center">
        <div className="hero-controller-glow" />
        <img
          src="/ps5-controller.jpg"
          alt="PS5 DualSense Controller"
          className="hero-controller-img"
          draggable={false}
        />
      </div>
    );
  }

  return (
    <div className="relative w-full max-w-[800px] h-[380px] sm:h-[460px] md:h-[520px] lg:h-[560px] flex items-center justify-center select-none">
      {/* Ambient Radial Glow behind the 3D model */}
      <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
        <div className="w-[360px] sm:w-[540px] lg:w-[680px] h-[360px] sm:h-[540px] lg:h-[680px] rounded-full bg-gradient-to-tr from-[#22E5FF]/20 via-[#2F6BFF]/15 to-[#FFB020]/10 blur-3xl" />
      </div>

      {/* Loading state with glowing spinner */}
      {loading && (
        <div className="absolute inset-0 flex flex-col items-center justify-center z-10 bg-[#07090F]/40 backdrop-blur-sm rounded-3xl transition-opacity duration-500">
          <div className="relative w-16 h-16 mb-4 flex items-center justify-center">
            <div className="absolute inset-0 rounded-full border-2 border-cyan-400/20 animate-ping" />
            <div className="w-12 h-12 rounded-full border-2 border-transparent border-t-[#22E5FF] border-r-[#FFB020] animate-spin" />
            <Sparkles className="w-5 h-5 text-cyan-400 absolute animate-pulse" />
          </div>
          <span className="text-sm font-semibold tracking-wider uppercase text-gray-300">
            Loading 3D DualSense {progress > 0 ? `(${progress}%)` : '...'}
          </span>
          <span className="text-xs text-gray-500 mt-1">Interactive 3D Experience</span>
        </div>
      )}

      {/* Three.js Canvas Container */}
      <div
        ref={containerRef}
        className="w-full h-full cursor-grab active:cursor-grabbing relative z-0 flex items-center justify-center"
      />

      {/* Interactive Controls Hint */}
      {!loading && (
        <div className="absolute bottom-2 sm:bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#0d121f]/75 border border-white/10 backdrop-blur-md text-[11px] sm:text-xs text-gray-300 pointer-events-none shadow-lg shadow-black/40">
          <RotateCw className="w-3.5 h-3.5 text-cyan-400 animate-spin" style={{ animationDuration: '6s' }} />
          <span>Drag to rotate 3D • Double-click to reset</span>
        </div>
      )}
    </div>
  );
}
