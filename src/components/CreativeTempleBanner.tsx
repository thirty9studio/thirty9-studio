import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { motion } from "motion/react";
import { ArrowDown } from "lucide-react";

interface Node {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  pulsePhase: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  life: number;
  maxLife: number;
}

export default function CreativeTempleBanner() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [dimensions, setDimensions] = useState({ width: 1200, height: 800 });
  const isInViewportRef = useRef(true);

  // Intersection Observer to prevent offscreen rendering without state re-renders
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        isInViewportRef.current = entry.isIntersecting;
      },
      { threshold: 0.01 }
    );
    observer.observe(el);

    return () => {
      observer.disconnect();
    };
  }, []);
  const mouseRef = useRef({ 
    x: 0, 
    y: 0, 
    targetX: 0, 
    targetY: 0,
    pixelX: 0,
    pixelY: 0,
    targetPixelX: 0,
    targetPixelY: 0,
    hasMoved: false
  });
  const nodesRef = useRef<Node[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const timeRef = useRef<number>(0);

  // Initialize Network Nodes and Particle Embers inside the glowing sphere
  useEffect(() => {
    // 1. Generate network nodes
    const nodesList: Node[] = [];
    for (let i = 0; i < 24; i++) {
      nodesList.push({
        x: Math.random(),
        y: 0.5 + Math.random() * 0.45, // concentrate near bottom & mid
        vx: (Math.random() - 0.5) * 0.015,
        vy: (Math.random() - 0.5) * 0.012,
        radius: 1.2 + Math.random() * 2.2,
        alpha: 0.2 + Math.random() * 0.5,
        pulsePhase: Math.random() * Math.PI * 2,
      });
    }
    nodesRef.current = nodesList;

    // 2. Generate atmospheric particle embers
    const particlesList: Particle[] = [];
    for (let i = 0; i < 60; i++) {
      particlesList.push({
        x: Math.random(),
        y: 0.5 + Math.random() * 0.5,
        vx: (Math.random() - 0.5) * 0.02,
        vy: -0.05 - Math.random() * 0.08, // float upward
        size: 1.0 + Math.random() * 2.0,
        alpha: 0.15 + Math.random() * 0.6,
        life: Math.random(),
        maxLife: 1.0,
      });
    }
    particlesRef.current = particlesList;
  }, []);

  // Set up resize listener
  useEffect(() => {
    const parent = containerRef.current;
    if (!parent) return;

    // Set initial configuration
    const rect = parent.getBoundingClientRect();
    mouseRef.current.targetPixelX = rect.width / 2;
    mouseRef.current.targetPixelY = rect.height / 2;
    mouseRef.current.pixelX = rect.width / 2;
    mouseRef.current.pixelY = rect.height / 2;

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        setDimensions({
          width: Math.max(width, 320),
          height: Math.max(height, 350),
        });
        if (!mouseRef.current.hasMoved) {
          mouseRef.current.targetPixelX = width / 2;
          mouseRef.current.targetPixelY = height / 2;
          mouseRef.current.pixelX = width / 2;
          mouseRef.current.pixelY = height / 2;
        }
      }
    });
    observer.observe(parent);

    const handleMouseMove = (e: MouseEvent) => {
      const rect = parent.getBoundingClientRect();
      const cx = rect.width / 2;
      const cy = rect.height / 2;
      mouseRef.current.targetX = (e.clientX - rect.left - cx) / cx;
      mouseRef.current.targetY = (e.clientY - rect.top - cy) / cy;
      
      mouseRef.current.targetPixelX = e.clientX - rect.left;
      mouseRef.current.targetPixelY = e.clientY - rect.top;
      mouseRef.current.hasMoved = true;
    };
    window.addEventListener("mousemove", handleMouseMove);

    return () => {
      observer.disconnect();
      window.removeEventListener("mousemove", handleMouseMove);
    };
  }, []);

  // Rendering Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;
    let lastTime = performance.now();

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = dimensions.width * dpr;
    canvas.height = dimensions.height * dpr;
    ctx.scale(dpr, dpr);

    const render = () => {
      if (document.hidden || !isInViewportRef.current) {
        animId = requestAnimationFrame(render);
        return;
      }

      const now = performance.now();
      const dt = (now - lastTime) * 0.001;
      lastTime = now;
      timeRef.current += dt;

      // Transparent background clearing to let the video backdrop play behind
      ctx.clearRect(0, 0, dimensions.width, dimensions.height);

      // Smooth hover coordinates
      mouseRef.current.x += (mouseRef.current.targetX - mouseRef.current.x) * 0.06;
      mouseRef.current.y += (mouseRef.current.targetY - mouseRef.current.y) * 0.06;

      const centerX = dimensions.width / 2;
      const bottomY = dimensions.height * 1.02; // Position a tiny bit below screen cut

      // Core parameters for our hemisphere
      const baseRadius = Math.min(dimensions.width, dimensions.height) * 0.44;
      // Soft breathing scale animation
      const scaleCycle = 1.0 + 0.015 * Math.sin(timeRef.current * 1.35);
      const activeRadius = baseRadius * scaleCycle;

      // Dynamic center responsive shift - increased for prominent hover feedback
      const shiftX = mouseRef.current.x * 120;
      const shiftY = mouseRef.current.y * 36;

      // -------------------------------------------------------------
      // 1. VOLUMETRIC ATMOSPHERIC BLOOM (Deep background giant glow)
      // -------------------------------------------------------------
      const bgGlow = ctx.createRadialGradient(
        centerX + shiftX, bottomY + shiftY, 5,
        centerX + shiftX, bottomY + shiftY, activeRadius * 2.5
      );
      bgGlow.addColorStop(0.0, "rgba(220, 38, 38, 0.24)"); // DC2626
      bgGlow.addColorStop(0.25, "rgba(153, 27, 27, 0.10)"); // 991B1B
      bgGlow.addColorStop(0.55, "rgba(239, 68, 68, 0.03)"); // EF4444
      bgGlow.addColorStop(1.0, "rgba(0, 0, 0, 0)");

      ctx.fillStyle = bgGlow;
      ctx.beginPath();
      ctx.arc(centerX + shiftX, bottomY + shiftY, activeRadius * 2.5, 0, Math.PI * 2);
      ctx.fill();

      // -------------------------------------------------------------
      // 1.5 INTERACTIVE COORDINATE UPDATES FOR ATMOSPHERIC PHYSICS
      // -------------------------------------------------------------
      if (!mouseRef.current.hasMoved) {
        // Soft automatic floating focus when mouse hasn't entered the page yet
        mouseRef.current.targetPixelX = centerX + Math.sin(timeRef.current * 0.9) * 160;
        mouseRef.current.targetPixelY = (dimensions.height * 0.45) + Math.cos(timeRef.current * 0.9) * 50;
      }
      mouseRef.current.pixelX += (mouseRef.current.targetPixelX - mouseRef.current.pixelX) * 0.08;
      mouseRef.current.pixelY += (mouseRef.current.targetPixelY - mouseRef.current.pixelY) * 0.08;

      // Secondary surrounding deep maroon ambient lighting to soften corners
      const ambientGlow = ctx.createRadialGradient(
        centerX, bottomY, 10,
        centerX, bottomY, Math.max(dimensions.width, dimensions.height) * 1.2
      );
      ambientGlow.addColorStop(0.0, "rgba(153, 27, 27, 0.05)");
      ambientGlow.addColorStop(1.0, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = ambientGlow;
      ctx.fillRect(0, 0, dimensions.width, dimensions.height);

      // -------------------------------------------------------------
      // 3. SOLID MASSIVE HEMISPHERE ORB CORE (Rising from center)
      // -------------------------------------------------------------
      // Deep Crimson & Scarlet dome
      const coreGradient = ctx.createRadialGradient(
        centerX + shiftX, bottomY + shiftY, activeRadius * 0.04,
        centerX + shiftX, bottomY + shiftY, activeRadius
      );
      coreGradient.addColorStop(0.0, "rgba(255, 230, 230, 0.98)"); // White/pink hot focus
      coreGradient.addColorStop(0.12, "rgba(239, 68, 68, 0.75)"); // Scarlet
      coreGradient.addColorStop(0.38, "rgba(220, 38, 38, 0.42)"); // DC2626
      coreGradient.addColorStop(0.72, "rgba(153, 27, 27, 0.15)"); // Deep red shade
      coreGradient.addColorStop(1.0, "rgba(0, 0, 0, 0.0)");

      ctx.fillStyle = coreGradient;
      ctx.beginPath();
      ctx.arc(centerX + shiftX, bottomY + shiftY, activeRadius, Math.PI, 0, false);
      ctx.closePath();
      ctx.fill();

      // -------------------------------------------------------------
      // 4. SUBTLE AI NEURAL NETWORK CONNECTIONS (Injected into glow)
      // -------------------------------------------------------------
      const nodes = nodesRef.current;
      // Maintain and update node targets
      nodes.forEach((node) => {
        node.x += node.vx;
        node.y += node.vy;

        // Bounce inside operational area
        if (node.x < 0.1 || node.x > 0.9) node.vx *= -1;
        if (node.y < 0.45 || node.y > 0.98) node.vy *= -1;

        // Get actual pixel coordinates
        const px = node.x * dimensions.width + mouseRef.current.x * 15;
        const py = node.y * dimensions.height + mouseRef.current.y * 8;

        // Pulse node size
        const pulse = 0.5 + 0.5 * Math.sin(timeRef.current * 2.0 + node.pulsePhase);
        const nodeAlpha = node.alpha * (0.4 + 0.6 * pulse);

        ctx.fillStyle = `rgba(239, 68, 68, ${nodeAlpha * 0.72})`;
        ctx.beginPath();
        ctx.arc(px, py, node.radius * (0.85 + 0.25 * pulse), 0, Math.PI * 2);
        ctx.fill();

        // Core white glowing center for nodes
        if (node.radius > 1.8) {
          ctx.fillStyle = `rgba(255, 255, 255, ${nodeAlpha})`;
          ctx.beginPath();
          ctx.arc(px, py, 0.7, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      // Draw network lines
      ctx.lineWidth = 0.6;
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const nA = nodes[i];
          const nB = nodes[j];

          const pAx = nA.x * dimensions.width + mouseRef.current.x * 15;
          const pAy = nA.y * dimensions.height + mouseRef.current.y * 8;
          const pBx = nB.x * dimensions.width + mouseRef.current.x * 15;
          const pBy = nB.y * dimensions.height + mouseRef.current.y * 8;

          // Calculate distance
          const dx = pAx - pBx;
          const dy = pAy - pBy;
          const dist = Math.sqrt(dx * dx + dy * dy);

          // Threshold for connection (closer when nearer center)
          if (dist < 105) {
            const lineAlpha = (1.0 - dist / 105) * 0.11 * (nA.alpha + nB.alpha) * 0.5;
            ctx.strokeStyle = `rgba(239, 68, 68, ${lineAlpha})`;
            ctx.beginPath();
            ctx.moveTo(pAx, pAy);
            ctx.lineTo(pBx, pBy);
            ctx.stroke();
          }
        }
      }

      // -------------------------------------------------------------
      // 5. ATMOSPHERIC DRIFTING EMBER PARTICLES (Swirling Gravity Physics)
      // -------------------------------------------------------------
      const particles = particlesRef.current;
      particles.forEach((p) => {
        // Calculate current absolute pixel position
        const px = p.x * dimensions.width;
        const py = p.y * dimensions.height;

        // Interactive gravity pull relative to the cursor position
        const dx = mouseRef.current.pixelX - px;
        const dy = mouseRef.current.pixelY - py;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < 280) {
          // Pull force that increases closer to the focus, with orbital tangential drift
          const force = (1.0 - dist / 280) * 0.16;
          const pullAngle = Math.atan2(dy, dx);
          // Swirl vector is perpendicular to pull vector
          const swirlAngle = pullAngle + Math.PI / 2;

          p.vx += (Math.cos(pullAngle) * 0.35 + Math.cos(swirlAngle) * 0.65) * force * dt;
          p.vy += (Math.sin(pullAngle) * 0.35 + Math.sin(swirlAngle) * 0.65) * force * dt;
        }

        // Apply friction dampening and custom upwards drift to particles
        p.vx *= 0.98;
        p.vy *= 0.98;
        p.vy -= 0.05 * dt; // constant upward float force

        // Update positions with velocities
        p.x += p.vx * dt * 75;
        p.y += p.vy * dt * 115;
        p.life -= dt * 0.3;

        // Reset dead, off-screen, or stray particles
        if (p.life <= 0 || p.y < 0.1 || p.y > 1.05 || p.x < -0.05 || p.x > 1.05) {
          p.x = 0.05 + Math.random() * 0.9;
          p.y = 0.8 + Math.random() * 0.2; // restart near bottom center dome
          p.vx = (Math.random() - 0.5) * 0.03;
          p.vy = -0.08 - Math.random() * 0.15; // float upward
          p.life = 0.6 + Math.random() * 0.4;
          p.maxLife = p.life;
        }

        const finalPx = p.x * dimensions.width;
        const finalPy = p.y * dimensions.height;

        // Calculate fade factors
        const ageRatio = p.life / p.maxLife; // 1 to 0
        const lifeAlpha = Math.sin(ageRatio * Math.PI); // graceful curve up & down
        const finalAlpha = p.alpha * lifeAlpha;

        // Draw particle glow
        ctx.fillStyle = `rgba(239, 68, 68, ${finalAlpha})`;
        ctx.beginPath();
        ctx.arc(finalPx, finalPy, p.size, 0, Math.PI * 2);
        ctx.fill();

        // White hot center for high-intensity particle embers
        if (p.size > 1.6 && finalAlpha > 0.45) {
          ctx.fillStyle = `rgba(255, 255, 255, ${finalAlpha * 0.8})`;
          ctx.beginPath();
          ctx.arc(finalPx, finalPy, p.size * 0.4, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      // Request next frame
      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
    };
  }, [dimensions]);

  return (
    <>
      <div
        ref={containerRef}
        className="absolute inset-0 w-full h-full pointer-events-none select-none z-0 bg-transparent overflow-hidden"
      >
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full opacity-90 mix-blend-screen"
          style={{ filter: "blur(0.5px)" }}
        />
        <div className="absolute bottom-0 inset-x-0 h-28 bg-gradient-to-t from-black via-black/30 to-transparent pointer-events-none" style={{ zIndex: 5 }} />
      </div>

    </>
  );
}
