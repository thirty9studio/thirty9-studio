import React, { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Layers, Monitor, Cpu, TrendingUp, Sparkles, MoveRight, ChevronDown } from "lucide-react";
import { ServiceCategory } from "../../types";
import { PROCESS_STEPS } from "../../data";
import { motion, AnimatePresence, useScroll, useTransform, useMotionValueEvent, MotionValue, useMotionValue, animate } from "motion/react";
import ParallaxZoom from "../ParallaxZoom";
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
  item: ServiceCategory;
  index: number;
  animatedIndex: MotionValue<number>;
  totalItems: number;
  itemHeight: number;
  onClick: () => void;
}

function CylinderItem({ item, index, animatedIndex, totalItems, itemHeight, onClick }: CylinderItemProps) {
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
      onClick={onClick}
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
      className="text-4xl md:text-6xl lg:text-7xl font-extrabold uppercase tracking-tighter font-sans cursor-pointer select-none transition-colors duration-300 leading-none text-center"
    >
      {item.name}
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
  const [dimensions, setDimensions] = useState({ itemHeight: 90, viewportHeight: 360 });

  useEffect(() => {
    const handleResize = () => {
      const h = window.innerHeight;
      const w = window.innerWidth;
      
      if (w < 768) {
        if (h < 650) {
          setDimensions({ itemHeight: 45, viewportHeight: 180 });
        } else {
          setDimensions({ itemHeight: 55, viewportHeight: 220 });
        }
      } else {
        if (h < 700) {
          setDimensions({ itemHeight: 60, viewportHeight: 240 });
        } else if (h < 850) {
          setDimensions({ itemHeight: 75, viewportHeight: 300 });
        } else {
          setDimensions({ itemHeight: 90, viewportHeight: 360 });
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

  useEffect(() => {
    const handleWheel = (e: WheelEvent) => {
      if (!isLocked || window.innerWidth < 1024) return;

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
          if (activeIndex < services.length - 1) {
            setActiveIndex((prev) => prev + 1);
            lastScrollTime.current = now;
          } else {
            // Unlock scroll to continue down
            setIsLocked(false);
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
  }, [activeIndex, isLocked, services.length]);

  // Intercept touch events on mobile devices for swiping categories (desktop only)
  const touchStartY = useRef(0);

  useEffect(() => {
    const handleTouchStart = (e: TouchEvent) => {
      if (!isLocked || window.innerWidth < 1024) return;
      touchStartY.current = e.touches[0].clientY;
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (!isLocked || window.innerWidth < 1024) return;

      e.preventDefault();

      const now = Date.now();
      if (now - lastScrollTime.current < 450) {
        return;
      }

      const touchY = e.touches[0].clientY;
      const deltaY = touchStartY.current - touchY;

      if (Math.abs(deltaY) >= 30) {
        if (deltaY > 0) {
          // Swipe up (scroll down)
          if (activeIndex < services.length - 1) {
            setActiveIndex((prev) => prev + 1);
            lastScrollTime.current = now;
          } else {
            // Unlock page scroll
            setIsLocked(false);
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
  }, [activeIndex, isLocked, services.length]);

  // Listen for scroll events to lock when the cylinder section is scrolled into top of viewport
  useEffect(() => {
    const handleScroll = () => {
      const isDesktop = window.innerWidth >= 1024;
      if (!isDesktop) return;

      const container = containerRef.current;
      if (!container) return;

      const rect = container.getBoundingClientRect();
      const lenis = (window as any).lenis;
      if (!lenis) return;

      // If we are currently unlocked
      if (!isLocked) {
        // Check if we need to clear the unlock block
        if (justUnlockedRef.current === "down") {
          if (rect.top < -100 || rect.top > 50) {
            justUnlockedRef.current = null;
          } else {
            return; // Skip locking if we just unlocked downwards and are still in the range
          }
        } else if (justUnlockedRef.current === "up") {
          if (rect.top > 100 || rect.top < -50) {
            justUnlockedRef.current = null;
          } else {
            return; // Skip locking if we just unlocked upwards and are still in the range
          }
        }

        // If scrolling down and the cylinder container's top reaches the top of the viewport
        if (rect.top <= 8 && rect.top > -45 && lenis.direction === 1) {
          setIsLocked(true);
          setActiveIndex(0);
          lenis.stop();
          lenis.scrollTo(container, { immediate: true });
        }
        // If scrolling up and the cylinder container's top reaches the top of the viewport
        else if (rect.top <= 8 && rect.top > -45 && lenis.direction === -1 && window.scrollY > 200) {
          setIsLocked(true);
          setActiveIndex(services.length - 1);
          lenis.stop();
          lenis.scrollTo(container, { immediate: true });
        }
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isLocked, services.length]);

  const handleItemClick = (index: number) => {
    setActiveIndex(index);
  };

  return (
    <div className="w-full relative z-10 bg-transparent text-zinc-300">
      
      {/* Editorial Intro Header Section */}
      <section className="relative w-full overflow-hidden bg-black border-b border-white/[0.03]">
        {/* Subtle background grid pattern */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.01)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.01)_1px,transparent_1px)] bg-[size:40px_40px] opacity-30 pointer-events-none" />
        <div className="absolute top-1/2 left-1/4 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-[radial-gradient(circle,rgba(233,38,42,0.025)_0%,transparent_70%)] pointer-events-none" />
        
        <div className="max-w-7xl mx-auto px-6 pt-32 pb-16 relative z-10 text-center flex flex-col items-center justify-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-zinc-900 border border-zinc-800 rounded-full select-none text-[8.5px] font-mono tracking-widest text-[#e9262a] uppercase font-black">
            <Sparkles className="w-3 h-3 text-[#e9262a]" />
            STUDIO CAPABILITIES // CORE SERVICE DEPLOYMENT
          </div>

          <div className="space-y-4 w-full flex flex-col items-center justify-center">
            <GlitchHeading 
              text="Our Capabilities // We merge creative vision with technical execution." 
              as="h1" 
              className="text-4xl sm:text-6xl md:text-7xl font-black text-white uppercase tracking-tight max-w-5xl leading-[1.05] text-center"
            />
            <p className="text-[#e9262a] text-sm sm:text-base font-mono uppercase tracking-wider font-bold max-w-3xl text-center mx-auto">
              Designing tomorrow's sovereign brand identity through deep creative strategy, high-fidelity UI/UX, and cinematic motion graphics.
            </p>
          </div>

          <p className="text-zinc-400 text-base sm:text-lg font-light leading-relaxed max-w-4xl pt-2 text-center mx-auto">
            Thirty9 Studio operates as a premium creative and technical execution engine. We construct digital products, luxury brand identities, cybernetic motion visuals, and high-performance acquisition pathways that command market presence. Below is a structured blueprint of our capabilities.
          </p>

          <div className="flex items-center justify-center gap-3 pt-6 text-zinc-500 font-mono text-[9px] uppercase tracking-widest select-none mx-auto">
            <span className="w-2 h-2 rounded-full bg-[#e9262a] animate-pulse" />
            <span>Scroll to explore interactive modules</span>
            <ChevronDown className="w-4 h-4 animate-bounce text-[#e9262a] mt-0.5" />
          </div>
        </div>
      </section>

      {/* ================================================================ */}
      {/* 1. STICKY CYLINDER SELECTOR SECTION */}
      {/* ================================================================ */}
      <section className="relative w-full bg-black">
        <div ref={containerRef} className="relative h-screen min-h-[600px] w-full overflow-hidden flex items-center justify-center pt-16 md:pt-20 bg-black">
          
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
          <div className="relative z-10 w-full max-w-5xl mx-auto px-6 md:px-12 flex flex-col items-center">
            
            {/* Badge header */}
            <div className="mb-6">
              <span className="text-[9px] font-mono tracking-[0.35em] text-[#e9262a] uppercase font-bold bg-[#e9262a]/[0.06] border border-[#e9262a]/15 px-3 py-1.5 rounded-full inline-flex items-center gap-2 select-none backdrop-blur-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-[#e9262a] animate-pulse" />
                CAPABILITIES
              </span>
            </div>

            {/* Mobile Dropdown Selector */}
            <div className="w-full max-w-sm block lg:hidden mb-6">
              <label className="block text-[8px] font-mono tracking-widest text-[#e9262a] uppercase font-bold mb-2">
                SELECT MODULE // SPECIFICATION
              </label>
              <div className="relative">
                <select
                  value={activeIndex}
                  onChange={(e) => setActiveIndex(Number(e.target.value))}
                  className="w-full bg-[#0c0c0c]/85 border border-white/[0.04] rounded-xl px-4 py-3 text-sm text-zinc-300 font-mono focus:border-[#e9262a] outline-none appearance-none cursor-pointer"
                >
                  {services.map((item, idx) => (
                    <option key={item.id} value={idx}>
                      MODULE 0{idx + 1} // {item.name.toUpperCase()}
                    </option>
                  ))}
                </select>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
                  <ChevronDown className="w-4 h-4 text-[#e9262a]" />
                </div>
              </div>
            </div>

            {/* Cylinder mask viewport — full width centered */}
            <div
              style={{
                height: dimensions.viewportHeight,
                maskImage: "linear-gradient(to bottom, transparent, black 20%, black 80%, transparent)",
                WebkitMaskImage: "linear-gradient(to bottom, transparent, black 20%, black 80%, transparent)"
              }}
              className="hidden lg:flex w-full relative overflow-hidden flex-col justify-center"
            >
              <motion.div
                style={{ y: translateY }}
                className="flex flex-col select-none items-center"
              >
                {services.map((item, idx) => (
                  <CylinderItem
                    key={item.id}
                    item={item}
                    index={idx}
                    animatedIndex={animatedIndex}
                    totalItems={services.length}
                    itemHeight={dimensions.itemHeight}
                    onClick={() => handleItemClick(idx)}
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
        <section className="py-24 bg-[#050505] border-y border-white/[0.04] px-6 relative z-10 overflow-hidden">
          {/* Subtle dot pattern */}
          <div className="absolute inset-0 bg-[radial-gradient(rgba(233,38,42,0.025)_1px,transparent_1px)] bg-[size:24px_24px] opacity-50 pointer-events-none" />

          <div className="max-w-7xl mx-auto relative z-10">
            {/* Section label */}
            <div className="mb-10">
              <span className="text-[9px] font-mono tracking-[0.25em] text-[#e9262a] uppercase font-bold block">
                // OUR SERVICES
              </span>
            </div>
            {/* Full-width 9 services list */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-1">
              {[
                { num: "01", name: "Branding", tagline: "Meticulous brand strategy and visual identity systems." },
                { num: "02", name: "Graphic Design", tagline: "Premium print and digital visual asset creation." },
                { num: "03", name: "Content Strategy", tagline: "Structured narratives that command audience attention." },
                { num: "04", name: "Content Creation", tagline: "High-fidelity content engineered for impact." },
                { num: "05", name: "UI/UX Design", tagline: "Precision-crafted interfaces and digital experiences." },
                { num: "06", name: "Website Development", tagline: "High-performance websites built with technical rigour." },
                { num: "07", name: "Motion Graphics", tagline: "Cinematic animations and visual motion systems." },
                { num: "08", name: "Video Creation", tagline: "Compelling video production from concept to delivery." },
                { num: "09", name: "Event Design & Activations", tagline: "Immersive spatial experiences and branded events." },
              ].map((item, pIdx) => (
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
                  className="flex items-center gap-5 py-5 px-4 rounded-xl hover:bg-white/[0.02] border border-transparent hover:border-white/[0.04] transition-all duration-300 group/step cursor-default"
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
                  <MoveRight className="w-4 h-4 text-zinc-700 group-hover/step:text-[#e9262a] group-hover/step:translate-x-1 transition-all duration-300" />
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      </ParallaxZoom>



    </div>
  );
}
