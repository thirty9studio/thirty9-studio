import React, { useState, useEffect } from "react";
import { motion, AnimatePresence, animate } from "motion/react";
import { ArrowUp } from "lucide-react";

/**
 * Discreet, circular 'Scroll to Top' component with smooth framer-motion easing
 * and accessibility fallbacks for prefers-reduced-motion.
 */
export default function ScrollToTop() {
  const [isVisible, setIsVisible] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  // Check prefers-reduced-motion setting
  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mediaQuery.matches);

    const handleChange = (e: MediaQueryListEvent) => {
      setReducedMotion(e.matches);
    };

    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, []);

  // Track scroll position to determine visibility
  useEffect(() => {
    const handleScroll = () => {
      // Show when user has scrolled past 450px (beyond hero fold)
      if (window.scrollY > 450) {
        setIsVisible(true);
      } else {
        setIsVisible(false);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    // Initial check
    handleScroll();

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Smooth ease-to-top handler
  const handleScrollToTop = () => {
    if (reducedMotion) {
      // Instant return for users preferring reduced motion
      window.scrollTo({ top: 0, behavior: "auto" });
      return;
    }

    // Capture starting position
    const startScroll = window.scrollY;

    // Use Framer Motion's animate function to smoothly interpolate from current offset to zero
    animate(startScroll, 0, {
      duration: 0.95,
      ease: [0.16, 1, 0.3, 1], // Ultra-smooth cinematic cubic-bezier ease out
      onUpdate: (latest) => {
        window.scrollTo(0, latest);
      },
    });
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.button
          id="scroll-to-top-btn"
          onClick={handleScrollToTop}
          initial={
            reducedMotion 
              ? { opacity: 0 } 
              : { opacity: 0, y: 15, scale: 0.85 }
          }
          animate={
            reducedMotion 
              ? { opacity: 1 } 
              : { opacity: 1, y: 0, scale: 1 }
          }
          exit={
            reducedMotion 
              ? { opacity: 0 } 
              : { opacity: 0, y: 10, scale: 0.9 }
          }
          transition={{
            duration: reducedMotion ? 0.2 : 0.45,
            ease: [0.16, 1, 0.3, 1],
          }}
          whileHover={
            reducedMotion 
              ? {} 
              : { 
                  scale: 1.08, 
                  y: -3,
                  boxShadow: "0 0 20px rgba(233, 38, 42, 0.45)"
                }
          }
          whileTap={reducedMotion ? {} : { scale: 0.96 }}
          className="fixed bottom-24 right-20 sm:bottom-24 sm:right-20 z-50 flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#0a0a0a]/90 backdrop-blur-md border border-zinc-800/80 hover:border-[#e9262a]/50 text-zinc-400 hover:text-white transition-colors cursor-pointer select-none outline-none group"
          aria-label="Scroll to top"
          title="Scroll to Top"
        >
          {/* Subtle surrounding orbit line */}
          <span className="absolute inset-0 rounded-full border border-[#e9262a]/0 group-hover:border-[#e9262a]/20 transition-all duration-300 scale-110 pointer-events-none" />
          
          <ArrowUp className="w-4 h-4 sm:w-4.5 sm:h-4.5 transition-transform duration-300 group-hover:-translate-y-0.5" />
        </motion.button>
      )}
    </AnimatePresence>
  );
}
