import React, { useState } from "react";
import { Project } from "../types";
import { X, ArrowUpRight, Award, Compass, Activity, ChevronLeft, ChevronRight, ChevronDown, Plus, Minus } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import LazyImage from "./LazyImage";
import logoProjectVideo from "../assets/images/projects/logo-project.mp4";

// iStreet carousel images
import istreet1 from "../assets/images/projects/Istreet/39studio_istreet case study_carousal_farme-1.jpg";
import istreet2 from "../assets/images/projects/Istreet/39studio_istreet case study_carousal_farme-2.jpg";
import istreet3 from "../assets/images/projects/Istreet/39studio_istreet case study_carousal_farme-3.jpg";
import istreet4 from "../assets/images/projects/Istreet/39studio_istreet case study_carousal_farme-4.jpg";
import istreet5 from "../assets/images/projects/Istreet/39studio_istreet case study_carousal_farme-5.jpg";

// Bloom Box carousel images
import bloom1 from "../assets/images/projects/bloom box/Logo Carousal (the bloom box) frame-1.jpg";
import bloom2 from "../assets/images/projects/bloom box/Logo Carousal (the bloom box) frame-2.jpg";
import bloom3 from "../assets/images/projects/bloom box/Logo Carousal (the bloom box) frame-3.jpg";
import bloom4 from "../assets/images/projects/bloom box/Logo Carousal (the bloom box) frame-4.jpg";

// Thirsty Molecule carousel images
import thirsty1 from "../assets/images/projects/Thirsty Molecule/Thirsty Molecule logo carousal frame-1.jpg";
import thirsty2 from "../assets/images/projects/Thirsty Molecule/Thirsty Molecule logo carousal frame-2.jpg";
import thirsty3 from "../assets/images/projects/Thirsty Molecule/Thirsty Molecule logo carousal frame-3.jpg";
import thirsty4 from "../assets/images/projects/Thirsty Molecule/Thirsty Molecule logo carousal frame-4.jpg";

interface ActivePanelModalProps {
  project: Project | null;
  onClose: () => void;
  brandingImg: string;
  uiuxImg: string;
  motionImg: string;
  isPage?: boolean;
}

interface LogoBrand {
  id: string;
  name: string;
  description: string;
  slides: {
    title: string;
    subtitle: string;
    image: string;
  }[];
}

const LOGO_BRANDS: LogoBrand[] = [
  {
    id: "istreet",
    name: "iStreet Network Limited",
    description: "Symmetric fiber-optic network layout custom-designed for ultra-high frequency trading systems and digital infrastructure. Formulating a hyper-stable visual presence.",
    slides: [
      { title: "FRAME 01", subtitle: "iStreet identity — frame 1", image: istreet1 },
      { title: "FRAME 02", subtitle: "iStreet identity — frame 2", image: istreet2 },
      { title: "FRAME 03", subtitle: "iStreet identity — frame 3", image: istreet3 },
      { title: "FRAME 04", subtitle: "iStreet identity — frame 4", image: istreet4 },
      { title: "FRAME 05", subtitle: "iStreet identity — frame 5", image: istreet5 },
    ]
  },
  {
    id: "bloombox",
    name: "The Bloombox",
    description: "Mathematical golden-ratio spiral system that embodies curated flora, representing balanced organic bloom and botanical exclusivity.",
    slides: [
      { title: "FRAME 01", subtitle: "Bloom Box identity — frame 1", image: bloom1 },
      { title: "FRAME 02", subtitle: "Bloom Box identity — frame 2", image: bloom2 },
      { title: "FRAME 03", subtitle: "Bloom Box identity — frame 3", image: bloom3 },
      { title: "FRAME 04", subtitle: "Bloom Box identity — frame 4", image: bloom4 },
    ]
  },
  {
    id: "thirsty",
    name: "Thirsty Molecule",
    description: "Fluid atomic web layout that synthesizes structured hydration and minimalist chemical harmony for ultra-luxury beverage standards.",
    slides: [
      { title: "FRAME 01", subtitle: "Thirsty Molecule identity — frame 1", image: thirsty1 },
      { title: "FRAME 02", subtitle: "Thirsty Molecule identity — frame 2", image: thirsty2 },
      { title: "FRAME 03", subtitle: "Thirsty Molecule identity — frame 3", image: thirsty3 },
      { title: "FRAME 04", subtitle: "Thirsty Molecule identity — frame 4", image: thirsty4 },
    ]
  }
];

export default function ActivePanelModal({ project, onClose, brandingImg, uiuxImg, motionImg, isPage = false }: ActivePanelModalProps) {
  if (!project) return null;

  // Track expanded sub-brand dropdown inside the LOGO case study
  const [openBrandId, setOpenBrandId] = useState<string | null>("istreet");
  
  // Slide trackers for each sub-brand carousel
  const [carouselSlides, setCarouselSlides] = useState<Record<string, number>>({
    istreet: 0,
    bloombox: 0,
    thirsty: 0
  });

  // Resolve image paths carefully
  const getImgUrl = () => {
    if (project.visualUrl === "branding") return brandingImg;
    if (project.visualUrl === "uiux") return uiuxImg;
    if (project.visualUrl === "motion") return motionImg;
    return project.visualUrl; // fallback picsum url
  };

  const handleBrandTabClick = (brandId: string) => {
    setOpenBrandId(openBrandId === brandId ? null : brandId);
  };

  const handleNextSlide = (brandId: string, totalSlides: number) => {
    setCarouselSlides(prev => ({
      ...prev,
      [brandId]: (prev[brandId] + 1) % totalSlides
    }));
  };

  const handlePrevSlide = (brandId: string, totalSlides: number) => {
    setCarouselSlides(prev => ({
      ...prev,
      [brandId]: (prev[brandId] - 1 + totalSlides) % totalSlides
    }));
  };

  const isLogoProject = project.id === "aether-carbon";

  const innerContent = (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 30 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className="w-full min-h-screen bg-[#030303] flex flex-col relative text-zinc-300 pb-20 overflow-x-hidden"
    >
      {/* Editorial Top Status and Back Link */}
      <div className="border-b border-zinc-900 bg-black/40 backdrop-blur sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 h-18 flex items-center justify-between">
          <button
            id={`back-to-directory-${project.id}`}
            onClick={onClose}
            className="flex items-center gap-2 group text-[10px] font-mono tracking-[0.25em] text-zinc-400 hover:text-white transition-colors duration-200 uppercase font-bold cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4 text-[#e9262a] group-hover:-translate-x-1 transition-transform" />
            {isPage ? "BACK TO DIRECTORY" : "BACK TO CASE JOURNAL"}
          </button>
          <div className="flex items-center gap-4 text-[9px] font-mono text-zinc-500 tracking-widest uppercase hidden sm:flex">
            <span>MUM-STUDIO // DIRECTORY RECORD: {project.id.toUpperCase()}</span>
            <span className="w-1.5 h-1.5 rounded-full bg-[#e9262a] animate-pulse" />
          </div>
          {!isPage && (
            <button
              id={`modal-close-${project.id}`}
              onClick={onClose}
              className="p-2 bg-zinc-900/60 hover:bg-[#e9262a] hover:text-white border border-zinc-800 rounded-full text-zinc-400 transition-all cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Hero Presentation Block */}
      <div className="max-w-7xl mx-auto px-6 w-full pt-16 md:pt-24 pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          
          {/* Left Headline Information */}
          <div className="lg:col-span-7 space-y-6 text-left">
            <span className="px-3 py-1 bg-zinc-900 border border-zinc-800 text-[#e9262a] font-mono text-[9px] tracking-[0.25em] uppercase rounded font-bold">
              STUDIO CASE STUDY // {project.category.toUpperCase()}
            </span>
            
            <h1 className="text-5xl sm:text-7xl font-sans font-black tracking-tight text-white uppercase leading-none">
              {project.title}
            </h1>
            
            <h2 className="text-xl sm:text-2xl font-mono text-[#e9262a] font-bold tracking-tight uppercase">
              &bull; {project.tagline}
            </h2>
            
            <p className="text-zinc-400 text-base sm:text-lg leading-relaxed font-light">
              {project.description}
            </p>
          </div>

          {/* Right Curated Core Graphics Showcase Frame */}
          <div className="lg:col-span-5 relative group overflow-hidden rounded-2xl border border-zinc-900 bg-zinc-950/40">
            <div className="absolute top-4 left-4 z-10 bg-black/60 backdrop-blur-md px-3 py-1 rounded border border-zinc-800/80 text-[8px] font-mono tracking-widest text-[#e9262a]">
              VISUAL PROFILE COMPILATION
            </div>
            {isLogoProject ? (
              <video
                src={logoProjectVideo}
                autoPlay
                muted
                loop
                playsInline
                className="w-full aspect-[16/10] object-cover transition-transform duration-1000 ease-out group-hover:scale-105"
              />
            ) : (
              <img
                src={getImgUrl()}
                alt={project.title}
                title={project.title}
                referrerPolicy="no-referrer"
                loading="lazy"
                className="w-full aspect-[16/10] object-cover transition-transform duration-1000 ease-out group-hover:scale-105"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-80 pointer-events-none" />
            <div className="absolute bottom-4 right-4 font-mono text-[7px] text-zinc-500 tracking-[0.2em] uppercase">
              THIRTY9 RECORD CO. // PLATINUM MATRIX
            </div>
          </div>

        </div>
      </div>

      {/* Dynamic Context Selection (Collapsible sub-cases for LOGO / other chapters) */}
      <div className="max-w-7xl mx-auto px-6 w-full pt-12 border-t border-zinc-900 relative z-10">
        
        {isLogoProject ? (
          <div className="space-y-12">
            <div className="space-y-3">
              <span className="text-[10px] font-mono tracking-[0.2em] text-[#e9262a] uppercase font-bold block">
                BRAND REGISTRY CHRONICLE
              </span>
              <h3 className="text-3xl font-sans font-black text-white uppercase tracking-tight">
                The Three Core Logo Architectures
              </h3>
              <p className="max-w-2xl text-xs sm:text-sm font-light text-zinc-400 leading-relaxed">
                Click on each system case study tab to expand details. Each identity is engineered from the ground up for ultimate visual recall.
              </p>
            </div>

            {/* Sub-brand dropdown accordion list */}
            <div className="space-y-4 max-w-4xl">
              {LOGO_BRANDS.map((brand) => {
                const isOpen = openBrandId === brand.id;
                const activeSlideIdx = carouselSlides[brand.id] || 0;
                const activeSlide = brand.slides[activeSlideIdx];

                return (
                  <div 
                    key={brand.id}
                    className={`border rounded-xl transition-all duration-300 ${
                      isOpen 
                        ? "bg-zinc-950/80 border-zinc-800 shadow-xl" 
                        : "bg-[#060606]/40 border-zinc-900 hover:border-zinc-800 h-auto"
                    }`}
                  >
                    {/* Interactive Tab Header triggers toggle dropdown */}
                    <button
                      onClick={() => handleBrandTabClick(brand.id)}
                      className="w-full p-5 sm:p-6 flex items-center justify-between text-left cursor-pointer group"
                    >
                      <div className="space-y-1.5">
                        <span className="text-[8px] font-mono text-zinc-500 tracking-[0.3em] uppercase block font-bold">
                          {isOpen ? "SYSTEM ACTIVE" : "SYSTEM COLLAPSED"}
                        </span>
                        <span className="text-lg sm:text-2xl font-black text-white group-hover:text-[#e9262a] transition-colors uppercase tracking-tight">
                          {brand.name}
                        </span>
                      </div>
                      <div className={`p-2 rounded-full border transition-all duration-300 ${
                        isOpen 
                          ? "bg-[#e9262a] border-transparent text-white" 
                          : "bg-zinc-900 border-zinc-800 text-zinc-400 group-hover:text-white"
                      }`}>
                        <ChevronDown className={`w-4 h-4 transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`} />
                      </div>
                    </button>

                    {/* Dropdown collapsible panel body */}
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                          className="overflow-hidden"
                        >
                          {/* Inner body content - 2 column layout: text info and 3:4 aspect ratio image carousel */}
                          <div className="p-6 sm:p-8 pt-0 border-t border-zinc-900/60 grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
                            
                            {/* Left Text Detail Column */}
                            <div className="md:col-span-7 space-y-6 text-left self-center">
                              <p className="text-zinc-400 text-sm leading-relaxed">
                                {brand.description}
                              </p>

                              <div className="space-y-3 p-4 bg-zinc-900/40 border border-zinc-900 rounded-lg">
                                <div className="flex justify-between items-center text-[9px] font-mono tracking-widest uppercase mb-1">
                                  <span className="text-zinc-500 font-bold">CAROUSEL COMPONENT STATS:</span>
                                  <span className="text-[#e9262a] font-black">
                                    0{activeSlideIdx + 1} // 0{brand.slides.length}
                                  </span>
                                </div>
                                <span className="text-[#e9262a] font-mono text-[9.5px] uppercase font-bold block leading-none">
                                  {activeSlide.title}
                                </span>
                                <span className="text-white text-xs font-black uppercase tracking-tight leading-normal block">
                                  {activeSlide.subtitle}
                                </span>
                              </div>

                              {/* Slide Pagination micro navigation */}
                              <div className="flex items-center gap-3">
                                <button
                                  onClick={() => handlePrevSlide(brand.id, brand.slides.length)}
                                  className="p-2 rounded-full bg-zinc-900 hover:bg-[#e9262a] text-zinc-400 hover:text-white border border-zinc-800 transition-colors cursor-pointer"
                                >
                                  <ChevronLeft className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => handleNextSlide(brand.id, brand.slides.length)}
                                  className="p-2 rounded-full bg-zinc-900 hover:bg-[#e9262a] text-zinc-400 hover:text-white border border-zinc-800 transition-colors cursor-pointer"
                                >
                                  <ChevronRight className="w-4 h-4" />
                                </button>
                                <div className="flex items-center gap-1.5 pl-2">
                                  {brand.slides.map((_, sIdx) => (
                                    <button
                                      key={sIdx}
                                      onClick={() => {
                                        setCarouselSlides(prev => ({ ...prev, [brand.id]: sIdx }));
                                      }}
                                      className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${
                                        sIdx === activeSlideIdx ? "bg-[#e9262a] w-3" : "bg-zinc-800 hover:bg-zinc-650"
                                      }`}
                                    />
                                  ))}
                                </div>
                              </div>
                            </div>

                            {/* Right Portrait 3:4 Image Carousel Column */}
                            <div className="md:col-span-5 flex justify-center">
                              <div className="relative aspect-[3/4] w-full max-w-[280px] rounded-xl overflow-hidden border border-zinc-800/80 bg-zinc-950 shadow-2xl">
                                <AnimatePresence mode="wait">
                                  <motion.div
                                    key={activeSlideIdx}
                                    initial={{ opacity: 0, x: 15 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -15 }}
                                    transition={{ duration: 0.35 }}
                                    className="absolute inset-0 w-full h-full"
                                  >
                                    <LazyImage
                                      src={activeSlide.image}
                                      alt={activeSlide.title}
                                      className="w-full h-full object-cover brightness-[0.85]"
                                    />
                                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black via-black/40 to-transparent pt-12 pb-4 px-4 z-10 text-left">
                                      <span className="text-[7.5px] font-mono tracking-widest text-[#e9262a]/80 font-bold block uppercase mb-0.5">3:4 PORTRAIT DETAIL</span>
                                      <h5 className="text-[10px] font-black font-sans uppercase text-white truncate">{activeSlide.subtitle}</h5>
                                    </div>
                                  </motion.div>
                                </AnimatePresence>
                              </div>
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
        ) : (
          /* Classic Case-Study Chapters (Challenge vs Approach) */
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 leading-relaxed text-sm">
            
            {/* Challenge Column */}
            <div className="space-y-4 bg-zinc-950/40 border border-zinc-900 rounded-2xl p-6 hover:bg-zinc-900/10 transition-colors text-left">
              <div className="flex items-center gap-2 mb-2">
                <Compass className="w-5 h-5 text-[#e9262a]" />
                <span className="font-mono text-xs text-zinc-500 tracking-widest uppercase font-bold">01 // THE DEFICIT & CHALLENGE</span>
              </div>
              <p className="text-zinc-350 leading-relaxed">
                {project.challenge}
              </p>
            </div>

            {/* Approach Column */}
            <div className="space-y-4 bg-zinc-950/40 border border-zinc-900 rounded-2xl p-6 hover:bg-zinc-900/10 transition-colors text-left">
              <div className="flex items-center gap-2 mb-2">
                <Activity className="w-5 h-5 text-[#e9262a]" />
                <span className="font-mono text-xs text-zinc-500 tracking-widest uppercase font-bold">02 // STRATEGIC APPROACH FOR THE FUTURE</span>
              </div>
              <p className="text-zinc-350 leading-relaxed">
                {project.approach}
              </p>
            </div>

          </div>
        )}

      </div>

      {/* Floating Call to Action Footer */}
      <div className="max-w-7xl mx-auto px-6 w-full mt-16 pt-8 border-t border-zinc-900 flex flex-col sm:flex-row items-center justify-between gap-4">
        <span className="text-[10px] font-mono tracking-widest text-zinc-500 uppercase">
          Let us align your commercial posture with premium aesthetics.
        </span>
        <button
          id={`modal-cta-${project.id}`}
          onClick={onClose}
          className="flex items-center gap-1.5 bg-[#e9262a] hover:bg-red-500 text-white font-mono text-[10px] tracking-widest border border-transparent px-6 py-3 rounded-full transition-all duration-300 font-black cursor-pointer uppercase shadow-lg shadow-red-950/25"
        >
          Start Your Brand Journey
          <ArrowUpRight className="w-3.5 h-3.5" />
        </button>
      </div>

    </motion.div>
  );

  if (isPage) {
    return (
      <div className="w-full text-white select-none">
        {innerContent}
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/98 backdrop-blur-3xl w-screen h-screen flex flex-col text-white select-none">
      {innerContent}
    </div>
  );
}
