import React from "react";
import { motion, useScroll, useSpring } from "motion/react";

export default function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  
  // Create a spring configuration that is smooth and highly responsive, avoiding stutter
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  });

  return (
    <div className="fixed top-0 left-0 right-0 h-[2.5px] z-[99999] pointer-events-none origin-left overflow-hidden">
      {/* Visual background track - extremely thin and subtle */}
      <div className="absolute inset-0 bg-white/[0.03]" />
      
      {/* Animated active progress fill */}
      <motion.div
        className="h-full bg-[#e9262a] rounded-r-full shadow-[0_0_12px_rgba(233,38,42,0.8),0_0_4px_rgba(233,38,42,0.5)]"
        style={{ scaleX }}
      />
    </div>
  );
}
