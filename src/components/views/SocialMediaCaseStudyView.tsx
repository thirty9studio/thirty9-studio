import React, { useRef, useState } from "react";
import { 
  ChevronLeft, ArrowUpRight, Sparkles, Film, Eye, 
  Layers, MessageSquare, Flame, CheckCircle2, ChevronRight,
  Share2, Heart, Bookmark, BarChart3, Wand2, PhoneCall
} from "lucide-react";
import { motion, useScroll, useTransform, useSpring, AnimatePresence, useMotionValue } from "motion/react";
import Parallax from "../Parallax";
import ParallaxZoom from "../ParallaxZoom";
import ScrollRevealHeading from "../ScrollRevealHeading";
import LazyImage from "../LazyImage";
import { Button } from "../Button";

// Import generated project assets
import heroBannerImg from "../../assets/images/projects/social-media/hero_banner.jpg";
import staticDarshanImg from "../../assets/images/projects/social-media/static_01_darshan.jpg";
import staticFoodImg from "../../assets/images/projects/social-media/static_02_food_hackers.jpg";
import staticChallengeImg from "../../assets/images/projects/social-media/static_03_challenge.jpg";
import carouselShowcaseImg from "../../assets/images/projects/social-media/carousel_showcase.jpg";
import reelShowcaseImg from "../../assets/images/projects/social-media/reel_showcase.jpg";
import storyShowcaseImg from "../../assets/images/projects/social-media/story_showcase.jpg";
import feedShowcaseImg from "../../assets/images/projects/social-media/feed_showcase.jpg";

interface SocialMediaCaseStudyViewProps {
  onBack: () => void;
  setCurrentTab?: (tab: string) => void;
}

// 3D Tilt Card with dynamic specular glow
function TiltCard({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const cardRef = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [8, -8]), { damping: 20, stiffness: 150 });
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-8, 8]), { damping: 20, stiffness: 150 });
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
    return `radial-gradient(circle 280px at ${gx}% ${gy}%, rgba(233, 38, 42, 0.15) 0%, rgba(255, 255, 255, 0.04) 40%, transparent 80%)`;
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
      className={`relative rounded-3xl overflow-hidden border border-zinc-900 bg-zinc-950/70 p-6 md:p-8 hover:border-zinc-800 transition-colors duration-300 select-none group ${className}`}
    >
      <motion.div
        className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300 mix-blend-screen rounded-3xl z-20"
        style={{ background: radialBg, transform: "translateZ(20px)" }}
      />
      <div style={{ transform: "translateZ(30px)", transformStyle: "preserve-3d" }} className="relative z-10 w-full h-full">
        {children}
      </div>
    </motion.div>
  );
}

export default function SocialMediaCaseStudyView({ onBack, setCurrentTab }: SocialMediaCaseStudyViewProps) {
  const heroRef = useRef<HTMLDivElement>(null);
  const [activeStaticTab, setActiveStaticTab] = useState(0);

  const { scrollYProgress: heroScrollProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  const heroOpacity = useTransform(heroScrollProgress, [0, 0.6], [1, 0]);
  const heroScale = useTransform(heroScrollProgress, [0, 0.6], [1, 0.97]);

  const handlePartnersClick = () => {
    if (setCurrentTab) {
      setCurrentTab("contact");
    } else {
      window.location.href = "/contact";
    }
  };

  return (
    <div className="w-full min-h-screen bg-black text-white relative z-10 font-sans selection:bg-[#e9262a] selection:text-white pb-32">
      
      {/* Top Floating Breadcrumb Navigation */}
      <div className="sticky top-20 z-40 max-w-7xl mx-auto px-6 py-4 flex items-center justify-between pointer-events-none">
        <motion.button
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          onClick={onBack}
          className="pointer-events-auto group inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-zinc-950/90 border border-zinc-800/80 hover:border-[#e9262a] text-zinc-300 hover:text-white backdrop-blur-md transition-all duration-300 shadow-xl cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4 text-[#e9262a] transition-transform duration-300 group-hover:-translate-x-1" />
          <span className="font-mono text-[10px] tracking-widest uppercase font-bold">ALL PROJECTS</span>
        </motion.button>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="hidden sm:flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-zinc-950/80 border border-white/5 text-[9px] font-mono tracking-widest text-[#e9262a] uppercase"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-[#e9262a] animate-pulse" />
          CASE STUDY // SOCIAL MEDIA
        </motion.div>
      </div>

      {/* 1. HERO SECTION */}
      <motion.section 
        ref={heroRef}
        style={{ opacity: heroOpacity, scale: heroScale }}
        className="max-w-7xl mx-auto px-6 pt-12 pb-20 text-center relative z-10"
      >
        <span className="text-[10px] font-mono tracking-[0.3em] text-[#e9262a] uppercase font-bold block mb-4">
          // SOCIAL MEDIA CASE STUDY
        </span>
        
        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black uppercase tracking-tight text-white max-w-5xl mx-auto leading-[0.92]">
          Your Brain Has a Better Memory Than Your Feed.
        </h1>
        
        <p className="mt-6 text-base sm:text-xl text-zinc-400 font-light max-w-3xl mx-auto leading-relaxed">
          So we make creatives that have a fighting chance of sticking around.
        </p>

        {/* Hero Showcase Display */}
        <div className="mt-12 relative rounded-3xl overflow-hidden border border-zinc-800 bg-zinc-950 shadow-2xl group">
          <LazyImage
            src={heroBannerImg}
            alt="Social Media Case Study Hero Banner"
            className="w-full aspect-[16/9] object-cover transition-transform duration-700 group-hover:scale-[1.02]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent pointer-events-none" />
          <div className="absolute bottom-6 left-6 right-6 flex flex-wrap items-center justify-between gap-4 text-[10px] font-mono tracking-widest text-zinc-400">
            <span className="text-white font-bold">// STORYTELLING ARCHITECTURE</span>
            <span className="text-[#e9262a]">THIRTY9 STUDIO CREATIVE LAB</span>
          </div>
        </div>
      </motion.section>

      {/* 2. THE VIDEO / STORYBOARD CONCEPT */}
      <ParallaxZoom>
        <section className="max-w-7xl mx-auto px-6 py-16 border-t border-zinc-900/80">
          <div className="flex items-center gap-2 mb-4">
            <Film className="w-4 h-4 text-[#e9262a]" />
            <span className="text-[10px] font-mono tracking-[0.25em] text-[#e9262a] uppercase font-bold">
              // THE VIDEO
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 space-y-6">
              <TiltCard className="border-zinc-800/80">
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-xs font-mono text-[#e9262a] font-bold uppercase tracking-wider">
                    <Wand2 className="w-4 h-4" />
                    <span>Visual Cue</span>
                  </div>
                  <p className="text-sm sm:text-base text-zinc-300 leading-relaxed font-light">
                    A woman walks in and writes an idea, headline and copy on a board. The words come alive and turn into creative elements. She moves them onto a creative board and waves a magic wand to add colours, typography, graphics and details.
                  </p>
                  <p className="text-sm sm:text-base text-zinc-300 leading-relaxed font-light">
                    The creative comes to life with motion and animation. It goes live, insights pop up on screen, followed by a burst of confetti. Suddenly, the landline starts ringing with multiple calls. She picks up the magic wand again and boom! Our social media creatives fill the screen through different transitions.
                  </p>
                </div>
              </TiltCard>
            </div>

            <div className="lg:col-span-5 space-y-4">
              <div className="p-6 rounded-3xl border border-zinc-900 bg-zinc-950/80 space-y-5">
                <span className="text-[10px] font-mono tracking-[0.2em] text-[#e9262a] uppercase font-bold block">
                  // OST NARRATION
                </span>
                
                <div className="space-y-4 font-mono text-xs">
                  <div className="p-3.5 rounded-xl bg-zinc-900/60 border border-white/5 space-y-1">
                    <span className="text-[10px] text-zinc-500 uppercase">1. Beginning</span>
                    <p className="text-white font-medium text-sm">"It starts with a thought."</p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-zinc-900/60 border border-white/5 space-y-1">
                    <span className="text-[10px] text-zinc-500 uppercase">2. During the transformation</span>
                    <p className="text-white font-medium text-sm">"Then we make it a little more interesting."</p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-zinc-900/60 border border-white/5 space-y-1">
                    <span className="text-[10px] text-zinc-500 uppercase">3. Before the portfolio montage</span>
                    <p className="text-white font-medium text-sm">"And then we do it all over again."</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </ParallaxZoom>

      {/* 3. STATIC POSTS */}
      <ParallaxZoom>
        <section className="max-w-7xl mx-auto px-6 py-20 border-t border-zinc-900/80">
          <div className="space-y-3 mb-12">
            <span className="text-[10px] font-mono tracking-[0.25em] text-[#e9262a] uppercase font-bold block">
              // STATIC POSTS
            </span>
            <ScrollRevealHeading as="h2" text="The single-post challenge." className="text-3xl sm:text-5xl font-black uppercase tracking-tight text-white" />
            <p className="text-sm sm:text-base text-zinc-400 font-light max-w-2xl leading-relaxed">
              Our writers and designers have one blink to make it love at first sight.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* STATIC 01 */}
            <TiltCard>
              <div className="space-y-4">
                <div className="relative aspect-square rounded-2xl overflow-hidden border border-zinc-800 bg-zinc-950">
                  <LazyImage 
                    src={staticDarshanImg} 
                    alt="Darshan Extrusions Static Post"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                  />
                  <div className="absolute top-3 left-3 bg-black/80 backdrop-blur-md px-2.5 py-1 rounded text-[9px] font-mono text-[#e9262a] border border-white/10 uppercase font-bold">
                    STATIC 01
                  </div>
                </div>
                <div>
                  <h3 className="text-lg font-black uppercase text-white tracking-tight">Darshan Extrusions</h3>
                  <div className="mt-2 text-xs text-zinc-400 font-light space-y-1">
                    <span className="text-[9px] font-mono text-[#e9262a] uppercase tracking-wider block font-bold">The Thought</span>
                    <p className="leading-relaxed">Turning aluminium science into a simple, scroll-stopping idea.</p>
                  </div>
                </div>
              </div>
            </TiltCard>

            {/* STATIC 02 */}
            <TiltCard>
              <div className="space-y-4">
                <div className="relative aspect-square rounded-2xl overflow-hidden border border-zinc-800 bg-zinc-950">
                  <LazyImage 
                    src={staticFoodImg} 
                    alt="Food Hackers Lab Static Post"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                  />
                  <div className="absolute top-3 left-3 bg-black/80 backdrop-blur-md px-2.5 py-1 rounded text-[9px] font-mono text-[#e9262a] border border-white/10 uppercase font-bold">
                    STATIC 02
                  </div>
                </div>
                <div>
                  <h3 className="text-lg font-black uppercase text-white tracking-tight">Food Hackers Lab</h3>
                  <div className="mt-2 text-xs text-zinc-400 font-light space-y-1">
                    <span className="text-[9px] font-mono text-[#e9262a] uppercase tracking-wider block font-bold">The Thought</span>
                    <p className="leading-relaxed">Making food science feel curious, conversational and easy to understand.</p>
                  </div>
                </div>
              </div>
            </TiltCard>

            {/* STATIC 03 */}
            <TiltCard>
              <div className="space-y-4">
                <div className="relative aspect-square rounded-2xl overflow-hidden border border-zinc-800 bg-zinc-950">
                  <LazyImage 
                    src={staticChallengeImg} 
                    alt="Static 03 Post"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                  />
                  <div className="absolute top-3 left-3 bg-black/80 backdrop-blur-md px-2.5 py-1 rounded text-[9px] font-mono text-[#e9262a] border border-white/10 uppercase font-bold">
                    STATIC 03
                  </div>
                </div>
                <div>
                  <h3 className="text-lg font-black uppercase text-white tracking-tight">Brand Identity Challenge</h3>
                  <div className="mt-2 text-xs text-zinc-400 font-light space-y-1">
                    <span className="text-[9px] font-mono text-[#e9262a] uppercase tracking-wider block font-bold">The Thought</span>
                    <p className="leading-relaxed">Striking visual presence in a single frame to spark instant love at first sight.</p>
                  </div>
                </div>
              </div>
            </TiltCard>
          </div>
        </section>
      </ParallaxZoom>

      {/* 4. CAROUSELS */}
      <ParallaxZoom>
        <section className="max-w-7xl mx-auto px-6 py-20 border-t border-zinc-900/80">
          <div className="space-y-3 mb-10">
            <span className="text-[10px] font-mono tracking-[0.25em] text-[#e9262a] uppercase font-bold block">
              // CAROUSELS
            </span>
            <ScrollRevealHeading as="h2" text="The art of the swipe." className="text-3xl sm:text-5xl font-black uppercase tracking-tight text-white" />
            <p className="text-sm sm:text-base text-zinc-400 font-light max-w-2xl leading-relaxed">
              Here’s where we ask our team to stop, because once you’re hooked, there’s always one more swipe.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7">
              <div className="relative rounded-3xl overflow-hidden border border-zinc-800 bg-zinc-950 shadow-2xl group">
                <LazyImage
                  src={carouselShowcaseImg}
                  alt="Carousels Showcase Swipe"
                  className="w-full aspect-[16/9] object-cover transition-transform duration-700 group-hover:scale-[1.02]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent pointer-events-none" />
                <div className="absolute bottom-6 left-6 right-6">
                  <p className="text-sm font-light text-zinc-200 italic">
                    "A good carousel doesn't ask you to swipe. It gives you a reason to."
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 space-y-4">
              <div className="p-6 rounded-3xl border border-zinc-900 bg-zinc-950/80 space-y-4">
                <div className="p-4 rounded-2xl bg-zinc-900/50 border border-white/5 space-y-1.5">
                  <span className="text-[10px] font-mono text-[#e9262a] font-bold uppercase tracking-wider block">CAROUSEL 01</span>
                  <span className="text-[9px] font-mono text-zinc-500 uppercase block font-semibold">The Thought</span>
                  <p className="text-sm text-zinc-300 font-light leading-snug">Breaking down complex information through one swipe.</p>
                </div>

                <div className="p-4 rounded-2xl bg-zinc-900/50 border border-white/5 space-y-1.5">
                  <span className="text-[10px] font-mono text-[#e9262a] font-bold uppercase tracking-wider block">CAROUSEL 02</span>
                  <span className="text-[9px] font-mono text-zinc-500 uppercase block font-semibold">The Thought</span>
                  <p className="text-sm text-zinc-300 font-light leading-snug">Turning a brand story into a visual journey.</p>
                </div>

                <div className="p-4 rounded-2xl bg-zinc-900/50 border border-white/5 space-y-1.5">
                  <span className="text-[10px] font-mono text-[#e9262a] font-bold uppercase tracking-wider block">CAROUSEL 03</span>
                  <span className="text-[9px] font-mono text-zinc-500 uppercase block font-semibold">The Thought</span>
                  <p className="text-sm text-zinc-300 font-light leading-snug">Building curiosity from the first slide to the last.</p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </ParallaxZoom>

      {/* 5. REELS & STORIES */}
      <ParallaxZoom>
        <section className="max-w-7xl mx-auto px-6 py-20 border-t border-zinc-900/80">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            
            {/* REELS COLUMN */}
            <div className="space-y-6">
              <div className="space-y-2">
                <span className="text-[10px] font-mono tracking-[0.25em] text-[#e9262a] uppercase font-bold block">
                  // REELS
                </span>
                <ScrollRevealHeading as="h3" text="Some Ideas Just Can’t Sit Still." className="text-2xl sm:text-4xl font-black uppercase text-white tracking-tight" />
                <p className="text-xs sm:text-sm text-zinc-400 font-light leading-relaxed">
                  So our motion designers gave them a little room to move and groove.
                </p>
              </div>

              <div className="relative rounded-3xl overflow-hidden border border-zinc-800 bg-zinc-950 aspect-[9/16] max-w-sm mx-auto shadow-2xl group">
                <LazyImage
                  src={reelShowcaseImg}
                  alt="Reels Motion Showcase"
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent pointer-events-none" />
                <div className="absolute bottom-6 left-6 right-6 text-center">
                  <p className="text-xs font-mono text-white/90 italic">
                    "Some ideas deserve more than a still frame."
                  </p>
                </div>
              </div>

              <div className="space-y-3 font-mono text-xs max-w-sm mx-auto">
                <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-900">
                  <span className="text-[9px] text-[#e9262a] font-bold block mb-0.5">REEL 01 // The Thought</span>
                  <p className="text-zinc-300 font-sans text-xs">Hook first. Story next. Science along the way.</p>
                </div>
                <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-900">
                  <span className="text-[9px] text-[#e9262a] font-bold block mb-0.5">REEL 02 // The Thought</span>
                  <p className="text-zinc-300 font-sans text-xs">Taking a familiar subject and giving it an unexpected twist.</p>
                </div>
                <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-900">
                  <span className="text-[9px] text-[#e9262a] font-bold block mb-0.5">REEL 03 // The Thought</span>
                  <p className="text-zinc-300 font-sans text-xs">Making the brand feel less like a message and more like a conversation.</p>
                </div>
              </div>
            </div>

            {/* STORIES COLUMN */}
            <div className="space-y-6">
              <div className="space-y-2">
                <span className="text-[10px] font-mono tracking-[0.25em] text-[#e9262a] uppercase font-bold block">
                  // STORIES
                </span>
                <ScrollRevealHeading as="h3" text="And the 24-hour stuff." className="text-2xl sm:text-4xl font-black uppercase text-white tracking-tight" />
                <p className="text-xs sm:text-sm text-zinc-400 font-light leading-relaxed">
                  Stories that keep the brand talking between the big moments.
                </p>
              </div>

              <div className="relative rounded-3xl overflow-hidden border border-zinc-800 bg-zinc-950 aspect-[9/16] max-w-sm mx-auto shadow-2xl group">
                <LazyImage
                  src={storyShowcaseImg}
                  alt="Stories 24hr Mockup"
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent pointer-events-none" />
                <div className="absolute bottom-6 left-6 right-6 text-center">
                  <p className="text-xs font-mono text-[#e9262a] tracking-widest font-bold uppercase">
                    POLLS • PRODUCT DROPS • ANNOUNCEMENTS • CONVERSATIONS
                  </p>
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-zinc-950 border border-zinc-900 max-w-sm mx-auto text-center space-y-2">
                <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest block font-bold">DAILY ENGAGEMENT MECHANICS</span>
                <p className="text-xs text-zinc-300 font-light leading-relaxed">
                  Polls. Product drops. Announcements. Conversations. Dynamic micro-touchpoints that nurture loyalty in every tap.
                </p>
              </div>
            </div>

          </div>
        </section>
      </ParallaxZoom>

      {/* 6. MORE FROM THE FEED */}
      <ParallaxZoom>
        <section className="max-w-7xl mx-auto px-6 py-20 border-t border-zinc-900/80">
          <div className="space-y-3 mb-10 text-center max-w-3xl mx-auto">
            <span className="text-[10px] font-mono tracking-[0.25em] text-[#e9262a] uppercase font-bold block">
              // MORE FROM THE FEED
            </span>
            <ScrollRevealHeading as="h2" text="And then there are the ones that don't fit neatly into a box." className="text-3xl sm:text-5xl font-black uppercase tracking-tight text-white leading-tight" />
            <p className="text-sm sm:text-base text-zinc-400 font-light leading-relaxed">
              Video carousels. Campaign creatives. Launches. GIFs. Interactive content. Different formats, different moments, different ways to make a brand matter.
            </p>
          </div>

          <div className="relative rounded-3xl overflow-hidden border border-zinc-800 bg-zinc-950 shadow-2xl group">
            <LazyImage
              src={feedShowcaseImg}
              alt="More From The Feed Showcase"
              className="w-full aspect-[16/9] object-cover transition-transform duration-700 group-hover:scale-[1.02]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/10 to-transparent pointer-events-none" />
            <div className="absolute bottom-6 left-6 right-6 flex items-center justify-between text-[10px] font-mono text-zinc-400 tracking-wider">
              <span>EXPLORE DIVERSE FORMATS</span>
              <span className="text-[#e9262a] font-bold">SHOWCASING TOP PICKS</span>
            </div>
          </div>
        </section>
      </ParallaxZoom>

      {/* 7. WHAT GOES INTO A GOOD CREATIVE? (Flowchart Component) */}
      <ParallaxZoom>
        <section className="max-w-7xl mx-auto px-6 py-20 border-t border-zinc-900/80">
          <div className="text-center space-y-3 mb-14">
            <span className="text-[10px] font-mono tracking-[0.25em] text-[#e9262a] uppercase font-bold block">
              // CORE PILLARS & METHODOLOGY
            </span>
            <ScrollRevealHeading as="h2" text="WHAT GOES INTO A GOOD CREATIVE?" className="text-3xl sm:text-5xl font-black uppercase tracking-tight text-white" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {[
              {
                step: "01",
                text: "Something that catches the eye.",
                desc: "High-contrast visual hook stopping the thumb instantly."
              },
              {
                step: "02",
                text: "A thought that stays with you.",
                desc: "Core proposition distilled to stick in human memory."
              },
              {
                step: "03",
                text: "Visuals with a point of view.",
                desc: "Bespoke styling rather than repetitive template patterns."
              },
              {
                step: "04",
                text: "A voice that feels like the brand.",
                desc: "Nuanced tonal harmony connecting with target psychology."
              },
              {
                step: "05",
                text: "And enough intrigue to bring you back.",
                desc: "Curiosity loop transforming a passive viewer into a devotee."
              }
            ].map((pillar, idx) => (
              <TiltCard key={pillar.step} className="p-6 h-full flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xl font-mono font-black text-[#e9262a]">{pillar.step}</span>
                    <span className="w-1.5 h-1.5 rounded-full bg-[#e9262a]" />
                  </div>
                  <h3 className="text-base font-bold text-white tracking-tight mb-2 leading-snug">
                    {pillar.text}
                  </h3>
                </div>
                <p className="text-xs text-zinc-400 font-light mt-4 leading-relaxed font-sans">
                  {pillar.desc}
                </p>
              </TiltCard>
            ))}
          </div>
        </section>
      </ParallaxZoom>

      {/* 8. FINAL CTA */}
      <section className="max-w-5xl mx-auto px-6 pt-16 pb-8 text-center border-t border-zinc-900/80">
        <div className="p-10 sm:p-16 rounded-3xl bg-zinc-950 border border-zinc-800 shadow-2xl space-y-8 relative overflow-hidden">
          <div className="absolute inset-0 bg-radial from-[#e9262a]/10 via-transparent to-transparent pointer-events-none" />
          
          <span className="text-[10px] font-mono tracking-[0.3em] text-[#e9262a] uppercase font-bold block">
            // NEXT MOVE
          </span>

          <h2 className="text-2xl sm:text-4xl lg:text-5xl font-black uppercase text-white tracking-tight max-w-3xl mx-auto leading-tight">
            If we could stop your scroll and make you check out our creatives, you’ve found the right team.
          </h2>

          <div className="pt-2 flex justify-center">
            <Button
              id="social-case-study-partners-cta"
              onClick={handlePartnersClick}
              className="bg-[#e9262a] text-white hover:bg-white hover:text-black font-mono font-bold tracking-widest px-10 py-4 shadow-[0_0_30px_rgba(233,38,42,0.4)] transition-all duration-300"
              icon={<ArrowUpRight className="w-4 h-4" />}
            >
              Partners?
            </Button>
          </div>
        </div>
      </section>

    </div>
  );
}
