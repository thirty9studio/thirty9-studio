import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { Project } from "../types";
import { ArrowLeft, ArrowRight, ArrowUpRight, Maximize2 } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface ProjectsThreeDCarouselProps {
  projects: Project[];
  setSelectedProject: (project: Project) => void;
  brandingImg: string;
  uiuxImg: string;
  motionImg: string;
}

export default function ProjectsThreeDCarousel({
  projects,
  setSelectedProject,
  brandingImg,
  uiuxImg,
  motionImg,
}: ProjectsThreeDCarouselProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  
  // Keep values in refs for the ThreeJS animation loop to avoid dependency invalidation
  const stateRef = useRef({
    activeIndex: 0,
    targetRotation: 0,
    currentRotation: 0,
    pointerDown: false,
    startX: 0,
    startRotation: 0,
    meshes: [] as THREE.Mesh[],
    wireframes: [] as THREE.LineSegments[],
  });

  const getImgUrl = (p: Project) => {
    if (p.visualUrl === "branding") return brandingImg;
    if (p.visualUrl === "uiux") return uiuxImg;
    if (p.visualUrl === "motion") return motionImg;
    return p.visualUrl;
  };

  const activeProject = projects[activeIndex];

  // Sync state index to stateRef
  useEffect(() => {
    stateRef.current.activeIndex = activeIndex;
    // Each index separation represents a fraction of 2*PI circle
    const count = projects.length;
    if (count > 0) {
      stateRef.current.targetRotation = -(activeIndex * (Math.PI * 2 / count));
    }
  }, [activeIndex, projects.length]);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas || projects.length === 0) return;

    // 1. Scene, Camera, & Renderer setup
    const scene = new THREE.Scene();
    scene.fog = THREE.FogExp2 ? new THREE.FogExp2(0x080808, 0.0018) : null;

    const aspect = container.clientWidth / container.clientHeight;
    const camera = new THREE.PerspectiveCamera(45, aspect, 1, 1000);
    camera.position.set(0, 0, 480);

    const renderer = new THREE.WebGLRenderer({
      canvas: canvas,
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);

    // 2. Load Textures & Build 3D Project Plates
    const count = projects.length;
    const radius = 250; // Orbital ring distance
    const plateWidth = 190;
    const plateHeight = 110;

    const textureLoader = new THREE.TextureLoader();
    textureLoader.crossOrigin = "anonymous";

    const meshes: THREE.Mesh[] = [];
    const wireframes: THREE.LineSegments[] = [];
    const pivot = new THREE.Group();
    scene.add(pivot);

    // Common Plane Geometry
    const geometry = new THREE.BoxGeometry(plateWidth, plateHeight, 2);

    projects.forEach((project, idx) => {
      // Load individual image texture
      const texture = textureLoader.load(getImgUrl(project), (tex) => {
        tex.minFilter = THREE.LinearFilter;
        tex.generateMipmaps = false;
      });

      // Realistic metal-gloss shader material
      const material = new THREE.MeshPhysicalMaterial({
        map: texture,
        roughness: 0.25,
        metalness: 0.1,
        clearcoat: 0.8,
        clearcoatRoughness: 0.1,
        side: THREE.DoubleSide,
      });

      const mesh = new THREE.Mesh(geometry, material);

      // Positioning in circular ring formation
      const theta = (idx / count) * Math.PI * 2;
      mesh.position.set(
        Math.sin(theta) * radius,
        0,
        Math.cos(theta) * radius
      );
      
      // Make mesh face outwards from original pivot center position
      mesh.rotation.y = theta;
      pivot.add(mesh);
      meshes.push(mesh);

      // Wireframe glow outline for Thirty9 branding feel
      const edges = new THREE.EdgesGeometry(geometry);
      const lineMat = new THREE.LineBasicMaterial({ 
        color: idx === activeIndex ? 0xe9262a : 0x222222,
        linewidth: 2,
        transparent: true,
        opacity: 0.8
      });
      const wireframe = new THREE.LineSegments(edges, lineMat);
      // Align wireframe on top of box mesh
      wireframe.position.copy(mesh.position);
      wireframe.rotation.copy(mesh.rotation);
      pivot.add(wireframe);
      wireframes.push(wireframe);
    });

    stateRef.current.meshes = meshes;
    stateRef.current.wireframes = wireframes;

    // 3. Space Particles dust layer
    const particleCount = 180;
    const particleGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount; i++) {
      // Scattered coordinates within 3D orbit cloud spectrum
      positions[i * 3] = (Math.random() - 0.5) * 800;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 400;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 800;

      // Thirty9 Brand palette dust: mostly gray white with subtle red hints
      const isRed = Math.random() > 0.8;
      colors[i * 3] = isRed ? 0.91 : 0.4;
      colors[i * 3 + 1] = isRed ? 0.15 : 0.4;
      colors[i * 3 + 2] = isRed ? 0.16 : 0.4;
    }

    particleGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    particleGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    // Spatial glowing point elements
    const particleMat = new THREE.PointsMaterial({
      size: 3,
      vertexColors: true,
      transparent: true,
      opacity: 0.45,
      blending: THREE.AdditiveBlending,
    });

    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // 4. Lights Setup
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
    scene.add(ambientLight);

    // High energy directional light to catch dynamic specular reflections
    const dirLight1 = new THREE.DirectionalLight(0xffffff, 1.2);
    dirLight1.position.set(0, 150, 300);
    scene.add(dirLight1);

    // Red light accents from beneath
    const redLight = new THREE.DirectionalLight(0xe9262a, 1.8);
    redLight.position.set(0, -180, 50);
    scene.add(redLight);

    // 5. Responsive Resize Handler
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

    // 6. Interaction Event Handlers
    const onPointerDown = (e: PointerEvent) => {
      stateRef.current.pointerDown = true;
      stateRef.current.startX = e.clientX;
      stateRef.current.startRotation = stateRef.current.targetRotation;
      setIsDragging(true);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!stateRef.current.pointerDown) return;
      const deltaX = e.clientX - stateRef.current.startX;
      // Convert linear mouse drag delta to angular arc variation
      const sensitivity = 0.007;
      stateRef.current.targetRotation = stateRef.current.startRotation + (deltaX * sensitivity);
    };

    const onPointerUp = () => {
      if (!stateRef.current.pointerDown) return;
      stateRef.current.pointerDown = false;
      setIsDragging(false);

      // Snapping rotation alignment to closest card index coordinate
      const currentRot = stateRef.current.targetRotation;
      const anglePerProject = (Math.PI * 2) / count;
      
      // Compute fractional steps moved
      let fractionIdx = -currentRot / anglePerProject;
      // Handle bounds wrapping correctly
      fractionIdx = ((fractionIdx % count) + count) % count;
      const snappedIdx = Math.round(fractionIdx) % count;

      setActiveIndex(snappedIdx);
    };

    container.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);

    // 7. Core Cinematic Render Animation loop
    let animationFrameId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      const delta = clock.getDelta();
      const state = stateRef.current;

      // Inertial spring rotation lerping
      state.currentRotation += (state.targetRotation - state.currentRotation) * 0.085;
      pivot.rotation.y = state.currentRotation;

      // Animate drifting dust particles beautifully
      particles.rotation.y += 0.015 * delta;
      particles.rotation.z += 0.01 * delta;

      // Dynamically highlight and space active plates vs inactive plates
      meshes.forEach((mesh, idx) => {
        // Calculate relative angular proximity to active focus target (0 index offset position facing camera)
        // Correct rotating offsets using mod
        const theta = (idx / count) * Math.PI * 2;
        const currentAngle = (theta + state.currentRotation) % (Math.PI * 2);
        
        // Find normalized distance to focus point directly in front of camera
        // A cosine difference calculates this distance elegantly
        const forwardSimilarity = Math.cos(currentAngle); // Closes to 1 when directly in front, -1 furthest

        // Lerp size / position elevation depending on focus distance
        const scaleFactor = THREE.MathUtils.lerp(0.85, 1.15, (forwardSimilarity + 1) / 2);
        mesh.scale.set(scaleFactor, scaleFactor, 1);
        
        // Update wireframe matching outline transformations
        const wire = wireframes[idx];
        if (wire) {
          wire.scale.copy(mesh.scale);
          
          // Elevate lines color glow active state
          const lineMaterial = wire.material as THREE.LineBasicMaterial;
          if (idx === state.activeIndex) {
            lineMaterial.color.setHex(0xe9262a);
            lineMaterial.opacity = 0.95;
          } else {
            // Faded color for out-of-focus assets
            lineMaterial.color.setHex(0x1a1a1a);
            lineMaterial.opacity = 0.3 + (forwardSimilarity + 1) * 0.15;
          }
        }
      });

      renderer.render(scene, camera);
    };

    animate();

    // 8. Clean up scope on unmount
    return () => {
      cancelAnimationFrame(animationFrameId);
      resizeObserver.disconnect();
      container.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);

      // Dispose webgl memory assets
      geometry.dispose();
      meshes.forEach(m => {
        const mat = m.material as THREE.Material;
        mat.dispose();
      });
      wireframes.forEach(w => {
        w.geometry.dispose();
        const mat = w.material as THREE.Material;
        mat.dispose();
      });
      particleGeo.dispose();
      particleMat.dispose();
      renderer.dispose();
    };
  }, [projects, brandingImg, uiuxImg, motionImg]);

  // Utility arrows controls
  const handlePrev = () => {
    setActiveIndex((prev) => (prev === 0 ? projects.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev === projects.length - 1 ? 0 : prev + 1));
  };

  return (
    <div className="space-y-10">
      {/* 3D Kinetic Workspace Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
        
        {/* Interactive canvas quadrant (lg:col-span-7) */}
        <div className="lg:col-span-7 flex flex-col justify-between relative min-h-[320px] sm:min-h-[440px] md:min-h-[480px] bg-[#070707] border border-zinc-900 rounded-3xl overflow-hidden shadow-[0_30px_70px_rgba(0,0,0,0.85)] group">
          
          {/* Spatial Canvas underlay */}
          <div ref={containerRef} style={{ touchAction: "none" }} className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing" data-cursor="drag">
            <canvas ref={canvasRef} className="w-full h-full block" />
            
            {/* Visual Framing UI Elements for creative identity */}
            <div className="absolute inset-x-0 top-0 p-5 flex justify-between pointer-events-none select-none">
              <div className="font-mono text-[8px] tracking-[0.2em] text-[#e9262a] uppercase font-bold flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#e9262a] animate-pulse" />
                3D CREATIVE SHOWCASE ENGINE
              </div>
              <div className="font-mono text-[8px] tracking-[0.2em] text-zinc-650 uppercase font-semibold text-zinc-500">
                DRAG OR SWIPE SHAPE TO REVOLVE
              </div>
            </div>

            {/* Circular coordinate focus visual indicators in background center */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 border border-zinc-900/40 rounded-full pointer-events-none select-none z-0">
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 border border-[#e9262a]/5 rounded-full" />
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-[1px] bg-zinc-900/60" />
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-16 w-[1px] bg-zinc-900/60" />
            </div>

            {/* Real-time coordinates in watermarks */}
            <div className="absolute bottom-5 left-5 pointer-events-none select-none font-mono text-[8px] text-zinc-650 text-zinc-600 uppercase flex gap-4">
              <span>X_ROT: {stateRef.current.currentRotation.toFixed(3)}_RAD</span>
              <span>GRID_COORD: ID_{activeIndex + 1}</span>
            </div>

            {/* Specular Glow highlight overlay on active card */}
            <div className="absolute bottom-5 right-5 pointer-events-none select-none">
              <div className="flex gap-1">
                {projects.map((_, i) => (
                  <div 
                    key={i} 
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      i === activeIndex ? "w-4.5 bg-[#e9262a]" : "w-1.5 bg-zinc-800"
                    }`}
                  />
                ))}
              </div>
            </div>

          </div>
        </div>

        {/* Dynamic Descriptive Panel (lg:col-span-5) */}
        <div className="lg:col-span-5 flex flex-col justify-between p-8 bg-[#0c0c0c] border border-zinc-900 rounded-3xl relative overflow-hidden text-left min-h-[380px]">
          {/* Underlay light beam */}
          <div className="absolute top-0 right-0 w-48 h-48 bg-[#e9262a]/5 blur-[80px] pointer-events-none" />
          
          <AnimatePresence mode="wait">
            {activeProject && (
              <motion.div
                key={activeProject.id}
                initial={{ opacity: 0, x: 25 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -25 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-6 flex-1 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-sm font-black text-[#e9262a]">
                      [{String(activeIndex + 1).padStart(2, "0")}]
                    </span>
                    <div className="h-[1px] w-8 bg-zinc-850 bg-zinc-805 bg-zinc-800" />
                    <span className="px-2.5 py-0.5 bg-zinc-900 text-[8px] font-mono tracking-widest uppercase text-zinc-400 font-bold border border-zinc-800 rounded-sm">
                      {activeProject.category}
                    </span>
                  </div>

                  <div className="space-y-2 mt-4">
                    <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white uppercase font-sans">
                      {activeProject.title}
                    </h3>
                    <p className="text-[10px] font-mono tracking-[0.2em] text-[#e9262a] uppercase font-black">
                      &bull; {activeProject.tagline}
                    </p>
                  </div>

                  <p className="text-xs sm:text-sm text-zinc-450 text-zinc-400 font-light leading-relaxed pt-3 max-w-md">
                    {activeProject.description}
                  </p>

                  {/* Impact Stats Display Case */}
                  {activeProject.metrics && activeProject.metrics.length > 0 && (
                    <div className="grid grid-cols-2 gap-4 mt-6 pt-5 border-t border-zinc-900/60 font-mono">
                      <div className="space-y-1">
                        <span className="text-[7.5px] text-zinc-500 font-bold uppercase tracking-widest block leading-none">PRIMARY IMPACT</span>
                        <span className="text-white text-base sm:text-lg font-black tracking-tight block">
                          {activeProject.metrics[0]}
                        </span>
                      </div>
                      {activeProject.metrics[1] && (
                        <div className="space-y-1">
                          <span className="text-[7.5px] text-zinc-500 font-bold uppercase tracking-widest block leading-none">SECONDARY OUTCOME</span>
                          <span className="text-zinc-400 text-xs font-semibold block truncate mt-1">
                            {activeProject.metrics[1]}
                          </span>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Additional Metrics tags */}
                  {activeProject.metrics && activeProject.metrics.length > 2 && (
                    <div className="mt-5 space-y-1.5">
                      <span className="text-[7.5px] font-mono text-zinc-500 tracking-widest uppercase font-bold block">VERIFIED METRICS</span>
                      <div className="flex flex-wrap gap-1.5">
                        {activeProject.metrics.slice(2).map((met, mIdx) => (
                          <span key={mIdx} className="px-2 py-0.5 rounded-sm bg-zinc-950 border border-zinc-900 text-zinc-500 font-mono text-[8px] uppercase">
                            {met}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Explore Action button syncing with modal launch */}
                <div className="pt-6 border-t border-zinc-900/40 flex items-center justify-between gap-4">
                  <button
                    onClick={() => setSelectedProject(activeProject)}
                    className="flex-1 flex items-center justify-center gap-2 py-3 px-5 rounded-xl bg-white text-black font-semibold font-mono text-[9.5px] tracking-widest uppercase hover:bg-zinc-100 transition-all duration-300 shadow-md group cursor-pointer"
                  >
                    EXPLORE CASE RECORD
                    <ArrowUpRight className="w-3.5 h-3.5 text-[#e9262a] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Interactive controls steering wheel deck */}
          <div className="flex items-center justify-between gap-3 mt-6 pt-5 border-t border-zinc-900/40">
            <div className="font-mono text-[8.5px] text-zinc-500 uppercase">
              SELECTION SEQUENCE: <span className="text-white font-black">{activeIndex + 1}</span> // <span className="text-zinc-650">{projects.length}</span>
            </div>
            
            <div className="flex items-center gap-2">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handlePrev}
                className="w-10 h-10 rounded-full border border-zinc-900 hover:border-[#e9262a] flex items-center justify-center text-zinc-400 hover:text-white hover:bg-zinc-900 cursor-pointer"
                id="btn-3d-prev"
              >
                <ArrowLeft className="w-4 h-4" />
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleNext}
                className="w-10 h-10 rounded-full border border-zinc-900 hover:border-[#e9262a] flex items-center justify-center text-zinc-400 hover:text-white hover:bg-zinc-900 cursor-pointer"
                id="btn-3d-next"
              >
                <ArrowRight className="w-4 h-4" />
              </motion.button>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
