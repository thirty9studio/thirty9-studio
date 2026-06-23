import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { Compass, ArrowLeft } from "lucide-react";
import GlitchHeading from "../GlitchHeading";

interface NotFoundViewProps {
  setCurrentTab: (tab: string) => void;
}

export default function NotFoundView({ setCurrentTab }: NotFoundViewProps) {
  const canvasContainerRef = useRef<HTMLDivElement>(null);
  const mouseRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const container = canvasContainerRef.current;
    if (!container) return;

    // 1. Scene, Camera, Renderer Setup
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 100);
    camera.position.z = 8;

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(renderer.domElement);

    // Group to hold all interactive 3D meshes for mouse rotation
    const interactiveGroup = new THREE.Group();
    scene.add(interactiveGroup);

    // 2. 3D Torus Knot Geometry
    const torusKnotGeometry = new THREE.TorusKnotGeometry(1.6, 0.45, 150, 16, 2, 3);

    // Material A: Glowing Crimson Wireframe Mesh
    const wireframeMaterial = new THREE.MeshBasicMaterial({
      color: 0xe9262a,
      wireframe: true,
      transparent: true,
      opacity: 0.38,
      blending: THREE.AdditiveBlending
    });
    const torusMesh = new THREE.Mesh(torusKnotGeometry, wireframeMaterial);
    interactiveGroup.add(torusMesh);

    // Material B: Glowing White Vertices Particle Cloud
    const particleMaterial = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.045,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending
    });
    const torusPoints = new THREE.Points(torusKnotGeometry, particleMaterial);
    interactiveGroup.add(torusPoints);

    // 3. Cybernetic Starfield (Lost coordinates floating)
    const starCount = 180;
    const starGeometry = new THREE.BufferGeometry();
    const positions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount * 3; i += 3) {
      positions[i] = (Math.random() - 0.5) * 12;
      positions[i + 1] = (Math.random() - 0.5) * 12;
      positions[i + 2] = (Math.random() - 0.5) * 8 - 2;
    }
    starGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    
    const starMaterial = new THREE.PointsMaterial({
      color: 0xe9262a,
      size: 0.035,
      transparent: true,
      opacity: 0.45,
      blending: THREE.AdditiveBlending
    });
    const stars = new THREE.Points(starGeometry, starMaterial);
    scene.add(stars);

    // 4. Mouse movement telemetry tracking
    const handleMouseMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      const relativeX = e.clientX - rect.left;
      const relativeY = e.clientY - rect.top;
      
      // Normalize coordinate coordinates between -1 and 1
      mouseRef.current.x = (relativeX / rect.width) * 2 - 1;
      mouseRef.current.y = -(relativeY / rect.height) * 2 + 1;
    };
    
    window.addEventListener("mousemove", handleMouseMove);

    // 5. Resize observer to handle canvas size updates dynamically
    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", handleResize);

    // 6. High Performance Render & Animation Cycle
    const clock = new THREE.Clock();
    let animationFrameId: number;

    let targetRotX = 0;
    let targetRotY = 0;
    let currentRotX = 0;
    let currentRotY = 0;

    const tick = () => {
      animationFrameId = requestAnimationFrame(tick);

      const elapsed = clock.getElapsedTime();

      // Continuous slow baseline rotations
      torusMesh.rotation.y = elapsed * 0.15;
      torusPoints.rotation.y = elapsed * 0.15;
      stars.rotation.y = -elapsed * 0.04;

      // Elastic physical spring interpolation for interactive cursor tilt
      targetRotY = mouseRef.current.x * 0.85;
      targetRotX = -mouseRef.current.y * 0.85;

      currentRotX += (targetRotX - currentRotX) * 0.06;
      currentRotY += (targetRotY - currentRotY) * 0.06;

      interactiveGroup.rotation.x = currentRotX;
      interactiveGroup.rotation.y = currentRotY;

      // Pulsate scale to emulate quantum signal breathing
      const scale = 1.0 + Math.sin(elapsed * 1.5) * 0.04;
      interactiveGroup.scale.set(scale, scale, scale);

      renderer.render(scene, camera);
    };

    tick();

    // 7. Cleanup
    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("resize", handleResize);
      if (container && renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      torusKnotGeometry.dispose();
      wireframeMaterial.dispose();
      particleMaterial.dispose();
      starGeometry.dispose();
      starMaterial.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div className="max-w-4xl mx-auto px-6 py-28 text-center text-zinc-300 font-sans space-y-12 relative z-10 flex flex-col items-center justify-center min-h-[75vh]">
      {/* Decorative Blur Background Elements */}
      <div className="absolute -left-20 -top-20 w-80 h-80 bg-[#e9262a]/5 rounded-full blur-[90px] pointer-events-none" />
      <div className="absolute -right-20 -bottom-20 w-80 h-80 bg-[#e9262a]/5 rounded-full blur-[90px] pointer-events-none" />

      <div className="space-y-6 relative z-10 flex flex-col items-center justify-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-zinc-900 border border-zinc-800 rounded-full select-none text-[8.5px] font-mono tracking-widest text-[#e9262a] uppercase font-black">
          <Compass className="w-3.5 h-3.5 text-[#e9262a]" /> 
          ERROR ROUTE // COORDINATE PURGED
        </div>

        <div className="flex flex-col items-center justify-center">
          <GlitchHeading 
            text="404" 
            as="h1" 
            className="text-7xl sm:text-8xl font-black text-white uppercase tracking-tighter drop-shadow-[0_0_35px_rgba(233,38,42,0.15)]"
          />
        </div>
      </div>

      {/* Futuristic 3D Cyber-Radar Viewport Scanner */}
      <div className="relative w-72 h-72 sm:w-[360px] sm:h-[360px] border border-white/[0.04] bg-[#070707]/90 rounded-3xl p-1 shadow-[0_30px_70px_rgba(0,0,0,0.8)] flex items-center justify-center select-none group z-10">
        <div className="absolute top-4 left-5 font-mono text-[7.5px] text-zinc-600 tracking-wider">SYS.LOC // 0x404</div>
        <div className="absolute top-4 right-5 font-mono text-[7.5px] text-zinc-600 tracking-wider">SCANNER_STATE: ACTIVE</div>
        <div className="absolute bottom-4 left-5 font-mono text-[7.5px] text-[#e9262a] tracking-widest animate-pulse font-bold">● SIGNAL LOST // NO RESPONSE</div>
        <div className="absolute bottom-4 right-5 font-mono text-[7.5px] text-zinc-600 tracking-wider">DEV_COORDINATES: UNRESOLVED</div>
        
        {/* Dynamic target HUD lines */}
        <div className="absolute inset-5 border border-white/[0.015] pointer-events-none rounded-2xl" />
        <div className="absolute inset-9 border border-dashed border-[#e9262a]/5 pointer-events-none rounded-xl" />
        <div className="absolute top-1/2 left-4 right-4 h-[1px] bg-white/[0.005] pointer-events-none" />
        <div className="absolute left-1/2 top-4 bottom-4 w-[1px] bg-white/[0.005] pointer-events-none" />

        {/* Floating crosshair details */}
        <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 font-mono text-[11px] text-zinc-800 pointer-events-none font-light">
          +
        </span>

        {/* Interactive 3D Canvas Containment */}
        <div ref={canvasContainerRef} className="w-full h-full rounded-2xl overflow-hidden pointer-events-auto" />
      </div>

      <div className="max-w-md mx-auto space-y-8 relative z-10">
        <p className="text-zinc-400 text-sm sm:text-base leading-relaxed font-light font-sans">
          The requested system node coordinate does not exist. It may have been relocated, purged, or is currently resting off-grid in another visual dimension.
        </p>

        {/* Blueprint telemetry diagnostics metadata parameter logs */}
        <div className="p-5 bg-zinc-950/70 border border-zinc-900/60 rounded-xl font-mono text-[9px] text-zinc-500 text-left space-y-2 select-none">
          <div className="flex justify-between border-b border-zinc-900/40 pb-1.5 font-bold">
            <span>PARAMETER LOG</span>
            <span className="text-[#e9262a]">ERROR_0x404</span>
          </div>
          <div className="flex justify-between">
            <span>REQUEST NODE</span>
            <span className="text-zinc-400 uppercase">{window.location.pathname}</span>
          </div>
          <div className="flex justify-between">
            <span>TELEMETRY STATE</span>
            <span className="text-zinc-400">UNRESOLVED / DEVIANT</span>
          </div>
          <div className="flex justify-between">
            <span>RESOLUTION NODE</span>
            <span className="text-zinc-400">NULL PORTAL ROUTE</span>
          </div>
        </div>

        <div className="pt-4 flex items-center justify-center">
          <button
            onClick={() => setCurrentTab("home")}
            className="group inline-flex items-center gap-3 px-8 py-4 bg-[#e9262a] hover:bg-white text-white hover:text-black font-mono tracking-widest text-[10px] uppercase rounded-full cursor-pointer transition-all duration-300 shadow-[0_4px_20px_rgba(233,38,42,0.15)] font-bold"
          >
            <ArrowLeft className="w-4 h-4 transition-transform duration-300 group-hover:-translate-x-1" />
            <span>Back to Portal</span>
          </button>
        </div>
      </div>
    </div>
  );
}
