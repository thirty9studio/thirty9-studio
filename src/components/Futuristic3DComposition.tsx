import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { useTransform, useSpring, MotionValue } from "motion/react";

interface Futuristic3DCompositionProps {
  mouseX: MotionValue<number>;
  mouseY: MotionValue<number>;
}

export default function Futuristic3DComposition({ mouseX, mouseY }: Futuristic3DCompositionProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  // Smooth, luxurious spring configurations to drive mouse interactive uniforms
  const rotSpringConfig = { damping: 45, stiffness: 40, mass: 1.2 };
  const smoothRotY = useSpring(useTransform(mouseX, [-500, 500], [-0.45, 0.45]), rotSpringConfig);
  const smoothRotX = useSpring(useTransform(mouseY, [-500, 500], [-0.45, 0.45]), rotSpringConfig);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Set up an intersection observer to pause heavy updates when offscreen
    let inViewport = true;
    const observer = new IntersectionObserver(([entry]) => {
      inViewport = entry.isIntersecting;
    }, { threshold: 0.01 });
    observer.observe(container);

    // 1. Scene and Screenspace Orthographic Camera Setup
    const scene = new THREE.Scene();
    
    // Screenspace orthographic setup allows our Plane to form a perfect, continuous viewport quad
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    // Render specifications for high quality GPU output
    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });
    
    // Keep device pixel ratio capped at 2 for premium balance of sharpness and high-performance FPS
    const pixelRatio = Math.min(window.devicePixelRatio, 2);
    renderer.setPixelRatio(pixelRatio);

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || 550;
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    // 2. Full-viewport Quad Geometry
    const geometry = new THREE.PlaneGeometry(2, 2);

    // 3. Custom GLSL Shader Material for Fluid GPU Simulation
    const uniforms = {
      uTime: { value: 0 },
      uResolution: { value: new THREE.Vector2(width * pixelRatio, height * pixelRatio) },
      uMouse: { value: new THREE.Vector2(0, 0) },
    };

    const material = new THREE.ShaderMaterial({
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform vec2 uResolution;
        uniform vec2 uMouse;

        varying vec2 vUv;

        // Custom high-performance pseudo-random value generator
        float hash(vec2 p) {
          p = fract(p * vec2(123.34, 456.21));
          p += dot(p, p + 45.32);
          return fract(p.x * p.y);
        }

        // Extremely smooth 2D value noise interpolation
        float noise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          vec2 u = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
            mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
            u.y
          );
        }

        // Multi-octave Fractional Brownian Motion with axial rotation matrices
        float fbm(vec2 p) {
          float value = 0.0;
          float amplitude = 0.5;
          float frequency = 1.0;
          mat2 m = mat2(0.80, 0.60, -0.60, 0.80);
          for (int i = 0; i < 5; i++) {
            value += amplitude * noise(p * frequency);
            p = m * p;
            frequency *= 2.0;
            amplitude *= 0.55;
          }
          return value;
        }

        void main() {
          // A. Normalize coordinates and apply clean aspect-ratio correction
          vec2 uv = vUv;
          float aspect = uResolution.x / uResolution.y;
          vec2 st = (uv - 0.5) * vec2(aspect, 1.0) + 0.5;
          
          // Elevate spatial density of the fluid strands
          st *= 1.7;

          // B. Interactive Parallax Offset based on pre-smoothed Spring motion values
          vec2 mouseOffset = uMouse * 0.20;
          st += mouseOffset;

          // Seamless background continuous evolutionary speed scale
          float t = uTime * 0.075;

          // C. Domain Warping computation (yielding fluid flows and silk strands)
          vec2 q = vec2(0.0);
          q.x = fbm(st + vec2(0.0) + vec2(t * 0.8, t * 0.6));
          q.y = fbm(st + vec2(3.1, 7.8) + vec2(-t * 0.5, t * 0.9));

          vec2 r = vec2(0.0);
          r.x = fbm(st + 3.8 * q + vec2(1.2, 5.4) + vec2(t * 0.35, -t * 0.4));
          r.y = fbm(st + 3.8 * q + vec2(6.5, 2.1) + vec2(-t * 0.2, t * 0.5));

          // Compute final organic warp value
          float f = fbm(st + 4.2 * r);

          // D. Define Premium Creative-Tech Color Palette
          vec3 baseMidnight  = vec3(0.015, 0.002, 0.005);  // Ultimate rich base dark space
          vec3 deepMaroon    = vec3(0.110, 0.010, 0.024);  // Warm deep mahogany / dark wine
          vec3 intenseCrimson = vec3(0.485, 0.015, 0.038);  // Vibrant luxury bloody crimson
          vec3 luxuryOrange   = vec3(0.840, 0.200, 0.035);  // High-contrast warm coral glow
          vec3 vividOrange    = vec3(0.940, 0.310, 0.045);  // Premium bright sunset amber highlight

          // E. Layered interactive color-mixing formulas
          vec3 color = baseMidnight;

          // Combine with deep maroon based on the core noise field
          color = mix(color, deepMaroon, clamp(f * 1.8, 0.0, 1.0));

          // Bleed intense crimson based on domain warping magnitudes & noise values
          float crimsonMask = clamp(length(q) * 1.55 * f, 0.0, 1.0);
          color = mix(color, intenseCrimson, crimsonMask);

          // Blend warm luxury orange peak details
          float orangeMask = clamp(r.x * 1.25 + mouseOffset.x * 0.45, 0.0, 1.0);
          color = mix(color, luxuryOrange, orangeMask * 0.40);

          // Overlay dynamic ambient sun flare in the top section with parallax cursor response
          vec2 flarePosition = vec2(0.25, 1.20) + vec2(uMouse.x * 0.4, uMouse.y * 0.3);
          float flareGlow = smoothstep(1.30, 0.15, length(st - flarePosition));
          color += vividOrange * flareGlow * 0.15;

          // Enhance secondary backlighting illumination for professional aesthetic depth
          float subtleLight = smoothstep(0.46, 0.54, f) * smoothstep(0.56, 0.44, f);
          color += intenseCrimson * subtleLight * 0.07;

          // Fill structural shadows slightly to highlight details
          color += vec3(0.025, 0.006, 0.010) * (1.0 - f);
          color = clamp(color, 0.0, 1.0);

          // F. Micro-Grain Texture Overlay (Disabled)
          float randomGrain = fract(sin(dot(uv.xy, vec2(12.9898, 78.233))) * 43758.5453123);
          float grainStrength = 0.0; // Disabled cinematic/micro grain
          color += (randomGrain - 0.5) * grainStrength;

          gl_FragColor = vec4(color, 1.0);
        }
      `,
      uniforms: uniforms,
      depthTest: false,
      depthWrite: false,
    });

    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    // 4. Resize Listener with Custom Aspect Ratio Updates
    const handleResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || 550;
      renderer.setSize(w, h);
      
      const widthWithPixelRatio = w * pixelRatio;
      const heightWithPixelRatio = h * pixelRatio;
      
      material.uniforms.uResolution.value.set(widthWithPixelRatio, heightWithPixelRatio);
    };

    window.addEventListener("resize", handleResize);

    // 5. High Performance Render Cycle (60fps)
    const clock = new THREE.Clock();
    let animationFrameId: number;

    const render = () => {
      animationFrameId = requestAnimationFrame(render);

      // Pause drawing call if offscreen
      if (!inViewport) {
        return;
      }

      const elapsed = clock.getElapsedTime();
      
      // Feed smooth interpolation parameters to the GPU uniforms
      material.uniforms.uTime.value = elapsed;
      material.uniforms.uMouse.value.set(smoothRotY.get(), smoothRotX.get());

      renderer.render(scene, camera);
    };

    render();

    // 6. Complete Clean up to prevent WebGL memory leaks
    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", handleResize);
      observer.disconnect();
      if (container && renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      geometry.dispose();
      material.dispose();
      renderer.dispose();
    };
  }, [smoothRotY, smoothRotX]);

  return (
    <div className="absolute inset-0 w-full h-full bg-[#030303] overflow-hidden flex items-center justify-center z-0 pointer-events-none">
      {/* Precision system technical layout markers behind fluid visual */}
      <div 
        className="absolute inset-0 opacity-[0.07] z-10" 
        style={{
          backgroundImage: `
            radial-gradient(circle at 1px 1px, rgba(233, 38, 42, 0.20) 1.5px, transparent 0),
            linear-gradient(to right, rgba(255, 255, 255, 0.02) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(255, 255, 255, 0.02) 1px, transparent 1px)
          `,
          backgroundSize: "24px 24px, 72px 72px, 72px 72px",
          backgroundPosition: "center center",
        }}
      />

      {/* Primary ThreeJS Canvas Rendering the Ambient Fluid Surface */}
      <div ref={containerRef} className="absolute inset-0 w-full h-full flex items-center justify-center" />

      {/* High-end cinema grade vignette overlay */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_transparent_45%,_rgba(3,3,3,0.7)_85%,_#030303_100%)] z-10 pointer-events-none" />
    </div>
  );
}
