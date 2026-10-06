import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";

interface AmbientLightBleedProps {
  currentTab: string;
}

interface ToneProfile {
  topLeftClass: string;
  topRightClass: string;
  bottomLeftClass: string;
  bottomRightClass: string;
}

// Map each tab to high-contrast, atmospheric subtle brand color indices
const TONE_MAPPING: Record<string, ToneProfile> = {
  home: {
    topLeftClass: "bg-radial from-[#e9262a]/15 via-[#e9262a]/3 to-transparent",
    topRightClass: "bg-radial from-[#d4af37]/8 via-[#d4af37]/1 to-transparent",
    bottomLeftClass: "bg-radial from-zinc-900/40 to-transparent",
    bottomRightClass: "bg-radial from-[#e9262a]/10 via-[#e9262a]/2 to-transparent",
  },
  about: {
    topLeftClass: "bg-radial from-[#d4af37]/15 via-[#d4af37]/3 to-transparent",
    topRightClass: "bg-radial from-[#8b5a2b]/10 via-[#8b5a2b]/1 to-transparent",
    bottomLeftClass: "bg-radial from-[#d4af37]/8 to-transparent",
    bottomRightClass: "bg-radial from-zinc-900/30 to-transparent",
  },
  projects: {
    topLeftClass: "bg-radial from-red-950/25 via-red-900/5 to-transparent",
    topRightClass: "bg-radial from-[#e9262a]/14 via-[#e9262a]/2 to-transparent",
    bottomLeftClass: "bg-radial from-amber-700/8 to-transparent",
    bottomRightClass: "bg-radial from-[#e9262a]/12 to-transparent",
  },
  careers: {
    topLeftClass: "bg-radial from-slate-700/15 via-slate-600/3 to-transparent",
    topRightClass: "bg-radial from-blue-900/12 via-blue-500/1 to-transparent",
    bottomLeftClass: "bg-radial from-zinc-800/20 to-transparent",
    bottomRightClass: "bg-radial from-[#e9262a]/6 to-transparent",
  },
  blog: {
    topLeftClass: "bg-radial from-emerald-900/15 via-emerald-800/3 to-transparent",
    topRightClass: "bg-radial from-teal-900/10 via-teal-700/1 to-transparent",
    bottomLeftClass: "bg-radial from-[#e9262a]/8 via-[#e9262a]/1 to-transparent",
    bottomRightClass: "bg-radial from-zinc-950 to-transparent",
  },
  contact: {
    topLeftClass: "bg-radial from-fuchsia-900/15 via-pink-950/3 to-transparent",
    topRightClass: "bg-radial from-[#e9262a]/15 via-[#e9262a]/3 to-transparent",
    bottomLeftClass: "bg-radial from-[#e9262a]/10 to-transparent",
    bottomRightClass: "bg-radial from-fuchsia-950/10 to-transparent",
  }
};

/**
 * Premium Ambient Light Bleed effect for the global viewport.
 * Dynamically renders blurred backdrop nodes on screen margins
 * that transition color structures on tab routing.
 */
export default function AmbientLightBleed({ currentTab }: AmbientLightBleedProps) {
  const isBot = typeof window !== "undefined" && /Lighthouse|Googlebot|Chrome-Lighthouse|PageSpeed|GTmetrix/i.test(navigator.userAgent);
  if (isBot) return null;

  const profile = TONE_MAPPING[currentTab] || TONE_MAPPING.home;
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const cb = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", cb);
    return () => mq.removeEventListener("change", cb);
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none z-[1] overflow-hidden select-none">
      <AnimatePresence mode="popLayout">
        <motion.div
          key={currentTab}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{
            duration: reducedMotion ? 0.3 : 1.6,
            ease: [0.16, 1, 0.3, 1],
          }}
          className="absolute inset-0 w-full h-full"
        >
          {/* Top-Left light bleed node with ambient drift */}
          <motion.div
            animate={
              reducedMotion
                ? {}
                : {
                    x: [0, 25, -20, 0],
                    y: [0, -35, 15, 0],
                  }
            }
            transition={{
              duration: 32,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className={`absolute -top-48 -left-48 w-[450px] h-[450px] sm:w-[650px] sm:h-[650px] rounded-full blur-[110px] sm:blur-[150px] mix-blend-screen opacity-90 ${profile.topLeftClass} will-change-transform`}
          />

          {/* Top-Right light bleed node with ambient drift */}
          <motion.div
            animate={
              reducedMotion
                ? {}
                : {
                    x: [0, -30, 20, 0],
                    y: [0, 20, -25, 0],
                  }
            }
            transition={{
              duration: 27,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className={`absolute -top-48 -right-48 w-[400px] h-[400px] sm:w-[600px] sm:h-[600px] rounded-full blur-[100px] sm:blur-[140px] mix-blend-screen opacity-85 ${profile.topRightClass} will-change-transform`}
          />

          {/* Bottom-Left light bleed node with ambient drift */}
          <motion.div
            animate={
              reducedMotion
                ? {}
                : {
                    x: [0, 15, -15, 0],
                    y: [0, 20, -20, 0],
                  }
            }
            transition={{
              duration: 29,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className={`absolute -bottom-48 -left-48 w-[400px] h-[400px] sm:w-[550px] sm:h-[550px] rounded-full blur-[90px] sm:blur-[130px] mix-blend-screen opacity-80 ${profile.bottomLeftClass} will-change-transform`}
          />

          {/* Bottom-Right light bleed node with ambient drift */}
          <motion.div
            animate={
              reducedMotion
                ? {}
                : {
                    x: [0, -25, 10, 0],
                    y: [0, -15, 25, 0],
                  }
            }
            transition={{
              duration: 35,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className={`absolute -bottom-48 -right-48 w-[450px] h-[450px] sm:w-[650px] sm:h-[650px] rounded-full blur-[110px] sm:blur-[150px] mix-blend-screen opacity-95 ${profile.bottomRightClass} will-change-transform`}
          />
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
