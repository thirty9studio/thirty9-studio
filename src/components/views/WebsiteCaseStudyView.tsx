import React, { useRef, useState, useEffect } from "react";
import { WebsiteProject } from "../../types";
import { ChevronLeft, Globe, Monitor, Smartphone, Tablet, ChevronRight, Check, ArrowUpRight, ShieldCheck, Award, Activity, Code, Sparkles, ChevronDown } from "lucide-react";
import { motion, useScroll, useTransform, useSpring, AnimatePresence, useMotionValue, useInView } from "motion/react";
import Parallax from "../Parallax";
import ParallaxZoom from "../ParallaxZoom";
import LazyImage from "../LazyImage";
import { Button } from "../Button";
import websiteProjectVideo from "../../assets/images/projects/website-project.mp4";
import kliqVideo from "../../assets/images/projects/Websites/Kliq.mp4";


interface WebsiteCaseStudyViewProps {
  websites: WebsiteProject[];
  onClose: () => void;
}

type DeviceMode = "desktop" | "tablet" | "mobile";

// ============================================================================
// 3D TILT CARD COMPONENT (Cinematic Parallax Specular Glare)
// ============================================================================
function TiltCard({ children, className = "" }: { children: React.ReactNode; className?: string; key?: React.Key }) {
  const cardRef = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [10, -10]), { damping: 20, stiffness: 150 });
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-10, 10]), { damping: 20, stiffness: 150 });
  const glareX = useSpring(useTransform(x, [-0.5, 0.5], [10, 90]), { damping: 20, stiffness: 150 });
  const glareY = useSpring(useTransform(y, [-0.5, 0.5], [10, 90]), { damping: 20, stiffness: 150 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const card = cardRef.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    x.set((e.clientX - rect.left) / rect.width - 0.5);
    y.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  const radialBg = useTransform([glareX, glareY], ([gx, gy]) => {
    return `radial-gradient(circle 250px at ${gx}% ${gy}%, rgba(233, 38, 42, 0.12) 0%, rgba(255, 255, 255, 0.04) 40%, transparent 80%)`;
  });

  return (
    <motion.div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        rotateX,
        rotateY,
        transformStyle: "preserve-3d",
        perspective: 1000,
      }}
      className={`relative rounded-3xl overflow-hidden border border-zinc-900 bg-zinc-950/60 p-8 hover:border-zinc-800 transition-colors duration-300 select-none group ${className}`}
    >
      {/* Specular Glare */}
      <motion.div
        className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300 mix-blend-screen rounded-3xl z-20"
        style={{ background: radialBg, transform: "translateZ(20px)" }}
      />
      {/* 3D Content wrapper */}
      <div style={{ transform: "translateZ(30px)", transformStyle: "preserve-3d" }} className="relative z-10 w-full h-full">
        {children}
      </div>
    </motion.div>
  );
}

export default function WebsiteCaseStudyView({ websites, onClose }: WebsiteCaseStudyViewProps) {
  const heroRef = useRef<HTMLDivElement>(null);
  const video1ContainerRef = useRef<HTMLDivElement>(null);
  const video2ContainerRef = useRef<HTMLDivElement>(null);
  const isVideo1InView = useInView(video1ContainerRef, { once: true, margin: "200px" });
  const isVideo2InView = useInView(video2ContainerRef, { once: true, margin: "200px" });

  const { scrollYProgress: heroScrollProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  
  const heroOpacity = useTransform(heroScrollProgress, [0, 0.6], [1, 0]);
  const heroScale = useTransform(heroScrollProgress, [0, 0.6], [1, 0.96]);
  const heroY = useTransform(heroScrollProgress, [0, 1], ["0%", "15%"]);

  // Interactive Device Simulator State
  const [simulatorMode, setSimulatorMode] = useState<DeviceMode>("desktop");
  const [simulatorProjectIdx, setSimulatorProjectIdx] = useState(0);
  const activeProject = websites[simulatorProjectIdx];

  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);



  // Interactive Vitals Audit Simulator State
  const [auditState, setAuditState] = useState<"idle" | "running" | "complete">("idle");
  const [auditScores, setAuditScores] = useState({ perf: 0, access: 0, best: 0, seo: 0 });
  const auditIntervalRef = useRef<any>(null);

  const runVitalsAudit = (projectIndex: number) => {
    // Clear any running interval to prevent concurrent updates
    if (auditIntervalRef.current) {
      clearInterval(auditIntervalRef.current);
    }

    setAuditState("running");
    setAuditScores({ perf: 0, access: 0, best: 0, seo: 0 });

    // Client-specific calibration scores
    const targetScores = [
      { perf: 99, access: 95, best: 100, seo: 98 },  // Aluslim India
      { perf: 100, access: 97, best: 98, seo: 100 }, // iStreet Network
      { perf: 98, access: 100, best: 99, seo: 97 },  // Byvtymudeti
      { perf: 99, access: 98, best: 100, seo: 99 },  // Kliq Store
      { perf: 100, access: 99, best: 100, seo: 100 }, // Medinovation
      { perf: 98, access: 97, best: 99, seo: 98 }    // AWM Global
    ][projectIndex] || { perf: 100, access: 98, best: 100, seo: 100 };

    let count = 0;
    auditIntervalRef.current = setInterval(() => {
      count += 2;
      setAuditScores({
        perf: Math.min(targetScores.perf, Math.floor((count / 100) * targetScores.perf)),
        access: Math.min(targetScores.access, Math.floor((count / 100) * targetScores.access)),
        best: Math.min(targetScores.best, Math.floor((count / 100) * targetScores.best)),
        seo: Math.min(targetScores.seo, Math.floor((count / 100) * targetScores.seo)),
      });

      if (count >= 100) {
        clearInterval(auditIntervalRef.current);
        setAuditState("complete");
      }
    }, 15);
  };

  // Automatically trigger / re-run vitals audit animation when active project selection changes
  useEffect(() => {
    const timer = setTimeout(() => {
      runVitalsAudit(simulatorProjectIdx);
    }, 450);

    return () => {
      clearTimeout(timer);
      if (auditIntervalRef.current) {
        clearInterval(auditIntervalRef.current);
      }
    };
  }, [simulatorProjectIdx]);

  return (
    <div className="w-full min-h-screen bg-[#030303] text-zinc-300 relative overflow-x-hidden select-none font-sans">

      {/* ================================================================ */}
      {/* STICKY TOP NAVIGATION BAR */}
      {/* ================================================================ */}
      <div className="border-b border-zinc-900 bg-black/60 backdrop-blur-xl sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <button
            id="website-case-back"
            onClick={onClose}
            className="flex items-center gap-2 group text-[10px] font-mono tracking-[0.25em] text-zinc-400 hover:text-white transition-colors duration-200 uppercase font-bold cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4 text-[#e9262a] group-hover:-translate-x-1 transition-transform" />
            BACK TO DIRECTORY
          </button>
          <div className="flex items-center gap-4 text-[9px] font-mono text-zinc-500 tracking-widest uppercase hidden sm:flex">
            <span>MUM-STUDIO // CASE DEPLOYMENT: WEBSITE</span>
            <span className="w-1.5 h-1.5 rounded-full bg-[#e9262a] animate-pulse" />
          </div>
        </div>
      </div>

      {/* ================================================================ */}
      {/* 1. HERO PRESENTATION BLOCK (Matching Logo Case Study layout) */}
      {/* ================================================================ */}
      <div className="max-w-7xl mx-auto px-6 w-full pt-20 md:pt-28 pb-12 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          
          {/* Left Headline Information */}
          <div className="lg:col-span-7 space-y-6 text-left">
            <span className="px-3 py-1 bg-zinc-900 border border-zinc-800 text-[#e9262a] font-mono text-[9px] tracking-[0.25em] uppercase rounded font-bold">
              STUDIO CASE STUDY // UI & UX
            </span>
            
            <h1 className="text-5xl sm:text-7xl font-sans font-black tracking-tight text-white uppercase leading-none">
              WEBSITES
            </h1>
            
            <h2 className="text-xl sm:text-2xl font-mono text-[#e9262a] font-bold tracking-tight uppercase">
              &bull; THOUGHTFUL DESIGN AND SEAMLESS DEVELOPMENT.
            </h2>
            
            <p className="text-zinc-400 text-base sm:text-lg leading-relaxed font-light font-sans">
              The best digital experiences feel effortless. We design and develop websites that balance clarity, functionality, and aesthetics to create journeys where every click shapes perception.
            </p>
          </div>

          {/* Right Curated Core Graphics Showcase Frame */}
          <div ref={video1ContainerRef} className="lg:col-span-5 relative group overflow-hidden rounded-2xl border border-zinc-900 bg-zinc-950/40">
            <div className="absolute top-4 left-4 z-10 bg-black/60 backdrop-blur-md px-3 py-1 rounded border border-zinc-800/80 text-[8px] font-mono tracking-widest text-[#e9262a]">
              VISUAL PROFILE COMPILATION
            </div>
            {isVideo1InView ? (
              <video
                src={websiteProjectVideo}
                autoPlay
                muted
                loop
                playsInline
                className="w-full aspect-[16/10] object-cover transition-transform duration-1000 ease-out group-hover:scale-105"
              />
            ) : (
              <div className="w-full aspect-[16/10] bg-zinc-950/40 animate-pulse" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-80 pointer-events-none" />
            <div className="absolute bottom-4 right-4 font-mono text-[7px] text-zinc-500 tracking-[0.2em] uppercase">
              THIRTY9 RECORD CO. // PLATINUM MATRIX
            </div>
          </div>

        </div>
      </div>

      {/* ================================================================ */}
      {/* 2. RESPONSIVE PORTAL SIMULATOR SECTION (DETAILED WORKSPACE) */}
      {/* ================================================================ */}
      <section className="py-20 bg-[#030303] border-t border-zinc-900 relative">
        <div className="max-w-7xl mx-auto px-6 space-y-12">
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            
            {/* Left Column: Project controller & details */}
            <div className="lg:col-span-5 text-left space-y-8">
              <div className="space-y-3">
                <span className="text-[10px] font-mono tracking-[0.25em] text-[#e9262a] uppercase font-bold block">
                  01 // CONTROLLER HUB
                </span>
                <h2 className="text-3xl sm:text-4xl font-black text-white uppercase tracking-tighter leading-none">
                  Build Selector
                </h2>
                <p className="text-zinc-550 text-xs font-light leading-relaxed">
                  Select a live directory compile from below to inspect details and responsive behavior.
                </p>
              </div>

              {/* Website Selector List (Desktop) */}
              <div className="hidden lg:block space-y-2 select-none">
                {websites.map((site, index) => {
                  const isActive = simulatorProjectIdx === index;
                  return (
                    <button
                      key={site.id}
                      onClick={() => setSimulatorProjectIdx(index)}
                      className={`w-full px-5 py-4 rounded-xl border flex items-center justify-between transition-all duration-350 cursor-pointer ${
                        isActive
                          ? "bg-zinc-950 border-[#e9262a]/30 text-white"
                          : "bg-transparent border-zinc-900 text-zinc-450 hover:border-zinc-800 hover:text-white"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className={`text-[10px] font-mono font-bold ${isActive ? "text-[#e9262a]" : "text-zinc-650"}`}>
                          0{index + 1}
                        </span>
                        <span className="text-xs font-black uppercase tracking-wide">{site.name}</span>
                      </div>
                      {isActive && <Check className="w-4 h-4 text-[#e9262a]" />}
                    </button>
                  );
                })}
              </div>

              {/* Website Selector Dropdown (Mobile) */}
              <div className="block lg:hidden relative select-none" ref={dropdownRef}>
                <button
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  className="w-full px-5 py-4 bg-zinc-950 border border-zinc-900 text-white rounded-xl flex items-center justify-between cursor-pointer focus:border-[#e9262a]/45 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-[10px] font-mono font-bold text-[#e9262a]">
                      0{simulatorProjectIdx + 1}
                    </span>
                    <span className="text-xs font-black uppercase tracking-wide">
                      {activeProject.name}
                    </span>
                  </div>
                  <ChevronDown className={`w-4 h-4 text-zinc-550 transition-transform duration-300 ${isDropdownOpen ? "rotate-180" : ""}`} />
                </button>

                <AnimatePresence>
                  {isDropdownOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 8 }}
                      transition={{ duration: 0.2 }}
                      className="absolute left-0 right-0 mt-2 bg-zinc-950 border border-zinc-900 rounded-xl overflow-hidden shadow-2xl z-50 p-2 space-y-1 max-h-64 overflow-y-auto"
                    >
                      {websites.map((site, index) => {
                        const isActive = simulatorProjectIdx === index;
                        return (
                          <button
                            key={site.id}
                            onClick={() => {
                              setSimulatorProjectIdx(index);
                              setIsDropdownOpen(false);
                            }}
                            className={`w-full px-4 py-3 rounded-lg text-left transition-colors duration-200 flex items-center justify-between cursor-pointer ${
                              isActive
                                ? "bg-[#e9262a]/10 text-white font-bold"
                                : "text-zinc-450 hover:bg-zinc-900 hover:text-white"
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <span className={`text-[10px] font-mono font-bold ${isActive ? "text-[#e9262a]" : "text-zinc-650"}`}>
                                0{index + 1}
                              </span>
                              <span className="text-xs uppercase tracking-wide">{site.name}</span>
                            </div>
                            {isActive && <Check className="w-3.5 h-3.5 text-[#e9262a]" />}
                          </button>
                        );
                      })}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Active Website Detail Dossier Box */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeProject.id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.35 }}
                  className="bg-zinc-950 border border-zinc-900 rounded-2xl p-6 space-y-4"
                >
                  <div className="space-y-1.5">
                    <span className="text-[8px] font-mono text-zinc-500 tracking-widest uppercase block font-bold">
                      {activeProject.category} // ARCHIVE SPEC
                    </span>
                    
                    {/* URL display — text only, no clickable link */}
                    <div className="inline-flex items-center gap-2 px-3 py-1 bg-zinc-900 border border-zinc-800 rounded-lg">
                      <Globe className="w-3.5 h-3.5 text-[#e9262a]" />
                      <span className="text-[10px] font-mono tracking-wider text-zinc-300 font-bold uppercase select-text">
                        {activeProject.url}
                      </span>
                    </div>
                  </div>

                  <p className="text-zinc-400 text-xs sm:text-sm leading-relaxed font-light">
                    {activeProject.description}
                  </p>

                  <div className="flex flex-wrap gap-2 pt-2 select-none">
                    {activeProject.techStack.map((tech) => (
                      <span
                        key={tech}
                        className="px-2 py-0.5 bg-zinc-900 text-[8px] font-mono text-zinc-500 rounded uppercase font-bold"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>

                  <div className="pt-2">
                    <Button
                      href={`https://${activeProject.url}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-[#e9262a] hover:bg-red-700 text-white border-transparent"
                      icon={<ArrowUpRight className="w-3.5 h-3.5" />}
                    >
                      VISIT LIVE SITE
                    </Button>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Right Column: Dynamic Morphed Viewport Frame */}
            <div className="lg:col-span-7 flex flex-col items-center gap-6">
              
              {/* Device toggles at top */}
              <div className="flex items-center gap-1.5 bg-zinc-950 p-1.5 border border-zinc-900 rounded-xl select-none">
                {(["desktop", "tablet", "mobile"] as DeviceMode[]).map((mode) => {
                  const Icon = mode === "desktop" ? Monitor : mode === "tablet" ? Tablet : Smartphone;
                  const isActive = simulatorMode === mode;
                  return (
                    <button
                      key={mode}
                      onClick={() => setSimulatorMode(mode)}
                      className={`px-4 py-2.5 rounded-lg transition-all duration-350 flex items-center gap-2 text-[9px] font-mono tracking-wider uppercase font-bold cursor-pointer ${
                        isActive ? "bg-[#e9262a] text-white" : "text-zinc-500 hover:text-zinc-300"
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">{mode}</span>
                    </button>
                  );
                })}
              </div>

              {/* Viewport Frame Container */}
              <div className="w-full h-[520px] bg-[#070709] border border-zinc-900 rounded-[32px] flex items-center justify-center p-6 relative overflow-hidden shadow-inner">
                {/* Visual grid backdrop */}
                <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.007)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.007)_1px,transparent_1px)] bg-[size:30px_30px] pointer-events-none" />
                {/* Soft ambient center glow to make device bezels pop */}
                <div className="absolute w-[350px] h-[350px] rounded-full bg-[#e9262a]/5 blur-[90px] pointer-events-none" />

                {/* Hardware Mockup Wrapper */}
                <div className="flex flex-col items-center justify-center w-full max-w-lg md:max-w-xl lg:max-w-2xl relative">
                  
                  <motion.div
                    layout
                    transition={{ type: "spring", stiffness: 85, damping: 20 }}
                    className={`bg-[#070707] shadow-[0_30px_80px_rgba(0,0,0,0.85)] relative flex flex-col transition-all duration-300 ${
                      simulatorMode === "desktop"
                        ? "border-[8px] border-zinc-900 rounded-t-2xl w-full h-[380px]"
                        : simulatorMode === "tablet"
                          ? "border-[12px] border-zinc-900 rounded-[32px] w-[320px] h-[440px]"
                          : "border-[12px] border-zinc-900 rounded-[42px] w-[220px] h-[440px]"
                    }`}
                    style={{ maxWidth: "100%" }}
                  >
                    {/* Status Bar Indicators (Tablet and Mobile only) */}
                    {simulatorMode === "tablet" && (
                      <div className="absolute top-1 left-5 right-5 flex items-center justify-between text-[7px] font-mono text-zinc-600 select-none pointer-events-none z-30">
                        <span>9:41 AM</span>
                        <div className="flex items-center gap-1">
                          <span>100%</span>
                          <div className="w-4 h-2 border border-zinc-650/40 rounded-sm p-0.5 flex items-center">
                            <div className="w-full h-full bg-zinc-550 rounded-2xs" />
                          </div>
                        </div>
                      </div>
                    )}

                    {simulatorMode === "mobile" && (
                      <div className="absolute top-1 left-6 right-6 flex items-center justify-between text-[7px] font-mono text-zinc-600 select-none pointer-events-none z-30">
                        <span>9:41</span>
                        <div className="flex items-center gap-1">
                          <div className="w-2.5 h-1.5 bg-zinc-550/40 rounded-3xs" />
                          <div className="w-3.5 h-2 border border-zinc-650/40 rounded-sm p-0.5 flex items-center">
                            <div className="w-full h-full bg-zinc-550 rounded-2xs" />
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Dynamic Island for Mobile Mode */}
                    {simulatorMode === "mobile" && (
                      <div className="w-16 h-3 bg-black rounded-full absolute top-2 left-1/2 -translate-x-1/2 z-40 flex items-center justify-center pointer-events-none">
                        <div className="w-1.5 h-1.5 rounded-full bg-zinc-900 ml-auto mr-1.5" />
                      </div>
                    )}

                    {/* iOS Home Indicator Bar (Tablet and Mobile only) */}
                    {simulatorMode !== "desktop" && (
                      <div className="w-20 h-1 bg-white/20 rounded-full absolute bottom-1.5 left-1/2 -translate-x-1/2 pointer-events-none z-30" />
                    )}

                    {/* Browser Chrome Address Bar (Desktop only) */}
                    {simulatorMode === "desktop" && (
                      <div className="h-6 bg-zinc-950 border-b border-zinc-900 px-3 flex items-center justify-between select-none rounded-t-lg">
                        <div className="flex items-center gap-1.5">
                          <div className="w-1.5 h-1.5 rounded-full bg-red-500/30" />
                          <div className="w-1.5 h-1.5 rounded-full bg-yellow-500/30" />
                          <div className="w-1.5 h-1.5 rounded-full bg-green-500/30" />
                        </div>
                        <div className="text-[7.5px] font-mono text-zinc-650 truncate max-w-[150px] sm:max-w-xs select-text">
                          {activeProject.url}
                        </div>
                        <div className="w-6" />
                      </div>
                    )}

                    {/* Screenshot frame (Dynamic rounding for phone vs tablet vs desktop) */}
                    <div ref={video2ContainerRef} className={`flex-1 w-full overflow-hidden bg-zinc-950 relative ${
                      simulatorMode === "mobile" 
                        ? "rounded-[32px] pt-4" 
                        : simulatorMode === "tablet" 
                          ? "rounded-[22px] pt-3" 
                          : "rounded-b-lg"
                    }`}>
                      <div className="w-full h-full relative">
                        {activeProject.id === "kliq-store" ? (
                          isVideo2InView ? (
                            <video
                              src={kliqVideo}
                              autoPlay
                              muted
                              loop
                              playsInline
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full bg-zinc-950 animate-pulse" />
                          )
                        ) : (
                          <LazyImage
                            src={
                              simulatorMode === "desktop"
                                ? activeProject.screenshotUrl
                                : simulatorMode === "tablet"
                                  ? activeProject.screenshotUrl.replace("/1200/800", "/768/1024")
                                  : activeProject.screenshotUrl.replace("/1200/800", "/375/812")
                            }
                            alt={activeProject.name}
                            className="w-full h-full object-cover object-top"
                          />
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent pointer-events-none" />
                      </div>
                    </div>
                  </motion.div>

                  {/* MacBook keyboard base hinge lip (Desktop only) */}
                  {simulatorMode === "desktop" && (
                    <div className="w-full h-3 bg-zinc-800 border-t border-zinc-700 rounded-b-xl relative flex items-center justify-center shadow-lg pointer-events-none z-30">
                      <div className="w-16 h-1.5 bg-zinc-900 rounded-b-md absolute top-0" />
                    </div>
                  )}

                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ================================================================ */}
      {/* 3. INTERACTIVE VITALS AUDIT SIMULATOR (NEW INTERACTIVE SECTION) */}
      {/* ================================================================ */}
      <ParallaxZoom>
        <section className="py-24 max-w-7xl mx-auto px-6 border-t border-zinc-900 text-left">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left Specs Text */}
            <div className="lg:col-span-4 space-y-6">
              <div className="space-y-3">
                <span className="text-[10px] font-mono tracking-[0.25em] text-[#e9262a] uppercase font-bold block">
                  02 // AUDIT CALIBRATOR
                </span>
                <h2 className="text-3xl sm:text-4xl font-black text-white uppercase tracking-tighter leading-none">
                  Core Web Vitals
                </h2>
                <p className="text-zinc-400 text-xs sm:text-sm font-light leading-relaxed">
                  Run a simulated performance diagnosis on our server runtime frameworks to calibrate speed parameters.
                </p>
              </div>

              <Button
                onClick={() => runVitalsAudit(simulatorProjectIdx)}
                isLoading={auditState === "running"}
                loadingText="Diagnosing..."
                className="bg-zinc-950 hover:bg-[#e9262a] border border-zinc-900 hover:border-transparent text-zinc-400 hover:text-white"
                icon={<ArrowUpRight className="w-3.5 h-3.5" />}
              >
                Trigger Vitals Audit
              </Button>
            </div>

            {/* Right Interactive SVGs Gauges */}
            <div className="lg:col-span-8 grid grid-cols-2 md:grid-cols-4 gap-6 select-none">
              {[
                { label: "Performance", score: auditScores.perf, max: 100, icon: Activity },
                { label: "Accessibility", score: auditScores.access, max: 98, icon: Award },
                { label: "Best Practices", score: auditScores.best, max: 100, icon: ShieldCheck },
                { label: "SEO Status", score: auditScores.seo, max: 100, icon: Globe },
              ].map((gauge) => {
                const Icon = gauge.icon;
                // Calculate dash offset for SVG circle
                const radius = 40;
                const circumference = 2 * Math.PI * radius;
                const dashOffset = circumference - (gauge.score / 100) * circumference;

                return (
                  <div key={gauge.label} className="bg-zinc-950 border border-zinc-900 rounded-2xl p-6 flex flex-col items-center justify-center space-y-4">
                    {/* SVG Progress Circle */}
                    <div className="relative w-24 h-24 flex items-center justify-center">
                      <svg className="w-full h-full transform -rotate-90">
                        <circle
                          cx="48"
                          cy="48"
                          r={radius}
                          className="stroke-zinc-900 fill-none"
                          strokeWidth="6"
                        />
                        <circle
                          cx="48"
                          cy="48"
                          r={radius}
                          className="stroke-[#e9262a] fill-none transition-all duration-100"
                          strokeWidth="6"
                          strokeDasharray={circumference}
                          strokeDashoffset={dashOffset}
                          strokeLinecap="round"
                        />
                      </svg>
                      {/* Counter */}
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-xl font-black text-white font-mono leading-none">
                          {gauge.score}
                        </span>
                      </div>
                    </div>

                    <div className="text-center space-y-1">
                      <Icon className="w-4 h-4 text-[#e9262a] mx-auto" />
                      <span className="text-[9px] font-mono text-zinc-400 font-bold uppercase tracking-wider block">
                        {gauge.label}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

          </div>
        </section>
      </ParallaxZoom>      {/* ================================================================ */}
      {/* 4. WORK SCOPE & DELIVERABLES CHECKLIST GRID (NEW SECTION) */}
      {/* ================================================================ */}
      <ParallaxZoom>
        <section className="py-24 max-w-7xl mx-auto px-6 border-t border-zinc-900 text-left">
          <div className="space-y-4 mb-12">
            <span className="text-[10px] font-mono tracking-[0.25em] text-[#e9262a] uppercase font-bold block">
              03 // DEPLOYMENT CHECKLIST
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-white uppercase tracking-tighter leading-none">
              Scope of Deliverables
            </h2>
            <p className="text-zinc-550 text-xs sm:text-sm font-mono leading-relaxed max-w-xl">
              Every system is audited across six core areas of compliance.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {[
              { title: "SEO Architecture", desc: "Structured semantic DOM layouts, JSON-LD schema injections, and meta tag indexes." },
              { title: "Hardware Animations", desc: "60fps hardware-accelerated CSS and spring physics motion pathways." },
              { title: "Mobile Compliance", desc: "Pixel-perfect responsive scaling across all mobile device aspect-ratios." },
              { title: "Lenis Smooth Scroll", desc: "Inertial scroll physics sync for seamless interactive elements." },
              { title: "Optimization Checks", desc: "Image compression pipelines and code-splitting compilation." },
              { title: "Security Layers", desc: "Encrypted API connections, secure header setups, and CDN integration." },
            ].map((item) => (
              <div key={item.title} className="bg-zinc-950 border border-zinc-900 rounded-2xl p-6 hover:border-zinc-800 transition-colors duration-300 space-y-2">
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-[#e9262a]" />
                  <h4 className="text-sm font-black text-white uppercase tracking-tight">{item.title}</h4>
                </div>
                <p className="text-zinc-450 text-xs leading-relaxed font-light">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>
      </ParallaxZoom>

      {/* ================================================================ */}
      {/* 5. ARCHITECTURAL Q&A ACCORDION (NEW SECTION) */}
      {/* ================================================================ */}
      <ParallaxZoom>
        <section className="py-24 max-w-5xl mx-auto px-6 border-t border-zinc-900 text-left">
          <div className="space-y-4 mb-12 text-center flex flex-col items-center">
            <span className="text-[10px] font-mono tracking-[0.25em] text-[#e9262a] uppercase font-bold block">
              04 // FREQUENT INQUIRIES
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-white uppercase tracking-tighter leading-none text-center">
              Technical FAQ
            </h2>
          </div>

          <div className="space-y-4">
            {[
              { q: "Why hand-code rather than use template sites?", a: "Templates inject excessive wrapper divs, duplicate CSS rules, and render-blocking scripts that kill load speeds. Hand-coding allows us to deliver sub-second hydration times, flawless responsive adaptiveness, and 99+ score audits." },
              { q: "How do you achieve 99+ Core Web Vitals rating?", a: "We compress all graphics into modern formats, lazy-load assets conditionally, prevent layout shifts (CLS) using absolute size allocations, and compile clean components using Vite/TypeScript." },
              { q: "What scroll engine is integrated?", a: "We integrate Lenis smooth scroll alongside framer-motion/motion springs. This links physics-driven inertia to scroll coordinates, enabling gorgeous cinematic parallax effects." },
            ].map((faq, index) => (
              <div key={index} className="bg-zinc-950 border border-zinc-900 rounded-2xl p-6 space-y-2 hover:border-zinc-800 transition-colors duration-300">
                <h4 className="text-sm font-black text-white uppercase tracking-tight flex gap-2">
                  <span className="text-[#e9262a] font-mono font-bold">Q:</span>
                  {faq.q}
                </h4>
                <p className="text-zinc-450 text-xs sm:text-sm font-light leading-relaxed pl-5">
                  {faq.a}
                </p>
              </div>
            ))}
          </div>
        </section>
      </ParallaxZoom>

      {/* ================================================================ */}
      {/* 5. CASE SPECIFICATIONS (Challenge, Approach, Result) */}
      {/* ================================================================ */}
      <ParallaxZoom>
        <section className="py-24 max-w-7xl mx-auto px-6 border-t border-zinc-900 text-left">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            
            {/* Challenge Card */}
            <TiltCard>
              <div className="space-y-4">
                <span className="text-[10px] font-mono tracking-[0.25em] text-[#e9262a] uppercase font-bold block">
                  05 // THE CHALLENGE
                </span>
                <h3 className="text-xl font-black text-white uppercase tracking-tight">Template Fatigue</h3>
                <p className="text-zinc-400 text-xs sm:text-sm font-light leading-relaxed">
                  Most websites fail because they treat design and development as separate disciplines. Clients come to us after experiencing template fatigue — cookie-cutter layouts that look like everything else, slow load times that frustrate users, and interfaces that don't translate the brand's true identity into a digital experience worth remembering.
                </p>
                {/* Background Watermark index */}
                <div className="absolute bottom-2 right-2 text-8xl font-black text-zinc-850 opacity-[0.03] group-hover:opacity-[0.06] transition-opacity duration-300 pointer-events-none select-none">
                  01
                </div>
              </div>
            </TiltCard>

            {/* Approach Card */}
            <TiltCard>
              <div className="space-y-4">
                <span className="text-[10px] font-mono tracking-[0.25em] text-[#e9262a] uppercase font-bold block">
                  06 // THE APPROACH
                </span>
                <h3 className="text-xl font-black text-white uppercase tracking-tight">Raw Code Architecture</h3>
                <p className="text-zinc-400 text-xs sm:text-sm font-light leading-relaxed">
                  We build every website from the ground up — no templates, no page builders, no shortcuts. Our process starts with deep brand immersion, mapping user journeys, and architecting information hierarchies. Then we hand-code every interaction, every animation, every responsive breakpoint. The result is a website that feels like a natural extension of the brand itself.
                </p>
                <div className="absolute bottom-2 right-2 text-8xl font-black text-zinc-850 opacity-[0.03] group-hover:opacity-[0.06] transition-opacity duration-300 pointer-events-none select-none">
                  02
                </div>
              </div>
            </TiltCard>

            {/* Result Card */}
            <TiltCard>
              <div className="space-y-4">
                <span className="text-[10px] font-mono tracking-[0.25em] text-[#e9262a] uppercase font-bold block">
                  07 // THE RESULT
                </span>
                <h3 className="text-xl font-black text-white uppercase tracking-tight">Sub-Second Hydration</h3>
                <p className="text-zinc-400 text-xs sm:text-sm font-light leading-relaxed">
                  Websites that consistently achieve sub-second load times, 90+ Lighthouse scores, and average session durations that far exceed industry benchmarks. More importantly, sites that make visitors feel something — and convert that feeling into action.
                </p>
                <div className="absolute bottom-2 right-2 text-8xl font-black text-zinc-850 opacity-[0.03] group-hover:opacity-[0.06] transition-opacity duration-300 pointer-events-none select-none">
                  03
                </div>
              </div>
            </TiltCard>

          </div>
        </section>
      </ParallaxZoom>

      {/* ================================================================ */}
      {/* 6. INTEGRATED TECH STACK STRIP */}
      {/* ================================================================ */}
      <ParallaxZoom>
        <section className="py-16 bg-[#050505] border-y border-zinc-900 relative overflow-hidden text-center select-none">
          <div className="max-w-7xl mx-auto px-6 space-y-6">
            <span className="text-[10px] font-mono tracking-[0.25em] text-[#e9262a] uppercase font-bold block">
              08 // CORE TECHNOLOGIES
            </span>
            <div className="flex flex-wrap justify-center gap-4 text-[10px] font-mono font-bold uppercase">
              {["React", "TypeScript", "Vite", "Motion", "GSAP", "Lenis"].map((tech) => (
                <TiltCard key={tech} className="px-6 py-4 bg-zinc-950/40 border border-zinc-900 hover:border-[#e9262a]/30 rounded-xl text-zinc-400 min-w-[130px] flex items-center justify-center">
                  <span style={{ transform: "translateZ(10px)" }}>{tech}</span>
                </TiltCard>
              ))}
            </div>
          </div>
        </section>
      </ParallaxZoom>

      {/* ================================================================ */}
      {/* 7. CLOSING MANIFESTO & CTA */}
      {/* ================================================================ */}
      <ParallaxZoom>
        <section className="py-24 text-center space-y-8 max-w-4xl mx-auto px-6 select-none">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white uppercase tracking-tighter leading-none">
            Let's build something inevitable.
          </h2>
          <p className="text-zinc-550 text-xs sm:text-sm leading-relaxed max-w-xl mx-auto font-mono">
            Ready to replace your generic template with a digital experience that actually represents who you are? Let's build a clean custom web portal.
          </p>
          <Button
            onClick={onClose}
            className="bg-[#e9262a] hover:bg-white text-white hover:text-black border-transparent shadow-lg shadow-red-950/20"
            icon={<ArrowUpRight className="w-4 h-4" />}
          >
            Start Your Web Project
          </Button>
        </section>
      </ParallaxZoom>

      {/* Spacer */}
      <div className="h-16" />

    </div>
  );
}
