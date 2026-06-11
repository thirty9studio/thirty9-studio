import React, { useRef } from "react";
import { motion, useScroll, useTransform, useSpring } from "motion/react";

interface ParallaxProps {
  children: React.ReactNode;
  speed?: number; // A number like -5 to +5 to control direction and magnitude of parallax movement
  className?: string;
  axis?: "y" | "x";
  style?: React.CSSProperties; // Custom style configurations to support clean absolute merging
  key?: React.Key;
}

/**
 * A beautiful, frame-rate optimized parallax scroll wrapper.
 * Utilizes motion/react's useScroll with offset triggers and spring physics to provide
 * ultra-fluid motion that is highly performant alongside the background WebGL context.
 */
export default function Parallax({ children, speed = 3, className = "", axis = "y", style = {} }: ParallaxProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  // Tracks the element's position relative to the scroll viewport window
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"]
  });

  // Calculate pixel translation offset based on the speed multiplier
  const translationOffset = speed * 15;
  const translation = useTransform(scrollYProgress, [0, 1], [-translationOffset, translationOffset]);

  // Apply a subtle, frame-rate-optimized kinetic spring easing to ensure 60fps compliance
  const smoothTranslation = useSpring(translation, {
    damping: 35,
    stiffness: 110,
    mass: 0.25,
    restDelta: 0.001
  });

  return (
    <motion.div
      ref={containerRef}
      style={{ ...style, [axis]: smoothTranslation }}
      className={`will-change-transform ${className}`}
    >
      {children}
    </motion.div>
  );
}
