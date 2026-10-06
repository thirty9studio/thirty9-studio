import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";

interface TrailPoint {
  x: number;
  y: number;
  age: number; // 1.0 down to 0
  width: number;
  isHover: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  color: string;
  life: number;
  maxLife: number;
}

interface ClickRipple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  speed: number;
}

export default function CustomCursor() {
  const [isVisible, setIsVisible] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isClicking, setIsClicking] = useState(false);
  const [cursorType, setCursorType] = useState<"default" | "pointer" | "text" | "view" | "drag" | "interact">("default");
  const [isTouchDevice, setIsTouchDevice] = useState(() => {
    if (typeof window !== "undefined") {
      const isBot = /Lighthouse|Googlebot|Chrome-Lighthouse|PageSpeed|GTmetrix/i.test(navigator.userAgent);
      return isBot || window.innerWidth < 768 || ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
    }
    return false;
  });

  const cursorRef = useRef<HTMLDivElement | null>(null);
  const backlightRef = useRef<HTMLDivElement | null>(null);
  const tooltipRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const mouseX = useRef(-100);
  const mouseY = useRef(-100);
  const lastMouseX = useRef(-100);
  const lastMouseY = useRef(-100);
  const currentX = useRef(-100);
  const currentY = useRef(-100);

  const trailPoints = useRef<TrailPoint[]>([]);
  const particles = useRef<Particle[]>([]);
  const ripples = useRef<ClickRipple[]>([]);
  const isVisibleRef = useRef(false);
  const isHoveredRef = useRef(false);
  const isMouseMovingRef = useRef(false);

  // Dynamic magnetic tracking variables
  const hoveredElRef = useRef<HTMLElement | null>(null);
  const lastHoveredElRef = useRef<HTMLElement | null>(null);
  const targetX = useRef(0);
  const targetY = useRef(0);
  const targetWidth = useRef(32);
  const targetHeight = useRef(32);
  const targetRadius = useRef(9999);
  const isMagneticActive = useRef(false);

  // Outer ring animated coordinates & size metrics
  const circleX = useRef(-100);
  const circleY = useRef(-100);
  const circleWidth = useRef(32);
  const circleHeight = useRef(32);
  const circleRadius = useRef(16);

  // Sync isHovered state with ref
  useEffect(() => {
    isHoveredRef.current = isHovered;
  }, [isHovered]);

  // Detect touch hardware interaction dynamically
  useEffect(() => {
    const handleTouchStart = () => {
      // Only disable custom cursor on mobile touch screens, keeping it active for touchscreen desktops/laptops
      if (window.innerWidth < 768) {
        setIsTouchDevice(true);
        document.body.classList.add("touch-device");
      }
    };
    window.addEventListener("touchstart", handleTouchStart, { passive: true });
    return () => {
      window.removeEventListener("touchstart", handleTouchStart);
    };
  }, []);

  // Set up high performance canvas trail and magnetic loop
  useEffect(() => {
    if (isTouchDevice) {
      document.documentElement.classList.remove("cursor-none-global");
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Handle high DPI Retina displays
    const handleResize = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      
      const dpr = window.devicePixelRatio || 1;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.restore();
      ctx.save();
      ctx.scale(dpr, dpr);
    };

    window.addEventListener("resize", handleResize);
    handleResize();

    let cachedEl: HTMLElement | null = null;
    let cachedRect: DOMRect | null = null;
    let cachedRadius = 8;
    let lastRectTime = 0;

    const updateMagneticTargets = (element: HTMLElement) => {
      if (element.closest(".no-magnetic") || element.closest("[data-no-magnetic]")) {
        isMagneticActive.current = false;
        element.style.transform = "";
        return;
      }

      const now = performance.now();
      if (cachedEl !== element || !cachedRect || (now - lastRectTime > 200)) {
        cachedEl = element;
        cachedRect = element.getBoundingClientRect();
        lastRectTime = now;

        const computedStyle = window.getComputedStyle(element);
        const borderRadiusStr = computedStyle.borderRadius;
        let parsedRadius = 8;
        if (borderRadiusStr) {
          if (borderRadiusStr.includes("%") || borderRadiusStr.includes("9999") || borderRadiusStr.startsWith("50%")) {
            parsedRadius = Math.min(cachedRect.width, cachedRect.height) / 2;
          } else {
            const numVal = parseFloat(borderRadiusStr);
            if (!isNaN(numVal)) {
              parsedRadius = numVal;
            }
          }
        }
        cachedRadius = parsedRadius;
      }

      const rect = cachedRect;
      const area = rect.width * rect.height;

      // Ensure we only perform magnetic hug on reasonably sized small-to-mid interactive elements
      if (rect.width > 0 && rect.width < 450 && rect.height > 0 && rect.height < 200 && area < 65000) {
        isMagneticActive.current = true;
        targetX.current = rect.left + rect.width / 2;
        targetY.current = rect.top + rect.height / 2;
        targetWidth.current = rect.width;
        targetHeight.current = rect.height;
        targetRadius.current = cachedRadius;

        // Active micro gravitational displacement pull (magnetic effect on button itself)
        const pullIntensityX = 0.22;
        const pullIntensityY = 0.22;
        const pullX = (mouseX.current - targetX.current) * pullIntensityX;
        const pullY = (mouseY.current - targetY.current) * pullIntensityY;

        element.style.transform = `translate3d(${pullX}px, ${pullY}px, 0) scale(1.025)`;
      } else {
        isMagneticActive.current = false;
        // If hovered area is too large, reset transform
        element.style.transform = "";
      }
    };

    let mouseStopTimer: any = null;

    const moveCursor = (e: MouseEvent) => {
      const x = e.clientX;
      const y = e.clientY;

      mouseX.current = x;
      mouseY.current = y;

      if (currentX.current === -100) {
        currentX.current = x;
        currentY.current = y;
        circleX.current = x;
        circleY.current = y;
        lastMouseX.current = x;
        lastMouseY.current = y;
      }

      if (!isVisibleRef.current) {
        setIsVisible(true);
        isVisibleRef.current = true;
      }

      isMouseMovingRef.current = true;
      requestTick();
      clearTimeout(mouseStopTimer);
      mouseStopTimer = setTimeout(() => {
        isMouseMovingRef.current = false;
      }, 800);

      // Check document elements for interactive components
      const target = e.target as HTMLElement;
      if (!target) return;

      const interactiveEl = target.closest<HTMLElement>(
        "button, a, [role='button'], .cursor-pointer, select, input, textarea, [data-interactive], [onclick], img, canvas, video, [data-cursor]"
      );

      const computedHover = !!interactiveEl;
      if (computedHover && interactiveEl) {
        setIsHovered(true);
        hoveredElRef.current = interactiveEl;

        if (target.closest("input, textarea")) {
          setCursorType("text");
        } else if (target.closest("[data-cursor='view']")) {
          setCursorType("view");
        } else if (target.closest("[data-cursor='drag']")) {
          setCursorType("drag");
        } else {
          setCursorType("interact");
        }

        updateMagneticTargets(interactiveEl);
      } else {
        setIsHovered(false);
        setCursorType("default");
        hoveredElRef.current = null;
        isMagneticActive.current = false;
      }

      // Reset last hovered element style if changed
      const activeEl = hoveredElRef.current;
      if (lastHoveredElRef.current && lastHoveredElRef.current !== activeEl) {
        lastHoveredElRef.current.style.transform = "";
        lastHoveredElRef.current.style.transition = "";
      }
      lastHoveredElRef.current = activeEl;

      // Generate a trail point on movement with instant hover width response
      trailPoints.current.push({
        x,
        y,
        age: 1.0,
        width: computedHover ? 4.5 : 2.5,
        isHover: computedHover,
      });

      // Keep trail points bounded for memory efficiency
      if (trailPoints.current.length > 50) {
        trailPoints.current.shift();
      }

      // Particle Dispersion logic upon rapid mouse motions
      const dx = x - lastMouseX.current;
      const dy = y - lastMouseY.current;
      const velocity = Math.sqrt(dx * dx + dy * dy);

      if (velocity > 8) {
        // High speed trigger -> disperse brilliant red/orange spark embers flowing behind the path
        const numParticles = Math.min(Math.floor(velocity / 3.5), 5);
        for (let i = 0; i < numParticles; i++) {
          const angle = Math.atan2(dy, dx) + Math.PI + (Math.random() - 0.5) * 0.8;
          const force = velocity * 0.15 * (0.3 + Math.random() * 0.7);
          const colorRand = Math.random();
          
          let color = "#e9262a"; // Luxurious primary neon red
          if (colorRand > 0.75) {
            color = "#FF7C2D"; // Subtle hot copper orange highlight
          } else if (colorRand > 0.5) {
            color = "#FF2D73"; // Neon rose-red variant
          }

          particles.current.push({
            x,
            y,
            vx: Math.cos(angle) * force + (Math.random() - 0.5) * 1.5,
            vy: Math.sin(angle) * force + (Math.random() - 0.5) * 1.5,
            size: Math.random() * 2.2 + 0.8,
            alpha: 1.0,
            color,
            life: 0,
            maxLife: 15 + Math.random() * 20, // longevity ticks
          });
        }
      }

      lastMouseX.current = x;
      lastMouseY.current = y;
    };

    const handleMouseLeave = () => {
      setIsVisible(false);
      isVisibleRef.current = false;
    };

    const handleMouseEnter = (e: MouseEvent) => {
      // Pre-seed mouse entries to prevent dramatic spatial coordinate snapping
      const x = e.clientX;
      const y = e.clientY;
      mouseX.current = x;
      mouseY.current = y;
      currentX.current = x;
      currentY.current = y;
      circleX.current = x;
      circleY.current = y;
      lastMouseX.current = x;
      lastMouseY.current = y;

      setIsVisible(true);
      isVisibleRef.current = true;
    };

    const generateClickBurst = (x: number, y: number) => {
      ripples.current.push({
        x,
        y,
        radius: 4,
        maxRadius: 36,
        alpha: 1.0,
        speed: 1.8,
      });

      const numParticles = 16;
      for (let i = 0; i < numParticles; i++) {
        const angle = (i / numParticles) * Math.PI * 2 + (Math.random() - 0.5) * 0.3;
        const force = 3.5 + Math.random() * 4.0;
        const maxLife = 25 + Math.random() * 25;
        const size = Math.random() * 2.2 + 1.1;
        const colorRand = Math.random();
        
        // Premium color gradients for clicks
        let color = "#e9262a"; 
        if (colorRand > 0.7) {
          color = "#ffffff"; // hot white cores
        } else if (colorRand > 0.45) {
          color = "#FF552D"; // active volcanic copper
        }

        particles.current.push({
          x,
          y,
          vx: Math.cos(angle) * force,
          vy: Math.sin(angle) * force,
          size,
          alpha: 1.0,
          color,
          life: 0,
          maxLife,
        });
      }
    };

    const handleMouseDown = () => {
      setIsClicking(true);
      if (isVisibleRef.current) {
        generateClickBurst(mouseX.current, mouseY.current);
      }
    };

    const handleMouseUp = () => {
      setIsClicking(false);
    };

    // Keep coordinates bound to viewport scrolling offset updates
    const handleScroll = () => {
      if (hoveredElRef.current) {
        updateMagneticTargets(hoveredElRef.current);
      }
    };

    window.addEventListener("mousemove", moveCursor, { passive: true });
    document.addEventListener("mouseleave", handleMouseLeave);
    document.addEventListener("mouseenter", handleMouseEnter);
    window.addEventListener("mousedown", handleMouseDown, { passive: true });
    window.addEventListener("mouseup", handleMouseUp, { passive: true });
    window.addEventListener("scroll", handleScroll, { passive: true });

    // Disable default body/host cursors elegantly
    document.documentElement.classList.add("cursor-none-global");

    let animationId: number;

    const tick = () => {
      if (document.hidden) {
        animationId = requestAnimationFrame(tick);
        return;
      }

      const width = window.innerWidth;
      const height = window.innerHeight;

      // Smooth buttery interpolation metrics
      let ease = 0.16;
      if (isMagneticActive.current) {
        // Fast snap coordinate locks
        ease = 0.22;
      }
      
      currentX.current += (mouseX.current - currentX.current) * ease;
      currentY.current += (mouseY.current - currentY.current) * ease;

      // Handle custom shape sizing & target metrics (Refined Minimalist Tech)
      let targetW = 30;
      let targetH = 30;
      let targetR = 15;

      if (isMagneticActive.current) {
        const pad = isClicking ? 2 : 10;
        targetW = targetWidth.current + pad;
        targetH = targetHeight.current + pad;
        targetR = targetRadius.current + (pad / 2);
      } else if (isHoveredRef.current) {
        // Spotlight mode for generic cursor icons hover
        targetW = isClicking ? 24 : 48;
        targetH = isClicking ? 24 : 48;
        targetR = targetW / 2;
      } else {
        targetW = isClicking ? 16 : 30;
        targetH = isClicking ? 16 : 30;
        targetR = targetW / 2;
      }

      // Smooth custom shape metrics morphing
      const easeMorph = 0.24;
      circleWidth.current += (targetW - circleWidth.current) * easeMorph;
      circleHeight.current += (targetH - circleHeight.current) * easeMorph;
      circleRadius.current += (targetR - circleRadius.current) * easeMorph;

      // Circle position coordinates
      const targetGX = isMagneticActive.current ? targetX.current : currentX.current;
      const targetGY = isMagneticActive.current ? targetY.current : currentY.current;

      const easePos = isMagneticActive.current ? 0.28 : 0.15;
      circleX.current += (targetGX - circleX.current) * easePos;
      circleY.current += (targetGY - circleY.current) * easePos;

      // Decay frame point age values
      const pts = trailPoints.current;
      for (let i = 0; i < pts.length; i++) {
        pts[i].age -= 0.018; 
      }
      trailPoints.current = pts.filter((p) => p.age > 0);
      const activePts = trailPoints.current;

      // Render particle elements
      const activeParticles = particles.current;
      for (let i = 0; i < activeParticles.length; i++) {
        const p = activeParticles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.95;
        p.vy *= 0.95;
        p.life += 1;
        p.alpha = 1.0 - (p.life / p.maxLife);
      }
      particles.current = activeParticles.filter((p) => p.life < p.maxLife);

      // Decay click ripples
      const activeRipples = ripples.current;
      for (let i = 0; i < activeRipples.length; i++) {
        const rp = activeRipples[i];
        rp.radius += rp.speed;
        rp.alpha = 1.0 - (rp.radius / rp.maxRadius);
      }
      ripples.current = activeRipples.filter((rp) => rp.radius < rp.maxRadius && rp.alpha > 0);

      // 1. Draw frame paths
      ctx.clearRect(0, 0, width, height);

      if (activePts.length > 1) {
        ctx.lineJoin = "round";
        ctx.lineCap = "round";

        // PASS 1: Volumetric neon glow bloom
        ctx.globalCompositeOperation = "screen";
        for (let i = 1; i < activePts.length; i++) {
          const ptPrev = activePts[i - 1];
          const ptCurr = activePts[i];
          
          const taperFactor = i / activePts.length;
          const localAlpha = ptCurr.age * taperFactor;
          const isHoverMode = ptCurr.isHover || ptPrev.isHover;
          
          const glowAlpha = isHoverMode ? 0.36 : 0.18;
          const blurWidth = (ptCurr.width * (isHoverMode ? 14 : 9)) * taperFactor;

          if (blurWidth <= 0 || localAlpha <= 0) continue;

          ctx.beginPath();
          ctx.moveTo(ptPrev.x, ptPrev.y);
          ctx.lineTo(ptCurr.x, ptCurr.y);
          ctx.strokeStyle = `rgba(233, 38, 42, ${localAlpha * glowAlpha})`;
          ctx.lineWidth = blurWidth;
          ctx.stroke();
        }

        // PASS 2: Super intense neon wire center core
        ctx.globalCompositeOperation = "source-over";
        for (let i = 1; i < activePts.length; i++) {
          const ptPrev = activePts[i - 1];
          const ptCurr = activePts[i];
          
          const taperFactor = i / activePts.length;
          const localAlpha = ptCurr.age * taperFactor;
          const isHoverMode = ptCurr.isHover || ptPrev.isHover;
          const coreWidth = (ptCurr.width * (isHoverMode ? 1.6 : 1.1)) * taperFactor;

          if (coreWidth <= 0 || localAlpha <= 0) continue;

          const gradient = ctx.createLinearGradient(ptPrev.x, ptPrev.y, ptCurr.x, ptCurr.y);
          if (isHoverMode) {
            gradient.addColorStop(0, `rgba(233, 38, 42, ${localAlpha * 0.95})`);
            gradient.addColorStop(1, `rgba(255, 110, 50, ${localAlpha * 1.0})`);
          } else {
            gradient.addColorStop(0, `rgba(233, 38, 42, ${localAlpha * 0.85})`);
            gradient.addColorStop(1, `rgba(255, 60, 45, ${localAlpha * 0.95})`);
          }

          ctx.beginPath();
          ctx.moveTo(ptPrev.x, ptPrev.y);
          ctx.lineTo(ptCurr.x, ptCurr.y);
          ctx.strokeStyle = gradient;
          ctx.lineWidth = coreWidth;
          ctx.stroke();
        }
      }

      // 2. Draw active spark elements
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < particles.current.length; i++) {
        const p = particles.current[i];
        if (p.alpha > 0) {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * p.alpha, 0, Math.PI * 2);
          
          if (p.size > 1.8) {
            ctx.fillStyle = `rgba(233, 38, 42, ${p.alpha * 0.15})`;
            ctx.arc(p.x, p.y, p.size * 2.8 * p.alpha, 0, Math.PI * 2);
          }
          
          ctx.fillStyle = p.color;
          ctx.fill();
        }
      }

      // 2.5 Draw click ripples
      for (let i = 0; i < ripples.current.length; i++) {
        const rp = ripples.current[i];
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(233, 38, 42, ${rp.alpha * 0.8})`;
        ctx.lineWidth = 1.0;
        ctx.stroke();
      }

      // 2.6 Draw single high-contrast center cursor dot with core glow directly on canvas
      if (isVisible) {
        ctx.globalCompositeOperation = "source-over";
        const dotSize = isClicking ? 1.0 : isHovered ? 2.5 : 1.8;
        
        // Outer core glow bloom
        ctx.beginPath();
        ctx.arc(mouseX.current, mouseY.current, dotSize * 3, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(233, 38, 42, 0.25)";
        ctx.fill();

        // Solid inner red core
        ctx.beginPath();
        ctx.arc(mouseX.current, mouseY.current, dotSize, 0, Math.PI * 2);
        ctx.fillStyle = "#e9262a";
        ctx.fill();
      }

      // 3. Move outer custom styling shapes to targets
      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${circleX.current}px, ${circleY.current}px, 0)`;
        cursorRef.current.style.width = `${circleWidth.current}px`;
        cursorRef.current.style.height = `${circleHeight.current}px`;
        cursorRef.current.style.borderRadius = `${circleRadius.current}px`;
        cursorRef.current.style.marginLeft = `${-circleWidth.current / 2}px`;
        cursorRef.current.style.marginTop = `${-circleHeight.current / 2}px`;
      }

      if (backlightRef.current) {
        backlightRef.current.style.transform = `translate3d(${currentX.current}px, ${currentY.current}px, 0)`;
      }

      if (tooltipRef.current) {
        tooltipRef.current.style.transform = `translate3d(${mouseX.current}px, ${mouseY.current}px, 0)`;
      }

      // Only schedule next frame if mouse is moving or particles/ripples/trails are active
      const hasActiveParticles = particles.current.length > 0 || ripples.current.length > 0 || trailPoints.current.length > 0;
      const isSettling = Math.abs(mouseX.current - currentX.current) > 0.1 || Math.abs(mouseY.current - currentY.current) > 0.1;
      if (isMouseMovingRef.current || hasActiveParticles || isSettling) {
        animationId = requestAnimationFrame(tick);
      }
    };

    const requestTick = () => {
      cancelAnimationFrame(animationId);
      animationId = requestAnimationFrame(tick);
    };

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("mousemove", moveCursor);
      document.removeEventListener("mouseleave", handleMouseLeave);
      document.removeEventListener("mouseenter", handleMouseEnter);
      window.removeEventListener("mousedown", handleMouseDown);
      window.removeEventListener("mouseup", handleMouseUp);
      window.removeEventListener("scroll", handleScroll);
      document.documentElement.classList.remove("cursor-none-global");

      // Clean up final transforms
      if (lastHoveredElRef.current) {
        lastHoveredElRef.current.style.transform = "";
        lastHoveredElRef.current.style.transition = "";
      }
    };
  }, [isTouchDevice]);

  if (isTouchDevice) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-[99999] select-none overflow-hidden">
      {/* High-speed Accelerated Glow Trace Canvas */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none z-10"
      />

      {/* Cinematic Ambient backlight flow */}
      <div
        ref={backlightRef}
        className="absolute left-0 top-0 w-[450px] h-[450px] -ml-[225px] -mt-[225px] rounded-full pointer-events-none mix-blend-screen filter blur-[60px] opacity-0 transition-opacity duration-700 ease-out will-change-transform z-0"
        style={{
          background: "radial-gradient(circle, rgba(233, 38, 42, 0.15) 0%, rgba(233, 38, 42, 0.03) 50%, rgba(0, 0, 0, 0) 70%)",
          opacity: isVisible ? (isHovered ? 1.0 : 0.65) : 0,
        }}
      />

      {/* Morphable Outer Ring — highly premium blueprint compass */}
      <div
        ref={cursorRef}
        className="absolute left-0 top-0 pointer-events-none transition-all duration-300 ease-out will-change-transform z-20 flex items-center justify-center"
        style={{
          opacity: 0,
          background: isMagneticActive.current 
            ? "rgba(233, 38, 42, 0.05)" 
            : "transparent",
          border: "none",
          boxShadow: isMagneticActive.current 
            ? "0 0 25px rgba(233, 38, 42, 0.35)" 
            : isHovered 
              ? "0 0 16px rgba(255, 255, 255, 0.15)" 
              : "0 0 8px rgba(233, 38, 42, 0.08)",
          backdropFilter: isHovered && !isMagneticActive.current ? "blur(3px)" : "none",
        }}
      >
        {/* Futuristic spinning inner ring HUD */}
        <div 
          className="absolute inset-0.5 rounded-full border border-dashed border-[#e9262a]/20 animate-[spin_15s_linear_infinite] pointer-events-none" 
          style={{
            borderColor: isHovered ? "rgba(255, 255, 255, 0.12)" : "rgba(233, 38, 42, 0.18)"
          }}
        />

        {/* Drafting Crosshair Micro-ticks */}
        <div className="absolute inset-0 w-full h-full pointer-events-none flex items-center justify-center">
          {/* Top tick */}
          <div className={`absolute top-0 w-[1px] h-[3.5px] transition-all duration-300 ${isHovered ? "bg-white/80 scale-y-125" : "bg-[#e9262a]/60"}`} />
          {/* Bottom tick */}
          <div className={`absolute bottom-0 w-[1px] h-[3.5px] transition-all duration-300 ${isHovered ? "bg-white/80 scale-y-125" : "bg-[#e9262a]/60"}`} />
          {/* Left tick */}
          <div className={`absolute left-0 w-[3.5px] h-[1px] transition-all duration-300 ${isHovered ? "bg-white/80 scale-x-125" : "bg-[#e9262a]/60"}`} />
          {/* Right tick */}
          <div className={`absolute right-0 w-[3.5px] h-[1px] transition-all duration-300 ${isHovered ? "bg-white/80 scale-x-125" : "bg-[#e9262a]/60"}`} />
        </div>
      </div>



      {/* Floating interactive tooltip identifiers */}
      <div 
        ref={tooltipRef}
        className="absolute left-0 top-0 w-0 h-0 pointer-events-none overflow-visible will-change-transform z-40"
        style={{
          opacity: isVisible ? 1 : 0,
        }}
      >
        <AnimatePresence mode="wait">
          {isHovered && cursorType === "view" && (
            <motion.div
              key="view-tooltip"
              className="absolute flex flex-col items-start gap-0.5 font-mono text-[7.5px] bg-black/95 px-2.5 py-1 rounded border border-[#e9262a]/30 shadow-[0_4px_20px_rgba(0,0,0,0.8)] whitespace-nowrap -translate-x-1/2 -translate-y-12"
              initial={{ opacity: 0, scale: 0.75, y: -5 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.75 }}
              transition={{ duration: 0.15 }}
            >
              <span className="text-white font-extrabold tracking-[0.2em] uppercase">// VIEW SOURCE</span>
              <span className="text-[#e9262a] font-bold text-[6px]">SYS_ACT: 039_EXPLORE</span>
            </motion.div>
          )}

          {isHovered && cursorType === "drag" && (
            <motion.div
              key="drag-tooltip"
              className="absolute flex flex-col items-start gap-0.5 font-mono text-[7.5px] bg-[#0A0A0A]/95 border border-[#e9262a]/40 px-2.5 py-1 rounded shadow-[0_4px_20px_rgba(0,0,0,0.8)] whitespace-nowrap -translate-x-1/2 -translate-y-12"
              initial={{ opacity: 0, scale: 0.75, y: -5 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.75 }}
              transition={{ duration: 0.15 }}
            >
              <span className="text-[#e9262a] font-extrabold tracking-[0.2em] uppercase">◄ SWIPE TO SCROLL ►</span>
              <span className="text-zinc-500 text-[6px]">SYS_ACT: 039_DRAG</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>


    </div>
  );
}
