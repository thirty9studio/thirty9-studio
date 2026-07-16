import React, { useState, useRef, useEffect } from "react";
import { TeamMember } from "../../types";
import { Sparkles, ArrowUpRight } from "lucide-react";
import { motion, Variants, AnimatePresence } from "motion/react";
import Parallax from "../Parallax";
import ParallaxZoom from "../ParallaxZoom";
import { useTextReveal } from "../../hooks/useTextReveal";
import TeamMemberModal from "../TeamMemberModal";
import GlitchHeading from "../GlitchHeading";
import { Button } from "../Button";
import aanandImg from "../../assets/images/about-us/aanandi-founder.png";
import harshImg from "../../assets/images/about-us/harsh-co-founder.png";
import aboutVideo from "../../assets/images/about-us/39-studio.mp4";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);


interface AboutViewProps {
  team: TeamMember[];
  setCurrentTab: (tab: string) => void;
  language?: "EN" | "HI";
}

const toSentenceCase = (str: string) => {
  return str || "";
};

export default function AboutView({ team, setCurrentTab, language = "EN" }: AboutViewProps) {
  const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null);
  const [hoveredMember, setHoveredMember] = useState<TeamMember | null>(team[0] || null);
  const [activeSlide, setActiveSlide] = useState(0);
  const videoRef = useRef<HTMLVideoElement>(null);
  const strategyRef = useRef<HTMLDivElement>(null);
  const executionRef = useRef<HTMLDivElement>(null);
  const ctaHeadingRef = useRef<HTMLHeadingElement>(null);

  // GSAP Wiltord-style coordinated 3D entrance animation for CTA Heading
  useEffect(() => {
    const heading = ctaHeadingRef.current;
    if (!heading) return;

    const chars = heading.querySelectorAll(".cta-char");
    if (chars.length === 0) return;

    // 1. Line level horizontal slide
    const lineAnim = gsap.fromTo(
      heading,
      {
        x: 400,
        opacity: 0,
      },
      {
        x: 0,
        opacity: 1,
        duration: 1.8,
        ease: "power4.out",
        scrollTrigger: {
          trigger: heading.closest("section") || heading.closest("div.space-y-6"),
          start: "top bottom-=10%",
          toggleActions: "play reverse play reverse",
        },
      }
    );

    // 2. Character level alternating vertical slide and fade-in (zipper/weave effect)
    const charsAnim = gsap.fromTo(
      chars,
      {
        y: (i) => (i % 2 === 0 ? -250 : 250),
        opacity: 0,
      },
      {
        y: 0,
        opacity: 1,
        duration: 0.85,
        ease: "power3.out",
        stagger: 0.03, // elegant rapid stagger
        scrollTrigger: {
          trigger: heading.closest("section") || heading.closest("div.space-y-6"),
          start: "top bottom-=10%",
          toggleActions: "play reverse play reverse",
        },
      }
    );

    return () => {
      lineAnim.kill();
      charsAnim.kill();
    };
  }, []);

  // Pause video to prevent background audio leaks when switching slide tabs
  useEffect(() => {
    if (activeSlide !== 0 && videoRef.current) {
      videoRef.current.pause();
    }
  }, [activeSlide]);

  // Halt audio thread and clear source completely upon component unmount
  useEffect(() => {
    return () => {
      if (videoRef.current) {
        videoRef.current.pause();
        videoRef.current.src = "";
      }
    };
  }, []);


  const strategyReveal = useTextReveal(
    language === "HI" ? "हममें से एक को रणनीति पसंद है।" : "One of us loves strategy.",
    { align: "left" }
  );
  const executionReveal = useTextReveal(
    language === "HI" ? "तो दूसरे को क्रियान्वयन पसंद है।" : "The other loves execution.",
    { startIndex: 4, align: "left" }
  );




  // Stagger variants for modern container entry
  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.12,
        delayChildren: 0.1
      }
    }
  };

  const itemVariants: Variants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { type: "spring", stiffness: 85, damping: 15 }
    }
  };

  return (
    <div className="space-y-16 pt-28 pb-28 font-sans text-zinc-300 bg-transparent overflow-hidden relative">
      {/* Background Parallax Watermark for aesthetic continuity */}
      <div className="absolute inset-x-0 top-16 pointer-events-none select-none z-0 opacity-[0.03] flex justify-center overflow-hidden">
        <Parallax speed={-4}>
          <div className="text-[26vw] font-black tracking-widest text-zinc-800 uppercase whitespace-nowrap leading-none">
            MANIFESTO
          </div>
        </Parallax>
      </div>

      {/* 1. EDITORIAL INTRO HERO */}
      <ParallaxZoom>
        <motion.section
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={containerVariants}
          className="max-w-7xl mx-auto px-6 relative z-10"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            <motion.div
              variants={itemVariants}
              className="lg:col-span-6 space-y-6 flex flex-col justify-center text-left min-h-[350px]"
            >
              <AnimatePresence mode="wait">
                {activeSlide === 0 ? (
                  <motion.div
                    key="about-content"
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -15 }}
                    transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                    className="space-y-6 flex flex-col items-start justify-start text-left"
                  >
                    <div className="inline-flex items-center gap-2 px-3 py-1 bg-zinc-900 border border-zinc-800 rounded-full select-none">
                      <Sparkles className="w-3 h-3 text-[#e9262a]" />
                      <span className="text-[9px] font-mono tracking-widest text-zinc-400 uppercase font-black">
                        {language === "HI" ? "निर्देश // फोकस का विवरण" : "DIRECTIVE // STATEMENT OF FOCUS"}
                      </span>
                    </div>
                    <h1 className="text-3xl sm:text-5xl md:text-5xl lg:text-6xl font-black tracking-tight leading-tight text-white normal-case text-editorial-headline text-left flex flex-col items-start justify-start gap-1">
                      <GlitchHeading text={language === "HI" ? "रचनात्मकता के लिए ईंधन।" : "Fuel for Creativity."} as="span" className="text-3xl sm:text-5xl md:text-5xl lg:text-6xl font-black text-left" />
                      <GlitchHeading text={language === "HI" ? "सामग्री, डिजाइन\nऔर विकास में।" : "Across Content,\nDesign\u00A0&\u00A0Development."} as="span" className="text-2xl sm:text-3xl md:text-4xl lg:text-4xl font-black text-[#e9262a] text-left whitespace-pre-line leading-[1.1]" />
                    </h1>
                    <p className="text-zinc-300 text-sm sm:text-base leading-relaxed font-light max-w-xl text-left">
                      {language === "HI"
                        ? "Thirty9 Studio, जहाँ विचार ऐसे ब्रांड बन जाते हैं जिन्हें लोग याद रखते हैं। अपना ब्रांड, व्यवसाय, या यहाँ तक कि सिर्फ एक विचार भी हमारे पास लाएँ। हम रणनीति को आकार देंगे और जो वह हकदार है उसे बनाएंगे।"
                        : "Thirty9 Studio, where ideas become brands people remember. Bring us your brand, business, or even just a rough idea. We'll shape the strategy and build what it deserves."}
                    </p>
                    <p className="text-[#e9262a] text-xs font-mono uppercase tracking-wider font-bold max-w-xl pt-2 text-left">
                      {language === "HI"
                        ? "हर कदम पर व्यावहारिक रूप से।"
                        : "Hands-on at every step."}
                    </p>
                  </motion.div>
                ) : (
                  <motion.div
                    key="founders-content"
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -15 }}
                    transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                    className="space-y-6 flex flex-col items-start justify-start text-left"
                  >
                    <div className="inline-flex items-center gap-2 px-3 py-1 bg-zinc-900 border border-zinc-800 rounded-full select-none">
                      <Sparkles className="w-3 h-3 text-[#e9262a]" />
                      <span className="text-[9px] font-mono tracking-widest text-zinc-400 uppercase font-black">
                        {language === "HI" ? "निर्देश // नेतृत्व प्रोफ़ाइल" : "DIRECTIVE // LEADERSHIP PROFILE"}
                      </span>
                    </div>
                    <h1 className="text-3xl sm:text-5xl md:text-5xl lg:text-6xl font-black tracking-tight leading-tight text-white normal-case text-editorial-headline text-left flex flex-col items-start justify-start gap-1">
                      <GlitchHeading text={language === "HI" ? "हममें से एक को रणनीति पसंद है।" : "One of us loves strategy."} as="span" className="text-3xl sm:text-5xl md:text-5xl lg:text-6xl font-black text-left" />
                      <GlitchHeading text={language === "HI" ? "तो दूसरे को क्रियान्वयन पसंद है।" : "The other loves execution."} as="span" className="text-3xl sm:text-5xl md:text-5xl lg:text-6xl font-black text-[#e9262a] text-left" />
                    </h1>
                    <p className="text-zinc-300 text-sm sm:text-base leading-relaxed font-light max-w-xl text-left">
                      {language === "HI"
                        ? "ब्रांडिंग और मार्केटिंग में 15+ वर्षों के बाद भी, हम अभी तक इस बात पर सहमत नहीं हो पाए हैं कि कौन क्या है।"
                        : "After 15+ years in branding and marketing, we still haven't agreed on who's who."}
                    </p>
                    <p className="text-[#e9262a] text-xs font-mono uppercase tracking-wider font-bold max-w-xl pt-2 text-left">
                      {language === "HI"
                        ? "सौभाग्य से हमारे ग्राहकों के लिए, इन बहसों से हमेशा बेहतर विचार ही सामने आते हैं।"
                        : "Fortunately for our clients, the arguments usually lead to better ideas."}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>

            <div className="lg:col-span-6 w-full flex flex-col gap-6">
              <Parallax speed={-1} className="w-full">
                <div className="relative w-full overflow-hidden min-h-[360px] md:min-h-[440px]">
                  <AnimatePresence mode="wait">
                    {activeSlide === 0 ? (
                      <motion.div
                        key="video-slide"
                        initial={{ opacity: 0, x: 50 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -50 }}
                        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                        className="w-full aspect-[4/3] rounded-2xl overflow-hidden border border-zinc-900 bg-black shadow-lg relative flex items-center justify-center mt-5"
                      >
                        <video
                          ref={videoRef}
                          src={aboutVideo}
                          className="w-full h-full object-contain cursor-pointer"
                          controls
                          loop
                          playsInline
                        />
                      </motion.div>
                    ) : (
                      <motion.div
                        key="images-slide"
                        initial={{ opacity: 0, x: 50 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -50 }}
                        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                        className="w-full grid grid-cols-2 gap-4 items-start pb-0"
                      >
                        {/* Aanandi — Founder */}
                        <div className="relative rounded-2xl overflow-hidden border border-zinc-900 shadow-lg bg-zinc-950 aspect-[3/4] group mt-5">
                          <img
                            loading="lazy" decoding="async"
                            src={aanandImg}
                            alt="Aanandi Lalla — Founder"
                            title="Aanandi Lalla — Founder"
                            className="w-full h-full object-cover object-top grayscale group-hover:grayscale-0 transition-all duration-700 ease-out group-hover:scale-105"
                          />
                          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent p-4 text-left">
                            <span className="text-[8px] font-mono text-[#e9262a] font-bold block uppercase tracking-widest">FOUNDER</span>
                            <span className="text-white text-xs font-black uppercase tracking-tight block">Aanandi Lalla</span>
                          </div>
                        </div>

                        {/* Harsh — Co-Founder — offset downward */}
                        <div className="relative rounded-2xl overflow-hidden border border-zinc-900 shadow-lg bg-zinc-950 aspect-[3/4] group mt-15">
                          <img
                            loading="lazy" decoding="async"
                            src={harshImg}
                            alt="Harsh Panchal — Co-Founder"
                            title="Harsh Panchal — Co-Founder"
                            className="w-full h-full object-cover object-top grayscale group-hover:grayscale-0 transition-all duration-700 ease-out group-hover:scale-105"
                          />
                          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent p-4 text-left">
                            <span className="text-[8px] font-mono text-[#e9262a] font-bold block uppercase tracking-widest">CO–FOUNDER</span>
                            <span className="text-white text-xs font-black uppercase tracking-tight block">Harsh Panchal</span>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </Parallax>

              {/* Slider Controls */}
              <div className="flex items-center justify-center gap-6 mt-2 relative z-20">
                <button
                  onClick={() => setActiveSlide(0)}
                  className="flex flex-col items-center gap-1 group focus:outline-none cursor-pointer"
                >
                  <span className={`text-[9px] font-mono tracking-widest font-black transition-colors duration-300 ${activeSlide === 0 ? "text-[#e9262a]" : "text-zinc-500 hover:text-zinc-300"}`}>
                    {language === "HI" ? "01 // 3 और 9" : "01 // ABOUT 3 & 9"}
                  </span>
                  <div className={`h-0.5 rounded-full transition-all duration-300 ${activeSlide === 0 ? "w-12 bg-[#e9262a]" : "w-4 bg-zinc-800 group-hover:bg-zinc-600"}`} />
                </button>

                <button
                  onClick={() => setActiveSlide(1)}
                  className="flex flex-col items-center gap-1 group group focus:outline-none cursor-pointer"
                >
                  <span className={`text-[9px] font-mono tracking-widest font-black transition-colors duration-300 ${activeSlide === 1 ? "text-[#e9262a]" : "text-zinc-500 hover:text-zinc-300"}`}>
                    {language === "HI" ? "02 // संस्थापक" : "02 // FOUNDERS"}
                  </span>
                  <div className={`h-0.5 rounded-full transition-all duration-300 ${activeSlide === 1 ? "w-12 bg-[#e9262a]" : "w-4 bg-zinc-800 group-hover:bg-zinc-600"}`} />
                </button>
              </div>
            </div>
          </div>
        </motion.section>
      </ParallaxZoom>

      {/* 2. OUR GENESIS STORY */}
      <ParallaxZoom>
        <motion.section
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-120px" }}
          transition={{ duration: 0.8 }}
          className="bg-[#080808] border-y border-zinc-900 py-16 px-6 font-sans text-left relative overflow-hidden"
        >
          {/* Subtle background scrolling text watermark - edge to edge from top to bottom and sides */}
          <div className="absolute inset-0 flex flex-col justify-between py-4 select-none pointer-events-none z-0 opacity-[0.015] overflow-hidden">
            {Array.from({ length: 5 }).map((_, index) => (
              <div
                key={index}
                className="w-full whitespace-nowrap"
              >
                <Parallax speed={index % 2 === 0 ? -1.2 : 1.2}>
                  <div
                    className="font-sans font-black uppercase text-[12vw] leading-none tracking-widest text-white whitespace-nowrap"
                    style={{
                      transform: `translateX(${(index % 2 === 0 ? -15 : -40) + (index * 5)}%)`
                    }}
                  >
                    39STUDIO &bull; 39STUDIO &bull; 39STUDIO &bull; 39STUDIO &bull; 39STUDIO
                  </div>
                </Parallax>
              </div>
            ))}
          </div>

          <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-12 relative z-10">
            <div className="md:col-span-5 space-y-4">
              <span className="text-[10px] font-mono tracking-[0.2em] text-[#e9262a] uppercase font-bold">01 // THE STORY OF THIRTY9</span>
              {/* Mobile Heading (single line flow) */}
              <GlitchHeading
                text="Every Agency Says They're Passionate"
                as="h3"
                className="text-3xl md:text-4xl font-extrabold tracking-tight text-white leading-tight uppercase font-sans text-editorial-headline text-left md:hidden"
              />
              {/* Desktop Heading (split with newline) */}
              <GlitchHeading
                text={"Every Agency\nSays They're Passionate"}
                as="h3"
                className="text-3xl md:text-4xl font-extrabold tracking-tight text-white leading-tight uppercase font-sans text-editorial-headline text-left hidden md:inline-flex"
              />
            </div>

            <div className="md:col-span-7 text-sm sm:text-base text-zinc-400 leading-relaxed font-light space-y-6">
              <p className="font-semibold text-white text-lg sm:text-xl uppercase tracking-tight text-editorial-headline">
                We'd rather say we're <span className="text-[#e9262a]">curious.</span>
              </p>
              <p>
                Curious about businesses, about people, about why some brands connect instantly while others struggle to be remembered.
              </p>
              <p>
                That curiosity is what brought Thirty9 to life. It started with two people asking questions, challenging ideas, solving problems, and occasionally overthinking things that probably didn't need that much thought.
              </p>
              <p>
                Over time, those conversations turned into projects, those projects turned into partnerships, and those partnerships turned into Thirty9.
              </p>
              <p>
                Today, that same curiosity is shared by a team of strategists, designers, marketers, storytellers, and creators who love building brands, solving problems, and debating ideas until they become better ones.
              </p>
              <div className="pt-6 border-t border-zinc-900/50">
                <p className="text-xs sm:text-sm font-mono text-[#e9262a] uppercase tracking-wider font-bold">
                  Thankfully, they're much better at introducing themselves than we are.
                </p>
              </div>
            </div>
          </div>
        </motion.section>
      </ParallaxZoom>

      {/* 3. EXECUTIVE TEAM (MASTERMIND DIRECTORY) */}
      <ParallaxZoom>
        <section className="max-w-7xl mx-auto px-6 py-12 text-left relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">

            {/* Left Column (Sticky Sidebar & Large Interactive Portrait Frame) */}
            <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-8">
              <div className="space-y-3">
                <span className="text-[10px] font-mono tracking-[0.25em] text-[#e9262a] uppercase font-bold block">
                  03 // MASTERMIND DIRECTORY
                </span>
                <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-white uppercase leading-tight font-sans text-editorial-headline">
                  <GlitchHeading text={language === "HI" ? "thirty9 क्रिएटिव काउंसिल से मिलें।" : "Meet the thirty9 Creative Council."} as="span" className="text-3xl md:text-4xl font-extrabold text-left" />
                </h2>
                <p className="text-zinc-500 text-xs sm:text-sm font-light leading-relaxed max-w-sm">
                  Hover or select any name to view key profiles.
                </p>
              </div>

              {/* Dynamic Interactive Frame */}
              <div className="hidden lg:block relative aspect-[4/5] rounded-2xl overflow-hidden border border-zinc-900 bg-[#0c0c0c] group shadow-[0_20px_50px_rgba(0,0,0,0.6)]">
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent z-10 pointer-events-none" />
                <div className="absolute inset-0 bg-gradient-to-r from-black/25 to-transparent z-10 pointer-events-none" />

                {/* Underlay Grid Watermark */}
                <div className="absolute inset-0 opacity-[0.03] bg-[linear-gradient(to_right,#808080_1px,transparent_1px),linear-gradient(to_bottom,#808080_1px,transparent_1px)] bg-[size:40px_40px] z-0" />

                {/* Animated Image Wrapper */}
                <div className="absolute inset-0 w-full h-full overflow-hidden">
                  {hoveredMember ? (
                    <motion.img
                      loading="lazy" decoding="async"
                      key={hoveredMember.id}
                      src={hoveredMember.image}
                      alt={hoveredMember.name}
                      title={hoveredMember.name}
                      referrerPolicy="no-referrer"
                      initial={{ opacity: 0, scale: 1.05 }}
                      animate={{ opacity: 0.95, scale: 1 }}
                      exit={{ opacity: 0, scale: 1.05 }}
                      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                      className="w-full h-full object-cover grayscale [backface-visibility:hidden] [transform:translateZ(0)]"
                    />
                  ) : team[0] && (
                    <img
                      loading="lazy" decoding="async"
                      src={team[0].image}
                      alt={team[0].name}
                      title={team[0].name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover grayscale opacity-95 [backface-visibility:hidden] [transform:translateZ(0)]"
                    />
                  )}
                </div>

                {/* Dynamic Left Footer overlay */}
                {hoveredMember && (
                  <motion.div
                    key={`label-${hoveredMember.id}`}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.1 }}
                    className="absolute bottom-6 left-6 right-6 z-20 space-y-1 text-left"
                  >
                    <span className="text-[9px] font-mono tracking-widest text-[#e9262a] uppercase font-bold">DIRECTORY FILE // INDEX{hoveredMember.id.split('-')[1]?.toUpperCase()}</span>
                    <h3 className="text-xl font-black text-white uppercase tracking-wider">{hoveredMember.name}</h3>
                    <p className="text-[10px] font-mono text-zinc-400 tracking-wider capitalize">&bull; {toSentenceCase(hoveredMember.role)}</p>
                  </motion.div>
                )}
              </div>
            </div>

            {/* Right Column (Minimalist Large Text Row Iteration) */}
            <div className="lg:col-span-7 space-y-1">
              <div className="border-t border-zinc-900/60 lg:mt-4" />
              {team.map((member, index) => {
                const isHovered = hoveredMember?.id === member.id;
                return (
                  <motion.div
                    key={member.id}
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-40px" }}
                    transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: index * 0.05 }}
                    onMouseEnter={() => setHoveredMember(member)}
                    onClick={() => setSelectedMember(member)}
                    className="group border-b border-zinc-900/60 py-7 px-2 cursor-pointer flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all duration-300 hover:px-4 hover:bg-zinc-950/30 rounded-lg"
                  >
                    <div className="flex items-start gap-4 md:items-center">
                      {/* Number list format */}
                      <span className="font-mono text-xs text-[#e9262a]/70 group-hover:text-[#e9262a] font-bold mt-0.5 md:mt-0 transition-colors duration-300">
                        [{String(index + 1).padStart(2, '0')}]
                      </span>

                      <div className="space-y-1">
                        <h3 className="text-lg sm:text-xl font-bold tracking-tight text-white group-hover:text-[#e9262a] transition-all duration-300 uppercase">
                          {member.name}
                        </h3>
                        <p className="text-zinc-[550] text-xs text-zinc-500 font-mono tracking-wider md:hidden block leading-none">
                          {toSentenceCase(member.role)}
                        </p>
                        <p className="text-xs text-zinc-400 font-light max-w-lg leading-relaxed pt-1 group-hover:text-zinc-300 transition-colors duration-300">
                          {member.bio}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-6 self-end md:self-center">
                      <span className="hidden md:inline-block text-[10px] font-mono tracking-widest text-zinc-500 font-semibold text-right max-w-[140px] truncate leading-none">
                        {toSentenceCase(member.role)}
                      </span>
                      {/* Interactive Anchor indicator */}
                      <div className="w-8 h-8 rounded-full border border-zinc-900 group-hover:border-[#e9262a] group-hover:bg-[#e9262a]/5 flex items-center justify-center text-zinc-650 group-hover:text-white transition-all duration-300">
                        <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>

          </div>
        </section>
      </ParallaxZoom>

      {/* High-Contrast Minimalist Divider with Elegant breathing room */}
      <div className="max-w-7xl mx-auto px-6 py-10 sm:py-12">
        <div className="h-[1px] w-full bg-gradient-to-r from-transparent via-white/20 to-transparent" />
      </div>

      {/* 4. CAREER OPPORTUNITY SECTION */}
      <ParallaxZoom>
        <section className="max-w-6xl mx-auto px-6 pt-12 pb-0 text-left">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-6"
          >
            <span className="text-[10px] font-mono tracking-[0.25em] text-[#e9262a] uppercase font-bold block">
              04 // JOIN THE ALLIANCE
            </span>
            <div className="flex flex-wrap items-start justify-start gap-x-[0.25em] gap-y-1">
              <motion.div 
                style={{ transformStyle: "preserve-3d" }}
                className="flex justify-start select-none overflow-hidden"
              >
                <h2 
                  ref={ctaHeadingRef}
                  className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-white uppercase leading-[1.15] font-sans text-editorial-headline text-left flex flex-wrap justify-start gap-x-[0.22em] gap-y-1 sm:gap-y-2"
                >
                  {"WHETHER IT'S A DESIGN, A CAMPAIGN, A STRATEGY, OR A PROCESS, WE LIKE PEOPLE WHO LEAVE THINGS BETTER THAN THEY FOUND THEM.".split(" ").map((word, wIdx) => (
                    <span key={wIdx} className="inline-block word-parent" style={{ transformStyle: "preserve-3d" }}>
                      <span className="inline-block word-char-wrap" style={{ display: "inline-block" }}>
                        {word.split("").map((char, cIdx) => (
                          <motion.span
                            key={cIdx}
                            className="inline-block origin-center cursor-pointer text-white will-change-[color,transform] cta-char"
                            style={{ display: "inline-block", transformStyle: "preserve-3d" }}
                            whileHover={{ 
                              rotateY: 360,
                              scale: 1.25,
                              z: 60,
                              color: "#e9262a",
                              textShadow: "0 0 25px rgba(233,38,42,0.95)"
                            }}
                            transition={{
                              type: "spring",
                              stiffness: 120,
                              damping: 10
                            }}
                          >
                            {char}
                          </motion.span>
                        ))}
                      </span>
                    </span>
                  ))}
                </h2>
              </motion.div>
            </div>
            <div className="pt-4">
              <Button
                onClick={() => setCurrentTab("careers")}
                id="about-career-cta"
                className="bg-[#e9262a] hover:bg-white text-white hover:text-black border-transparent shadow-[0_4px_20px_rgba(233,38,42,0.15)]"
                icon={<ArrowUpRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1" />}
              >
                Come Create With Us
              </Button>
            </div>
          </motion.div>
        </section>
      </ParallaxZoom>

      {/* Global Mind Directory Detail Drawer Overlay */}
      <TeamMemberModal member={selectedMember} onClose={() => setSelectedMember(null)} />
    </div>
  );
}
