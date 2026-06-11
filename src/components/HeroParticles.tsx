import React, { useEffect, useRef } from "react";
import * as THREE from "three";

interface HeroParticlesProps {
  heroMouseRef: React.RefObject<{ x: number; y: number; active: boolean }>;
}

export default function HeroParticles({ heroMouseRef }: HeroParticlesProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current || typeof window === "undefined") return;

    const container = containerRef.current;
    let width = container.clientWidth;
    let height = container.clientHeight;

    // Set up an intersection observer to pause heavy updates when offscreen
    let inViewport = true;
    const observer = new IntersectionObserver(([entry]) => {
      inViewport = entry.isIntersecting;
    }, { threshold: 0.01 });
    observer.observe(container);

    // 1. Scene, Camera (Perspective), and Renderer setup
    const scene = new THREE.Scene();
    
    // Position camera so depth matches coordinate math easily
    const camera = new THREE.PerspectiveCamera(60, width / height, 1, 1500);
    camera.position.z = 400;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    // 2. Generate a custom high-quality glow particle texture on-the-fly to avoid dependency gaps
    const createCircularGlowTexture = () => {
      const canvas = document.createElement("canvas");
      canvas.width = 64;
      canvas.height = 64;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
        // Pure Thirty9 Studio brand red: #ED1C24
        gradient.addColorStop(0, "rgba(237, 28, 36, 1)");
        gradient.addColorStop(0.2, "rgba(237, 28, 36, 0.8)");
        gradient.addColorStop(0.5, "rgba(237, 28, 36, 0.2)");
        gradient.addColorStop(1, "rgba(237, 28, 36, 0)");
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, 64, 64);
      }
      const texture = new THREE.CanvasTexture(canvas);
      return texture;
    };

    const particleTexture = createCircularGlowTexture();

    // 3. Setup individual particles data structures
    const count = 110;
    const particlesData: Array<{
      x: number;
      y: number;
      z: number;
      vx: number;
      vy: number;
      vz: number;
      baseX: number;
      baseY: number;
      baseZ: number;
      size: number;
      speed: number;
      orbitRadius: number;
      orbitSpeed: number;
      angle: number;
      phase: number;
      groupIndex: number;
    }> = [];

    // Define 3 size groups for incredible parallax & depth density mapping (4px to 20px)
    // Small (4px-8px, furthest/slowest), Medium (8px-13px), Large (13px-20px, highly active foreground)
    const positionsByGroup: [number[], number[], number[]] = [[], [], []];
    const originalPositionsByGroup: [number[], number[], number[]] = [[], [], []];

    for (let i = 0; i < count; i++) {
      // Symmetrical layered arrangement outward from the central core
      const spawnRadius = 80 + Math.random() * 280;
      const spawnAngle = Math.random() * Math.PI * 2;
      const x = Math.cos(spawnAngle) * spawnRadius;
      const y = Math.sin(spawnAngle) * spawnRadius;
      const z = (Math.random() - 0.5) * 300; // Deep 3D field

      let groupIndex = 1; // Default medium
      let size = 10;
      if (i < 50) {
        groupIndex = 0; // Small
        size = 4 + Math.random() * 4;
      } else if (i > 90) {
        groupIndex = 2; // Large
        size = 14 + Math.random() * 6;
      } else {
        groupIndex = 1; // Medium
        size = 8 + Math.random() * 5;
      }

      const pData = {
        x,
        y,
        z,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        vz: (Math.random() - 0.5) * 0.2,
        baseX: x,
        baseY: y,
        baseZ: z,
        size,
        speed: 0.01 + Math.random() * 0.02,
        orbitRadius: 15 + Math.random() * 45,
        orbitSpeed: (0.005 + Math.random() * 0.015) * (Math.random() > 0.5 ? 1 : -1),
        angle: Math.random() * Math.PI * 2,
        phase: Math.random() * Math.PI * 2,
        groupIndex,
      };

      particlesData.push(pData);
      positionsByGroup[groupIndex].push(x, y, z);
      originalPositionsByGroup[groupIndex].push(x, y, z);
    }

    // Create 3 separate Points groups with size-attenuated materials for physical perspective representation
    const pointsGeometries: THREE.BufferGeometry[] = [];
    const pointsObjects: THREE.Points[] = [];
    const materials: THREE.PointsMaterial[] = [];

    const sizes = [5.5, 10.5, 17.5]; // Central size indices for each group
    const opacities = [0.45, 0.75, 0.95];

    for (let g = 0; g < 3; g++) {
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute("position", new THREE.Float32BufferAttribute(positionsByGroup[g], 3));
      pointsGeometries.push(geometry);

      const material = new THREE.PointsMaterial({
        size: sizes[g],
        map: particleTexture,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false, // Prevents black edge clipping issues completely
        opacity: opacities[g],
        sizeAttenuation: true, // Auto scales smaller in distance (true 3D)
      });
      materials.push(material);

      const points = new THREE.Points(geometry, material);
      pointsObjects.push(points);
      scene.add(points);
    }

    // 4. Track mouse speeds & inertias for smooth interactive reactions
    const lastMouseCoords = { x: 0, y: 0 };
    let currentMouseSpeed = 0;
    let smoothedMouseSpeed = 0;

    // 5. Animation frame driver loop
    let animationId: number;
    let time = 0;

    const tick = () => {
      animationId = requestAnimationFrame(tick);
      
      // Pause math calculations and draw calls if offscreen
      if (!inViewport) {
        return;
      }

      time += 0.01;

      // Determine dimensions limits in 3D scene space based on camera viewport properties
      const fovRad = (camera.fov * Math.PI) / 180;
      const halfHeight3D = Math.tan(fovRad / 2) * camera.position.z;
      const halfWidth3D = halfHeight3D * (width / height);

      // Map DOM mouse pixel locations to clean 3D coordinate space correctly
      let target3DX = 0;
      let target3DY = 0;
      let mouseIsActive = false;

      if (heroMouseRef.current && heroMouseRef.current.active) {
        mouseIsActive = true;
        const mouseXNormalized = (heroMouseRef.current.x - width / 2) / (width / 2);
        const mouseYNormalized = -(heroMouseRef.current.y - height / 2) / (height / 2);

        target3DX = mouseXNormalized * halfWidth3D;
        target3DY = mouseYNormalized * halfHeight3D;

        // Calculate cursor speed (fluidity mapping)
        const dx = target3DX - lastMouseCoords.x;
        const dy = target3DY - lastMouseCoords.y;
        currentMouseSpeed = Math.sqrt(dx * dx + dy * dy);
        lastMouseCoords.x = target3DX;
        lastMouseCoords.y = target3DY;
      } else {
        currentMouseSpeed = 0;
      }

      // Dynamic easing filter for mouse speed transitions
      smoothedMouseSpeed += (currentMouseSpeed - smoothedMouseSpeed) * 0.1;

      // Reset coordinates arrays buffers per group
      const indices = [0, 0, 0];
      const positionsArrs = [
        pointsGeometries[0].getAttribute("position") as THREE.BufferAttribute,
        pointsGeometries[1].getAttribute("position") as THREE.BufferAttribute,
        pointsGeometries[2].getAttribute("position") as THREE.BufferAttribute,
      ];

      // Central logo brand coordinator position (3D element sits exactly at center space 0, 0, 0)
      const logoCenter = new THREE.Vector3(0, 0, 0);

      particlesData.forEach((p) => {
        let forceX = 0;
        let forceY = 0;
        let forceZ = 0;

        // Dynamic distance metrics to cursor
        const toCursorX = target3DX - p.x;
        const toCursorY = target3DY - p.y;
        const toCursorZ = 0 - p.z;
        const distanceToCursor = Math.sqrt(toCursorX * toCursorX + toCursorY * toCursorY + toCursorZ * toCursorZ);

        // Distance to central logo brand shape
        const toLogoX = logoCenter.x - p.x;
        const toLogoY = logoCenter.y - p.y;
        const toLogoZ = logoCenter.z - p.z;
        const distanceToLogo = Math.sqrt(toLogoX * toLogoX + toLogoY * toLogoY + toLogoZ * toLogoZ);

        // Base continuous organic drift
        p.vx += Math.sin(time * 1.5 + p.phase) * 0.003;
        p.vy += Math.cos(time * 1.5 + p.phase) * 0.003;
        p.vz += Math.sin(time * 0.5 + p.phase) * 0.001;

        if (mouseIsActive) {
          // GATHER & MAGNETIC PHYSICS: Attract directly towards users mouse pointer
          const attractionStrength = p.groupIndex === 2 ? 0.07 : p.groupIndex === 1 ? 0.045 : 0.025;
          
          if (distanceToCursor > 2) {
            // Speed adaptive magnetic pull: faster cursor movements stretch the orbit lines fluidly
            const speedModifier = 1 + smoothedMouseSpeed * 0.25;
            
            forceX += (toCursorX / distanceToCursor) * attractionStrength * speedModifier;
            forceY += (toCursorY / distanceToCursor) * attractionStrength * speedModifier;
            forceZ += (toCursorZ / distanceToCursor) * attractionStrength;

            // ORGANIC ORBITING: Spin patterns around cursor position
            const orbitFactor = Math.sin(time * 2 + p.phase) * 0.25 + 0.65;
            const perpX = -toCursorY / distanceToCursor;
            const perpY = toCursorX / distanceToCursor;

            // When user hovering/still cursor -> particles gather as a compact soft glowing halo halo
            const isCursorHovering = smoothedMouseSpeed < 0.25;
            const targetOrbitRadius = isCursorHovering ? p.orbitRadius * 0.52 : p.orbitRadius * 1.35;
            const wrapPull = (distanceToCursor - targetOrbitRadius) * 0.015;

            // Steer into a helical organic aura
            p.vx += perpX * p.orbitSpeed * orbitFactor * (isCursorHovering ? 0.8 : 1.25);
            p.vy += perpY * p.orbitSpeed * orbitFactor * (isCursorHovering ? 0.8 : 1.25);
            
            // Constrain particles to hover halo
            p.vx -= (toCursorX / distanceToCursor) * wrapPull;
            p.vy -= (toCursorY / distanceToCursor) * wrapPull;
          }

          // LOGO ELEMENT ENERGY COUPLING
          // Determine if mouse is nearby the central 3D brand logo (triggers coordinate translation attraction bridge)
          const mouseDistanceToLogo = Math.sqrt(target3DX * target3DX + target3DY * target3DY);
          const cursorNearLogoRadius = halfWidth3D * 0.42; // Symmetrical detection bounds

          if (mouseDistanceToLogo < cursorNearLogoRadius && distanceToLogo < 250) {
            // Attract particles strongly towards the rotating brand panels
            const bridgePull = (1 - distanceToLogo / 250) * 0.085;
            forceX += (toLogoX / distanceToLogo) * bridgePull;
            forceY += (toLogoY / distanceToLogo) * bridgePull;
            forceZ += (toLogoZ / distanceToLogo) * bridgePull;

            // Elegant wrap behavior: wrap circular layers cylindrical style around Y-axis
            const horizontalRadius = Math.sqrt(p.x * p.x + p.z * p.z);
            if (horizontalRadius > 5) {
              const theta = Math.atan2(p.z, p.x);
              // Circular vector flow around the logo central body
              const wrapSpeed = 0.015 * (p.groupIndex === 2 ? 1.5 : 0.8);
              p.vx += -Math.sin(theta) * wrapSpeed;
              p.vz += Math.cos(theta) * wrapSpeed;
            }
          }
        } else {
          // If no active mouse: return to beautiful symmetrical continuous drift orbits around center HQ
          const homePullStrength = 0.0008;
          p.vx += (p.baseX - p.x) * homePullStrength;
          p.vy += (p.baseY - p.y) * homePullStrength;
          p.vz += (p.baseZ - p.z) * homePullStrength;

          // Continuous gentle ambient cylinder rotation
          const distFromCenter = Math.sqrt(p.x * p.x + p.z * p.z);
          if (distFromCenter > 20) {
            p.vx += (-p.z / distFromCenter) * 0.022;
            p.vz += (p.x / distFromCenter) * 0.022;
          }
        }

        // Apply forces with drag resistances and speeds
        p.vx += forceX;
        p.vy += forceY;
        p.vz += forceZ;

        // Premium Inertia Coefficient damping
        const inertiaDamping = mouseIsActive ? 0.94 : 0.965;
        p.vx *= inertiaDamping;
        p.vy *= inertiaDamping;
        p.vz *= inertiaDamping;

        // Apply velocities step
        p.x += p.vx;
        p.y += p.vy;
        p.z += p.vz;

        // Absolute boundaries containment
        const boxSizeX = halfWidth3D * 1.35;
        const boxSizeY = halfHeight3D * 1.35;
        if (Math.abs(p.x) > boxSizeX) {
          p.x = Math.sign(p.x) * -boxSizeX;
          p.vx *= -0.2;
        }
        if (Math.abs(p.y) > boxSizeY) {
          p.y = Math.sign(p.y) * -boxSizeY;
          p.vy *= -0.2;
        }
        if (Math.abs(p.z) > 400) {
          p.z = Math.sign(p.z) * -400;
          p.vz *= -0.2;
        }

        // Write coordinates updates to the corresponding group attribute buffers array directly
        const gIdx = p.groupIndex;
        const arrayIdx = indices[gIdx];
        const posAttr = positionsArrs[gIdx];

        posAttr.setXYZ(arrayIdx, p.x, p.y, p.z);
        indices[gIdx]++;
      });

      // Commit changes to GPU for execution (ultra-fast single Draw Calls)
      positionsArrs.forEach((posAttr) => {
        posAttr.needsUpdate = true;
      });

      // Subtly rotate groups slightly over time for continuous space parallax parallax
      pointsObjects[0].rotation.y = time * 0.025;
      pointsObjects[1].rotation.y = time * -0.015;
      pointsObjects[2].rotation.y = time * 0.035;

      renderer.render(scene, camera);
    };

    tick();

    // 6. Symmetrical window resize handlers
    const handleResize = () => {
      if (!containerRef.current) return;
      width = container.clientWidth;
      height = container.clientHeight;

      camera.aspect = width / height;
      camera.updateProjectionMatrix();

      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    };

    const resizeObserver = new ResizeObserver(() => handleResize());
    resizeObserver.observe(container);

    // 7. Cleanup operations
    return () => {
      cancelAnimationFrame(animationId);
      resizeObserver.disconnect();
      observer.disconnect();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      
      // Dispose materials & geometries
      pointsGeometries.forEach((geom) => geom.dispose());
      materials.forEach((mat) => mat.dispose());
      particleTexture.dispose();
      renderer.dispose();
    };
  }, [heroMouseRef]);

  return (
    <div
      ref={containerRef}
      id="hero-red-particle-canvas-container"
      className="absolute inset-0 w-full h-full pointer-events-none overflow-hidden z-[5] select-none scale-100"
    />
  );
}
