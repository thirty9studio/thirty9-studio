import React, { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Layers, Monitor, Cpu, TrendingUp, Sparkles, MoveRight, ChevronDown } from "lucide-react";
import { ServiceCategory } from "../../types";
import { PROCESS_STEPS, SERVICES_GRID_DATA } from "../../data";
import { CYLINDER_HEADINGS } from "../../data/cylinderHeadings";
import { motion, AnimatePresence, useScroll, useTransform, useMotionValueEvent, MotionValue, useMotionValue, animate } from "motion/react";
import ParallaxZoom from "../ParallaxZoom";
import ScrollRevealHeading from "../ScrollRevealHeading";
import GlitchHeading from "../GlitchHeading";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

// ============================================================================
// ICON RESOLVER
// ============================================================================
function getCategoryIcon(iconName: string, className = "w-6 h-6 text-[#e9262a]") {
  switch (iconName) {
    case "Layers":
      return <Layers className={className} />;
    case "Monitor":
      return <Monitor className={className} />;
    case "Cpu":
      return <Cpu className={className} />;
    case "TrendingUp":
      return <TrendingUp className={className} />;
    case "Sparkles":
      return <Sparkles className={className} />;
    default:
      return <Layers className={className} />;
  }
}

// ============================================================================
// WILTORD-STYLE CYLINDRICAL SCROLL ITEM
// ============================================================================
interface CylinderItemProps {
  key?: React.Key;
  item: string;
  index: number;
  animatedIndex: MotionValue<number>;
  totalItems: number;
  itemHeight: number;
}

function CylinderItem({ item, index, animatedIndex, totalItems, itemHeight }: CylinderItemProps) {
  // Track the raw distance of this item from the current scroll-focus point
  const distance = useTransform(animatedIndex, (p) => {
    return index - p;
  });

  // Fade out items that scroll further away
  const opacity = useTransform(distance, (d) => {
    const absD = Math.abs(d);
    if (absD < 0.2) return 1.0;
    if (absD > 1.5) return 0.0;
    return Math.max(0.12, 0.45 - (absD - 0.2) * 0.25);
  });

  // scaleY goes from 1.0 (in focus) to -1.0 (flipped upside down when out of focus)
  const scaleY = useTransform(distance, (d) => {
    const absD = Math.abs(d);
    if (absD < 0.15) return 1.0;
    if (absD > 0.4) return -1.0;

    // Smooth transition from 1 to -1 as it crosses the threshold
    const t = (absD - 0.15) / 0.25;
    return 1.0 - t * 2.0;
  });

  // Scale down items slightly when out of focus
  const scale = useTransform(distance, (d) => {
    const absD = Math.abs(d);
    if (absD < 0.2) return 1.15;
    return Math.max(0.85, 1.0 - absD * 0.1);
  });

  // Text color transitions from bright white (in focus) to gray (out of focus)
  const color = useTransform(distance, (d) => {
    const absD = Math.abs(d);
    if (absD < 0.2) return "#ffffff";
    return "#52525b"; // zinc-600
  });

  return (
    <motion.div
      style={{
        opacity,
        scaleY,
        scale,
        color,
        height: itemHeight,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        transformOrigin: "center",
      }}
      className="text-[clamp(1.0rem,3.8vw,2.0rem)] md:text-[clamp(1.4rem,4.5vw,3.2rem)] font-extrabold uppercase tracking-tighter font-sans cursor-default select-none transition-colors duration-300 leading-[0.85] text-center px-4 w-full"
    >
      {item}
    </motion.div>
  );
}

// ============================================================================
// MAIN SERVICES VIEW
// ============================================================================
interface ServicesViewProps {
  services: ServiceCategory[];
  setCurrentTab: (tab: string) => void;
}

export default function ServicesView({
  services,
  setCurrentTab,
}: ServicesViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isLocked, setIsLocked] = useState(false);
  const justUnlockedRef = useRef<"up" | "down" | null>(null);

  const animatedIndex = useMotionValue(0);

  // Smoothly animate the index transitions
  useEffect(() => {
    const controls = animate(animatedIndex, activeIndex, {
      type: "spring",
      stiffness: 80,
      damping: 20,
      mass: 0.8,
    });
    return () => controls.stop();
  }, [activeIndex]);

  // Dynamic sizing based on viewport to avoid text cutoff and math misalignment
  const [dimensions, setDimensions] = useState({ itemHeight: 120, viewportHeight: 480 });
  const isLockedRef = useRef(false);


  useEffect(() => {
    const handleResize = () => {
      const h = window.innerHeight;
      const w = window.innerWidth;

      if (w < 768) {
        if (h < 650) {
          setDimensions({ itemHeight: 60, viewportHeight: 240 });
        } else {
          setDimensions({ itemHeight: 70, viewportHeight: 280 });
        }
      } else {
        if (h < 700) {
          setDimensions({ itemHeight: 85, viewportHeight: 340 });
        } else if (h < 850) {
          setDimensions({ itemHeight: 105, viewportHeight: 420 });
        } else {
          setDimensions({ itemHeight: 120, viewportHeight: 480 });
        }
      }
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Calculate global track vertical translation to keep the focused item centered
  const centerOffset = (dimensions.viewportHeight - dimensions.itemHeight) / 2;
  const translateY = useTransform(animatedIndex, (p) => {
    return centerOffset - p * dimensions.itemHeight;
  });

  // Initialize scroll states on mount
  useEffect(() => {
    const lenis = (window as any).lenis;
    setIsLocked(false);
    justUnlockedRef.current = null;
    if (lenis) {
      lenis.start();
    }
    return () => {
      if (lenis) {
        lenis.start();
      }
    };
  }, []);

  // Intercept scroll wheel events to cycle through categories (desktop only)
  const lastScrollTime = useRef(0);
  const deltaAccumulator = useRef(0);
  const lastScrollYRef = useRef(0);

  // Sync native scroll lock on mobile when lenis is disabled
  useEffect(() => {
    const lenis = (window as any).lenis;
    if (!lenis) {
      if (isLocked) {
        document.body.style.overflow = "hidden";
      } else {
        document.body.style.overflow = "";
      }
    }
    return () => { document.body.style.overflow = ""; };
  }, [isLocked]);

  useEffect(() => {
    const handleWheel = (e: WheelEvent) => {
      if (!isLockedRef.current) return;

      // Lock standard page scrolling
      e.preventDefault();

      const now = Date.now();
      if (now - lastScrollTime.current < 400) {
        return;
      }

      deltaAccumulator.current += e.deltaY;

      if (Math.abs(deltaAccumulator.current) >= 50) {
        if (deltaAccumulator.current > 0) {
          // Scroll Down
          if (activeIndex < CYLINDER_HEADINGS.length - 1) {
            setActiveIndex((prev) => prev + 1);
            lastScrollTime.current = now;
          } else {
            // Unlock scroll to continue down
            setIsLocked(false);
            isLockedRef.current = false;
            const lenis = (window as any).lenis;
            if (lenis) lenis.start();
            justUnlockedRef.current = "down";
          }
        } else {
          // Scroll Up
          if (activeIndex > 0) {
            setActiveIndex((prev) => prev - 1);
            lastScrollTime.current = now;
          } else {
            // Unlock scroll to scroll up to header section
            setIsLocked(false);
            isLockedRef.current = false;
            const lenis = (window as any).lenis;
            if (lenis) lenis.start();
            justUnlockedRef.current = "up";
          }
        }
        deltaAccumulator.current = 0;
      }
    };

    window.addEventListener("wheel", handleWheel, { passive: false });
    return () => {
      window.removeEventListener("wheel", handleWheel);
    };
  }, [activeIndex, isLocked, CYLINDER_HEADINGS.length]);

  // Intercept touch events on mobile devices for swiping categories (desktop only)
  const touchStartY = useRef(0);

  useEffect(() => {
    const handleTouchStart = (e: TouchEvent) => {
      if (!isLockedRef.current) return;
      touchStartY.current = e.touches[0].clientY;
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (!isLockedRef.current) return;

      e.preventDefault();

      const touchY = e.touches[0].clientY;
      const now = Date.now();
      if (now - lastScrollTime.current < 450) {
        touchStartY.current = touchY;
        return;
      }

      const deltaY = touchStartY.current - touchY;

      if (Math.abs(deltaY) >= 30) {
        if (deltaY > 0) {
          // Swipe up (scroll down)
          if (activeIndex < CYLINDER_HEADINGS.length - 1) {
            setActiveIndex((prev) => prev + 1);
            lastScrollTime.current = now;
          } else {
            // Unlock page scroll
            setIsLocked(false);
            isLockedRef.current = false;
            const lenis = (window as any).lenis;
            if (lenis) lenis.start();
            justUnlockedRef.current = "down";
          }
        } else {
          // Swipe down (scroll up)
          if (activeIndex > 0) {
            setActiveIndex((prev) => prev - 1);
            lastScrollTime.current = now;
          } else {
            // Unlock page scroll to scroll up to header section
            setIsLocked(false);
            isLockedRef.current = false;
            const lenis = (window as any).lenis;
            if (lenis) lenis.start();
            justUnlockedRef.current = "up";
          }
        }
        touchStartY.current = touchY;
      }
    };

    window.addEventListener("touchstart", handleTouchStart, { passive: false });
    window.addEventListener("touchmove", handleTouchMove, { passive: false });

    return () => {
      window.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("touchmove", handleTouchMove);
    };
  }, [activeIndex, isLocked, CYLINDER_HEADINGS.length]);

  // Listen for scroll events to lock when the cylinder section is scrolled into top of viewport
  useEffect(() => {
    let ticking = false;

    const updateScroll = () => {
      const container = containerRef.current;
      if (!container) {
        ticking = false;
        return;
      }

      const rect = container.getBoundingClientRect();
      const lenis = (window as any).lenis;
      
      const currentScrollY = window.scrollY;
      const scrollDirection = lenis ? lenis.direction : (currentScrollY > lastScrollYRef.current ? 1 : -1);
      lastScrollYRef.current = currentScrollY;

      // If we are currently unlocked
      if (!isLockedRef.current) {
        // Check if we need to clear the unlock block
        if (justUnlockedRef.current === "down") {
          if (rect.top < -120 || rect.top > 80) {
            justUnlockedRef.current = null;
          } else {
            ticking = false;
            return; // Skip locking if we just unlocked downwards and are still in the range
          }
        } else if (justUnlockedRef.current === "up") {
          if (rect.top > 120 || rect.top < -80) {
            justUnlockedRef.current = null;
          } else {
            ticking = false;
            return; // Skip locking if we just unlocked upwards and are still in the range
          }
        }

        // Expand thresholds to ensure reliable triggering during fast momentum scrolls on mobile
        const thresholdTop = window.innerWidth < 768 ? 25 : 12;
        const thresholdBottom = window.innerWidth < 768 ? -90 : -50;

        const triggerLock = () => {
          setIsLocked(true);
          isLockedRef.current = true;
          if (lenis) {
            lenis.stop();
            lenis.scrollTo(container, { immediate: true });
          } else {
            window.scrollTo({ top: container.offsetTop, behavior: "instant" });
          }
        };

        // If scrolling down and the cylinder container's top reaches the top of the viewport
        if (rect.top <= thresholdTop && rect.top >= thresholdBottom && scrollDirection === 1) {
          setActiveIndex(0);
          triggerLock();
        }
        // If scrolling up and the cylinder container's top reaches the top of the viewport
        else if (rect.top <= thresholdTop && rect.top >= thresholdBottom && scrollDirection === -1 && window.scrollY > 200) {
          setActiveIndex(CYLINDER_HEADINGS.length - 1);
          triggerLock();
        }
      }
      ticking = false;
    };

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(updateScroll);
        ticking = true;
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, [isLocked, CYLINDER_HEADINGS.length]);

  const handleItemClick = (index: number) => {
    setActiveIndex(index);
  };

  return (
    <div className="w-full relative z-10 bg-transparent text-zinc-300">

      {/* Editorial Intro Header Section */}
      <section className="relative w-full overflow-hidden bg-transparent">

        <div className="max-w-7xl mx-auto px-6 pt-40 pb-10 relative z-10 text-center flex flex-col items-center justify-center space-y-6">
          <div className="space-y-4 w-full flex flex-col items-center justify-center">
            <GlitchHeading
              text={"Things we're really good at."}
              as="h1"
              className="text-4xl sm:text-6xl font-black text-white tracking-tight max-w-5xl leading-[1.05] text-center"
            />
          </div>

          <p className="text-zinc-400 text-base sm:text-lg font-light leading-relaxed max-w-4xl pt-2 text-center mx-auto">
            And yes, we've spent an unhealthy amount of time getting good at them.
          </p>
        </div>
      </section>

      {/* ================================================================ */}
      {/* 1. STICKY CYLINDER SELECTOR SECTION */}
      {/* ================================================================ */}
      <section className="relative w-full bg-black">
        <div ref={containerRef} className="relative h-[70vh] min-h-[550px] w-full overflow-hidden flex items-center justify-center bg-black">

          {/* Background design grid */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(233,38,42,0.012)_1px,transparent_1px),linear-gradient(to_bottom,rgba(233,38,42,0.012)_1px,transparent_1px)] bg-[size:60px_60px] opacity-40 pointer-events-none" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[radial-gradient(circle,rgba(233,38,42,0.04)_0%,transparent_70%)] pointer-events-none" />

          {/* Large centerpiece watermark */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-0">
            <h2 className="text-[14vw] font-black uppercase tracking-tighter text-[#e9262a]/[0.025] select-none font-sans leading-none">
              STUDIO
            </h2>
          </div>

          {/* Cylinder section — full width, centered */}
          <div className="relative z-10 w-full max-w-7xl mx-auto px-6 md:px-12 flex flex-col items-center">

            {/* Badge header */}
            <div className="mb-6">
              <span className="text-[9px] font-mono tracking-[0.35em] text-[#e9262a] uppercase font-bold bg-[#e9262a]/[0.06] border border-[#e9262a]/15 px-3 py-1.5 rounded-full inline-flex items-center gap-2 select-none backdrop-blur-sm">
                CAPABILITIES
              </span>
            </div>

            {/* Cylinder mask viewport — full width centered */}
            <div
              style={{
                height: dimensions.viewportHeight,
                maskImage: "linear-gradient(to bottom, transparent, black 20%, black 80%, transparent)",
                WebkitMaskImage: "linear-gradient(to bottom, transparent, black 20%, black 80%, transparent)"
              }}
              className="flex w-full relative overflow-hidden flex-col justify-start"
            >
              <motion.div
                style={{ y: translateY }}
                className="flex flex-col select-none items-center"
              >
                {CYLINDER_HEADINGS.map((item, idx) => (
                  <CylinderItem
                    key={item}
                    item={item}
                    index={idx}
                    animatedIndex={animatedIndex}
                    totalItems={CYLINDER_HEADINGS.length}
                    itemHeight={dimensions.itemHeight}
                  />
                ))}
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================ */}
      {/* 2. PROCESS SECTION */}
      {/* ================================================================ */}
      <ParallaxZoom>
        <section className="py-14 bg-[#050505] border-y border-white/[0.04] px-6 relative z-10 overflow-hidden">
          {/* Subtle dot pattern */}
          <div className="absolute inset-0 bg-[radial-gradient(rgba(233,38,42,0.025)_1px,transparent_1px)] bg-[size:24px_24px] opacity-50 pointer-events-none" />

          <div className="max-w-7xl mx-auto relative z-10">
            {/* Section label */}
            <div className="mb-10 text-left space-y-2">
              <span className="text-[10px] font-mono tracking-[0.25em] text-[#e9262a] uppercase font-black block">
                WHAT WE OFFER
              </span>
              <ScrollRevealHeading as="h2" text="Multiple services, one studio" className="text-3xl md:text-5xl font-serif font-normal text-white tracking-tight leading-none" />
            </div>
            {/* Full-width 9 services list */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-1">
              {SERVICES_GRID_DATA.map((item, pIdx) => (
                <motion.div
                  key={item.num}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: "-8%" }}
                  transition={{
                    duration: 0.6,
                    delay: pIdx * 0.06,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="flex items-center gap-5 py-3 px-4 rounded-xl hover:bg-white/[0.02] border border-transparent hover:border-white/[0.04] transition-all duration-300 group/step cursor-default"
                >
                  <span className="font-mono text-lg font-black text-[#e9262a]/40 group-hover/step:text-[#e9262a] transition-colors duration-300 min-w-[32px]">
                    {item.num}
                  </span>
                  <div className="flex-1">
                    <span className="text-sm font-bold text-zinc-300 uppercase tracking-wide group-hover/step:text-white transition-colors duration-300">
                      {item.name}
                    </span>
                    <span className="block text-xs text-zinc-500 font-light mt-0.5 group-hover/step:text-zinc-400 transition-colors duration-300 leading-normal">
                      {item.tagline}
                    </span>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      </ParallaxZoom>

      {/* ================================================================ */}
      {/* 3. CTA SECTION */}
      {/* ================================================================ */}
      <section className="relative w-full py-24 bg-[#030303]">
        <div className="max-w-4xl mx-auto px-6 text-center space-y-10">
          <p className="text-zinc-300 text-2xl md:text-4xl font-light leading-snug">
            Every business comes with its own goals, ambitions, and challenges. We build solutions around them, not the other way around.
          </p>
          <button
            onClick={() => setCurrentTab("contact")}
            className="inline-flex items-center gap-2 bg-[#e9262a] hover:bg-red-500 text-white font-mono text-[11px] tracking-widest border border-transparent px-8 py-4 rounded-full transition-all duration-300 font-black cursor-pointer uppercase shadow-lg shadow-red-950/25 group"
          >
            Start the Conversation
            <MoveRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </section>

    </div>
  );
}
