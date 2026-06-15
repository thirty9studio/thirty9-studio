import React, { useState, useEffect } from "react";
import { motion, AnimatePresence, animate, useScroll, useSpring } from "motion/react";
import { ArrowUp } from "lucide-react";

/**
 * Discreet, circular 'Scroll to Top' component with smooth framer-motion easing,
 * a premium scroll progress ring, and responsive alignment.
 */
export default function ScrollToTop() {
  const [isVisible, setIsVisible] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const { scrollYProgress } = useScroll();
  const pathLength = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  });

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
    handleScroll();

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Smooth ease-to-top handler
  const handleScrollToTop = () => {
    if (reducedMotion) {
      window.scrollTo({ top: 0, behavior: "auto" });
      return;
    }

    const startScroll = window.scrollY;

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
                  boxShadow: "0 0 25px rgba(233, 38, 42, 0.45)"
                }
          }
          whileTap={reducedMotion ? {} : { scale: 0.95 }}
          className="fixed bottom-6 right-6 sm:bottom-8 sm:right-8 z-50 flex items-center justify-center w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-zinc-950/80 hover:bg-black/90 backdrop-blur-md border border-white/10 hover:border-[#e9262a]/40 text-zinc-400 hover:text-white transition-colors duration-300 cursor-pointer select-none outline-none group"
          aria-label="Scroll to top"
          title="Scroll to Top"
        >
          {/* Scroll progress ring */}
          <svg className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none scale-[1.08]" viewBox="0 0 100 100">
            <circle
              cx="50"
              cy="50"
              r="44"
              className="stroke-white/[0.04] fill-none"
              strokeWidth="4"
            />
            <motion.circle
              cx="50"
              cy="50"
              r="44"
              className="stroke-[#e9262a] fill-none"
              strokeWidth="4"
              strokeLinecap="round"
              style={{ pathLength }}
            />
          </svg>
          
          <ArrowUp className="w-5 h-5 transition-transform duration-300 group-hover:-translate-y-1" />
        </motion.button>
      )}
    </AnimatePresence>
  );
}
