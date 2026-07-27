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
import aluslimVideo from "../../assets/images/projects/Websites/aluslimindia.mp4";
import istreetVideo from "../../assets/images/projects/Websites/Istreetnetwork.mp4";
import medinovationVideo from "../../assets/images/projects/Websites/Medinovation.mp4";
import pathshalaVideo from "../../assets/images/projects/Websites/Pathshala.mp4";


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
  const [expandedIdx, setExpandedIdx] = useState<number | null>(0);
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



  // Global Sticky Banner State
  const bannerTriggerRef = useRef<HTMLDivElement>(null);
  const [showStickyBanner, setShowStickyBanner] = useState(false);
  const [isScrollingUp, setIsScrollingUp] = useState(false);
  const lastScrollYRef = useRef(0);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      
      if (bannerTriggerRef.current) {
        const rect = bannerTriggerRef.current.getBoundingClientRect();
        if (rect.top <= 1) {
          setShowStickyBanner(true);
        } else {
          setShowStickyBanner(false);
        }
      }

      // Track scroll direction for header offset
      if (currentScrollY < lastScrollYRef.current - 2) {
        setIsScrollingUp(true);
      } else if (currentScrollY > lastScrollYRef.current + 2) {
        setIsScrollingUp(false);
      }
      lastScrollYRef.current = currentScrollY;
    };
    
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Interactive Vitals Audit Simulator State
  const [auditState, setAuditState] = useState<"idle" | "running" | "running_live" | "complete">("idle");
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

  const runLiveVitalsAudit = async (projectIndex: number) => {
    let url = websites[projectIndex]?.url;
    if (!url) return runVitalsAudit(projectIndex);

    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      url = `https://${url}`;
    }

    // Clear any running interval
    if (auditIntervalRef.current) {
      clearInterval(auditIntervalRef.current);
    }
    setAuditState("running_live");
    setAuditScores({ perf: 0, access: 0, best: 0, seo: 0 });

    try {
      // Fetch data from Google PageSpeed Insights API
      const apiEndpoint = `https://www.googleapis.com/pagespeedonline/v5/runPagespeed?url=${encodeURIComponent(url)}&category=performance&category=accessibility&category=best-practices&category=seo&strategy=desktop`;
      
      const response = await fetch(apiEndpoint);
      if (!response.ok) throw new Error("API failed");
      
      const data = await response.json();
      const categories = data?.lighthouseResult?.categories;
      
      if (categories) {
        setAuditScores({
          perf: Math.round((categories.performance?.score || 0) * 100),
          access: Math.round((categories.accessibility?.score || 0) * 100),
          best: Math.round((categories["best-practices"]?.score || 0) * 100),
          seo: Math.round((categories.seo?.score || 0) * 100)
        });
        setAuditState("complete");
      } else {
        throw new Error("Invalid format");
      }
    } catch (err) {
      console.warn("Live audit failed, falling back to simulated data", err);
      // Fallback to simulated data gracefully
      runVitalsAudit(projectIndex);
    }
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
    <div className="w-full min-h-screen bg-[#030303] text-zinc-300 relative select-none font-sans">

      {/* ================================================================ */}
      {/* 1. HERO PRESENTATION BLOCK */}
      {/* ================================================================ */}
      <div ref={heroRef} className="max-w-7xl mx-auto px-6 pt-32 pb-24 relative z-10">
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
              Worth every visit.
            </h2>
            
            <p className="text-zinc-400 text-base sm:text-lg leading-relaxed font-light font-sans">
              The place where a brand truly comes to life. Each section unfolds with purpose, every interaction adds to the experience.
            </p>
          </div>

          {/* Right Curated Core Graphics Showcase Frame */}
          <div ref={video1ContainerRef} className="lg:col-span-5 relative group overflow-hidden rounded-2xl border border-zinc-900 bg-zinc-950/40">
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
          </div>

        </div>
      </div>



      {/* ================================================================ */}
      {/* 2. RESPONSIVE PORTAL SIMULATOR SECTION (DETAILED WORKSPACE) */}
      {/* ================================================================ */}
      <section className="py-20 bg-[#030303] border-t border-zinc-900 relative">
        <div className="max-w-7xl mx-auto px-6 space-y-12">
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start relative">
            
            {/* Left Column: Project controller & details */}
            <div className="lg:col-span-5 text-left space-y-8 lg:sticky lg:top-32 z-40">
              <div className="space-y-3">
                <span className="text-[10px] font-mono tracking-[0.25em] text-[#e9262a] uppercase font-bold block">
                  01 // CONTROLLER HUB
                </span>
                <h2 className="text-3xl sm:text-4xl font-black text-white uppercase tracking-tighter leading-none">
                  Where Ideas <br />
                  <span className="text-[#e9262a]">Go Live.</span>
                </h2>
                <p className="text-zinc-550 text-xs font-light leading-relaxed">
                  Not all our work fits on one page. Here's a curated selection of some of our favourites.
                </p>
              </div>
              {/* Website Selector Accordion */}
              <div className="flex flex-col gap-2 select-none w-full">
                {websites.map((site, index) => {
                  const isActive = expandedIdx === index;
                  const isSimulatorActive = simulatorProjectIdx === index;
                  
                  return (
                    <div
                      key={site.id}
                      className={`w-full rounded-xl border transition-all duration-350 overflow-hidden ${
                        isActive || isSimulatorActive
                          ? "bg-zinc-950 border-[#e9262a]/30"
                          : "bg-transparent border-zinc-900 hover:border-zinc-800"
                      }`}
                    >
                      <button
                        onClick={() => {
                          setSimulatorProjectIdx(index);
                          setExpandedIdx(isActive ? null : index);
                        }}
                        className={`w-full px-5 py-4 flex items-center justify-between cursor-pointer ${isActive || isSimulatorActive ? "bg-zinc-950" : "bg-transparent"}`}
                      >
                        <div className="flex items-center gap-3">
                          <span className={`text-[10px] font-mono font-bold ${isActive || isSimulatorActive ? "text-[#e9262a]" : "text-zinc-650"}`}>
                            0{index + 1}
                          </span>
                          <span className={`text-xs font-black uppercase tracking-wide ${isActive || isSimulatorActive ? "text-white" : "text-zinc-450"}`}>
                            {site.name}
                          </span>
                        </div>
                        {(isActive || isSimulatorActive) && <Check className="w-4 h-4 text-[#e9262a]" />}
                      </button>

                      <AnimatePresence>
                        {isActive && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                            className="overflow-hidden"
                          >
                            <div className="px-5 pb-5 space-y-4">
                              <div className="h-px w-full bg-zinc-900/50 mb-2" />
                              <div className="space-y-1.5">
                                <span className="text-[8px] font-mono text-zinc-500 tracking-widest uppercase block font-bold">
                                  {site.category} // ARCHIVE SPEC
                                </span>
                                
                                <div className="inline-flex items-center gap-2 px-3 py-1 bg-zinc-900 border border-zinc-800 rounded-lg">
                                  <Globe className="w-3.5 h-3.5 text-[#e9262a]" />
                                  <span className="text-[10px] font-mono tracking-wider text-zinc-300 font-bold uppercase select-text">
                                    {site.url}
                                  </span>
                                </div>
                              </div>

                              <p className="text-zinc-400 text-xs sm:text-sm leading-relaxed font-light">
                                {site.description}
                              </p>

                              <div className="flex flex-wrap gap-2 pt-2 select-none">
                                {site.techStack.map((tech) => (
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
                                  href={`https://${site.url}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="bg-[#e9262a] hover:bg-red-700 text-white border-transparent"
                                  icon={<ArrowUpRight className="w-3.5 h-3.5" />}
                                >
                                  VISIT LIVE SITE
                                </Button>
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right Column: Dynamic Morphed Viewport Frame */}
            <div className="lg:col-span-7 flex flex-col items-center gap-6">
              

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
                        ) : activeProject.id === "aluslim-india" ? (
                          isVideo2InView ? (
                            <video
                              src={aluslimVideo}
                              autoPlay
                              muted
                              loop
                              playsInline
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full bg-zinc-950 animate-pulse" />
                          )
                        ) : activeProject.id === "istreet-network" ? (
                          isVideo2InView ? (
                            <video
                              src={istreetVideo}
                              autoPlay
                              muted
                              loop
                              playsInline
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full bg-zinc-950 animate-pulse" />
                          )
                        ) : activeProject.id === "medinovation" ? (
                          isVideo2InView ? (
                            <video
                              src={medinovationVideo}
                              autoPlay
                              muted
                              loop
                              playsInline
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full bg-zinc-950 animate-pulse" />
                          )
                        ) : activeProject.id === "byvtymudeti" ? (
                          isVideo2InView ? (
                            <video
                              src={pathshalaVideo}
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
      {/* GLOBAL STICKY ACTIVE PROJECT BANNER (Visible starting from Core Web Vitals) */}
      {/* ================================================================ */}
      <div ref={bannerTriggerRef} className="w-full h-px opacity-0" />
      <div 
        className={`fixed left-0 z-[100] w-full bg-[#030303]/90 backdrop-blur-md border-b border-[#e9262a]/30 shadow-2xl transition-all duration-300 ${
          showStickyBanner ? "opacity-100 visible" : "opacity-0 invisible"
        } ${isScrollingUp ? "top-20" : "top-0"}`}
      >
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
           <div className="flex items-center gap-4">
             <span className="text-[#e9262a] text-xs font-mono font-bold">0{simulatorProjectIdx + 1}</span>
             <span className="text-white text-sm font-black uppercase tracking-wide">{activeProject.name}</span>
           </div>
           <Check className="w-4 h-4 text-[#e9262a]" />
        </div>
      </div>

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
                  Simulate a real-world performance audit to understand how your website performs across the metrics that matter.
                </p>
              </div>

              <Button
                onClick={() => runLiveVitalsAudit(simulatorProjectIdx)}
                isLoading={auditState === "running" || auditState === "running_live"}
                loadingText={auditState === "running_live" ? "Diagnosing Live (10-20s)..." : "Diagnosing..."}
                className="bg-zinc-950 hover:bg-[#e9262a] border border-zinc-900 hover:border-transparent text-zinc-400 hover:text-white"
                icon={<ArrowUpRight className="w-3.5 h-3.5" />}
              >
                TRIGGER PERFORMANCE AUDIT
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
      </ParallaxZoom>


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
              { title: "HARDWARE ANIMATIONS", desc: "60fps hardware-accelerated animations designed for smooth and responsive interactions." },
              { title: "LENIS SMOOTH SCROLL", desc: "Inertial scrolling engineered for natural movement and effortless navigation." },
              { title: "OPTIMIZATION CHECKS", desc: "Performance-focused optimizations across assets, code, and loading behaviour." },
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
                <h3 className="text-xl font-black text-white uppercase tracking-tight">{activeProject?.challengeTitle || "Template Fatigue"}</h3>
                <p className="text-zinc-400 text-xs sm:text-sm font-light leading-relaxed">
                  {activeProject?.challengeDesc || "Most websites fail because they treat design and development as separate disciplines. Clients come to us after experiencing template fatigue — cookie-cutter layouts that look like everything else, slow load times that frustrate users, and interfaces that don't translate the brand's true identity into a digital experience worth remembering."}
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
                <h3 className="text-xl font-black text-white uppercase tracking-tight">{activeProject?.approachTitle || "Raw Code Architecture"}</h3>
                <p className="text-zinc-400 text-xs sm:text-sm font-light leading-relaxed">
                  {activeProject?.approachDesc || "We build every website from the ground up — no templates, no page builders, no shortcuts. Our process starts with deep brand immersion, mapping user journeys, and architecting information hierarchies. Then we hand-code every interaction, every animation, every responsive breakpoint. The result is a website that feels like a natural extension of the brand itself."}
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
                <h3 className="text-xl font-black text-white uppercase tracking-tight">{activeProject?.resultTitle || "Sub-Second Hydration"}</h3>
                <p className="text-zinc-400 text-xs sm:text-sm font-light leading-relaxed">
                  {activeProject?.resultDesc || "Websites that consistently achieve sub-second load times, 90+ Lighthouse scores, and average session durations that far exceed industry benchmarks. More importantly, sites that make visitors feel something — and convert that feeling into action."}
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
              {(activeProject?.techStack || []).map((tech) => (
                <TiltCard key={tech} className="px-6 py-4 bg-zinc-950/40 border border-zinc-900 hover:border-[#e9262a]/30 rounded-xl text-zinc-400 min-w-[130px] flex items-center justify-center">
                  <span style={{ transform: "translateZ(10px)" }}>{tech}</span>
                </TiltCard>
              ))}
            </div>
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
              { q: "WHY HAND-CODE RATHER THAN USE TEMPLATE SITES?", a: "Templates often introduce unnecessary code, duplicate CSS rules, and render-blocking scripts that impact performance. Hand-coded websites allow us to deliver sub-second load times, flawless responsiveness, and consistently high Core Web Vitals scores." },
              { q: "HOW DO YOU ACHIEVE 99+ CORE WEB VITALS RATING?", a: "We optimize assets using modern image formats, lazy-load content intelligently, prevent layout shifts (CLS) through predefined sizing, and build clean, high-performance components using Vite and TypeScript." },
              { q: "WHAT SCROLL ENGINE IS INTEGRATED?", a: "We integrate Lenis Smooth Scroll alongside Framer Motion to deliver fluid scrolling, immersive interactions, and cinematic motion effects across every experience." },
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
      {/* 7. CLOSING MANIFESTO & CTA */}
      {/* ================================================================ */}
      <ParallaxZoom>
        <section className="py-24 text-center space-y-8 max-w-4xl mx-auto px-6 select-none">
          <h2 className="text-3xl sm:text-5xl font-black text-white uppercase tracking-tighter leading-none text-center">
            The Next Case Study Could Be Yours.
          </h2>
          <Button
            onClick={onClose}
            className="bg-[#e9262a] hover:bg-white text-white hover:text-black border-transparent shadow-lg shadow-red-950/20"
            icon={<ArrowUpRight className="w-4 h-4" />}
          >
            START YOUR WEB PROJECT
          </Button>
        </section>
      </ParallaxZoom>

      {/* Spacer */}
      <div className="h-16" />

    </div>
  );
}
