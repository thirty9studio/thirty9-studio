import React, { useState, useEffect, useRef } from "react";
import { motion, Variants } from "motion/react";

interface UseTextRevealOptions {
  startIndex?: number;
  delayOffset?: number;
  triggerOnScroll?: boolean;
  align?: "left" | "center";
  blurOnly?: boolean;
}

/**
 * Reusable React Hook that implements Thirty9 Studio's Cinematic Blur-to-Sharp headline transitions.
 * Dividing a text string into staggered word visual blocks.
 * Dynamically scales delay and stagger speeds depending on proximity to the viewport upon mounting, 
 * and handles accessibility gracefully for users with motion sensitivity.
 */
// Stable module-level constant — never recreated, so Framer Motion never restarts scroll observers
const VIEWPORT_CONFIG = { once: true, margin: "-12%" };

export function useTextReveal(text: string, options: UseTextRevealOptions = {}) {
  const { 
    startIndex = 0, 
    delayOffset = 0.35, 
    triggerOnScroll = true,
    align = "center",
    blurOnly = true // default to blur-only animation for all headings
  } = options;

  const containerRef = useRef<HTMLSpanElement>(null);
  
  // Adaptive stagger & delay configuration
  const [staggerConfig, setStaggerConfig] = useState({
    delay: delayOffset,
    stagger: 0.14
  });

  // Client-side detection for prefers-reduced-motion
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mediaQuery.matches);
    
    const listener = (event: MediaQueryListEvent) => {
      setReducedMotion(event.matches);
    };
    
    mediaQuery.addEventListener("change", listener);
    return () => mediaQuery.removeEventListener("change", listener);
  }, []);

  // Compute live positioning to scale delays and stagger intervals proportionally to viewport distance
  useEffect(() => {
    if (!containerRef.current || reducedMotion) return;

    const measureDistance = () => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const viewportHeight = window.innerHeight;

      // If the element sits above or is within the screen bounds (already visible on initial mount)
      if (rect.top < viewportHeight) {
        // Compute relative proximity factor from top of page [0.15, 1.0]
        const factor = Math.max(0.15, Math.min(1.0, rect.top / viewportHeight));
        
        setStaggerConfig({
          delay: Math.max(0.04, delayOffset * factor),
          stagger: Math.max(0.05, 0.14 * factor)
        });
      } else {
        // Below fold, wait for scroll event trigger with standard elegant duration configuration
        setStaggerConfig({
          delay: delayOffset,
          stagger: 0.14
        });
      }
    };

    // Run initial computation
    measureDistance();

    // In case items position dynamically due to late content loads
    const timer = setTimeout(measureDistance, 150);
    return () => clearTimeout(timer);
  }, [delayOffset, reducedMotion]);

  // Stable loader delay — computed once on mount and never changed, preventing
  // wordVariants from being regenerated on every clock tick
  const loaderDelay = React.useMemo(
    () => ((window as any).THIRTY9_LOADER_DONE ? 0 : 0.85),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [] // intentionally empty: read once on mount
  );

  const triggerProps = React.useMemo(() => triggerOnScroll ? {
    whileInView: "visible" as const,
    viewport: VIEWPORT_CONFIG
  } : {
    animate: "visible" as const
  }, [triggerOnScroll]);

  const words = text.split(" ");

  const wordVariants = React.useMemo<Variants>(() => {
    if (reducedMotion) {
      return {
        hidden: { opacity: 0 },
        visible: { 
          opacity: 1,
          transition: { duration: 0.25 }
        }
      };
    }
    if (blurOnly) {
      return {
        hidden: { opacity: 0, filter: "blur(16px)" },
        visible: (i: number) => ({
          opacity: 1,
          filter: "blur(0px)",
          transition: {
            opacity: { duration: 2.0, ease: [0.16, 1, 0.3, 1], delay: i * staggerConfig.stagger + staggerConfig.delay + loaderDelay },
            filter: { duration: 2.0, ease: [0.16, 1, 0.3, 1], delay: i * staggerConfig.stagger + staggerConfig.delay + loaderDelay },
          },
          transitionEnd: { filter: "none" }
        })
      };
    }
    return {
      hidden: { opacity: 0, y: 12, filter: "blur(16px)" },
      visible: (i: number) => ({
        opacity: 1,
        y: 0,
        filter: "blur(0px)",
        transition: {
          opacity: { duration: 2.0, ease: [0.16, 1, 0.3, 1], delay: i * staggerConfig.stagger + staggerConfig.delay + loaderDelay },
          y: { duration: 2.0, ease: [0.16, 1, 0.3, 1], delay: i * staggerConfig.stagger + staggerConfig.delay + loaderDelay },
          filter: { duration: 2.0, ease: [0.16, 1, 0.3, 1], delay: i * staggerConfig.stagger + staggerConfig.delay + loaderDelay },
        },
        transitionEnd: { filter: "none", transform: "none" }
      })
    };
  }, [reducedMotion, blurOnly, staggerConfig, loaderDelay]);

  const periodVariants = React.useMemo<Variants>(() => {
    if (reducedMotion) {
      return {
        hidden: { opacity: 0 },
        visible: { 
          opacity: 1,
          transition: { duration: 0.2 }
        }
      };
    }
    return {
      hidden: { opacity: 0, scale: 0.4, filter: "blur(10px)" },
      visible: (i: number) => ({
        opacity: 1,
        scale: 1,
        filter: "blur(0px)",
        transition: {
          duration: 2.0,
          delay: i * staggerConfig.stagger + staggerConfig.delay + 0.15 + loaderDelay,
          ease: [0.16, 1, 0.3, 1],
        },
        transitionEnd: { filter: "none", transform: "none" }
      })
    };
  }, [reducedMotion, staggerConfig, loaderDelay]);

  const elements = (
    <span ref={containerRef} className={`inline-flex flex-wrap ${align === "left" ? "justify-start" : "justify-center"}`}>
      {words.map((word, wordIdx) => {
        const hasPeriod = word.endsWith(".");
        const displayWord = hasPeriod ? word.slice(0, -1) : word;
        const index = startIndex + wordIdx;

        return (
          <span key={wordIdx} className="inline-block whitespace-nowrap mr-[0.25em] last:mr-0 z-10">
            <motion.span
              custom={index}
              variants={wordVariants}
              initial="hidden"
              {...triggerProps}
              className="inline-block will-change-[transform,opacity,filter]"
            >
              {displayWord}
            </motion.span>
            {hasPeriod && (
              <motion.span
                custom={index + 0.5}
                variants={periodVariants}
                initial="hidden"
                {...triggerProps}
                className="inline-block text-[#e9262a] drop-shadow-[0_0_12px_rgba(233,38,42,0.85)] font-black will-change-[transform,opacity,filter]"
              >
                .
              </motion.span>
            )}
          </span>
        );
      })}
    </span>
  );

  return elements;
}
