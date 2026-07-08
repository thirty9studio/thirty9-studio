import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";

/**
 * Premium Three.js background canvas rendering.
 * Serves an optimized image sequence representing the centerpiece brand sculpture.
 * Handles scroll scrubbing (mapping scroll to active frames) and 3D parallax hover movement
 * with zero React-level re-render costs.
 */
export default function HeroVideoBackground() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [mounted, setMounted] = useState(false);
  // Detect mobile/tablet to skip Three.js entirely on touch devices and small screens (improves mobile/tablet performance)
  const isMobile = typeof window !== "undefined" && (window.innerWidth < 1024 || ('ontouchstart' in window) || (navigator.maxTouchPoints > 0));
  const isInViewportRef = useRef(true);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    // Skip Three.js on mobile — static image is rendered instead
    if (isMobile) return;
    if (!canvasRef.current || !containerRef.current) return;

    const canvas = canvasRef.current;
    const container = containerRef.current;

    const observer = new IntersectionObserver(
      ([entry]) => {
        isInViewportRef.current = entry.isIntersecting;
      },
      { threshold: 0.01 }
    );
    observer.observe(container);

    // 1. Scene & Camera Setup
    const scene = new THREE.Scene();

    let w = window.innerWidth;
    let h = window.innerHeight;
    const camera = new THREE.PerspectiveCamera(50, w / h, 0.1, 100);
    camera.position.z = 5;

    // High performance WebGL context
    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setClearColor(0x000000, 1.0); // Matches dark luxury theme

    // 2. Texture Loading, Preloading & Caching System
    const textureLoader = new THREE.TextureLoader();
    const textureCache = new Map<number, THREE.Texture>();
    const loadingFrames = new Set<number>();

    // Calculate aspect ratio mapping to fit canvas like css 'object-fit: cover'
    const adjustTextureMapping = (texture: THREE.Texture) => {
      const screenAspect = window.innerWidth / window.innerHeight;
      const imageAspect = 1920 / 1080; // 16:9 base images

      texture.wrapS = THREE.ClampToEdgeWrapping;
      texture.wrapT = THREE.ClampToEdgeWrapping;

      if (screenAspect > imageAspect) {
        texture.repeat.set(1, imageAspect / screenAspect);
        texture.offset.set(0, (1 - imageAspect / screenAspect) / 2);
      } else {
        texture.repeat.set(screenAspect / imageAspect, 1);
        texture.offset.set((1 - screenAspect / imageAspect) / 2, 0);
      }
      texture.needsUpdate = true;
    };

    const frameStep = 4;

    // Preload nearby stepped frames asynchronously to support buttery scrolling
    const preloadFrames = (centerFrame: number) => {
      // Find the closest valid frame that is aligned to our step (e.g. 1, 5, 9, 13...)
      const steppedCenter = Math.min(384, Math.max(1, Math.floor((centerFrame - 1) / frameStep) * frameStep + 1));
      const framesToLoad = [steppedCenter];
      
      // Load 2 stepped frames forward, and 1 stepped frame backward
      for (let offset = 1; offset <= 2; offset++) {
        const next = steppedCenter + offset * frameStep;
        if (next <= 384) framesToLoad.push(next);
      }
      for (let offset = 1; offset <= 1; offset++) {
        const prev = steppedCenter - offset * frameStep;
        if (prev >= 1) framesToLoad.push(prev);
      }

      framesToLoad.forEach((frameIdx) => {
        if (!textureCache.has(frameIdx) && !loadingFrames.has(frameIdx)) {
          loadingFrames.add(frameIdx);
          const path = `/images/home-banner-bg/${String(frameIdx).padStart(5, '0')}.png`;
          textureLoader.load(
            path,
            (texture) => {
              texture.minFilter = THREE.LinearFilter;
              texture.magFilter = THREE.LinearFilter;
              texture.colorSpace = THREE.SRGBColorSpace;
              adjustTextureMapping(texture);
              textureCache.set(frameIdx, texture);
              loadingFrames.delete(frameIdx);
            },
            undefined,
            () => {
              loadingFrames.delete(frameIdx);
            }
          );
        }
      });
    };

    // Preload and show initial frame
    const loadInitialFrame = () => {
      const path = `/images/home-banner-bg/00001.png`;
      textureLoader.load(path, (texture) => {
        texture.minFilter = THREE.LinearFilter;
        texture.magFilter = THREE.LinearFilter;
        texture.colorSpace = THREE.SRGBColorSpace;
        adjustTextureMapping(texture);
        textureCache.set(1, texture);
        material.map = texture;
        material.needsUpdate = true;
      });
      preloadFrames(1);
    };

    // 3. Construct 3D Plane Mesh for background presentation
    const vFOV = (camera.fov * Math.PI) / 180;
    const planeH = 2 * Math.tan(vFOV / 2) * camera.position.z;
    const planeW = planeH * camera.aspect;

    const geometry = new THREE.PlaneGeometry(1, 1);
    const material = new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: 1.0,
      depthWrite: false,
      depthTest: false,
    });
    const plane = new THREE.Mesh(geometry, material);
    plane.scale.set(planeW, planeH, 1);
    scene.add(plane);

    loadInitialFrame();

    // 4. Mouse Move state tracking (Tilt + Offset)
    const mouse = {
      x: 0,
      y: 0,
      targetX: 0,
      targetY: 0,
      active: false,
    };

    const handleMouseMove = (e: MouseEvent) => {
      mouse.active = true;
      // Coordinate mapped from center [-0.5 to 0.5]
      mouse.targetX = (e.clientX / window.innerWidth) - 0.5;
      mouse.targetY = (e.clientY / window.innerHeight) - 0.5;
    };

    const handleMouseLeave = () => {
      mouse.active = false;
      mouse.targetX = 0;
      mouse.targetY = 0;
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseleave", handleMouseLeave);

    // 5. Scroll Frame-Scrubbing tracking state variables
    let lastFrame = 1;
    let animFrameId: number;

    // 6. High-Performance Frame Loop (Uses direct native window scroll reads to bypass React redraw overhead)
    const tick = () => {
      if (document.hidden || !isInViewportRef.current) {
        animFrameId = requestAnimationFrame(tick);
        return;
      }

      // Smooth interactive hover lerping
      mouse.x += (mouse.targetX - mouse.x) * 0.05;
      mouse.y += (mouse.targetY - mouse.y) * 0.05;

      // 3D Parallax: slight shift in position and subtle angular tilt
      const targetPosX = mouse.x * 0.45;
      const targetPosY = -mouse.y * 0.35;
      const targetRotY = mouse.x * 0.18;
      const targetRotX = -mouse.y * 0.12;

      plane.position.x += (targetPosX - plane.position.x) * 0.06;
      plane.position.y += (targetPosY - plane.position.y) * 0.06;
      plane.rotation.y += (targetRotY - plane.rotation.y) * 0.06;
      plane.rotation.x += (targetRotX - plane.rotation.x) * 0.06;

      // Frame scrubbing scroll computations aligned to stepped frames
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const scrollFraction = Math.min(1, Math.max(0, scrollTop / window.innerHeight));
      
      // Calculate current frame index scaled and rounded to closest multiple of frameStep + 1
      const totalSteppedFrames = Math.floor(384 / frameStep);
      const stepIndex = Math.min(totalSteppedFrames - 1, Math.max(0, Math.floor(scrollFraction * totalSteppedFrames)));
      const currentFrame = Math.min(384, stepIndex * frameStep + 1);

      if (currentFrame !== lastFrame) {
        lastFrame = currentFrame;
        preloadFrames(currentFrame);

        // Bind matched frame texture
        let texture = textureCache.get(currentFrame);
        if (!texture) {
          // Fallback to the closest loaded cache texture index to prevent empty flickers
          let minDiff = Infinity;
          let closestIdx = 1;
          for (const cachedIdx of textureCache.keys()) {
            const diff = Math.abs(cachedIdx - currentFrame);
            if (diff < minDiff) {
              minDiff = diff;
              closestIdx = cachedIdx;
            }
          }
          texture = textureCache.get(closestIdx);
        }

        if (texture) {
          material.map = texture;
          material.needsUpdate = true;
        }
      }

      renderer.render(scene, camera);
      animFrameId = requestAnimationFrame(tick);
    };

    tick();

    // 7. Responsive Rescale handling
    const handleResize = () => {
      w = window.innerWidth;
      h = window.innerHeight;

      renderer.setSize(w, h);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));

      camera.aspect = w / h;
      camera.updateProjectionMatrix();

      const newPlaneH = 2 * Math.tan((camera.fov * Math.PI) / 360) * camera.position.z;
      const newPlaneW = newPlaneH * camera.aspect;
      plane.scale.set(newPlaneW, newPlaneH, 1);

      textureCache.forEach((texture) => {
        adjustTextureMapping(texture);
      });
    };

    window.addEventListener("resize", handleResize);

    // GC cleanup on component teardown
    return () => {
      observer.disconnect();
      cancelAnimationFrame(animFrameId);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseleave", handleMouseLeave);
      window.removeEventListener("resize", handleResize);

      geometry.dispose();
      material.dispose();
      textureCache.forEach((t) => t.dispose());
      renderer.dispose();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 w-full h-full select-none pointer-events-none z-0 bg-black overflow-hidden"
    >
      {/* Mobile: cinematic static cover frame with slow CSS zoom-out — no Three.js WebGL and no 5MB video download */}
      <div
        className="hero-video-zoom absolute inset-0 w-full h-full bg-cover bg-center block md:hidden"
        style={{
          backgroundImage: "url('/images/home-banner-bg/00001.png')"
        }}
      />

      {/* Desktop: Three.js scroll-scrubbed canvas animation */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full opacity-100 hidden md:block"
      />

      {/* Dark overlays for text readability contrast */}
      <div className="absolute inset-0 bg-black/40 pointer-events-none z-[1]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(0,0,0,0.1)_0%,rgba(0,0,0,0.6)_100%)] pointer-events-none z-[1]" />

      {/* Sealed shadow fade-out onto bottom boundaries */}
      <div className="absolute bottom-0 inset-x-0 h-32 bg-gradient-to-t from-black via-black/30 to-transparent pointer-events-none z-[2]" />
    </div>
  );
}
