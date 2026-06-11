import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { Project } from "../types";
import { Loader2, RotateCcw, ZoomIn } from "lucide-react";
import { motion } from "motion/react";

interface ThreeDProjectStageProps {
  project: Project;
  imageUrl: string;
}

export default function ThreeDProjectStage({ project, imageUrl }: ThreeDProjectStageProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [loading, setLoading] = useState(true);

  // Keep interaction and state variables in refs to avoid React component cycle invalidations during animation loop
  const stateRef = useRef({
    pointerDown: false,
    startX: 0,
    startY: 0,
    targetRotationX: 0.15,
    targetRotationY: -0.35,
    currentRotationX: 0.15,
    currentRotationY: -0.35,
    targetYOffset: 0,
    currentYOffset: 0,
    mesh: null as THREE.Mesh | null,
    wireframe: null as THREE.LineSegments | null,
    points: null as THREE.Points | null,
  });

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    // 1. Scene setup
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x050505, 0.0015);

    // 2. Camera perspective setup
    const aspect = container.clientWidth / container.clientHeight;
    const camera = new THREE.PerspectiveCamera(45, aspect, 1, 1000);
    // Position camera far enough to view the complete plate comfortably
    camera.position.set(0, 0, 320);

    // 3. WebGL Renderer configuration
    const renderer = new THREE.WebGLRenderer({
      canvas: canvas,
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);

    // 4. Lights - Multi-point cinematic lighting layout
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.45);
    scene.add(ambientLight);

    const dirLightFront = new THREE.DirectionalLight(0xffffff, 1.4);
    dirLightFront.position.set(50, 100, 200);
    scene.add(dirLightFront);

    // Dynamic color highlights matching corporate brand design (Crimson #e9262a and cool accents)
    const brandLightBottom = new THREE.DirectionalLight(0xe9262a, 1.8);
    brandLightBottom.position.set(-80, -100, -50);
    scene.add(brandLightBottom);

    const accentLightTop = new THREE.DirectionalLight(0xffffff, 1.0);
    accentLightTop.position.set(0, 180, 50);
    scene.add(accentLightTop);

    // 5. Build Mesh and Texture loader
    const plateWidth = 140;
    const plateHeight = 85;
    const plateDepth = 3;

    const geometry = new THREE.BoxGeometry(plateWidth, plateHeight, plateDepth);
    const textureLoader = new THREE.TextureLoader();
    textureLoader.crossOrigin = "anonymous";

    let loadedMesh: THREE.Mesh | null = null;
    let outlineWire: THREE.LineSegments | null = null;

    // Set fallback immediately then override on texture load
    let activeTexture: THREE.Texture | null = null;

    textureLoader.load(
      imageUrl,
      (texture) => {
        texture.minFilter = THREE.LinearFilter;
        texture.generateMipmaps = false;
        activeTexture = texture;

        // Custom realistic material with specular clearcoat layers to reflect the premium aesthetic
        const material = new THREE.MeshPhysicalMaterial({
          map: texture,
          roughness: 0.15,
          metalness: 0.1,
          clearcoat: 1.0,
          clearcoatRoughness: 0.1,
          side: THREE.DoubleSide,
        });

        loadedMesh = new THREE.Mesh(geometry, material);
        scene.add(loadedMesh);
        stateRef.current.mesh = loadedMesh;

        // Overlay glowing edge wireframe lines
        const edges = new THREE.EdgesGeometry(geometry);
        const wireMaterial = new THREE.LineBasicMaterial({
          color: 0xe9262a,
          linewidth: 1.5,
          transparent: true,
          opacity: 0.6,
        });
        outlineWire = new THREE.LineSegments(edges, wireMaterial);
        loadedMesh.add(outlineWire);
        stateRef.current.wireframe = outlineWire;

        setLoading(false);
      },
      undefined,
      (err) => {
        // Fallback color texture if load fails
        console.error("3D texture loading error", err);
        const colorMat = new THREE.MeshPhysicalMaterial({
          color: 0x18181b,
          roughness: 0.3,
          metalness: 0.2,
          clearcoat: 0.8,
        });
        loadedMesh = new THREE.Mesh(geometry, colorMat);
        scene.add(loadedMesh);
        stateRef.current.mesh = loadedMesh;

        setLoading(false);
      }
    );

    // 6. Scattered ambient geometric particles (spiced up background environment)
    const particleCount = 100;
    const particleGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 450;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 250;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 300;

      // Sparkles with crimson color vs warm white
      const isCrimson = Math.random() > 0.75;
      colors[i * 3] = isCrimson ? 0.914 : 0.4;
      colors[i * 3 + 1] = isCrimson ? 0.149 : 0.4;
      colors[i * 3 + 2] = isCrimson ? 0.165 : 0.4;
    }

    particleGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    particleGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    const particleMat = new THREE.PointsMaterial({
      size: 2.2,
      vertexColors: true,
      transparent: true,
      opacity: 0.6,
      blending: THREE.AdditiveBlending,
    });

    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);
    stateRef.current.points = particles;

    // 7. Event listeners & Interaction managers
    const handlePointerDown = (e: PointerEvent) => {
      stateRef.current.pointerDown = true;
      stateRef.current.startX = e.clientX;
      stateRef.current.startY = e.clientY;
    };

    const handlePointerMove = (e: PointerEvent) => {
      const state = stateRef.current;
      if (state.pointerDown) {
        const deltaX = e.clientX - state.startX;
        const deltaY = e.clientY - state.startY;

        const sensitivity = 0.005;
        state.targetRotationY += deltaX * sensitivity;
        state.targetRotationX += deltaY * sensitivity;

        // Bound vertical rotation to prevent infinite spinning upside down
        state.targetRotationX = THREE.MathUtils.clamp(state.targetRotationX, -Math.PI / 3, Math.PI / 3);

        state.startX = e.clientX;
        state.startY = e.clientY;
      } else {
        // Hover reactive slight tilting when mouse moves without dragging
        const rect = container.getBoundingClientRect();
        const normX = ((e.clientX - rect.left) / rect.width) - 0.5;
        const normY = ((e.clientY - rect.top) / rect.height) - 0.5;

        // Apply a small responsive spring target
        state.targetRotationY = -0.35 + (normX * 0.45);
        state.targetRotationX = 0.15 + (normY * 0.45);
      }
    };

    const handlePointerUp = () => {
      stateRef.current.pointerDown = false;
    };

    container.addEventListener("pointerdown", handlePointerDown);
    container.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);

    // 8. Fluid dynamic sizing & Resizing Observers
    const handleResize = () => {
      if (!container || !canvas) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    const resizeObserver = new ResizeObserver(() => {
      handleResize();
    });
    resizeObserver.observe(container);

    // 9. Animation core loop
    let animationId = 0;
    const clock = new THREE.Clock();

    const renderLoop = () => {
      animationId = requestAnimationFrame(renderLoop);

      const delta = clock.getDelta();
      const elapsed = clock.getElapsedTime();
      const state = stateRef.current;

      // Micro-inertia spring easing
      state.currentRotationX += (state.targetRotationX - state.currentRotationX) * 0.085;
      state.currentRotationY += (state.targetRotationY - state.currentRotationY) * 0.085;

      // Compute gentle harmonic floating rhythm along Vertical axis if not dragging
      if (!state.pointerDown) {
        state.targetYOffset = Math.sin(elapsed * 1.5) * 8;
      }
      state.currentYOffset += (state.targetYOffset - state.currentYOffset) * 0.06;

      if (state.mesh) {
        // Bind calculated easing values
        state.mesh.rotation.x = state.currentRotationX;
        state.mesh.rotation.y = state.currentRotationY;
        state.mesh.position.y = state.currentYOffset;

        // Persistent subtle spinning inside standard scene orbit orientation
        if (!state.pointerDown) {
          state.targetRotationY += 0.15 * delta;
        }

        // Beautiful outline flare pulsing
        if (state.wireframe) {
          const wireMat = state.wireframe.material as THREE.LineBasicMaterial;
          wireMat.opacity = 0.4 + Math.sin(elapsed * 2) * 0.2;
        }
      }

      // Rotate background particle stars elegantly
      if (state.points) {
        state.points.rotation.y = elapsed * 0.012;
      }

      renderer.render(scene, camera);
    };

    renderLoop();

    // 10. Memory cleanups on unmount
    return () => {
      cancelAnimationFrame(animationId);
      resizeObserver.disconnect();
      container.removeEventListener("pointerdown", handlePointerDown);
      container.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);

      geometry.dispose();
      if (activeTexture) {
        (activeTexture as THREE.Texture).dispose();
      }
      if (loadedMesh) {
        const mat = loadedMesh.material as THREE.Material;
        mat.dispose();
      }
      if (outlineWire) {
        outlineWire.geometry.dispose();
        const mat = outlineWire.material as THREE.Material;
        mat.dispose();
      }
      particleGeo.dispose();
      particleMat.dispose();
      renderer.dispose();
    };
  }, [imageUrl]);

  const handleReset = () => {
    stateRef.current.targetRotationX = 0.15;
    stateRef.current.targetRotationY = -0.35;
  };

  return (
    <div className="w-full h-full relative min-h-[220px] sm:min-h-[280px] bg-[#050505] rounded-xl overflow-hidden border border-white/10 flex items-center justify-center group select-none shadow-inner">
      {/* 3D Render Port */}
      <div ref={containerRef} style={{ touchAction: "none" }} className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing">
        <canvas ref={canvasRef} className="w-full h-full block" />
      </div>

      {/* Loading overlay with spinner backdrop */}
      {loading && (
        <div className="absolute inset-0 bg-zinc-950/80 backdrop-blur-md flex flex-col items-center justify-center gap-2 z-10 font-mono text-[9px] text-zinc-400">
          <Loader2 className="w-5 h-5 text-[#e9262a] animate-spin" />
          <span className="uppercase tracking-[0.2em]">GENERATING 3D CASE STAGE...</span>
        </div>
      )}

      {/* Modern, elegant viewport overlays layout */}
      <div className="absolute top-4 left-4 flex gap-1.5 pointer-events-none select-none">
        <div className="px-2 py-0.5 bg-black/80 rounded border border-white/5 font-mono text-[7.5px] text-zinc-400 tracking-widest uppercase">
          VIEWPORT // 3D STAGE
        </div>
        <div className="px-2 py-0.5 bg-black/80 rounded border border-white/5 font-mono text-[7.5px] text-[#e9262a] tracking-widest uppercase">
          ACTIVE INTERACTION
        </div>
      </div>

      <div className="absolute bottom-4 right-4 flex gap-2">
        {/* Reset viewport placement button */}
        <button
          onClick={handleReset}
          className="p-1.5 rounded bg-black/80 hover:bg-zinc-900 border border-white/10 text-zinc-400 hover:text-white transition-all cursor-pointer shadow-md"
          title="Reset stage view"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Ambient glass glare highlight reflection strip */}
      <div className="absolute inset-0 pointer-events-none bg-gradient-to-tr from-white/0 via-red-500/[0.02] to-white/[0.02] mix-blend-overlay" />
    </div>
  );
}
