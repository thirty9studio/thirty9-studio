import React, { useState, useEffect, useRef } from "react";
import { Project } from "../types";
import { ChevronLeft, ChevronRight, ArrowUpRight, Sparkles } from "lucide-react";
import { motion, AnimatePresence, useSpring, animate } from "motion/react";
import LazyImage from "./LazyImage";
import { useTextReveal } from "../hooks/useTextReveal";

interface CuratedProjectShowcaseProps {
  projects: Project[];
  setSelectedProject: (project: Project) => void;
  brandingImg: string;
  uiuxImg: string;
  motionImg: string;
}

export default function CuratedProjectShowcase({
  projects,
  setSelectedProject,
  brandingImg,
  uiuxImg,
  motionImg,
}: CuratedProjectShowcaseProps) {
  const selectedWorksReveal = useTextReveal("SELECTED WORKS.");
  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  // Parallax tilt motion values for the entire carousel container
  const tiltX = useSpring(0, { stiffness: 120, damping: 25 });
  const tiltY = useSpring(0, { stiffness: 120, damping: 25 });
  const tiltTranslateX = useSpring(0, { stiffness: 120, damping: 25 });
  const tiltTranslateY = useSpring(0, { stiffness: 120, damping: 25 });

  const [isHovered, setIsHovered] = useState(false);
  const [dragOffset, setDragOffset] = useState(0);
  const [isCurrentlyDragging, setIsCurrentlyDragging] = useState(false);

  // Auto-scrolling feature for continuous presentation
  useEffect(() => {
    const timer = setInterval(() => {
      // Avoid auto-scrolling if user is hovering or dragging
      if (!isHovered && !isCurrentlyDragging) {
        handleNext();
      }
    }, 6000);
    return () => clearInterval(timer);
  }, [activeIndex, isHovered, isCurrentlyDragging]);

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + projects.length) % projects.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % projects.length);
  };

  // Capture cursor positional coordinates on the section for subtle 3D parallax
  const handleMouseMove = (e: React.MouseEvent) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5; // range: -0.5 to 0.5
    const y = (e.clientY - rect.top) / rect.height - 0.5; // range: -0.5 to 0.5
    
    // Smooth tilt and shift calculations (renders outside React lifecycle for 120Hz smoothness)
    tiltX.set(y * -11);
    tiltY.set(x * 15);
    tiltTranslateX.set(x * 32);
    tiltTranslateY.set(y * 22);
  };

  const handleMouseEnter = () => setIsHovered(true);
  const handleMouseLeave = () => {
    setIsHovered(false);
    tiltX.set(0);
    tiltY.set(0);
    tiltTranslateX.set(0);
    tiltTranslateY.set(0);
  };

  const getImgUrl = (p: Project, idx: number) => {
    if (p.visualUrl === "branding" || idx === 0) return brandingImg;
    if (p.visualUrl === "uiux" || idx === 1) return uiuxImg;
    if (p.visualUrl === "motion" || idx === 2) return motionImg;
    return p.visualUrl;
  };

  const getDisplayCategory = (p: Project) => {
    const cat = p.category.toLowerCase();
    if (cat.includes("brand")) return "Branding";
    if (cat.includes("pack")) return "Packaging";
    if (cat.includes("ux") || cat.includes("web") || cat.includes("design")) return "Website Design";
    if (cat.includes("campaign") || cat.includes("motion")) return "Marketing Campaign";
    return "Corporate Gifting";
  };

  // Optimized inertia-based drag mechanics for desktop/touch
  const handleDragStart = () => {
    setIsCurrentlyDragging(true);
  };

  const handleDragUpdate = (event: any, info: any) => {
    setDragOffset(info.offset.x);
  };

  const handleDragEnd = (event: any, info: any) => {
    const isMobile = typeof window !== "undefined" && window.innerWidth < 1024;
    const threshold = isMobile ? 40 : 100;
    const velocityThreshold = isMobile ? 120 : 250;
    
    const dragX = info.offset.x;
    const velocityX = info.velocity.x;

    // Calculate carousel shift based on drag size plus speed inertia
    if (dragX < -threshold || velocityX < -velocityThreshold) {
      handleNext();
    } else if (dragX > threshold || velocityX > velocityThreshold) {
      handlePrev();
    }

    // Kinematic release: spring transition back to center state
    animate(dragX, 0, {
      type: "spring",
      stiffness: 130,
      damping: 24,
      mass: 0.8,
      onUpdate: (latest) => {
        setDragOffset(latest);
      },
      onComplete: () => {
        setDragOffset(0);
        // Delay resetting mouse click locking state to prevent click registration upon drag release
        setTimeout(() => {
          setIsCurrentlyDragging(false);
        }, 50);
      }
    });
  };

  return (
    <section
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className="py-32 bg-gradient-to-b from-[#050505] via-[#090807] to-[#040404] px-6 relative z-10 overflow-hidden leading-normal border-b border-zinc-900 select-none"
    >
      {/* Decorative Warm Metallic Radiant Lights */}
      <div className="absolute -left-1/4 top-1/4 w-96 h-96 bg-[#d4af37]/3 rounded-full blur-[110px] pointer-events-none" />
      <div className="absolute -right-1/4 bottom-1/4 w-[500px] h-[500px] bg-[#e9262a]/3 rounded-full blur-[130px] pointer-events-none" />
      
      {/* Editorial Grid Backplates */}
      <div className="absolute inset-0 bg-[radial-gradient(#fafafa03_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none opacity-80" />

      {/* 1. SECTION HEADER */}
      <div className="max-w-7xl mx-auto w-full flex flex-col md:flex-row items-baseline justify-between mb-20 gap-6 relative z-25 text-left">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="w-1.5 h-1.5 bg-[#e9262a] rounded-full animate-pulse" />
            <span className="text-[10px] font-mono tracking-[0.3em] text-[#e9262a] uppercase font-bold">
              THIRTY9 STUDIO PRESTIGE INDEX
            </span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white uppercase text-editorial-headline font-sans">
            {selectedWorksReveal}
          </h2>
        </div>
        <div className="max-w-md text-zinc-400 text-xs sm:text-sm font-light leading-relaxed">
          <p>
            A curated portfolio presenting bespoke identities and design assets engineered to capture markets and command premium authority.
          </p>
        </div>
      </div>

      {/* 2. THREE-DIMENSIONAL CURVED SHOWCASE AREA */}
      <div 
        className="relative w-full max-w-7xl mx-auto h-[480px] sm:h-[600px] flex items-center justify-center cursor-grab active:cursor-grabbing"
        style={{
          perspective: "1200px",
          transformStyle: "preserve-3d",
        }}
      >
        {/* Invisible Gesture Tracking Overlay Panel using hardware-accelerated Framer Motion dragging */}
        <motion.div
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.2}
          onDragStart={handleDragStart}
          onDrag={handleDragUpdate}
          onDragEnd={handleDragEnd}
          style={{
            rotateX: tiltX,
            rotateY: tiltY,
            x: tiltTranslateX,
            y: tiltTranslateY,
            transformStyle: "preserve-3d",
            touchAction: "pan-y",
          }}
          className="absolute inset-0 z-30 w-full h-full flex items-center justify-center"
        >
          {projects.map((p, idx) => {
            // Dynamic card-to-user ratio translation gaps
            const cardWidth = typeof window !== "undefined" && window.innerWidth < 640 ? 250 : 340;
            const dragFraction = dragOffset / cardWidth;

            // Looping circular carousel math with seamless flow
            let offset = idx - activeIndex + dragFraction;
            const count = projects.length;
            if (offset < -count / 2) offset += count;
            if (offset > count / 2) offset -= count;

            const distance = Math.abs(offset);
            const isCenter = distance < 0.5;

            // Limit processing rendering purely to primary visible card layers to skip deep DOM repaint loops
            const isVisible = distance <= 2.2;
            
            const rotationY = offset * -21; 
            const rotationZ = offset * 3.5;
            const translationX = offset * (cardWidth + (typeof window !== "undefined" && window.innerWidth < 640 ? 20 : 45)); 
            const translationY = distance * 22; 
            const scaleValue = isVisible ? (1 - distance * 0.16) : 0.45;
            const zValue = isVisible ? (-distance * 220) : -800;
            const zIndexValue = isVisible ? Math.round(100 - distance * 10) : 0;

            return (
              <motion.div
                key={p.id}
                animate={{
                  opacity: isVisible ? (1 - distance * 0.35) : 0,
                  scale: scaleValue,
                  x: translationX,
                  y: translationY,
                  z: zValue,
                  rotateY: rotationY,
                  rotateZ: rotationZ,
                }}
                transition={{
                  type: "spring",
                  stiffness: 140,
                  damping: 26,
                  mass: 0.75,
                }}
                onClick={(e) => {
                  // Prevent click triggered navigation during gesture swipes
                  if (isCurrentlyDragging) {
                    e.stopPropagation();
                    return;
                  }
                  if (Math.abs(offset) < 0.2) {
                    setSelectedProject(p);
                  } else {
                    // Slide to clicked card
                    setActiveIndex(idx);
                  }
                }}
                style={{
                  position: "absolute",
                  zIndex: zIndexValue,
                  transformStyle: "preserve-3d",
                  cursor: isCenter ? "pointer" : "zoom-in",
                  visibility: isVisible ? "visible" : "hidden",
                  backfaceVisibility: "hidden",
                }}
                className={`relative w-[280px] h-[360px] sm:w-[350px] sm:h-[460px] rounded-2xl overflow-hidden shadow-[0_30px_70px_rgba(0,0,0,0.9)] border transition-[border-color,box-shadow] duration-500 bg-[#0c0c0c] will-change-transform pointer-events-auto ${
                  isCenter
                    ? "border-[#e9262a]/55 shadow-[0_35px_90px_rgba(233,38,42,0.22)]"
                    : "border-zinc-900/90 hover:border-zinc-800/80"
                }`}
              >
                {/* Outer lighting glaze flare */}
                <div className="absolute inset-0 bg-gradient-to-tr from-white/[0.015] via-transparent to-white/[0.02] pointer-events-none z-10" />

                {/* Project Image Panel */}
                <div className="absolute inset-0 z-0 overflow-hidden">
                  <LazyImage
                    src={getImgUrl(p, idx)}
                    alt={p.title}
                    className={`w-full h-full object-cover transition-all duration-1000 select-none pointer-events-none ${
                      isCenter 
                        ? "opacity-[0.45] scale-100 filter brightness-[0.9]" 
                        : "opacity-25 scale-105 filter grayscale-[40%] contrast-[110%] blur-[1px]"
                    }`}
                  />
                  {/* Shadow masking gradient for perfect editorial readability */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent opacity-90 animate-fade-in" />
                  <div className="absolute inset-0 bg-gradient-to-r from-black/50 via-transparent to-black/50" />
                </div>

                {/* Curated Aesthetic Card Elements */}
                <div className="absolute inset-4 border border-white/[0.015] pointer-events-none rounded-xl z-20" />

                {/* Top category label & stats indices */}
                <div className="absolute top-6 inset-x-6 flex justify-between items-center z-10 font-mono text-[9px] tracking-widest text-[#e9262a] uppercase font-bold leading-none">
                  <span className="px-2.5 py-1 bg-black/95 rounded border border-white/[0.03] backdrop-blur-sm shadow-sm select-none">
                    {getDisplayCategory(p)}
                  </span>
                  <span className="text-zinc-400 select-none">
                    INDEX // 0{idx + 1}
                  </span>
                </div>

                {/* Center glowing vector (only in center card) */}
                {isCenter && (
                  <div className="absolute inset-0 flex items-center justify-center z-5 pointer-events-none opacity-20">
                    <Sparkles className="w-16 h-16 text-[#e9262a] animate-pulse" />
                  </div>
                )}

                {/* Bottom Text Ledger Overlay */}
                <div className="absolute bottom-6 inset-x-6 z-10 text-left space-y-2">
                  <div className="space-y-1">
                    <p className="text-[10px] font-mono tracking-[0.2em] font-semibold text-[#e9262a] uppercase">
                      {p.tagline}
                    </p>
                    <h3 className="text-xl sm:text-2xl font-black uppercase text-white tracking-tight leading-none font-sans [text-shadow:0_2px_10px_rgba(0,0,0,0.95)]">
                      {p.title}
                    </h3>
                  </div>

                  <div className="overflow-hidden transition-all duration-500 max-h-[80px]">
                    <p className="text-[11px] text-zinc-350 leading-relaxed font-light line-clamp-2">
                      {p.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-white/[0.07] flex items-center justify-between text-[10px] font-mono leading-none text-zinc-400">
                    <span className="text-white/80 uppercase font-medium tracking-wider">
                      {isCenter ? "CLICK TO EXPLORE CASE" : "ZOOM DETAIL"}
                    </span>
                    <div className="flex items-center gap-1 text-[#e9262a] font-bold">
                      <span>VIEW REPORT</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </div>

      {/* 3. MINIMALIST PAGE CONTROL MECHANISM */}
      <div className="max-w-7xl mx-auto mt-16 flex flex-col sm:flex-row gap-6 items-center justify-between relative z-30 select-none">
        
        {/* Left Side: Minimalist Chevron Controls */}
        <div className="flex items-center gap-4">
          <button
            onClick={handlePrev}
            id="curated-prev-btn"
            className="p-3 rounded-full bg-zinc-950 border border-zinc-900 text-zinc-400 hover:text-white hover:bg-zinc-900 hover:border-[#e9262a] transition-all cursor-pointer backdrop-blur-md"
            aria-label="Previous work"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          
          {/* Numbers Progression Index marker */}
          <div className="font-mono text-xs tracking-widest text-zinc-400">
            <span className="text-white font-bold">0{activeIndex + 1}</span>
            <span className="text-zinc-650 mx-2 text-[#e9262a]">/</span>
            <span>0{projects.length}</span>
          </div>

          <button
            onClick={handleNext}
            id="curated-next-btn"
            className="p-3 rounded-full bg-zinc-950 border border-zinc-900 text-zinc-400 hover:text-white hover:bg-zinc-900 hover:border-[#e9262a] transition-all cursor-pointer backdrop-blur-md"
            aria-label="Next work"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Right Side: Flow Progress indicators bar */}
        <div className="flex items-center gap-2 w-full max-w-xs">
          <span className="font-mono text-[9px] tracking-wider text-zinc-500 uppercase">PROGRESS</span>
          <div className="flex-1 h-[2px] bg-zinc-905 bg-zinc-900 rounded-full overflow-hidden relative">
            <motion.div 
              className="bg-gradient-to-r from-[#e9262a] to-white h-full"
              animate={{ width: `${((activeIndex + 1) / projects.length) * 100}%` }}
              transition={{ ease: "easeOut", duration: 0.35 }}
            />
          </div>
        </div>

      </div>
    </section>
  );
}
