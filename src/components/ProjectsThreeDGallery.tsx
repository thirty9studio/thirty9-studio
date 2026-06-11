import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { Project } from "../types";
import { ArrowUpRight, Maximize2, Move, RefreshCw, ZoomIn, Info } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface ProjectsThreeDGalleryProps {
  projects: Project[];
  setSelectedProject: (project: Project) => void;
  brandingImg: string;
  uiuxImg: string;
  motionImg: string;
}

export default function ProjectsThreeDGallery({
  projects,
  setSelectedProject,
  brandingImg,
  uiuxImg,
  motionImg,
}: ProjectsThreeDGalleryProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  const [hoveredProject, setHoveredProject] = useState<Project | null>(null);
  const [isOrbiting, setIsOrbiting] = useState(false);

  // Keep interaction variables in a single ref to avoid re-initializing the animation loop on React state changes
  const stateRef = useRef({
    pointerDown: false,
    startX: 0,
    startY: 0,
    targetRotationX: 0.1,
    targetRotationY: 0,
    currentRotationX: 0.1,
    currentRotationY: 0,
    targetZoom: 450,
    currentZoom: 450,
    meshes: [] as { mesh: THREE.Mesh; project: Project; basePos: THREE.Vector3; baseRot: THREE.Euler }[],
    raycaster: new THREE.Raycaster(),
    mouse: new THREE.Vector2(),
  });

  const getImgUrl = (p: Project) => {
    if (p.visualUrl === "branding") return brandingImg;
    if (p.visualUrl === "uiux") return uiuxImg;
    if (p.visualUrl === "motion") return motionImg;
    return p.visualUrl;
  };

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas || projects.length === 0) return;

    // 1. Scene, Fog, and Camera Setup
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x050505, 0.0016);

    const aspect = container.clientWidth / container.clientHeight;
    const camera = new THREE.PerspectiveCamera(45, aspect, 1, 1500);
    camera.position.set(0, 0, stateRef.current.currentZoom);

    // 2. High-Performance WebGL Renderer
    const renderer = new THREE.WebGLRenderer({
      canvas: canvas,
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);

    // 3. Multi-point Studio cinematic lighting layout
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);

    const frontLight = new THREE.DirectionalLight(0xffffff, 1.5);
    frontLight.position.set(80, 200, 300);
    scene.add(frontLight);

    const brandRedLightSrc = new THREE.DirectionalLight(0xe9262a, 2.5);
    brandRedLightSrc.position.set(-150, -120, 100);
    scene.add(brandRedLightSrc);

    const blueLightAccent = new THREE.DirectionalLight(0x2d3fe3, 1.2);
    blueLightAccent.position.set(150, 100, -80);
    scene.add(blueLightAccent);

    // 4. Position plates as a curved Lookbook Matrix Center
    const pivot = new THREE.Group();
    scene.add(pivot);

    const textureLoader = new THREE.TextureLoader();
    textureLoader.crossOrigin = "anonymous";

    const platesCount = projects.length;
    
    // Single arced ribbon layout for a continuous panoramic screen sequence exactly like the reference
    const spacerX = 120; // Adjusted spacing for tall portrait cards
    const radiusOfCurve = 440; // Slightly tighter curve matching the reference picture

    const plateWidth = 90;   // Tall portrait card width (similar to reference)
    const plateHeight = 140; // Tall portrait card height (similar to reference)
    const geometry = new THREE.BoxGeometry(plateWidth, plateHeight, 3);

    const initializedMeshes: { mesh: THREE.Mesh; project: Project; basePos: THREE.Vector3; baseRot: THREE.Euler }[] = [];

    // Add central glowing neon laser divide line matching the visual design division marker from reference image
    const laserGeom = new THREE.CylinderGeometry(0.7, 0.7, 280, 8);
    const laserMat = new THREE.MeshBasicMaterial({
      color: 0xe9262a, // Using premium company brand red instead of green
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
    });
    const laserMesh = new THREE.Mesh(laserGeom, laserMat);
    // Position it slightly in front of center plate depth
    laserMesh.position.set(0, 0, 12); 
    scene.add(laserMesh);

    projects.forEach((proj, index) => {
      // Line up all cards on a single horizontal arced belt
      const rawX = (index - (platesCount - 1) / 2) * spacerX;
      const angle = rawX / radiusOfCurve;

      // Wrap onto a subtle cylindrical curve to give stunning luxury visual depth
      const posX = Math.sin(angle) * radiusOfCurve;
      const posZ = (Math.cos(angle) * radiusOfCurve) - radiusOfCurve; 
      const posY = 0; // Single tidy row alignment

      // Texture loader triggers
      const texture = textureLoader.load(getImgUrl(proj), (tex) => {
        tex.minFilter = THREE.LinearFilter;
        tex.generateMipmaps = false;
      });

      const material = new THREE.MeshPhysicalMaterial({
        map: texture,
        roughness: 0.18,
        metalness: 0.15,
        clearcoat: 1.0,
        clearcoatRoughness: 0.12,
        side: THREE.DoubleSide,
      });

      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(posX, posY, posZ);

      // Face toward center focus point
      mesh.rotation.y = angle;
      mesh.userData = { project: proj, basePosition: mesh.position.clone(), baseRotation: mesh.rotation.clone() };

      pivot.add(mesh);

      // Edge outline wire glows
      const edges = new THREE.EdgesGeometry(geometry);
      const wireMat = new THREE.LineBasicMaterial({
        color: 0x444444,
        linewidth: 1.5,
        transparent: true,
        opacity: 0.45,
      });
      const wire = new THREE.LineSegments(edges, wireMat);
      mesh.add(wire);

      initializedMeshes.push({
        mesh: mesh,
        project: proj,
        basePos: mesh.position.clone(),
        baseRot: mesh.rotation.clone(),
      });
    });

    stateRef.current.meshes = initializedMeshes;

    // Adjust camera Z zoom relative to elements bounds for gorgeous immersion
    const defaultZoom = 370;
    stateRef.current.targetZoom = defaultZoom;
    stateRef.current.currentZoom = defaultZoom;
    camera.position.z = defaultZoom;

    // 5. Ambient stars / nebula dust elements
    const starCount = 220;
    const starGeo = new THREE.BufferGeometry();
    const starPositions = new Float32Array(starCount * 3);
    const starColors = new Float32Array(starCount * 3);

    for (let i = 0; i < starCount; i++) {
      starPositions[i * 3] = (Math.random() - 0.5) * 1100;
      starPositions[i * 3 + 1] = (Math.random() - 0.5) * 700;
      starPositions[i * 3 + 2] = (Math.random() - 0.5) * 800;

      const isBrandRed = Math.random() > 0.82;
      starColors[i * 3] = isBrandRed ? 0.914 : 0.45;
      starColors[i * 3 + 1] = isBrandRed ? 0.149 : 0.45;
      starColors[i * 3 + 2] = isBrandRed ? 0.165 : 0.45;
    }

    starGeo.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
    starGeo.setAttribute("color", new THREE.BufferAttribute(starColors, 3));

    const starMat = new THREE.PointsMaterial({
      size: 2.8,
      vertexColors: true,
      transparent: true,
      opacity: 0.5,
      blending: THREE.AdditiveBlending,
    });

    const starsPoints = new THREE.Points(starGeo, starMat);
    scene.add(starsPoints);

    // 6. Dynamic Resize Observer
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

    // 7. Event listeners & Raycasting managers
    let currentlyIntersection: THREE.Mesh | null = null;

    const getRelativeMouseCoordinates = (clientX: number, clientY: number) => {
      const rect = container.getBoundingClientRect();
      const x = ((clientX - rect.left) / rect.width) * 2 - 1;
      const y = -((clientY - rect.top) / rect.height) * 2 + 1;
      return { x, y };
    };

    const handlePointerDown = (e: PointerEvent) => {
      stateRef.current.pointerDown = true;
      stateRef.current.startX = e.clientX;
      stateRef.current.startY = e.clientY;
    };

    const handlePointerMove = (e: PointerEvent) => {
      const state = stateRef.current;
      
      // Update mouse for Raycaster ray intersects
      const mouseCoords = getRelativeMouseCoordinates(e.clientX, e.clientY);
      state.mouse.x = mouseCoords.x;
      state.mouse.y = mouseCoords.y;

      if (state.pointerDown) {
        setIsOrbiting(true);
        const deltaX = e.clientX - state.startX;
        const deltaY = e.clientY - state.startY;

        const sensitivity = 0.0055;
        state.targetRotationY += deltaX * sensitivity;
        state.targetRotationX += deltaY * sensitivity;

        // Bound rotational ceiling/floor to avoid inverted coordinates
        state.targetRotationX = THREE.MathUtils.clamp(state.targetRotationX, -Math.PI / 4, Math.PI / 4);

        state.startX = e.clientX;
        state.startY = e.clientY;
      }
    };

    const handlePointerUp = (e: PointerEvent) => {
      const state = stateRef.current;
      const dragDeltaX = Math.abs(e.clientX - state.startX);
      const dragDeltaY = Math.abs(e.clientY - state.startY);

      state.pointerDown = false;
      setIsOrbiting(false);

      // Treat as click ONLY if user did not drag/orbit extensively
      if (dragDeltaX < 4 && dragDeltaY < 4) {
        // Fire laser raycast to capture clicked plate
        state.raycaster.setFromCamera(state.mouse, camera);
        
        // Extract plain mesh objects list for checking intersects
        const testableMeshes = state.meshes.map(item => item.mesh);
        const intersects = state.raycaster.intersectObjects(testableMeshes);

        if (intersects.length > 0) {
          const clickedMesh = intersects[0].object as THREE.Mesh;
          const correspondingProject = clickedMesh.userData.project as Project;
          if (correspondingProject) {
            setSelectedProject(correspondingProject);
          }
        }
      }
    };

    container.addEventListener("pointerdown", handlePointerDown);
    container.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);

    // 8. Core render timeline loop
    let animationFrameId = 0;
    const clock = new THREE.Clock();

    const animateScene = () => {
      animationFrameId = requestAnimationFrame(animateScene);

      const delta = clock.getDelta();
      const time = clock.getElapsedTime();
      const state = stateRef.current;

      // Spring cameras inertia updates
      state.currentRotationX += (state.targetRotationX - state.currentRotationX) * 0.09;
      state.currentRotationY += (state.targetRotationY - state.currentRotationY) * 0.09;
      state.currentZoom += (state.targetZoom - state.currentZoom) * 0.09;

      // Apply coordinates tracking to the group root pivot
      pivot.rotation.x = state.currentRotationX;
      pivot.rotation.y = state.currentRotationY;
      camera.position.z = state.currentZoom;

      // Drift background stars/particles upwards like cinematic heat embers
      const positionsAttr = starGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < starCount; i++) {
        let pY = positionsAttr.getY(i);
        pY += 0.75; // slow upward drift speed
        if (pY > 350) {
          pY = -350; // wrap to bottom
        }
        positionsAttr.setY(i, pY);
      }
      positionsAttr.needsUpdate = true;

      starsPoints.rotation.y = time * 0.005;

      if (!state.pointerDown) {
        // Very slow ambient float rotation when idle
        state.targetRotationY += 0.018 * delta;
      }

      // Check current raycast intersects to trigger beautiful hovering spring elevation
      state.raycaster.setFromCamera(state.mouse, camera);
      const meshList = state.meshes.map(item => item.mesh);
      const intersects = state.raycaster.intersectObjects(meshList);

      let focusedMesh: THREE.Mesh | null = null;
      if (intersects.length > 0) {
        focusedMesh = intersects[0].object as THREE.Mesh;
      }

      // Update hovered state reactive UI
      if (focusedMesh) {
        if (currentlyIntersection !== focusedMesh) {
          currentlyIntersection = focusedMesh;
          const proj = focusedMesh.userData.project as Project;
          setHoveredProject(proj);
        }
      } else {
        if (currentlyIntersection !== null) {
          currentlyIntersection = null;
          setHoveredProject(null);
        }
      }

      // Animate translation states for all meshes based on focus highlight state
      state.meshes.forEach(({ mesh, basePos, baseRot }) => {
        const isHovered = mesh === currentlyIntersection;

        // Pull hovered card forward along its surface Normal and expand edges glow
        const targetZ = isHovered ? basePos.z + 32 : basePos.z;
        const targetY = isHovered ? basePos.y + 4 : basePos.y;
        
        // Easing interpolation
        mesh.position.z += (targetZ - mesh.position.z) * 0.12;
        mesh.position.y += (targetY - mesh.position.y) * 0.12;

        // Custom specular lighting highlight feedback on material
        const mat = mesh.material as THREE.MeshPhysicalMaterial;
        mat.emissive.setHex(isHovered ? 0x220505 : 0x000000);

        // Render edge outline wireframe highlights on hover
        const wire = mesh.children[0] as THREE.LineSegments;
        if (wire) {
          const wireMat = wire.material as THREE.LineBasicMaterial;
          if (isHovered) {
            wireMat.color.setHex(0xe9262a);
            wireMat.opacity = 0.95;
          } else {
            wireMat.color.setHex(0x333333);
            wireMat.opacity = 0.45;
          }
        }
      });

      renderer.render(scene, camera);
    };

    animateScene();

    // 9. Memory cleaning sequence on unmount
    return () => {
      cancelAnimationFrame(animationFrameId);
      resizeObserver.disconnect();
      container.removeEventListener("pointerdown", handlePointerDown);
      container.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);

      // Clean graphics buffer memories
      geometry.dispose();
      initializedMeshes.forEach(m => {
        const mat = m.mesh.material as THREE.Material;
        mat.dispose();
        
        const wire = m.mesh.children[0] as THREE.LineSegments;
        if (wire) {
          wire.geometry.dispose();
          const wireMat = wire.material as THREE.Material;
          wireMat.dispose();
        }
      });
      starGeo.dispose();
      starMat.dispose();
      renderer.dispose();
    };
  }, [projects, brandingImg, uiuxImg, motionImg]);

  const handleResetStage = () => {
    stateRef.current.targetRotationX = 0.1;
    stateRef.current.targetRotationY = 0;
  };

  const handleZoomIn = () => {
    stateRef.current.targetZoom = Math.max(250, stateRef.current.targetZoom - 60);
  };

  const handleZoomOut = () => {
    stateRef.current.targetZoom = Math.min(750, stateRef.current.targetZoom + 60);
  };

  return (
    <div className="space-y-6">
      {/* 3D Immersive Grid Platform Canvas */}
      <div className="relative min-h-[460px] sm:min-h-[580px] md:min-h-[640px] bg-[#050505] border border-zinc-900 rounded-3xl overflow-hidden shadow-[0_35px_80px_rgba(0,0,0,0.92)] group">
        
        {/* Core Canvas container mount */}
        <div ref={containerRef} className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing select-none z-0">
          <canvas ref={canvasRef} className="w-full h-full block" />
        </div>

        {/* HUD UI Header overlay inside staging container */}
        <div className="absolute inset-x-0 top-0 p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between pointer-events-none select-none z-10 gap-3">
          <div className="space-y-1">
            <div className="font-mono text-[8px] tracking-[0.25em] text-[#e9262a] uppercase font-bold flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#e9262a] animate-pulse" />
              INTEGRATED 3D STAGING MATRIX
            </div>
            <p className="text-[10px] text-zinc-500 font-mono uppercase tracking-wider">
              DISPLAYING ALL ACTIVE CASE RECORDS SIMULTANEOUSLY
            </p>
          </div>
          
          <div className="px-3 py-1 bg-black/85 rounded-full border border-white/5 font-mono text-[8px] text-zinc-400 tracking-widest uppercase flex items-center gap-2">
            <Move className="w-3 h-3 text-[#e9262a]" />
            DRAG TO ROTATE SCENE &bull; HOVER PLATES &bull; CLICK TO EXPLORE
          </div>
        </div>

        {/* Navigation / Staging Action Buttons overlay */}
        <div className="absolute bottom-6 left-6 flex items-center gap-2.5 z-10">
          <button
            onClick={handleResetStage}
            className="p-2 sm:p-2.5 rounded-xl bg-black/90 hover:bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white transition-all cursor-pointer shadow-lg flex items-center gap-1.5 font-mono text-[8.5px] tracking-widest uppercase font-bold"
            title="Recenter 3D camera staging alignment"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">RECENTER CAMERA</span>
          </button>
          
          <div className="p-1 rounded-xl bg-black/95 border border-zinc-800 flex items-center gap-1 shadow-lg">
            <button
              onClick={handleZoomIn}
              className="p-1.5 rounded bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white transition-all cursor-pointer"
              title="Zoom Camera closer"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <span className="text-[7.5px] font-mono text-zinc-500 px-1 select-none">VIEWPORT</span>
            <button
              onClick={handleZoomOut}
              className="p-1.5 rounded bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white transition-all cursor-pointer"
              title="Zoom Camera further"
            >
              <ZoomIn className="w-3.5 h-3.5 rotate-180" />
            </button>
          </div>
        </div>

        {/* Real-time Dynamic Floating HUD card responding to Mouse Hover */}
        <div className="absolute bottom-6 right-6 max-w-sm w-[260px] sm:w-[320px] pointer-events-none select-none z-10">
          <AnimatePresence mode="wait">
            {hoveredProject ? (
              <motion.div
                key={hoveredProject.id}
                initial={{ opacity: 0, y: 15, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 15, scale: 0.96 }}
                transition={{ duration: 0.28, ease: "easeOut" }}
                className="p-5 rounded-2xl bg-black/95 border border-[#e9262a]/30 shadow-[0_20px_50px_rgba(0,0,0,0.95)] backdrop-blur-md relative"
              >
                {/* Curved specular corner light bar */}
                <div className="absolute top-0 left-0 w-8 h-[1px] bg-[#e9262a]" />
                <div className="absolute top-0 left-0 w-[1px] h-8 bg-[#e9262a]" />

                <div className="space-y-3 text-left">
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 bg-zinc-900 border border-zinc-800 text-zinc-400 font-mono text-[7px] uppercase tracking-widest font-bold rounded-sm">
                      {hoveredProject.category}
                    </span>
                    <span className="text-[7px] font-mono text-zinc-500 uppercase tracking-widest font-black flex items-center gap-1">
                      LASER ALIGNED // CLICK
                    </span>
                  </div>

                  <div className="space-y-0.5">
                    <h4 className="text-sm sm:text-base font-extrabold text-white tracking-tight uppercase leading-snug">
                      {hoveredProject.title}
                    </h4>
                    <p className="text-[8.5px] font-mono tracking-[0.15em] text-[#e9262a] uppercase font-black truncate">
                      &bull; {hoveredProject.tagline}
                    </p>
                  </div>

                  <p className="text-[10px] sm:text-xs text-zinc-450 text-zinc-400 leading-relaxed font-light line-clamp-2">
                    {hoveredProject.description}
                  </p>

                  {hoveredProject.metrics && hoveredProject.metrics.length > 0 && (
                    <div className="pt-2.5 border-t border-zinc-900/60 flex items-center justify-between font-mono">
                      <div>
                        <span className="text-[6.5px] text-zinc-550 text-zinc-550 text-zinc-500 uppercase font-black block leading-none">PRIMARY IMPACT</span>
                        <span className="text-white text-xs font-black block mt-1">
                          {hoveredProject.metrics[0]}
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="text-[6.5px] text-zinc-500 uppercase font-black block leading-none">ACTION FLAG</span>
                        <span className="text-[#e9262a] text-[8.5px] uppercase font-black block mt-1 flex items-center justify-end gap-1">
                          EXPLORE CASE <ArrowUpRight className="w-2.5 h-2.5" />
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="default-hud"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="p-4 rounded-xl bg-zinc-950/80 border border-zinc-900 backdrop-blur-md text-left text-zinc-500 font-mono text-[8px] tracking-widest uppercase flex items-center gap-2"
              >
                <Info className="w-3.5 h-3.5 text-[#e9262a] animate-pulse" />
                <span>HOVER ANY 3D PLATE FOR DETAILED SPECS TELEMETRY</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Ambient glare filter layer */}
        <div className="absolute inset-0 pointer-events-none bg-gradient-to-tr from-white/0 via-red-500/[0.01] to-white/[0.02] mix-blend-overlay z-10" />
      </div>

      {/* Structured Feature Columns matching the reference image layout precisely */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-10 text-center max-w-6xl mx-auto select-none border-t border-zinc-900/40">
        <div className="space-y-2">
          <h5 className="text-[14px] sm:text-[15px] font-bold text-white tracking-wide">
            Lightning-Fast Strategy & Design
          </h5>
          <p className="text-[11px] sm:text-[12px] text-zinc-500 leading-relaxed font-light font-sans max-w-full md:max-w-xs mx-auto">
            From sketch ideas to high-fidelity, interactive 3D digital frameworks in hours.
          </p>
        </div>
        
        <div className="space-y-2">
          <h5 className="text-[14px] sm:text-[15px] font-bold text-white tracking-wide">
            Bespoke Creative Customization
          </h5>
          <p className="text-[11px] sm:text-[12px] text-zinc-500 leading-relaxed font-light font-sans max-w-full md:max-w-xs mx-auto">
            Fine-tune active color coordinates, spatial orientations, typography layers, and core assets.
          </p>
        </div>
        
        <div className="space-y-2">
          <h5 className="text-[14px] sm:text-[15px] font-bold text-white tracking-wide">
            Industrial-Grade Deliverables
          </h5>
          <p className="text-[11px] sm:text-[12px] text-zinc-500 leading-relaxed font-light font-sans max-w-full md:max-w-xs mx-auto">
            Acquire pristine interactive codebases, production assets, and vector blueprint records.
          </p>
        </div>
      </div>
    </div>
  );
}
