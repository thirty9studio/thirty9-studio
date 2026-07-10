import React, { useRef, useState, useEffect } from "react";
import { motion, useScroll, useTransform, useSpring } from "motion/react";

interface ParallaxZoomProps {
  children: React.ReactNode;
  className?: string;
  disableY?: boolean;
}

/**
 * Premium scroll-interconnected Parallax Reveal/Entrance system.
 * Rather than a standard static reveal, this binds the entrance translation, scaling, 
 * and opacity of major sections continuously to scroll updates. Backed by highly optimized 
 * spring kinematics for fluid cinematic 60fps tracking.
 */
export default function ParallaxZoom({ children, className = "", disableY = false }: ParallaxZoomProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mediaQuery.matches);
    const cb = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mediaQuery.addEventListener("change", cb);
    return () => mediaQuery.removeEventListener("change", cb);
  }, []);

  // Track the precise alignment of the container within the viewport
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "start 62%"],
  });

  // Smooth out the scroll input value with custom cinematic spring weights
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 65,
    damping: 22,
    mass: 0.35,
    restDelta: 0.001,
  });

  // Calculate high-fidelity parallax transformations with subtle, safe bounds to prevent scroll gaps
  const y = useTransform(smoothProgress, (p) => {
    if (disableY || typeof window === "undefined") return 0;
    const offset = window.innerWidth < 768 ? 10 : 25;
    return (1 - p) * offset;
  });

  const opacity = useTransform(smoothProgress, (p) => {
    // Start at 0.75 opacity to prevent empty black layout gaps during viewport entrance, fade to 1
    return 0.75 + p * 0.25;
  });

  const scale = useTransform(smoothProgress, (p) => {
    // Subtle scale from 0.99 to 1.0 to prevent layout bounds jumping
    return 0.99 + p * 0.01;
  });

  return (
    <motion.div
      ref={containerRef}
      style={
        reducedMotion
          ? {}
          : {
              y,
              opacity,
              scale,
            }
      }
      initial={reducedMotion ? { opacity: 0 } : false}
      animate={reducedMotion ? { opacity: 1 } : false}
      transition={reducedMotion ? { duration: 0.45 } : undefined}
      className={`will-change-transform ${className}`}
    >
      {children}
    </motion.div>
  );
}
