import React, { useState, useRef, useEffect } from "react";
import { Project } from "../../types";
import { ArrowUpRight, FolderKanban } from "lucide-react";
import { motion, AnimatePresence, useMotionValue, useTransform, useSpring, useScroll } from "motion/react";
import Parallax from "../Parallax";
import ParallaxZoom from "../ParallaxZoom";
import LazyImage from "../LazyImage";
import ActivePanelModal from "../ActivePanelModal";
import GlitchHeading from "../GlitchHeading";
import WebsiteCaseStudyView from "./WebsiteCaseStudyView";
import SocialMediaCaseStudyView from "./SocialMediaCaseStudyView";
import { WEBSITE_PROJECTS_DATA } from "../../data";
import logoProjectVideo from "../../assets/images/projects/logo-project.mp4";
import aluslimVideo from "../../assets/images/projects/Websites/aluslimindia.mp4";
import istreetVideo from "../../assets/images/projects/Websites/Istreetnetwork.mp4";
import byvtyVideo from "../../assets/images/projects/Websites/Pathshala.mp4";
import kliqVideo from "../../assets/images/projects/Websites/Kliq.mp4";
import medinovationVideo from "../../assets/images/projects/Websites/Medinovation.mp4";
import socialHeroBannerImg from "../../assets/images/projects/social-media/hero_banner.jpg";

interface ProjectsViewProps {
  projects: Project[];
  setSelectedProject: (project: Project) => void;
  brandingImg: string;
  uiuxImg: string;
  motionImg: string;
  initialProjectSlug?: string | null;
}

type FilterCategory = "All" | "Brands & Visuals" | "Websites" | "Social Media";

interface ScrollZoomImageProps {
  src: string;
  alt: string;
  className?: string;
}

function ScrollZoomImage({ src, alt, className = "" }: ScrollZoomImageProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  // Track scroll position of this card segment relative to the viewport boundaries
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  });

  // Smooth fast-acting kinetic spring simulation (stiffness and damping matched for high responsiveness)
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 24,
    mass: 0.15,
    restDelta: 0.001,
  });

  // Continuous zoom mapping of the image based on scroll depth
  const scale = useTransform(smoothProgress, [0, 1], [1.16, 0.96]);
  // Continuous vertical translation mapping of the image to introduce secondary parallax layering
  const y = useTransform(smoothProgress, [0, 1], ["-6%", "6%"]);

  return (
    <div ref={containerRef} className="w-full h-full overflow-hidden relative">
      <motion.div
        style={{
          scale,
          y,
          width: "100%",
          height: "114%",
          top: "-7%",
          position: "absolute",
        }}
        className="will-change-transform"
      >
        <LazyImage
          src={src}
          alt={alt}
          className={`${className} !scale-100`} // bypass standard static scale transforms to let scroll-driven motion rule
        />
      </motion.div>
    </div>
  );
}

interface ProjectTiltCardProps {
  children: React.ReactNode;
  onClick: () => void;
  className?: string;
  idx: number;
  key?: React.Key;
  isClickable?: boolean;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
  cursorLabel?: string;
}

function ProjectTiltCard({ children, onClick, className, idx, isClickable = true, onMouseEnter, onMouseLeave, cursorLabel }: ProjectTiltCardProps) {
  const cardRef = React.useRef<HTMLDivElement>(null);
  
  // Motion values to track cursor's relative position
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  // Smooth springs for tilt physics (max 10 degrees tilt rotation range)
  const rotateXSpring = useSpring(useTransform(y, [-0.5, 0.5], [10, -10]), { damping: 22, stiffness: 180 });
  const rotateYSpring = useSpring(useTransform(x, [-0.5, 0.5], [-10, 10]), { damping: 22, stiffness: 180 });
  
  // Custom interactive glare alignment points
  const shineX = useSpring(useTransform(x, [-0.5, 0.5], [10, 90]), { damping: 22, stiffness: 180 });
  const shineY = useSpring(useTransform(y, [-0.5, 0.5], [10, 90]), { damping: 22, stiffness: 180 });

  // Evaluation mouse movement helper
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isClickable) return;
    const card = cardRef.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    
    // Normalize to -0.5 to 0.5 coordinates relative to center of the thumbnail card
    const normalizedX = (e.clientX - rect.left) / rect.width - 0.5;
    const normalizedY = (e.clientY - rect.top) / rect.height - 0.5;

    x.set(normalizedX);
    y.set(normalizedY);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  // Convert multiple motion values into a dynamic hover specular highlight
  const radialBg = useTransform([shineX, shineY], ([sx, sy]) => {
    return `radial-gradient(circle 240px at ${sx}% ${sy}%, rgba(233, 38, 42, 0.4) 0%, rgba(255, 255, 255, 0.15) 30%, transparent 75%)`;
  });

  return (
    <motion.div
      ref={cardRef}
      data-cursor-label={cursorLabel}
      onMouseMove={handleMouseMove}
      onMouseEnter={onMouseEnter}
      onMouseLeave={() => {
        handleMouseLeave();
        if (onMouseLeave) onMouseLeave();
      }}
      onClick={() => isClickable && onClick()}
      layout
      initial={{ opacity: 0, scale: 0.95, y: 15 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95, y: 15 }}
      whileHover={isClickable ? "hover" : ""}
      transition={{ duration: 0.45, type: "spring", damping: 20 }}
      style={{
        rotateX: isClickable ? rotateXSpring : 0,
        rotateY: isClickable ? rotateYSpring : 0,
        transformStyle: "preserve-3d",
        perspective: 1200,
      }}
      className={`relative group rounded-xl overflow-hidden border border-zinc-900 transition-colors duration-400 select-none ${isClickable ? 'cursor-pointer hover:border-[#e9262a]/30' : 'cursor-default'} ${className}`}
    >
      {/* 3D Ambient shadow accent layer */}
      <div 
        style={{
          transform: "translateZ(-25px)",
        }}
        className="absolute inset-4 bg-gradient-to-tr from-[#e9262a]/15 to-transparent rounded-xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
      />

      {/* Internal Content containment space */}
      <div 
        style={{
          transform: "translateZ(10px)",
          transformStyle: "preserve-3d",
        }}
        className="w-full h-full flex flex-col justify-start relative z-10"
      >
        {children}
      </div>

      {/* Dynamic specular lighting glaze layer - translateZ(20px) to guarantee it sits on top of all images/content */}
      <motion.div
        className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300 mix-blend-screen z-20"
        style={{
          background: radialBg,
          transform: "translateZ(20px)",
        }}
      />
    </motion.div>
  );
}

export default function ProjectsView({ projects, setSelectedProject, brandingImg, uiuxImg, motionImg, initialProjectSlug }: ProjectsViewProps) {
  const websitePreviewVideos: Record<string, string> = {
    "aluslim-india": aluslimVideo,
    "istreet-network": istreetVideo,
    byvtymudeti: byvtyVideo,
    "kliq-store": kliqVideo,
    medinovation: medinovationVideo,
  };
  const websiteCards: Project[] = WEBSITE_PROJECTS_DATA.map((website) => {
    const [tagline, ...descriptionLines] = website.description.split("\n");
    return {
      id: website.id,
      title: website.name,
      category: "Web Design",
      tagline,
      description: descriptionLines.join(" ") || tagline,
      challenge: website.challengeDesc ?? "",
      approach: website.approachDesc ?? "",
      result: website.resultDesc ?? "",
      visualUrl: website.screenshotUrl,
      metrics: website.techStack,
    };
  });
  const allowedProjects = [
    ...projects.filter((project) => project.id === "aether-carbon"),
    ...websiteCards,
    ...projects.filter((project) => project.id === "social-media-project"),
  ];

  // Determine initial filter based on URL query parameter
  const searchParams = new URLSearchParams(typeof window !== "undefined" ? window.location.search : "");
  const filterParam = searchParams.get("filter");
  const getInitialFilter = (): FilterCategory => {
    if (filterParam === "creative-development" || filterParam === "uiux" || filterParam === "website") return "Websites";
    if (filterParam === "brand-graphics") return "Brands & Visuals";
    if (filterParam === "social-media" || filterParam === "campaigns") return "Social Media";
    return "All"; // Default for all other categories like events, motion graphics, etc.
  };

  const [activeFilter, setActiveFilter] = useState<FilterCategory>(getInitialFilter());
  const [hoveredCardId, setHoveredCardId] = useState<string | null>(null);
  const [isMasonryDesktop, setIsMasonryDesktop] = useState(false);

  useEffect(() => {
    const updateLayout = () => setIsMasonryDesktop(window.innerWidth >= 768);
    updateLayout();
    window.addEventListener("resize", updateLayout);
    return () => window.removeEventListener("resize", updateLayout);
  }, []);

  // URL slug helper — derives clean slug from project title (e.g. "LOGO" → "logo")
  const toSlug = (title: string) => title.toLowerCase().replace(/\s+/g, "-");
  const initialWebsiteProject = WEBSITE_PROJECTS_DATA.find((website) => website.id === initialProjectSlug) ?? null;

  // Auto-open project from URL slug (e.g. /projects/logo)
  const initialProject = initialProjectSlug && !initialWebsiteProject && initialProjectSlug !== "website" && initialProjectSlug !== "social-media"
    ? projects.find((p) => toSlug(p.title) === initialProjectSlug && p.id !== "website-project" && p.id !== "social-media-project") ?? null
    : null;
  const [localSelectedProject, setLocalSelectedProject] = useState<Project | null>(initialProject);
  const [selectedWebsiteProject, setSelectedWebsiteProject] = useState(initialWebsiteProject);
  // Track whether the website case study is open
  const [showWebsiteCaseStudy, setShowWebsiteCaseStudy] = useState(initialProjectSlug === "website");
  // Track whether the social media case study is open
  const [showSocialMediaCaseStudy, setShowSocialMediaCaseStudy] = useState(initialProjectSlug === "social-media");

  // Keep URL in sync with open/close and handle browser back button
  React.useEffect(() => {
    const onPopState = () => {
      const parts = window.location.pathname.replace(/^\//, "").split("/");
      const websiteProject = parts[0] === "projects"
        ? WEBSITE_PROJECTS_DATA.find((website) => website.id === parts[1]) ?? null
        : null;
      if (websiteProject) {
        setSelectedWebsiteProject(websiteProject);
        setShowWebsiteCaseStudy(false);
        setShowSocialMediaCaseStudy(false);
        setLocalSelectedProject(null);
      } else if (parts[0] === "projects" && parts[1] === "website") {
        setSelectedWebsiteProject(null);
        setShowWebsiteCaseStudy(true);
        setShowSocialMediaCaseStudy(false);
        setLocalSelectedProject(null);
      } else if (parts[0] === "projects" && parts[1] === "social-media") {
        setSelectedWebsiteProject(null);
        setShowSocialMediaCaseStudy(true);
        setShowWebsiteCaseStudy(false);
        setLocalSelectedProject(null);
      } else if (parts[0] === "projects" && parts[1]) {
        setSelectedWebsiteProject(null);
        const p = projects.find((proj) => toSlug(proj.title) === parts[1] && proj.id !== "website-project" && proj.id !== "social-media-project") ?? null;
        setLocalSelectedProject(p);
        setShowWebsiteCaseStudy(false);
        setShowSocialMediaCaseStudy(false);
      } else {
        setSelectedWebsiteProject(null);
        setLocalSelectedProject(null);
        setShowWebsiteCaseStudy(false);
        setShowSocialMediaCaseStudy(false);
      }
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [projects]);

  const openProject = (p: Project) => {
    const websiteProject = WEBSITE_PROJECTS_DATA.find((website) => website.id === p.id);
    if (websiteProject) {
      window.history.pushState({ tab: "projects", projectSlug: websiteProject.id }, "", `/projects/${websiteProject.id}`);
      setSelectedWebsiteProject(websiteProject);
      setShowWebsiteCaseStudy(false);
      setShowSocialMediaCaseStudy(false);
      setLocalSelectedProject(null);
      window.scrollTo(0, 0);
      return;
    }
    if (p.id === "website-project") {
      window.history.pushState({ tab: "projects", projectSlug: "website" }, "", `/projects/website`);
      setShowWebsiteCaseStudy(true);
      setShowSocialMediaCaseStudy(false);
      window.scrollTo(0, 0);
      return;
    }
    if (p.id === "social-media-project") {
      window.history.pushState({ tab: "projects", projectSlug: "social-media" }, "", `/projects/social-media`);
      setShowSocialMediaCaseStudy(true);
      setShowWebsiteCaseStudy(false);
      window.scrollTo(0, 0);
      return;
    }
    window.history.pushState({ tab: "projects", projectSlug: toSlug(p.title) }, "", `/projects/${toSlug(p.title)}`);
    setLocalSelectedProject(p);
    window.scrollTo(0, 0);
  };

  const closeProject = () => {
    window.history.pushState({ tab: "projects" }, "", "/projects");
    setLocalSelectedProject(null);
    setSelectedWebsiteProject(null);
    setShowWebsiteCaseStudy(false);
    setShowSocialMediaCaseStudy(false);
    window.scrollTo(0, 0);
  };

  // Render an individual website case study page
  if (selectedWebsiteProject) {
    return (
      <WebsiteCaseStudyView
        websites={[selectedWebsiteProject]}
        onClose={closeProject}
      />
    );
  }

  // Keep the legacy all-websites overview route available
  if (showWebsiteCaseStudy) {
    return (
      <WebsiteCaseStudyView
        websites={WEBSITE_PROJECTS_DATA}
        onClose={closeProject}
      />
    );
  }

  // Render the social media case study page
  if (showSocialMediaCaseStudy) {
    return (
      <SocialMediaCaseStudyView
        onBack={closeProject}
      />
    );
  }

  if (localSelectedProject) {
    return (
      <ActivePanelModal
        project={localSelectedProject}
        onClose={closeProject}
        brandingImg={brandingImg}
        uiuxImg={uiuxImg}
        motionImg={motionImg}
        isPage={true}
      />
    );
  }

  const categories: FilterCategory[] = [
    "All",
    "Brands & Visuals",
    "Websites",
    "Social Media"
  ];

  const mapProjectCategoryToFilter = (cat: string): FilterCategory => {
    if (cat === "Campaigns" || cat === "Social Media") return "Social Media";
    if (cat === "Web Design") return "Websites";
    return "Brands & Visuals";
  };

  const getProjectFilter = (project: Project): FilterCategory => {
    if (project.id === "website-project") return "Websites";
    return mapProjectCategoryToFilter(project.category);
  };

  const filteredProjects = activeFilter === "All"
    ? allowedProjects
    : allowedProjects.filter((p) => getProjectFilter(p) === activeFilter);
  const masonryColumns = isMasonryDesktop
    ? [
        filteredProjects.filter((_, index) => index % 2 === 0),
        filteredProjects.filter((_, index) => index % 2 === 1),
      ]
    : [filteredProjects];

  const getImgUrl = (p: Project) => {
    if (p.visualUrl === "branding") return brandingImg;
    if (p.visualUrl === "uiux") return uiuxImg;
    if (p.visualUrl === "motion") return motionImg;
    return p.visualUrl;
  };

  return (
    <div className="pb-28 pt-20 font-sans text-zinc-300 bg-transparent overflow-hidden relative">
      {/* Background Parallax Watermark for aesthetic grid continuity */}
      <div className="absolute inset-x-0 top-[600px] pointer-events-none select-none z-0 opacity-[0.03] flex justify-center overflow-hidden">
        <Parallax speed={-3}>
          <div className="text-[26vw] font-black tracking-widest text-zinc-900 uppercase whitespace-nowrap leading-none" style={{ color: "rgb(24, 24, 27)" }}>
            ARCHIVES
          </div>
        </Parallax>
      </div>

      {/* 2. CHRONICLE DIRECTORY & FILTER HUB */}
      <ParallaxZoom>
        <motion.section 
          className="max-w-7xl mx-auto px-6 text-center space-y-4 relative z-10 pt-12"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        >
          <span className="text-[10px] font-mono tracking-[0.2em] text-[#e9262a] uppercase font-bold block">
            PORTFOLIO ARCHIVE INDEX // BRAND PARADIGMS
          </span>
          <GlitchHeading 
            text="The visible part of the iceberg." 
            as="h1" 
            className="text-3xl sm:text-5xl font-black tracking-tight leading-none text-white text-editorial-headline font-sans max-w-4xl mx-auto" 
          />
          <p className="max-w-xl md:max-w-3xl mx-auto text-sm sm:text-base text-zinc-350 leading-relaxed font-light font-sans">
            What you're seeing is the outcome. The strategy, debates, revisions,<br className="hidden md:inline" /> and late-night ideas are buried safely underneath.
          </p>

          {/* Dynamic Filters UI */}
          <div className="flex flex-wrap items-center justify-center gap-2 pt-8 max-w-4xl mx-auto select-none">
            {categories.map((cat) => {
              const isActive = cat === activeFilter;
              return (
                <motion.button
                  key={cat}
                  id={`project-filter-${cat.toLowerCase().replace(/ /g, "-")}`}
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setActiveFilter(cat)}
                  className={`px-4.5 py-2.5 rounded-full font-mono text-[9px] tracking-widest uppercase cursor-pointer border transition-all duration-300 font-bold ${
                    isActive
                      ? "bg-white border-white text-black shadow-md shadow-zinc-950"
                      : "bg-zinc-950 border-zinc-900 text-zinc-400 hover:text-white hover:bg-zinc-900"
                  }`}
                >
                  {cat}
                </motion.button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            {activeFilter !== "All" && (
              <motion.div
                key={activeFilter}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
                className="max-w-3xl mx-auto text-center mt-8 px-4"
              >
                <p className="text-sm sm:text-base text-zinc-400 leading-relaxed font-light font-sans">
                  {activeFilter === "Brands & Visuals" && "A brand is a collection of impressions. We shape those impressions through thoughtful branding, striking visuals, and design that carries a clear point of view across every format and touchpoint."}
                  {activeFilter === "Websites" && "The best digital experiences feel effortless. We design and develop websites that balance clarity, functionality, and aesthetics to create journeys where every click shapes perception."}
                  {activeFilter === "Social Media" && "Every scroll is a split-second decision. We create static posts, carousels, reels, and stories engineered to break through the feed and stay in human memory."}
                </p>
              </motion.div>
            )}
          </AnimatePresence>

        </motion.section>
      </ParallaxZoom>

      <AnimatePresence mode="wait">
        <motion.div
          key={activeFilter}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="!mt-10 md:!mt-12"
        >
          <ParallaxZoom disableY={true}>
            <section className="max-w-7xl mx-auto px-6 relative z-10 text-left pt-0">
              
              {/* Independent columns let each card stack naturally without empty grid rows. */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 items-start">
                {masonryColumns.map((column, columnIndex) => (
                  <div key={columnIndex} className={`flex flex-col gap-6 md:gap-8 ${columnIndex === 1 ? "md:pt-20" : ""}`}>
                    {column.map((p, idx) => {
                  return (
                    <ProjectTiltCard
                      key={p.id}
                      idx={isMasonryDesktop ? columnIndex + idx * 2 : idx}
                      isClickable={true}
                      onClick={() => openProject(p)}
                      onMouseEnter={() => setHoveredCardId(p.id)}
                      onMouseLeave={() => setHoveredCardId(null)}
                      cursorLabel="View case"
                      className="bg-[#070707]/90 p-6 sm:p-8 flex flex-col justify-between min-h-[420px] hover:bg-black border border-zinc-900 rounded-2xl hover:border-[#e9262a]/40 transition-all duration-400 select-none overflow-hidden relative shadow-2xl"
                    >
                      {/* Grid crosshair corner hashtag/cross markers representing the '#' tile division */}
                      <span className="absolute top-3.5 left-3.5 font-mono text-[9px] text-[#e9262a]/40 group-hover:text-[#e9262a] transition-colors font-black">
                        #
                      </span>

                      {/* <span className="absolute bottom-3.5 left-3.5 font-mono text-[8px] text-zinc-650 tracking-wider">
                        THIRTY9 // GRID
                      </span> */}
                      <span className="absolute bottom-3.5 right-3.5 font-mono text-[8px] text-[#e9262a]/40 group-hover:text-[#e9262a] transition-colors">
                        +
                      </span>

                      {/* Header Specs info */}
                      <div className="space-y-4 z-10 pt-2 min-h-[110px]" style={{ transform: "translateZ(15px)" }}>
                        <div className="flex items-center justify-between">
                          <span className="px-2.5 py-1 bg-zinc-900/90 rounded text-zinc-400 font-mono text-[8px] tracking-widest uppercase font-bold border border-zinc-800">
                            {getProjectFilter(p)}
                          </span>
                        </div>

                        {/* Title and tagline description */}
                        <div className="space-y-1">
                          <h3 className="text-xl sm:text-2xl font-black text-white group-hover:translate-x-2 group-hover:text-rose-200 transition-all duration-700 uppercase tracking-tight leading-snug">
                            {p.title}
                          </h3>
                          <p className="text-[9px] font-mono tracking-widest text-[#e9262a] uppercase font-bold line-clamp-2">
                            {p.tagline}
                          </p>
                        </div>
                      </div>

                      {/* Panoramic media visual inside the tile */}
                      <div className="my-6 relative aspect-[16/10] overflow-hidden rounded-xl border border-zinc-900 group-hover:border-zinc-800/80 bg-zinc-950/40 z-10" style={{ transform: "translateZ(30px)" }}>
                        {p.id === "aether-carbon" ? (
                          <video
                            src={logoProjectVideo}
                            autoPlay
                            muted
                            loop
                            playsInline
                            preload="metadata"
                            className="w-full h-full object-cover grayscale brightness-90 group-hover:grayscale-0 group-hover:brightness-100 transition-all duration-700 ease-out"
                          />
                        ) : websitePreviewVideos[p.id] ? (
                          <video
                            src={websitePreviewVideos[p.id]}
                            autoPlay
                            muted
                            loop
                            playsInline
                            preload="metadata"
                            className="w-full h-full object-cover grayscale brightness-90 group-hover:grayscale-0 group-hover:brightness-100 transition-all duration-700 ease-out"
                          />
                        ) : p.id === "social-media-project" ? (
                          <ScrollZoomImage
                            src={socialHeroBannerImg}
                            alt={p.title}
                            className="w-full h-full object-cover grayscale brightness-90 group-hover:grayscale-0 group-hover:brightness-100 transition-all duration-700 ease-out"
                          />
                        ) : (
                          <ScrollZoomImage
                            src={getImgUrl(p)}
                            alt={p.title}
                            className="w-full h-full object-cover grayscale brightness-90 group-hover:grayscale-0 group-hover:brightness-100 transition-all duration-700 ease-out"
                          />
                        )}
                        {/* Shimmer and dark-ambient gradient */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent pointer-events-none" />
                        <div
                          className="absolute inset-0 bg-gradient-to-t from-[#e9262a]/45 via-[#e9262a]/15 to-transparent mix-blend-color pointer-events-none"
                          style={{
                            clipPath: hoveredCardId === p.id ? "inset(0%)" : "inset(100% 0% 0%)",
                            transition: "clip-path 900ms cubic-bezier(0.22, 1, 0.36, 1)",
                          }}
                        />
                      </div>

                      {/* Bottom descriptive footer specs of the tile division */}
                      <div className="pt-2 border-t border-zinc-900/60 flex flex-col gap-3 z-10 pb-2" style={{ transform: "translateZ(10px)" }}>
                        {p.description && (
                          <p className="text-[10px] text-zinc-450 leading-relaxed font-sans text-left mt-0.5">
                            {p.description}
                          </p>
                        )}
                        <div className="flex items-center gap-2 text-zinc-400 group-hover:text-white transition-colors mt-2 ml-auto">
                            <span className="text-[10px] font-mono font-bold uppercase tracking-wider">View Case</span>
                            <div className="p-1.5 rounded-full bg-zinc-900 border border-zinc-800 group-hover:rotate-45 group-hover:bg-[#e9262a] group-hover:border-[#e9262a] transition-all duration-700 flex-shrink-0">
                              <ArrowUpRight className="w-3.5 h-3.5" />
                            </div>
                          </div>
                      </div>

                      {/* Hover subtle radial reflection glow inside card */}
                      <div className="absolute inset-0 bg-gradient-to-tr from-[#e9262a]/[0.015] via-transparent to-[#e9262a]/[0.015] pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                    </ProjectTiltCard>
                  );
                    })}
                  </div>
                ))}
              </div>

              {filteredProjects.length === 0 && (
                <div className="py-24 text-center font-mono text-xs text-zinc-400 space-y-2">
                  <FolderKanban className="w-8 h-8 mx-auto text-zinc-500" />
                  <p className="uppercase font-bold tracking-wider">No case records located under filter category.</p>
                </div>
              )}
            </section>
          </ParallaxZoom>
        </motion.div>
      </AnimatePresence>


    </div>
  );
}
