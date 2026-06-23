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
      className="text-2xl md:text-4xl font-extrabold uppercase tracking-tighter font-sans cursor-pointer select-none transition-colors duration-300 leading-none"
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

          {/* Cylinder section grid layout */}
          <div className="relative z-10 w-full max-w-7xl mx-auto px-6 md:px-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            
            {/* Left Side: Services Selector */}
            <div className="lg:col-span-5 flex flex-col justify-center items-start relative w-full">
              {/* Badge header */}
              <div className="mb-4 md:mb-6">
                <span className="text-[9px] font-mono tracking-[0.35em] text-[#e9262a] uppercase font-bold bg-[#e9262a]/[0.06] border border-[#e9262a]/15 px-3 py-1.5 rounded-full inline-flex items-center gap-2 select-none backdrop-blur-sm">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#e9262a] animate-pulse" />
                  CAPABILITIES
                </span>
              </div>

              {/* Mobile Dropdown Selector (visible only on mobile) */}
              <div className="w-full block lg:hidden mb-6">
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
                  {/* Custom indicator icon */}
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-zinc-500">
                    <ChevronDown className="w-4 h-4 text-[#e9262a]" />
                  </div>
                </div>
              </div>

              {/* Cylinder mask viewport (visible only on desktop) */}
              <div 
                style={{ 
                  height: dimensions.viewportHeight,
                  maskImage: "linear-gradient(to bottom, transparent, black 20%, black 80%, transparent)",
                  WebkitMaskImage: "linear-gradient(to bottom, transparent, black 20%, black 80%, transparent)"
                }}
                className="hidden lg:flex w-full relative overflow-hidden flex-col justify-center border-l border-white/[0.04] pl-6 md:pl-8"
              >
                <motion.div 
                  style={{ y: translateY }} 
                  className="flex flex-col select-none"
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

            {/* Right Side: Details Card */}
            <div className="lg:col-span-7 flex items-center justify-center lg:justify-end w-full">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeIndex}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                    className="w-full max-w-[550px] bg-[#0c0c0c]/85 border border-white/[0.04] rounded-3xl p-4 sm:p-5 md:p-7 backdrop-blur-md shadow-2xl relative overflow-hidden group/card max-h-[calc(100vh-320px)] lg:max-h-[calc(100vh-160px)] flex flex-col"
                  >
                    {/* Laser accent line */}
                    <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#e9262a]/55 to-transparent" />
                    
                    {/* Card Title Header */}
                    <div className="flex justify-between items-start gap-4 border-b border-white/[0.04] pb-3 md:pb-4 mb-3 md:mb-4 flex-shrink-0">
                      <div>
                        <span className="text-[10px] font-mono tracking-widest text-[#e9262a] uppercase font-bold block mb-1">
                          MODULE 0{activeIndex + 1} // STUDIO SPECIFICATION
                        </span>
                        <h3 className="text-xl md:text-2xl font-black uppercase text-white tracking-tight leading-none font-sans">
                          {services[activeIndex].name}
                        </h3>
                      </div>
                      <div className="p-2 rounded-xl bg-white/[0.02] border border-white/[0.04] text-[#e9262a] flex-shrink-0">
                        {getCategoryIcon(services[activeIndex].icon, "w-5 h-5")}
                      </div>
                    </div>

                    {/* Description */}
                    <p className="text-xs md:text-sm text-zinc-400 font-light leading-relaxed mb-3 md:mb-4 flex-shrink-0">
                      {services[activeIndex].description}
                    </p>

                    {/* Sub-services mapping */}
                    <div className="space-y-4 md:space-y-6 overflow-y-auto pr-2 scrollbar-thin flex-1 min-h-0">
                      {services[activeIndex].services.map((sub) => (
                        <div key={sub.id} className="space-y-1.5 md:space-y-2">
                          <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-[#e9262a] flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#e9262a]/50" />
                            {sub.title}
                          </h4>
                          <p className="text-xs text-zinc-500 font-light leading-relaxed">
                            {sub.description}
                          </p>
                          {/* Deliverables tags */}
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {sub.deliverables.map((del, dIdx) => (
                              <span
                                key={dIdx}
                                className="text-[8px] font-mono tracking-wider uppercase text-zinc-400 bg-white/[0.02] border border-white/[0.05] px-2.5 py-1 rounded-full hover:border-[#e9262a]/20 hover:text-white transition-all duration-300"
                              >
                                {del}
                              </span>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Start Project CTA Button */}
                    <div className="mt-4 pt-3 border-t border-white/[0.04] flex justify-between items-center flex-shrink-0">
                      <button
                        onClick={() => setCurrentTab("contact")}
                        className="flex items-center gap-2 text-[10px] font-mono tracking-[0.2em] text-[#e9262a] uppercase font-bold hover:text-white transition-colors duration-300 cursor-pointer group/cta"
                      >
                        <span>INQUIRE WITH STUDIO</span>
                        <MoveRight className="w-4 h-4 group-hover/cta:translate-x-1 transition-transform duration-300" />
                      </button>
                    </div>
                  </motion.div>
                </AnimatePresence>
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
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
              {/* Left: Text */}
              <div>
                <span className="text-[9px] font-mono tracking-[0.25em] text-[#e9262a] uppercase font-bold block mb-4">
                  // HOW WE WORK
                </span>
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-10%" }}
                  transition={{
                    duration: 0.8,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                >
                  <GlitchHeading
                    text="A Process Built For Precision."
                    className="text-2xl md:text-4xl font-extrabold tracking-tight text-white uppercase text-left"
                  />
                </motion.div>
                <motion.p
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-10%" }}
                  transition={{
                    duration: 0.8,
                    delay: 0.15,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="text-zinc-400 text-sm md:text-base font-light leading-relaxed mt-5 max-w-lg"
                >
                  Every project follows a structured creative journey — from
                  initial discovery through strategic design, development, and
                  launch. We don't skip steps. We refine until it's right.
                </motion.p>

                <motion.button
                  initial={{ opacity: 0, y: 15 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-10%" }}
                  transition={{
                    duration: 0.7,
                    delay: 0.3,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  onClick={() => setCurrentTab("about-us")}
                  className="mt-8 flex items-center gap-2 text-[10px] font-mono tracking-[0.25em] text-zinc-300 uppercase font-bold hover:text-[#e9262a] transition-colors duration-300 cursor-pointer group"
                >
                  <span>Learn about our process</span>
                  <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-300 text-[#e9262a]" />
                </motion.button>
              </div>

              {/* Right: Process steps preview */}
              <div className="space-y-1">
                {PROCESS_STEPS.map((processItem, pIdx) => (
                  <motion.div
                    key={processItem.step}
                    initial={{ opacity: 0, x: 30 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, margin: "-8%" }}
                    transition={{
                      duration: 0.6,
                      delay: pIdx * 0.08,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className="flex items-center gap-5 py-4 px-4 rounded-xl hover:bg-white/[0.01] border border-transparent hover:border-white/[0.03] transition-all duration-300 group/step cursor-default"
                  >
                    <span className="font-mono text-lg font-black text-[#e9262a]/40 group-hover/step:text-[#e9262a] transition-colors duration-300 min-w-[32px]">
                      {processItem.step}
                    </span>
                    <div className="flex-1">
                      <span className="text-sm font-bold text-zinc-300 uppercase tracking-wide group-hover/step:text-white transition-colors duration-300 animate-none">
                        {processItem.name}
                      </span>
                      <span className="block text-xs text-zinc-500 font-light mt-0.5 group-hover/step:text-zinc-400 transition-colors duration-300 leading-normal">
                        {processItem.tagline}
                      </span>
                    </div>
                    <MoveRight className="w-4 h-4 text-zinc-700 group-hover/step:text-[#e9262a] group-hover/step:translate-x-1 transition-all duration-300" />
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </ParallaxZoom>

      {/* ================================================================ */}
      {/* 3. BOTTOM CTA SECTION */}
      {/* ================================================================ */}
      <ParallaxZoom>
        <section className="py-28 md:py-36 px-6 text-center relative z-10 overflow-hidden bg-black">
          {/* Ambient red glow */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(233,38,42,0.06)_0%,transparent_55%)] pointer-events-none" />

          {/* Background watermark */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden select-none">
            <h2 className="text-[20vw] font-black uppercase tracking-[0.1em] text-white opacity-[0.006] font-sans leading-none">
              THIRTY9
            </h2>
          </div>

          <div className="max-w-3xl mx-auto relative z-10 space-y-8">
            <span className="text-[9px] font-mono tracking-[0.3em] text-[#e9262a] uppercase font-bold block">
              // READY TO START?
            </span>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-10%" }}
              transition={{
                duration: 0.8,
                ease: [0.16, 1, 0.3, 1],
              }}
            >
              <GlitchHeading
                text="Let's Build Something Extraordinary."
                className="text-3xl md:text-6xl font-black tracking-tight text-white uppercase text-center leading-[0.95]"
              />
            </motion.div>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-10%" }}
              transition={{
                duration: 0.8,
                delay: 0.15,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="text-zinc-400 text-sm md:text-base font-light leading-relaxed max-w-xl mx-auto"
            >
              Whether you need a complete brand overhaul, a stunning website, or
              a cinematic motion piece — we're ready to bring your vision to
              life with uncompromising quality.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-10%" }}
              transition={{
                duration: 0.7,
                delay: 0.3,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4"
            >
              <button
                id="services-cta-contact"
                onClick={() => setCurrentTab("contact")}
                className="px-8 py-4 bg-[#e9262a] hover:bg-[#c71f23] text-white font-mono text-[10px] tracking-[0.25em] uppercase rounded-full transition-all duration-300 cursor-pointer shadow-lg hover:shadow-[0_12px_36px_rgba(233,38,42,0.25)] hover:scale-[1.03] active:scale-[0.97]"
              >
                Inquire With Studio
              </button>

              <button
                id="services-cta-projects"
                onClick={() => setCurrentTab("projects")}
                className="px-8 py-4 bg-transparent border border-white/[0.1] hover:border-[#e9262a]/40 text-white hover:bg-[#e9262a]/[0.06] font-mono text-[10px] tracking-[0.25em] uppercase rounded-full transition-all duration-300 cursor-pointer flex items-center gap-2"
              >
                View Our Work
                <ArrowUpRight className="w-3.5 h-3.5 text-[#e9262a]" />
              </button>
            </motion.div>
          </div>
        </section>
      </ParallaxZoom>
    </div>
  );
}
