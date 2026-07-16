import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { 
  ArrowUpRight, PlayCircle, Upload, Film, Eye, Sparkles, Compass, 
  Workflow, ChevronRight, CheckCircle2, ChevronLeft, Calendar,
  Layers, TrendingUp, Cpu, Palette, Target, Monitor, ShieldCheck
} from "lucide-react";
import { Project, ServiceCategory, ProcessStep, Testimonial } from "../../types";
import { motion, AnimatePresence, useMotionValue, useTransform, useSpring, useScroll, useInView, useMotionTemplate } from "motion/react";
import Parallax from "../Parallax";
import ParallaxZoom from "../ParallaxZoom";
import HeroParticles from "../HeroParticles";
import Thirty9Sculpture from "../Thirty9Sculpture";
import CreativeTempleBanner from "../CreativeTempleBanner";
import HeroVideoBackground from "../HeroVideoBackground";
import { useTextReveal } from "../../hooks/useTextReveal";
import { SERVICES_GRID_DATA } from "../../data";
import GlitchHeading from "../GlitchHeading";
import { Button } from "../Button";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

function getYoutubeEmbedUrl(url: string): string {
  if (url.includes("embed/")) {
    return url;
  }
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
  const match = url.match(regExp);
  if (match && match[2].length === 11) {
    return `https://www.youtube.com/embed/${match[2]}?autoplay=1&mute=0&controls=1&showinfo=0&rel=0&loop=1&playlist=${match[2]}`;
  }
  return url;
}

// ==========================================================================
// HIGH-END CREATIVE ARCHITECT BLUEPRINT SCHEMATICS (LIGHT THEME EDITORIAL)
// ==========================================================================

const DiscoverSchematic = () => {
  return (
    <div className="relative w-full h-[360px] bg-[#0A0A0A] border border-zinc-900 rounded-2xl overflow-hidden flex flex-col justify-between p-6 font-mono text-[9px] text-zinc-400 shadow-2xl select-none">
      {/* Blueprint Grid Overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(233, 38, 42,0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(233, 38, 42,0.05)_1px,transparent_1px)] bg-[size:16px_16px] opacity-45" />
      <div className="absolute inset-x-0 h-[1.5px] bg-[#e9262a]/15 top-1/2 -translate-y-1/2 pointer-events-none" />
      <div className="absolute inset-y-0 w-[1.5px] bg-[#e9262a]/15 left-1/2 -translate-x-1/2 pointer-events-none" />

      {/* Top Ledger Header */}
      <div className="flex justify-between items-center border-b border-zinc-900 pb-2 relative z-10 text-[8px] tracking-wider text-zinc-500">
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-[#e9262a] animate-pulse" />
          <span className="text-[#e9262a] font-bold">// SYSTEM CORE DISCOVERY RADAR</span>
        </div>
        <span>SECTOR: MUM-IND // CR-039</span>
      </div>

      {/* Center Radar Graphic */}
      <div className="relative flex-1 flex items-center justify-center pointer-events-none">
        {/* Radial Rings */}
        <div className="relative w-56 h-56 border border-zinc-900 rounded-full flex items-center justify-center">
          <div className="absolute w-44 h-44 border border-zinc-900 rounded-full flex items-center justify-center">
            <div className="absolute w-32 h-32 border border-zinc-800 rounded-full flex items-center justify-center">
              <div className="absolute w-20 h-20 border border-zinc-800 border-dashed rounded-full flex items-center justify-center">
                <div className="w-2 h-2 bg-[#e9262a] rounded-full ring-4 ring-[#e9262a]/25" />
              </div>
            </div>
          </div>

          {/* Sweeping Radar Needle */}
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 7, repeat: Infinity, ease: "linear" }}
            className="absolute inset-0 rounded-full origin-center"
            style={{
              background: "conic-gradient(from 0deg, rgba(233, 38, 42,0.2) 0deg, rgba(233, 38, 42,0.1) 45deg, transparent 180deg)",
              transformStyle: "preserve-3d"
            }}
          />

          {/* Pulsing Target Coordinates */}
          <motion.div
            animate={{ opacity: [0.3, 1, 0.3], scale: [0.9, 1.1, 0.9] }}
            transition={{ duration: 2, repeat: Infinity, delay: 0.2 }}
            className="absolute top-12 left-16 flex flex-col items-start gap-1"
          >
            <span className="w-2.5 h-2.5 bg-[#e9262a] rounded-full ring-4 ring-[#e9262a]/40" />
            <span className="text-[7px] text-white bg-zinc-900 border border-zinc-800 px-1 rounded-sm leading-none font-bold uppercase font-sans">ASSETS_MATCH [OK]</span>
          </motion.div>

          <motion.div
            animate={{ opacity: [1, 0.2, 1], scale: [1, 0.9, 1] }}
            transition={{ duration: 3, repeat: Infinity, delay: 0.8 }}
            className="absolute bottom-14 right-10 flex flex-col items-end gap-1"
          >
            <span className="w-2.5 h-2.5 bg-zinc-100 rounded-full ring-4 ring-zinc-800" />
            <span className="text-[7px] text-zinc-400 bg-zinc-900 border border-zinc-800 px-1 rounded-sm leading-none font-sans uppercase">GAP_DEFICIT_MAPPED</span>
          </motion.div>

          {/* Concentric angle ticks */}
          <div className="absolute top-1 left-12 text-[6px] text-zinc-600">045°</div>
          <div className="absolute bottom-2 right-12 text-[6px] text-zinc-600">225°</div>
        </div>
      </div>

      {/* Bottom creative indicators */}
      <div className="flex justify-between items-end border-t border-zinc-900 pt-2 relative z-10 text-[7px] tracking-wider text-zinc-500 leading-tight">
        <div className="space-y-0.5 text-left text-zinc-400">
          <div className="text-white font-bold">// DESIGN INTENSITY</div>
          <div>CREATIVE FOCUS RESOLVED // 2026</div>
          <div>MUMBAI REGION INSPIRATION // COHESIVE SYSTEM</div>
        </div>
        <div className="text-right flex items-center gap-1 bg-zinc-950 border border-zinc-900 px-2 py-0.5 rounded text-[#e9262a] font-bold animate-pulse">
          <span className="w-1.5 h-1.5 rounded-full bg-[#e9262a]" />
          <span>ACTIVE</span>
        </div>
      </div>
    </div>
  );
};

const StrategySchematic = () => {
  return (
    <div className="relative w-full h-[360px] bg-[#0A0A0A] border border-zinc-900 rounded-2xl overflow-hidden flex flex-col justify-between p-6 font-mono text-[9px] text-zinc-400 shadow-2xl select-none">
      {/* Blueprint Grid Overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(113,113,122,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(113,113,122,0.04)_1px,transparent_1px)] bg-[size:14px_14px]" />

      {/* Top Header Ledger */}
      <div className="flex justify-between items-center border-b border-zinc-900 pb-2 relative z-10 text-[8px] tracking-wider text-zinc-500">
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-zinc-200" />
          <span>ALIGNMENT NODE ARCHITECTURE</span>
        </div>
        <span>MODEL: STRAT-GRID-039</span>
      </div>

      {/* Interactive flow map */}
      <div className="relative flex-1 flex items-center justify-center py-2 z-10">
        <div className="w-full flex justify-between items-center px-4 relative max-w-[420px]">
          {/* Connection Cables */}
          <svg className="absolute inset-0 w-full h-full text-zinc-900 pointer-events-none" style={{ zIndex: 0 }}>
            {/* Primary dash currents flowing */}
            <motion.path 
              d="M 40,80 Q 110,40 180,80" 
              fill="none" 
              stroke="#e9262a" 
              strokeWidth="0.75" 
              strokeDasharray="4,4"
              animate={{ strokeDashoffset: -20 }}
              transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
            />
            <motion.path 
              d="M 40,80 Q 110,135 180,80" 
              fill="none" 
              stroke="white" 
              strokeWidth="0.75" 
              strokeDasharray="4,4"
              animate={{ strokeDashoffset: 20 }}
              transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
            />
            <motion.path 
              d="M 180,80 L 320,35" 
              fill="none" 
              stroke="gray" 
              strokeWidth="0.5" 
              strokeDasharray="3,3"
            />
            <motion.path 
              d="M 180,80 L 320,125" 
              fill="none" 
              stroke="#e9262a" 
              strokeWidth="0.75" 
              strokeDasharray="5,3"
              animate={{ strokeDashoffset: -20 }}
              transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
            />
          </svg>

          {/* Left Node */}
          <div className="flex flex-col gap-1 items-center relative z-10">
            <span className="text-[6px] tracking-widest text-[#e9262a] font-bold block bg-[#e9262a]/10 border border-[#e9262a]/20 px-1 rounded-sm uppercase">INPUT</span>
            <div className="w-16 h-10 bg-zinc-950 border border-zinc-800 rounded-lg flex flex-col justify-center items-center shadow-lg text-center p-1 group hover:border-[#e9262a]/70 transition-colors">
              <span className="text-white text-[7px] font-bold uppercase shrink-0">AUDIENCE</span>
              <span className="text-[5.5px] text-zinc-500 font-bold shrink-0">PARADIGMS</span>
            </div>
          </div>

          {/* Center Nexus Node */}
          <div className="flex flex-col gap-1 items-center relative z-10">
            <span className="text-[6px] tracking-widest text-white font-bold block bg-zinc-900 border border-zinc-800 px-1.5 py-0.5 rounded-sm uppercase">CORE</span>
            <div className="w-20 h-12 bg-black border-2 border-[#e9262a] rounded-xl flex flex-col justify-center items-center shadow-[0_0_15px_rgba(233, 38, 42,0.15)] text-center p-1.5">
              <span className="text-white text-[8px] font-black uppercase tracking-wider shrink-0">BRAND SYNAPSE</span>
              <span className="text-[6px] text-[#e9262a] tracking-widest font-bold shrink-0 animate-pulse">THIRTY9</span>
            </div>
          </div>

          {/* Right Split Nodes */}
          <div className="flex flex-col gap-6 relative z-10">
            <div className="w-16 h-10 bg-zinc-950 border border-zinc-800 rounded-lg flex flex-col justify-center items-center shadow-lg text-center p-1 group hover:border-zinc-700 transition-colors">
              <span className="text-zinc-300 text-[6.5px] font-bold uppercase shrink-0">POSITIONING</span>
              <span className="text-[5.5px] text-zinc-500 font-bold shrink-0">MARKET DEFICIT</span>
            </div>
            <div className="w-16 h-10 bg-zinc-950 border border-zinc-800 rounded-lg flex flex-col justify-center items-center shadow-lg text-center p-1 group hover:border-[#e9262a]/70 transition-colors">
              <span className="text-white text-[7px] font-bold uppercase shrink-0">CHANNELS</span>
              <span className="text-[5.5px] text-[#e9262a] shrink-0">ROLLOUT VEC</span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom ledger info */}
      <div className="flex justify-between items-center border-t border-zinc-900 pt-2 relative z-10 text-[7px] text-zinc-500">
        <span className="text-zinc-400">CUMULATIVE ALIGNMENT COEFFICIENT: 0.994</span>
        <span className="text-[7.5px] uppercase font-bold tracking-widest text-zinc-400">STRUCTURE CONFIRMED</span>
      </div>
    </div>
  );
};

const DesignSchematic = () => {
  return (
    <div className="relative w-full h-[360px] bg-[#0A0A0A] border border-zinc-900 rounded-2xl overflow-hidden flex flex-col justify-between p-6 font-mono text-[9px] text-zinc-400 shadow-2xl select-none">
      {/* Golden Spiral Background Outline Vector */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(233, 38, 42,0.02)_1px,transparent_1px)] bg-[size:20px] pointer-events-none" />
      <svg className="absolute w-[80%] h-[80%] text-zinc-900 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-0" viewBox="0 0 100 100" preserveAspectRatio="none">
        <rect x="0" y="0" width="100" height="100" fill="none" stroke="currentColor" strokeWidth="0.25" />
        <rect x="0" y="0" width="61.8" height="100" fill="none" stroke="currentColor" strokeWidth="0.25" />
        <rect x="0" y="38.2" width="61.8" height="61.8" fill="none" stroke="currentColor" strokeWidth="0.25" />
        <rect x="38.2" y="38.2" width="23.6" height="61.8" fill="none" stroke="currentColor" strokeWidth="0.25" />
        {/* Golden Spiral Path overlay */}
        <motion.path 
          d="M0,100 A100,100 0 0,1 100,0 A61.8,61.8 0 0,1 38.2,100 A38.2,38.2 0 0,1 0,61.8" 
          fill="none" 
          stroke="#e9262a" 
          strokeWidth="0.75" 
          strokeDasharray="2,2"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        />
      </svg>

      {/* Top Header Ledger */}
      <div className="flex justify-between items-center border-b border-zinc-900 pb-2 relative z-10 text-[8px] tracking-wider text-zinc-500">
        <div className="flex items-center gap-2">
          <Palette className="w-3.5 h-3.5 text-[#e9262a]" />
          <span className="text-white font-bold uppercase">// VISUAL FIBONACCI GRID SYSTEM</span>
        </div>
        <span>RATIO: 1.618033</span>
      </div>

      {/* Font Specimen and Color Chip Panel */}
      <div className="relative flex-1 grid grid-cols-2 gap-4 items-center z-10 mt-2">
        {/* Type Specimen Layout */}
        <div className="border border-zinc-900 bg-zinc-950 p-4 rounded-xl text-left space-y-2 flex flex-col justify-between h-[180px] shadow-lg">
          <div>
            <span className="text-[7px] text-zinc-500 font-bold block uppercase tracking-widest">// FONT CONSTR</span>
            <h5 className="text-[36px] font-bold text-white tracking-tighter leading-none mt-1 font-serif">Ag</h5>
            <div className="text-[8px] text-zinc-400 font-medium leading-normal mt-1 uppercase">
              Playfair Display / Fira Sans Hybrid
            </div>
          </div>
          <div className="border-t border-zinc-900 pt-1.5 space-y-0.5 text-[7px] text-zinc-500 leading-none">
            <div>WEIGHT: LIGHT / SEMIBOLD</div>
            <div>TRACKING: -0.05EM SKEW</div>
          </div>
        </div>

        {/* Swatch chips */}
        <div className="space-y-2 flex flex-col justify-between h-[180px]">
          <div className="border border-zinc-900 bg-zinc-950 p-3.5 rounded-xl space-y-2.5 text-left shadow-lg">
            <span className="text-[7px] text-zinc-500 font-bold block uppercase tracking-widest">// THEME PALETTE</span>
            
            <div className="space-y-1.5">
              {[
                { color: "bg-[#e9262a]", rgb: "rgb(233, 38, 42)", label: "PRIMARY_RED // #e9262a" },
                { color: "bg-[#e9262a]", rgb: "rgb(233, 38, 42)", label: "CRIMSON_CORE // #e9262a" },
                { color: "bg-[#FF4D4D]", rgb: "rgb(255, 77, 77)", label: "CRIMSON_GLOW // #FF4D4D" },
                { color: "bg-[#000000]", rgb: "rgb(0, 0, 0)", label: "PURE_BLACK // #000000" },
                { color: "bg-[#0F0F0F]", rgb: "rgb(15, 15, 15)", label: "DARK_SURFACE // #0F0F0F" }
              ].map((sw) => (
                <div key={sw.label} className="flex items-center gap-2 group hover:translate-x-1 duration-200 cursor-pointer">
                  <div className={`w-3.5 h-3.5 rounded border border-zinc-850 ${sw.color} shrink-0`} />
                  <div className="text-[6.5px] leading-none text-zinc-400 font-semibold uppercase">{sw.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Golden ratio coordinate metrics */}
          <div className="bg-zinc-950 border border-zinc-900 rounded-xl px-3 py-1.5 text-left text-[7px] text-zinc-500 flex justify-between items-center">
            <span>GOLDEN ARC DIVISTION: OK //</span>
            <span className="text-white font-bold">100% BALANCED</span>
          </div>
        </div>
      </div>

      {/* Bottom ledger info */}
      <div className="flex justify-between items-center border-t border-zinc-900 pt-2 relative z-10 text-[7px] text-zinc-500 leading-tight">
        <span>LAYOUT RESOLUTION BOUNDS: ABSOLUTE GRID COMPILATION</span>
        <span className="text-[#e9262a] font-bold">AESTHETIC SIGNATURE VERIFIED</span>
      </div>
    </div>
  );
};

const BuildSchematic = () => {
  return (
    <div className="relative w-full h-[360px] bg-[#030303] text-zinc-400 border border-zinc-900 rounded-2xl overflow-hidden p-6 flex flex-col justify-between font-mono text-[8.5px] shadow-2xl select-none">
      {/* Top Header Ledger code style */}
      <div className="flex justify-between items-center text-[#e9262a] font-bold border-b border-zinc-900 pb-2 relative z-10 text-[7px] tracking-wider uppercase">
        <div className="flex items-center gap-1.5">
          <Cpu className="w-3.5 h-3.5 text-[#e9262a]" />
          <span>// ULTRA-LIGHT HIGH-RES HEURISTIC COMPILER</span>
        </div>
        <span className="text-zinc-500">TIME: 0.8ms // FIDELITY: 100%</span>
      </div>

      {/* IDE Code block simulator */}
      <div className="flex-1 flex flex-col gap-1 justify-center relative z-10 text-zinc-300 pl-1 mt-2">
        <div className="text-zinc-500">// BUNDLE COMPILING SPECS FOR PRODUCTION</div>
        <div>
          <span className="text-[#e9262a]">const</span> buildNode = (spec: <span className="text-zinc-400">AestheticSpec</span>) =&gt; &#123;
        </div>
        <div className="pl-3">
          <span className="text-zinc-500">const</span> rawDom = optimizeAndFormat(spec.layoutDivs);
        </div>
        <div className="pl-3">
          <span className="text-[#e9262a]">return</span> compileViewport(&#123;
        </div>
        <div className="pl-6">
          targetFrameRate: <span className="text-emerald-400">120</span>,
        </div>
        <div className="pl-6">
          compressionMode: <span className="text-zinc-200">"absolute_gzip_v5"</span>,
        </div>
        <div className="pl-6">
          framerMotionCache: <span className="text-emerald-400">true</span>
        </div>
        <div className="pl-3">&#125;);</div>
        <div>&#125;;</div>

        {/* Interactive animated horizontal compile progress indicator */}
        <div className="mt-4 bg-zinc-950 border border-zinc-900 rounded p-2 pt-1.5 relative overflow-hidden">
          <div className="flex justify-between items-center text-[6px] tracking-wider text-zinc-500 uppercase mb-1">
            <span>PACKAGING ASSETS SPEEDS</span>
            <span className="text-emerald-400 animate-pulse">// COMPILE COMPLETE [982MS]</span>
          </div>
          <div className="h-1 bg-zinc-900 rounded overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: "100%" }}
              transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
              className="h-full bg-gradient-to-r from-zinc-800 via-[#e9262a] to-emerald-400"
            />
          </div>
        </div>
      </div>

      {/* Compiler ledger logs */}
      <div className="flex justify-between items-center bg-black border border-zinc-900 rounded-lg p-2 mt-2 relative z-10 text-[6.5px] leading-none">
        <div className="flex items-center gap-1 text-emerald-400 font-bold">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          <span>COMPILATION: ACTIVE REALTIME_OK</span>
        </div>
        <div className="text-zinc-500 font-semibold uppercase">BUNDLE SIZE: 38.6KB (-78% FROM TEMPLATE)</div>
      </div>
    </div>
  );
};

const LaunchSchematic = () => {
  return (
    <div className="relative w-full h-[360px] bg-[#0A0A0A] border border-zinc-900 rounded-2xl overflow-hidden flex flex-col justify-between p-6 font-mono text-[9px] text-zinc-400 shadow-2xl select-none">
      {/* Background Dots */}
      <div className="absolute inset-0 bg-[radial-gradient(rgba(113,113,122,0.08)_1px,transparent_1px)] bg-[size:12px_12px]" />

      {/* Top Header Ledger */}
      <div className="flex justify-between items-center border-b border-zinc-900 pb-2 relative z-10 text-[8px] tracking-wider text-zinc-500">
        <div className="flex items-center gap-1.5">
          <Compass className="w-3.5 h-3.5 text-[#e9262a]" />
          <span className="text-white font-bold uppercase">// GLOBAL EDGE DELIVERY NETWORK</span>
        </div>
        <span>CDN: SPHERE-039 // EST</span>
      </div>

      {/* Global Node Visual Grid */}
      <div className="relative flex-1 flex items-center justify-center py-2 z-10">
        <div className="relative w-52 h-52 border border-zinc-900 rounded-full flex items-center justify-center">
          {/* Animated concentric radio waves radiating outward */}
          <motion.div 
            animate={{ scale: [1, 1.4, 1.7], opacity: [0.3, 0.15, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeOut" }}
            className="absolute inset-[10px] border border-[#e9262a]/30 rounded-full pointer-events-none"
          />
          <motion.div 
            animate={{ scale: [1, 1.3, 1.6], opacity: [0.25, 0.1, 0] }}
            transition={{ duration: 4, repeat: Infinity, delay: 1.5, ease: "easeOut" }}
            className="absolute inset-[25px] border border-white/20 rounded-full pointer-events-none"
          />

          {/* Central Sphere Core */}
          <div className="absolute w-24 h-24 border border-zinc-800 rounded-full bg-zinc-950 flex flex-col items-center justify-center text-center p-2.5 shadow-xl z-20 hover:border-[#e9262a]/60 duration-300">
            <span className="text-[#e9262a] text-[6px] block uppercase font-bold tracking-widest mb-0.5">LAUNCH GRID</span>
            <span className="text-[8px] font-black text-white block leading-none">MUMBAI HQ</span>
            <span className="text-[5.5px] font-bold text-zinc-500 uppercase mt-1 leading-none tracking-widest">PROPAGATION VERIFIED</span>
          </div>

          {/* Edge Caching Satellite Nodes orbital map */}
          {[
            { angle: 0, label: "NY_EDGE" },
            { angle: 72, label: "LON_CLUSTER" },
            { angle: 144, label: "TOK_NODE" },
            { angle: 216, label: "SGP_BACKPLATE" },
            { angle: 288, label: "FRA_HUB" }
          ].map((node, nIdx) => {
            const rad = (node.angle * Math.PI) / 180;
            const radius = 95; // orbital distance
            const x = Math.cos(rad) * radius;
            const y = Math.sin(rad) * radius;

            return (
              <div 
                key={node.label} 
                className="absolute flex flex-col items-center justify-center"
                style={{
                  transform: `translate(${x}px, ${y}px)`,
                }}
              >
                <div className="relative">
                  <span className="w-2.5 h-2.5 bg-black border border-zinc-800 rounded-full text-zinc-500 font-bold block ring-2 ring-zinc-900 group-hover:border-white duration-300 flex items-center justify-center text-[5px]">
                    <span className="w-1 h-1 rounded-full bg-[#e9262a] animate-ping" />
                  </span>
                  <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-zinc-950 border border-zinc-900 px-1 py-0.5 rounded text-[5.5px] text-zinc-400 uppercase tracking-wider leading-none shadow-md whitespace-nowrap">
                    {node.label}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Latency edge bar reports */}
      <div className="flex justify-between items-center border-t border-zinc-900 pt-2 relative z-10 text-[7px] text-zinc-500 leading-tight">
        <div className="space-y-0.5 text-left text-zinc-400">
          <div>// EDGE ROUTING RESPONSE SPEEDS</div>
          <div className="flex items-center gap-1.5 font-bold">
            <span>MUM: 2.1ms</span>
            <span className="text-[#e9262a]">•</span>
            <span>LON: 16.5ms</span>
            <span className="text-[#e9262a]">•</span>
            <span>NYC: 21.0ms</span>
          </div>
        </div>
        <div className="text-right uppercase tracking-[0.15em] font-bold text-[#e9262a]">LIVE ON SPHERE HOSTS</div>
      </div>
    </div>
  );
};

const ScaleSchematic = () => {
  return (
    <div className="relative w-full h-[360px] bg-[#0A0A0A] border border-zinc-900 rounded-2xl overflow-hidden flex flex-col justify-between p-6 font-mono text-[9px] text-zinc-400 shadow-2xl select-none">
      {/* Background Dots */}
      <div className="absolute inset-0 bg-[radial-gradient(rgba(233, 38, 42,0.03)_1.5px,transparent_1.5px)] bg-[size:10px_10px]" />

      {/* Top Header Ledger */}
      <div className="flex justify-between items-center border-b border-zinc-900 pb-2 relative z-10 text-[8px] tracking-wider text-zinc-500">
        <div className="flex items-center gap-1.5">
          <TrendingUp className="w-3.5 h-3.5 text-[#e9262a]" />
          <span className="text-white font-bold uppercase">// CONTINUOUS VALUE TRACKING METRICS</span>
        </div>
        <span>CYCLE: 039-EVO // SCALE</span>
      </div>

      {/* Live organic analytics chart mockup */}
      <div className="relative flex-1 flex flex-col justify-center items-stretch mt-4 px-2 z-10">
        <div className="h-28 relative border-b border-l border-zinc-900/60 flex items-end">
          {/* Chart visual path vectors with pulsing circle indicator */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 100 100" preserveAspectRatio="none">
            {/* Target projected curve limit */}
            <motion.path 
              d="M 0,90 Q 25,60 50,45 T 100,10" 
              fill="none" 
              stroke="#e9262a" 
              strokeWidth="1.25"
              strokeDasharray="4,2"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 3, repeat: Infinity, repeatType: "reverse" }}
            />
            {/* Live curve bounds */}
            <motion.path 
              d="M 0,95 Q 20,80 40,55 T 80,30 T 100,15" 
              fill="none" 
              stroke="white" 
              strokeWidth="1.5"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 2.2, ease: "easeOut" }}
            />
          </svg>

          {/* Glowing dot tracking active cursor point */}
          <motion.div
            animate={{ x: [0, 40, 80, 100, 0], y: [95, 55, 30, 15, 95] }}
            transition={{ duration: 7, repeat: Infinity, ease: "linear" }}
            className="absolute w-2 h-2 bg-[#e9262a] rounded-full ring-4 ring-[#e9262a]/30 -translate-x-1 -translate-y-1 pointer-events-none"
            style={{ left: "0%", top: "0%" }} // Handled via framer-motion coordinates mapping
          />

          {/* Grid line labels */}
          <div className="absolute top-2 left-2 text-[6px] text-zinc-600 uppercase font-black font-sans bg-zinc-950 border border-zinc-900/60 px-1 py-0.5 rounded">SEARCH_VISIBILITY: +340%</div>
          <div className="absolute bottom-6 right-2 text-[6px] text-[#e9262a] uppercase font-bold font-sans tracking-widest bg-[#e9262a]/10 border border-[#e9262a]/20 px-1 py-0.5 rounded animate-pulse">AEO SCORE: 98.4</div>
        </div>

        {/* Diagnostic analytics details widgets cards */}
        <div className="grid grid-cols-2 gap-4 mt-3">
          <div className="border border-zinc-900/60 bg-zinc-950 p-2.5 rounded-lg text-left shadow-sm">
            <span className="text-[6.5px] text-zinc-500 font-bold block uppercase tracking-wider">// EVOLUTION LOGS</span>
            <span className="text-[14px] font-black text-white block mt-0.5">14.8M+</span>
            <p className="text-[6.5px] text-zinc-400 mt-0.5">ESTIMATED REACH SPIKE ACROSS SEARCH INDICES</p>
          </div>
          <div className="border border-zinc-900/60 bg-zinc-950 p-2.5 rounded-lg text-left shadow-sm">
            <span className="text-[6.5px] text-zinc-500 font-bold block uppercase tracking-wider">// OPTIMIZATION AUDIT</span>
            <div className="flex gap-2 items-center mt-1">
              <span className="px-1 py-0.5 bg-emerald-500/10 border border-emerald-500/20 rounded text-emerald-400 text-[6px] font-bold">100% HEALTH</span>
              <span className="text-[8px] text-zinc-300 font-bold">STABLE CORES</span>
            </div>
            <p className="text-[6.5px] text-zinc-400 mt-1 uppercase">QUARTERLY ARCHITECTURE ROTATIONS SECURE</p>
          </div>
        </div>
      </div>

      {/* Bottom ledger info */}
      <div className="flex justify-between items-center border-t border-zinc-900 pt-2 relative z-10 text-[7px] text-zinc-500 leading-tight">
        <span>PERPETUAL SYSTEM INTELLIGENCE LOOPS ENGINE</span>
        <span className="text-emerald-400 font-bold uppercase tracking-widest flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          <span>EVO_ACTIVE</span>
        </span>
      </div>
    </div>
  );
};

// ==========================================================================
// INTERACTIVE SUB-COMPONENTS FOR HIGH-PERFORMANCE ANIMATIONS
// ==========================================================================

interface AnimatedCounterProps {
  key?: React.Key;
  value: string;
  label: string;
  desc: string;
}

function AnimatedCounter({ value, label, desc }: AnimatedCounterProps) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-50px" });
  const [count, setCount] = useState(0);
  
  // Parse numeric prefix (e.g. 15+) and label word (e.g. years)
  const match = value.match(/^([0-9.]+(?:\+|-|%)?)\s*(.*)$/);
  const targetMatch = value.match(/^([0-9.]+)/);
  const target = targetMatch ? parseFloat(targetMatch[1]) : 0;
  
  const numberPart = match ? match[1] : "0";
  const textPart = match ? match[2] : "";
  
  // Extract symbol (e.g. +) from numberPart
  const symbolMatch = numberPart.match(/[+\-%x]+$/);
  const symbol = symbolMatch ? symbolMatch[0] : "";
  
  useEffect(() => {
    if (!isInView) return;
    
    let startTime: number | null = null;
    const duration = 2000; // Extremely luxurious and cinematic 2s flow
    
    const animate = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = timestamp - startTime;
      const percentage = Math.min(progress / duration, 1);
      
      // Beautiful smooth cubic-ease out
      const easePercentage = 1 - Math.pow(1 - percentage, 3);
      setCount(easePercentage * target);
      
      if (percentage < 1) {
        requestAnimationFrame(animate);
      } else {
        setCount(target);
      }
    };
    
    requestAnimationFrame(animate);
  }, [isInView, target]);

  const formattedCount = target % 1 === 0 ? Math.floor(count) : count.toFixed(1);
  const displayNumber = isInView ? `${formattedCount}${symbol}` : `0${symbol}`;
  
  // Dynamically replace any standard hyphens with en-dashes to avoid font rendering glitches (e.g. ±)
  const cleanedLabel = label.replace(/-/g, "–");
  const cleanedDesc = desc ? desc.replace(/-/g, "–") : "";

  return (
    <div ref={ref} className="flex flex-col gap-1 text-left w-full">
      {/* Number */}
      <span className="text-3xl sm:text-4xl md:text-5xl font-black text-white tracking-tight leading-none block">
        {displayNumber}
      </span>
      {/* Suffix Label text (e.g. 'years', 'Campaigns') */}
      {textPart && (
        <span className="text-sm sm:text-base font-bold text-white uppercase tracking-wider block leading-tight mt-0.5">
          {textPart}
        </span>
      )}
      {/* Label badge */}
      <span className="text-[8px] sm:text-[9px] font-mono font-bold text-white uppercase tracking-widest bg-black/20 border border-white/20 px-2 py-0.5 rounded-full w-max mt-1">
        {cleanedLabel}
      </span>
      {/* Description */}
      {cleanedDesc && (
        <span className="text-[10px] sm:text-xs font-sans text-white/70 block font-light leading-relaxed mt-0.5">
          {cleanedDesc}
        </span>
      )}
    </div>
  );
}

type InnerCardProps = {
  item: ServiceCategory;
  idx: number;
  isHovered: boolean;
  isActive?: boolean;
  getIcon: (name: string) => React.ReactNode;
};

function InnerCardContent({ item, idx, isHovered, isActive = false, getIcon }: InnerCardProps) {
  const customHashtagsMap: Record<string, string[]> = {
    "brand-graphics": ["Branding", "Graphic Design"],
    "interactive-motion": ["Content Strategy", "Content Creation"],
    "creative-development": ["UI/UX Design", "Website Development"],
    "motion-graphics": ["Motion Graphics", "Video Creation"],
    "spatial-experiences": ["Event Design", "On-Ground Activations"]
  };

  const hashtags = customHashtagsMap[item.id] || [];

  return (
    <>
      {/* Soft crimson aesthetic background glow spot when hovered */}
      <div 
        className={`absolute -right-20 -top-20 w-48 h-48 rounded-full blur-[45px] pointer-events-none transition-all duration-700 ease-out ${
          isActive 
            ? "bg-[#e9262a]/20 scale-110" 
            : "bg-[#e9262a]/10 group-hover:bg-[#e9262a]/20 group-hover:scale-110"
        }`} 
      />
      
      {/* Futuristic technical radar grid pattern in background */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(233,38,42,0.02)_1px,transparent_1px),linear-gradient(to_bottom,rgba(233,38,42,0.02)_1px,transparent_1px)] bg-[size:16px_16px] opacity-40 pointer-events-none rounded-2xl" />
 
      {/* Illuminated precise linear accent border */}
      <div 
        className={`absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#e9262a]/30 to-transparent transition-opacity duration-500 ${
          isActive ? "opacity-100" : "opacity-0 group-hover:opacity-100"
        }`} 
      />
      
      {/* Content Columns */}
      <div className="flex flex-col justify-between h-full relative z-10">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[9px] tracking-widest text-[#e9262a] uppercase font-bold bg-[#e9262a]/10 border border-[#e9262a]/20 px-2 py-0.5 rounded leading-none select-none backdrop-blur-sm">
              SYSTEM PHASE 0{idx + 1}
            </span>
            <div className={`p-2.5 rounded-xl bg-zinc-950 border transition-all duration-500 ${
              isActive 
                ? "border-[#e9262a]/30 bg-[#e9262a]/5" 
                : "border-white/[0.04] group-hover:border-[#e9262a]/30 group-hover:bg-[#e9262a]/5"
            }`}>
              {getIcon(item.icon)}
            </div>
          </div>
 
          <div className="space-y-1.5 text-left bg-black/30 backdrop-blur-sm p-3 rounded-xl border border-white/[0.01]">
            <h4 className={`text-base font-bold transition-colors leading-tight uppercase font-sans tracking-wide [text-shadow:0_2px_8px_rgba(0,0,0,0.9)] ${
              isActive ? "text-[#e9262a]" : "text-white group-hover:text-[#e9262a]"
            }`}>
              {item.name}
            </h4>
            <p className="text-zinc-350 text-xs leading-relaxed font-light line-clamp-3 [text-shadow:0_1px_3px_rgba(0,0,0,0.8)]">
              {item.description}
            </p>
          </div>
        </div>
 
        {/* Dynamic sub-capabilities specs indicators */}
        <div className="pt-4 border-t border-white/[0.05] space-y-3 font-mono">
          <div className="space-y-1.5 text-left">
            <span className="text-[8.5px] font-bold text-[#e9262a]/70 tracking-widest block">
              // CAPABILITY NODES:
            </span>
            <div className="grid grid-cols-2 gap-x-2 gap-y-1 text-[8px] text-zinc-400 bg-black/25 p-2 rounded-lg border border-white/[0.01]">
              {hashtags.map((tag, tIdx) => (
                <div key={tIdx} className="flex items-center gap-1 overflow-hidden whitespace-nowrap text-ellipsis">
                  <span className="text-[#e9262a] font-bold">#</span>
                  <span className="[text-shadow:0_1px_2.5px_rgba(0,0,0,0.9)]">{tag}</span>
                </div>
              ))}
            </div>
          </div>
 
          <div className={`flex items-center justify-between text-[8.5px] tracking-widest uppercase transition-colors pt-1 ${
            isActive ? "text-white" : "text-zinc-400 group-hover:text-white"
          }`}>
            <span>Explore Projects</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-[#e9262a]" />
          </div>
        </div>
      </div>
    </>
  );
}

function DesktopScatterCard({ 
  item, 
  idx, 
  pos, 
  setCurrentTab 
}: { 
  key?: React.Key;
  item: ServiceCategory;
  idx: number;
  pos: any;
  setCurrentTab: (tab: string, urlParams?: string) => void;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  
  // Track relative cursor coordinates inside the card container
  const [isHovered, setIsHovered] = useState(false);

  // Smooth springs for 3D rotations from cursor coordinates
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  
  // Use MotionValues for glow tracking instead of React state to avoid re-renders
  const glowX = useMotionValue(50);
  const glowY = useMotionValue(50);
  const glowBackground = useMotionTemplate`radial-gradient(350px circle at ${glowX}% ${glowY}%, rgba(233, 38, 42, 0.12) 0%, transparent 65%)`;
  
  const springConfig = { damping: 25, stiffness: 120, mass: 0.85 };
  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [12, -12]), springConfig);
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-12, 12]), springConfig);
  const translateZ = useSpring(useTransform(y, [-0.5, 0.5], [15, -15]), springConfig);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    // Disable complex 3D tilt tracking for touch devices to save performance
    if (typeof window !== "undefined" && window.matchMedia("(hover: none)").matches) return;

    const el = cardRef.current;
    if (!el) return;
    
    const rect = el.getBoundingClientRect();
    const mX = e.clientX - rect.left;
    const mY = e.clientY - rect.top;
    
    glowX.set((mX / rect.width) * 100);
    glowY.set((mY / rect.height) * 100);
    
    x.set((e.clientX - rect.left) / rect.width - 0.5);
    y.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    x.set(0);
    y.set(0);
  };

  const getCategoryIcon = (iconName: string) => {
    switch (iconName) {
      case "Layers": return <Layers className="w-5 h-5 text-[#e9262a]" />;
      case "Monitor": return <Monitor className="w-5 h-5 text-[#e9262a]" />;
      case "Cpu": return <Cpu className="w-5 h-5 text-[#e9262a]" />;
      case "TrendingUp": return <TrendingUp className="w-5 h-5 text-[#e9262a]" />;
      case "Sparkles": return <Sparkles className="w-5 h-5 text-[#e9262a]" />;
      default: return <Layers className="w-5 h-5 text-[#e9262a]" />;
    }
  };

  return (
    <Parallax
      speed={[-1.8, 2.5, 0.6, -1.5, 2.0][idx] || 1.2}
      className={`hidden lg:block absolute ${pos.desktopClass}`}
      style={{
        zIndex: isHovered ? 50 : pos.zIndex,
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 140, rotateX: 35, rotateY: -15, rotateZ: (pos.rotation || 0) * 1.5, scale: 0.88 }}
        whileInView={{ opacity: 1, y: 0, rotateX: 0, rotateY: 0, rotateZ: 0, scale: 1 }}
        viewport={{ once: true, margin: "-12% 0px" }}
        transition={{ 
          duration: 1.1, 
          ease: [0.16, 1, 0.3, 1], 
          delay: idx * 0.12 
        }}
        style={{
          perspective: 1200,
          transformStyle: "preserve-3d"
        }}
        className="w-full h-full"
      >
        <motion.div
          ref={cardRef}
          onMouseMove={handleMouseMove}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={handleMouseLeave}
          onClick={() => setCurrentTab("projects", "filter=" + encodeURIComponent(item.id))}
          style={{
            perspective: 1200,
            transformStyle: "preserve-3d",
          }}
          className="group w-full h-full cursor-pointer relative"
        >
          <motion.div
            style={{
              rotateX: rotateX,
              rotateY: rotateY,
              z: translateZ,
              transformStyle: "preserve-3d",
              rotateZ: pos.rotation, // slight rotation (-10° to +10°)
            }}
            animate={{
              scale: isHovered ? 1.05 : 1,
            }}
            transition={{ type: "spring", stiffness: 350, damping: 25 }}
            className="w-full h-[330px] bg-black/45 backdrop-blur-2xl border border-white/[0.06] rounded-2xl p-6 hover:border-[#e9262a]/40 shadow-[0_20px_50px_rgba(0,0,0,0.85)] hover:shadow-[0_35px_70px_rgba(233,38,42,0.12)] transition-colors duration-500 relative"
          >
            {/* Spot ambient glowing points matching coordinates */}
            <motion.div 
              className="absolute inset-0 pointer-events-none rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"
              style={{
                background: glowBackground
              }}
            />
            
            <InnerCardContent 
              item={item} 
              idx={idx} 
              isHovered={isHovered} 
              getIcon={getCategoryIcon} 
            />
          </motion.div>
        </motion.div>
      </motion.div>
    </Parallax>
  );
}

function TabletCard({ 
  item, 
  idx, 
  rotation, 
  setCurrentTab 
}: { 
  key?: React.Key;
  item: ServiceCategory;
  idx: number;
  rotation: number;
  setCurrentTab: (tab: string, urlParams?: string) => void;
}) {
  const [isHovered, setIsHovered] = useState(false);

  const getCategoryIcon = (iconName: string) => {
    switch (iconName) {
      case "Layers": return <Layers className="w-5 h-5 text-[#e9262a]" />;
      case "Monitor": return <Monitor className="w-5 h-5 text-[#e9262a]" />;
      case "Cpu": return <Cpu className="w-5 h-5 text-[#e9262a]" />;
      case "TrendingUp": return <TrendingUp className="w-5 h-5 text-[#e9262a]" />;
      case "Sparkles": return <Sparkles className="w-5 h-5 text-[#e9262a]" />;
      default: return <Layers className="w-5 h-5 text-[#e9262a]" />;
    }
  };

  return (
    <motion.div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={() => setCurrentTab("projects", "filter=" + encodeURIComponent(item.id))}
      initial={{ opacity: 0, y: 120, rotateX: 25, rotateY: -12, scale: 0.9 }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0, rotateY: 0, scale: 1 }}
      viewport={{ once: true, margin: "-10% 0px" }}
      transition={{ 
        duration: 0.9, 
        ease: [0.16, 1, 0.3, 1], 
        delay: idx * 0.1 
      }}
      animate={{
        scale: isHovered ? 1.03 : 1,
      }}
      style={{
        perspective: 1200,
        transformStyle: "preserve-3d",
        rotate: rotation,
      }}
      className="bg-black/50 backdrop-blur-xl border border-white/[0.06] rounded-2xl p-6 hover:border-[#e9262a]/50 hover:shadow-[0_20px_50px_rgba(233,38,42,0.1)] transition-all duration-350 h-[320px] relative cursor-pointer group col-span-2"
    >
      <InnerCardContent 
        item={item} 
        idx={idx} 
        isHovered={isHovered} 
        getIcon={getCategoryIcon} 
      />
    </motion.div>
  );
}

function MobileCard({ 
  item, 
  idx, 
  isActive,
  setCurrentTab 
}: { 
  key?: React.Key;
  item: ServiceCategory;
  idx: number;
  isActive: boolean;
  setCurrentTab: (tab: string, urlParams?: string) => void;
}) {
  const getCategoryIcon = (iconName: string) => {
    switch (iconName) {
      case "Layers": return <Layers className="w-5 h-5 text-[#e9262a]" />;
      case "Monitor": return <Monitor className="w-5 h-5 text-[#e9262a]" />;
      case "Cpu": return <Cpu className="w-5 h-5 text-[#e9262a]" />;
      case "TrendingUp": return <TrendingUp className="w-5 h-5 text-[#e9262a]" />;
      case "Sparkles": return <Sparkles className="w-5 h-5 text-[#e9262a]" />;
      default: return <Layers className="w-5 h-5 text-[#e9262a]" />;
    }
  };

  return (
    <div
      onClick={() => setCurrentTab("projects", "filter=" + encodeURIComponent(item.id))}
      className={`snap-center shrink-0 w-[285px] border rounded-2xl p-6 flex flex-col justify-between h-[330px] text-left transition-all duration-300 cursor-pointer relative group ${
        isActive 
          ? "border-[#e9262a]/50 bg-black shadow-[0_20px_50px_rgba(233,38,42,0.08)]" 
          : "border-zinc-800 bg-[#0A0A0A]/95 hover:border-[#e9262a]/40"
      }`}
    >
      <InnerCardContent 
        item={item} 
        idx={idx} 
        isHovered={isActive} 
        isActive={isActive}
        getIcon={getCategoryIcon} 
      />
    </div>
  );
}

// ==========================================================================
// CONCEPT 2: GLOBAL CHRONOS & ORBITAL WAVE SYNCHRONIZER
// ==========================================================================

const CITIES_TIMEZONES = [
  {
    id: "mumbai",
    name: "Mumbai",
    region: "HQ",
    offset: 5.5,
    coords: "19.07° N, 72.87° E",
    projects: "7 Active Projects",
    status: "creative layout styling",
    latency: "Immediate",
    workload: 85,
    hue: "from-[#e9262a] to-red-500",
    radius: 40
  },
  {
    id: "london",
    name: "London",
    region: "Partners",
    offset: 1,
    coords: "51.50° N, 0.12° W",
    projects: "4 Design Systems",
    status: "curating strategy deck",
    latency: "Excellent",
    workload: 60,
    hue: "from-zinc-400 to-zinc-600",
    radius: 65
  },
  {
    id: "tokyo",
    name: "Tokyo",
    region: "Design Studio",
    offset: 9,
    coords: "35.67° N, 139.65° E",
    projects: "3 Live Installations",
    status: "creative direction aligning",
    latency: "Active",
    workload: 45,
    hue: "from-[#e9262a] to-zinc-400",
    radius: 80
  },
  {
    id: "newyork",
    name: "New York",
    region: "Creative Core",
    offset: -4,
    coords: "40.71° N, 74.00° W",
    projects: "5 Campaign Systems",
    status: "arranging design portfolios",
    latency: "Responsive",
    workload: 75,
    hue: "from-white to-zinc-500",
    radius: 95
  }
];

const getCityTime = (offset: number) => {
  const d = new Date();
  const utc = d.getTime() + d.getTimezoneOffset() * 60000;
  return new Date(utc + 3600000 * offset);
};

const formatTime = (date: Date) => {
  return date.toLocaleTimeString("en-US", {
    hour12: false,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit"
  });
};

const OrbitalRadarWave = ({
  density,
  sweepRate,
  activeCityId,
  setActiveCityId,
  cursorX,
  cursorY
}: {
  density: number;
  sweepRate: number;
  activeCityId: string;
  setActiveCityId: (id: string) => void;
  cursorX: number;
  cursorY: number;
}) => {
  const [sweepAngle, setSweepAngle] = useState(0);
  const [ticker, setTicker] = useState(0);

  useEffect(() => {
    let animId: number;
    let lastTime = performance.now();
    const tick = () => {
      const now = performance.now();
      const delta = (now - lastTime) / 1000;
      lastTime = now;
      setSweepAngle(prev => (prev + delta * 45 * sweepRate) % 360);
      setTicker(t => t + delta);
      animId = requestAnimationFrame(tick);
    };
    animId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animId);
  }, [sweepRate]);

  const cx = 110;
  const cy = 110;

  const sweepRad = (sweepAngle * Math.PI) / 180;
  
  const dx = cursorX - cx;
  const dy = cursorY - cy;
  const dist = Math.sqrt(dx * dx + dy * dy);
  
  let targetEndX = cx + 90 * Math.cos(sweepRad);
  let targetEndY = cy + 90 * Math.sin(sweepRad);
  
  if (dist < 120 && dist > 10) {
    const attraction = (1 - dist / 120) * 15;
    targetEndX += (dx / dist) * attraction;
    targetEndY += (dy / dist) * attraction;
  }

  return (
    <div className="relative w-full h-[220px] bg-black/40 border border-zinc-900 rounded-xl overflow-hidden flex items-center justify-center">
      <div className="absolute top-2 left-3 font-mono text-[6.5px] text-zinc-500 uppercase flex items-center gap-1.5 pointer-events-none select-none">
        <span className="w-1.5 h-1.5 bg-[#e9262a] rounded-full animate-ping" />
        <span>CHRONO_ORBITAL_PLANE: ACTIVE // LIVE_UTC</span>
      </div>

      <svg className="w-[220px] h-[220px] relative z-10 overflow-visible" viewBox="0 0 220 220">
        {Array.from({ length: Math.round(density) }).map((_, idx) => {
          const radius = 35 + idx * 18;
          return (
            <circle
              key={idx}
              cx={cx}
              cy={cy}
              r={radius}
              fill="none"
              stroke="rgba(233, 38, 42,0.12)"
              strokeWidth="0.8"
              strokeDasharray={idx % 2 === 1 ? "4,4" : "none"}
            />
          );
        })}

        <line x1={cx - 100} y1={cy} x2={cx + 100} y2={cy} stroke="rgba(255,255,255,0.05)" strokeWidth="0.5" />
        <line x1={cx} y1={cy - 100} x2={cx} y2={cy + 100} stroke="rgba(255,255,255,0.05)" strokeWidth="0.5" />

        <line
          x1={cx}
          y1={cy}
          x2={targetEndX}
          y2={targetEndY}
          stroke="url(#sweepGradient)"
          strokeWidth="1.5"
          strokeLinecap="round"
        />

        <circle cx={cx} cy={cy} r="4.5" className="fill-[#e9262a]" stroke="white" strokeWidth="1" />
        <circle cx={cx} cy={cy} r="10" fill="none" stroke="#e9262a" strokeWidth="0.5" className="animate-pulse" />

        {CITIES_TIMEZONES.map((city, cIdx) => {
          const cityOrbitAngle = (cIdx * 90 + ticker * 8) * Math.PI / 180;
          const px = cx + city.radius * Math.cos(cityOrbitAngle);
          const py = cy + city.radius * Math.sin(cityOrbitAngle);
          const isActive = activeCityId === city.id;

          return (
            <g 
              key={city.id} 
              onClick={(e) => {
                e.stopPropagation();
                setActiveCityId(city.id);
              }}
              className="cursor-pointer group"
            >
              {isActive && (
                <circle
                  cx={px}
                  cy={py}
                  r={10}
                  fill="none"
                  stroke="#e9262a"
                  strokeWidth="0.5"
                  className="animate-ping"
                />
              )}
              <circle
                cx={px}
                cy={py}
                r={14}
                fill="none"
                className="stroke-transparent group-hover:stroke-zinc-800/20"
                strokeWidth="0.5"
              />
              
              <circle
                cx={px}
                cy={py}
                r={isActive ? 4 : 3}
                className={`transition-all duration-300 ${
                  isActive ? "fill-[#e9262a]" : "fill-zinc-500 group-hover:fill-zinc-300"
                }`}
                stroke="black"
                strokeWidth="1"
              />
              
              <text
                x={px + 6}
                y={py + 3}
                className="fill-zinc-500 group-hover:fill-zinc-300 text-[6.5px] font-mono select-none"
                textAnchor="start"
              >
                {city.name.substring(0, 3).toUpperCase()}
              </text>
            </g>
          );
        })}

        <defs>
          <linearGradient id="sweepGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#e9262a" stopOpacity="0.95" />
            <stop offset="60%" stopColor="#e9262a" stopOpacity="0.45" />
            <stop offset="100%" stopColor="rgba(233, 38, 42, 0)" stopOpacity="0" />
          </linearGradient>
        </defs>
      </svg>

      <div className="absolute bottom-2.5 right-3 font-mono text-[7px] text-zinc-500 uppercase pointer-events-none select-none">
        GLOBAL // 1.0Hz SYNC
      </div>
    </div>
  );
};

interface HeroChronosWidgetProps {
  setCurrentTab: (tab: string, urlParams?: string) => void;
  mouseX: any;
  mouseY: any;
}

const HeroChronosWidget: React.FC<HeroChronosWidgetProps> = ({ setCurrentTab, mouseX, mouseY }) => {
  const [activeTab, setActiveTab] = useState<"chronos" | "services">("chronos");
  const [activeCityId, setActiveCityId] = useState<string>("mumbai");
  const [density, setDensity] = useState(4);
  const [sweepRate, setSweepRate] = useState(1.4);
  const [timeState, setTimeState] = useState<Record<string, string>>({});

  const [cursorX, setCursorX] = useState(110);
  const [cursorY, setCursorY] = useState(110);

  useEffect(() => {
    const unsubX = mouseX.on("change", (latest: number) => {
      setCursorX(110 + (latest / 4));
    });
    const unsubY = mouseY.on("change", (latest: number) => {
      setCursorY(110 + (latest / 4));
    });
    return () => {
      unsubX();
      unsubY();
    };
  }, [mouseX, mouseY]);

  useEffect(() => {
    const updateClocks = () => {
      const times: Record<string, string> = {};
      CITIES_TIMEZONES.forEach(city => {
        times[city.id] = formatTime(getCityTime(city.offset));
      });
      setTimeState(times);
    };

    updateClocks();
    const interval = setInterval(updateClocks, 1000);
    return () => clearInterval(interval);
  }, []);

  const activeCity = CITIES_TIMEZONES.find(c => c.id === activeCityId) || CITIES_TIMEZONES[0];

  return (
    <div className="w-full max-w-[400px] bg-[#050505] text-white rounded-2xl p-5 md:p-6 shadow-2xl relative overflow-hidden border border-zinc-900 group/card">
      <div className="absolute top-0 left-0 right-0 h-[2.5px] bg-[#e9262a]" />

      <div className="flex items-center justify-between mb-4 pb-3 border-b border-zinc-900">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setActiveTab("chronos")}
            className={`font-mono text-[9px] tracking-widest uppercase py-1 px-2.5 rounded transition-all duration-200 ${
              activeTab === "chronos"
                ? "bg-[#e9262a] text-white"
                : "bg-transparent text-zinc-500 hover:text-white"
            }`}
          >
            Studio Chronos
          </button>
          <button
            onClick={() => setActiveTab("services")}
            className={`font-mono text-[9px] tracking-widest uppercase py-1 px-2.5 rounded transition-all duration-200 ${
              activeTab === "services"
                ? "bg-[#e9262a] text-white"
                : "bg-transparent text-zinc-500 hover:text-white"
            }`}
          >
            Active Nodes
          </button>
        </div>
        <span className="font-mono text-[8px] text-zinc-600 font-bold tracking-widest uppercase shrink-0">
          CONVERSE_V_039
        </span>
      </div>

      <AnimatePresence mode="wait">
        {activeTab === "chronos" ? (
          <motion.div
            key="chronos-panel"
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            transition={{ duration: 0.2 }}
            className="space-y-4 text-left"
          >
            {/* Live Interactive Orbit Sweeper */}
            <OrbitalRadarWave
              density={density}
              sweepRate={sweepRate}
              activeCityId={activeCityId}
              setActiveCityId={setActiveCityId}
              cursorX={cursorX}
              cursorY={cursorY}
            />

            {/* Quick Timezone Tabs */}
            <div className="grid grid-cols-4 gap-1 pt-1.5">
              {CITIES_TIMEZONES.map(city => {
                const isActive = activeCityId === city.id;
                return (
                  <button
                    key={city.id}
                    onClick={() => setActiveCityId(city.id)}
                    className={`py-1.5 rounded font-mono text-[7px] font-black uppercase text-center transition-all ${
                      isActive
                        ? "bg-[#e9262a] text-white font-extrabold shadow-md shadow-red-950/25"
                        : "bg-zinc-950/60 text-zinc-500 border border-zinc-900/40 hover:border-zinc-800 hover:text-zinc-300"
                    }`}
                  >
                    {city.name}
                  </button>
                );
              })}
            </div>

            {/* Active timezone data detail panel */}
            <div className="bg-zinc-950 p-3 rounded-lg border border-zinc-900 space-y-2.5">
              <div className="flex justify-between items-center pb-1.5 border-b border-zinc-900">
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 bg-[#e9262a] rounded-full animate-pulse" />
                  <span className="font-sans text-xs font-bold text-white uppercase">{activeCity.name}</span>
                  <span className="font-mono text-[7px] text-zinc-500">[{activeCity.region}]</span>
                </div>
                <span className="font-mono text-[11px] font-black tracking-widest text-[#e9262a]">
                  {timeState[activeCity.id] || "00:00:00"}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 font-mono text-[8px] text-zinc-500 leading-normal">
                <div>COORDINATES: <span className="text-zinc-300 block">{activeCity.coords}</span></div>
                <div>PROJECT LOAD: <span className="text-zinc-300 block">{activeCity.projects}</span></div>
                <div>CREATIVE ACCORD: <span className="text-emerald-400 block font-bold">{activeCity.latency}</span></div>
                <div>CURRENT STATUS: <span className="text-zinc-300 block italic">{activeCity.status}</span></div>
              </div>

              {/* Slider 1: Concentric Density */}
              <div className="space-y-1 pt-1.5 border-t border-zinc-900">
                <div className="flex justify-between font-mono text-[8px] text-zinc-500">
                  <span>ORBIT_RENDERING_DENSITY:</span>
                  <span className="text-[#e9262a]">{Math.round(density)} CONCENTRIC</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="5"
                  step="1"
                  value={density}
                  onChange={e => setDensity(parseInt(e.target.value))}
                  className="w-full h-1 bg-zinc-900 rounded appearance-none cursor-pointer accent-[#e9262a]"
                />
              </div>

              {/* Slider 2: Sweep Acceleration rate */}
              <div className="space-y-1">
                <div className="flex justify-between font-mono text-[8px] text-zinc-500">
                  <span>SWEEP_ACCELERATION_RATE:</span>
                  <span className="text-[#e9262a]">{sweepRate.toFixed(1)}x</span>
                </div>
                <input
                  type="range"
                  min="0.2"
                  max="3"
                  step="0.1"
                  value={sweepRate}
                  onChange={e => setSweepRate(parseFloat(e.target.value))}
                  className="w-full h-1 bg-zinc-900 rounded appearance-none cursor-pointer accent-[#e9262a]"
                />
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="services-panel"
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            transition={{ duration: 0.2 }}
            className="flex flex-col text-left space-y-1.5"
          >
            {[
                { title: "Brand Strategy & Identity", tab: "projects" },
                { title: "Product Design & UI/UX", tab: "projects" },
                { title: "Digital Platform Curation", tab: "projects" },
                { title: "Cinematic Motion Systems", tab: "projects" },
                { title: "Motion Graphics & Video Editing", tab: "projects" },
            ].map((serv, index) => (
              <div
                key={index}
                onClick={() => setCurrentTab(serv.tab)}
                className="group/item flex items-center justify-between py-3 border-t border-zinc-900 hover:border-[#e9262a] transition-colors cursor-pointer duration-300"
              >
                <div className="flex items-center gap-2">
                  <span className="text-[7.5px] font-mono text-[#e9262a]">0{index + 1}</span>
                  <span className="font-sans text-xs font-semibold text-zinc-300 group-hover/item:text-white transition-colors duration-200">
                    {serv.title}
                  </span>
                </div>
                <ArrowUpRight className="w-4 h-4 text-zinc-600 group-hover/item:text-[#e9262a] transition-colors" />
              </div>
            ))}
            <div className="pt-2">
              <span className="text-[7px] font-mono text-zinc-600 tracking-wider block uppercase text-center mt-1">
                CLICK ANY NODE TO DISCOVER STUDIO EXPERTISE
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

interface ClientBrand {
  name: string;
  industry: string;
  color: string;
  svg: React.ReactNode;
}

const CLIENT_BRANDS: ClientBrand[] = [
  {
    name: "AETHERIS",
    industry: "SPATIAL COMPUTING",
    color: "#38bdf8", // Sky blue
    svg: (
      <svg className="w-10 h-10" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 2L2 12l2 2 8-8 8 8 2-2L12 2z" fill="currentColor" />
        <path d="M12 10L6 16l2 2 4-4 4 4 2-2-6-6z" fill="currentColor" opacity="0.6" />
        <path d="M12 18L10 20l2 2 2-2-2-2z" fill="currentColor" opacity="0.3" />
      </svg>
    )
  },
  {
    name: "KRONOS",
    industry: "TEMPORAL HOROLOGY",
    color: "#fbbf24", // Amber gold
    svg: (
      <svg className="w-10 h-10" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 3" />
        <circle cx="12" cy="12" r="6" stroke="currentColor" strokeWidth="1" />
        <line x1="12" y1="12" x2="12" y2="7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="12" y1="12" x2="15" y2="12" stroke="currentColor" strokeWidth="1" strokeLinecap="round" opacity="0.7" />
      </svg>
    )
  },
  {
    name: "VERIDIAN",
    industry: "SYNTHETIC BIOLOGY",
    color: "#34d399", // Emerald green
    svg: (
      <svg className="w-10 h-10" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M4 12c0-4.41 3.59-8 8-8s8 3.59 8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M8 12c0-2.21 1.79-4 4-4s4 1.79 4 4" stroke="currentColor" strokeWidth="1" strokeLinecap="round" opacity="0.6" />
        <path d="M12 16a4 4 0 01-4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="12" cy="12" r="2.5" fill="currentColor" />
      </svg>
    )
  },
  {
    name: "VALKYRIE",
    industry: "AEROSPACE DESIGN",
    color: "#ef4444", // Crimson Red
    svg: (
      <svg className="w-10 h-10" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 3l9 4-9 14L3 7l9-4z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M12 3v18" stroke="currentColor" strokeWidth="1" strokeDasharray="2 2" />
        <path d="M7 9l5 2 5-2" stroke="currentColor" strokeWidth="1" />
      </svg>
    )
  },
  {
    name: "HALCYON",
    industry: "SPATIAL ARCHITECTURE",
    color: "#a78bfa", // Purple/violet
    svg: (
      <svg className="w-10 h-10" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="4" y="4" width="16" height="16" rx="2" stroke="currentColor" strokeWidth="1.5" />
        <line x1="4" y1="12" x2="20" y2="12" stroke="currentColor" strokeWidth="1" />
        <line x1="12" y1="4" x2="12" y2="20" stroke="currentColor" strokeWidth="1" />
        <circle cx="12" cy="12" r="3" fill="currentColor" opacity="0.8" />
      </svg>
    )
  },
  {
    name: "NOVA DEFI",
    industry: "FINANCIAL ALCHEMY",
    color: "#f472b6", // Pink
    svg: (
      <svg className="w-10 h-10" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 2l10 5.77v11.54L12 22 2 16.31V4.77L12 2z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M12 2v20" stroke="currentColor" strokeWidth="0.75" />
        <path d="M22 7.77L2 16.31" stroke="currentColor" strokeWidth="0.75" />
        <path d="M2 7.77l22 8.54" stroke="currentColor" strokeWidth="0.75" />
      </svg>
    )
  },
  {
    name: "SYLLABLE",
    industry: "COGNITIVE SYNAPSE",
    color: "#60a5fa", // Indigo blue
    svg: (
      <svg className="w-10 h-10" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="6" cy="12" r="3" fill="currentColor" />
        <circle cx="18" cy="12" r="3" fill="currentColor" />
        <path d="M6 12h12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <path d="M12 6v12" stroke="currentColor" strokeWidth="1" strokeDasharray="2 2" />
      </svg>
    )
  },
  {
    name: "ORBITAL",
    industry: "LASER REFRACTION",
    color: "#2dd4bf", // Teal
    svg: (
      <svg className="w-10 h-10" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <polygon points="12,3 22,21 2,21" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        <circle cx="12" cy="13" r="2" fill="currentColor" />
        <line x1="12" y1="13" x2="6" y2="18" stroke="currentColor" strokeWidth="1" />
        <line x1="12" y1="13" x2="18" y2="18" stroke="currentColor" strokeWidth="1" />
        <line x1="12" y1="13" x2="12" y2="3" stroke="currentColor" strokeWidth="1" />
      </svg>
    )
  }
];

interface ThreeDScrollCharProps {
  key?: any;
  char: string;
  charIndex: number;
  scrollYProgress: any;
}

function ThreeDScrollChar({ char, charIndex, scrollYProgress }: ThreeDScrollCharProps) {
  // Deterministic 3D offset variables based on index (no re-render random shifts)
  const xOffset = ((charIndex * 31) % 240) - 120; 
  const yOffset = ((charIndex * 43) % 180) - 90;  
  const zOffset = -220 - ((charIndex * 59) % 280); 
  const startRotateX = ((charIndex * 67) % 120) - 60; 
  const startRotateY = ((charIndex * 79) % 180) - 90; 

  const springConfig = { damping: 28, stiffness: 75, mass: 0.85 };

  // Scroll mapping paths (assemble -> lock in middle -> scatter out)
  const x = useSpring(useTransform(scrollYProgress, [0, 0.42, 0.58, 1], [xOffset, 0, 0, xOffset * 1.35]), springConfig);
  const y = useSpring(useTransform(scrollYProgress, [0, 0.42, 0.58, 1], [yOffset, 0, 0, yOffset * 1.35]), springConfig);
  const z = useSpring(useTransform(scrollYProgress, [0, 0.42, 0.58, 1], [zOffset, 0, 0, zOffset * 1.35]), springConfig);
  const rotateX = useSpring(useTransform(scrollYProgress, [0, 0.42, 0.58, 1], [startRotateX, 0, 0, -startRotateX * 1.5]), springConfig);
  const rotateY = useSpring(useTransform(scrollYProgress, [0, 0.42, 0.58, 1], [startRotateY, 0, 0, -startRotateY * 1.5]), springConfig);
  const opacity = useSpring(useTransform(scrollYProgress, [0, 0.32, 0.68, 1], [0, 1, 1, 0]), springConfig);

  return (
    <motion.span
      className="inline-block origin-center cursor-pointer text-white will-change-transform font-black"
      style={{ 
        transformStyle: "preserve-3d",
        x,
        y,
        z,
        rotateX,
        rotateY,
        opacity
      }}
      whileHover={{ 
        rotateY: 360,
        scale: 1.3,
        z: 80,
        color: "#e9262a",
        textShadow: "0 0 25px rgba(233,38,42,0.95)"
      }}
      transition={{
        type: "spring",
        stiffness: 150,
        damping: 10
      }}
    >
      {char}
    </motion.span>
  );
}

// Interface Props
interface HomeViewProps {
  projects: Project[];
  services: ServiceCategory[];
  stats: any[];
  process: ProcessStep[];
  testimonials: Testimonial[];
  setSelectedProject: (project: Project | null) => void;
  setCurrentTab: (tab: string, urlParams?: string) => void;
  brandingImg: string;
  uiuxImg: string;
  motionImg: string;
  language?: "EN" | "HI";
  isLoaderDone?: boolean;
  isPortalStarted?: boolean;
}

export default function HomeView({
  projects,
  services,
  stats,
  process,
  testimonials,
  setSelectedProject,
  setCurrentTab,
  brandingImg,
  uiuxImg,
  motionImg,
  language = "EN",
  isLoaderDone = false,
  isPortalStarted = false
}: HomeViewProps) {

  const containerRef = useRef<HTMLDivElement>(null);
  const heroSectionRef = useRef<HTMLElement>(null);
  const heroMouseRef = useRef({ x: 0, y: 0, active: false });
  const servicesScrollRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  const boldIdeasReveal = useTextReveal(
    language === "HI" ? "जहाँ साहसिक विचार" : "Where bold ideas", 
    { triggerOnScroll: false }
  );
  const findIdentityReveal = useTextReveal(
    language === "HI" ? "अपनी पहचान पाते हैं।" : "find their identity.", 
    { startIndex: 3, triggerOnScroll: false }
  );

  // Render function to dynamically build staggered characters with individual gentle kinetic floating animations
  const renderInteractiveText = (text: string, startIdxOffset = 0, isForeground = false) => {
    return text.split("").map((char, index) => {
      if (char === " ") {
        return <span key={index} className="inline-block">&nbsp;</span>;
      }
      const totalIndex = startIdxOffset + index;
      const isPeriod = char === ".";
      const isBlueReveal = isForeground && !isPeriod;
      
      return (
        <motion.span
          key={index}
          className={`inline-block origin-center select-none ${isPeriod ? (isForeground ? 'text-[#e9262a] drop-shadow-[0_0_12px_rgba(233,38,42,0.85)] font-black' : 'text-[#e9262a]/15') : ''}`}
          initial={{ 
            opacity: 0, 
            y: 15, 
            rotate: -3, 
            color: isBlueReveal ? "#2563eb" : undefined,
            textShadow: isBlueReveal ? "0 0 15px rgba(37,99,235,0.9)" : undefined
          }}
          animate={{ 
            opacity: 1, 
            y: [0, -3.5, 0],
            rotate: [0, 1.2, -1.2, 0],
            color: isBlueReveal ? "#ffffff" : undefined,
            textShadow: isBlueReveal ? "0 0 0px rgba(0,0,0,0)" : undefined
          }}
          transition={{
            opacity: { duration: 0.8, delay: totalIndex * 0.03 + 0.4, ease: "easeOut" },
            color: isBlueReveal ? { duration: 0.9, delay: totalIndex * 0.02 + 1.2, ease: "easeOut" } : undefined,
            textShadow: isBlueReveal ? { duration: 0.9, delay: totalIndex * 0.02 + 1.2, ease: "easeOut" } : undefined,
            y: {
              repeat: Infinity,
              duration: 5.5 + (totalIndex % 3) * 0.5,
              ease: "easeInOut",
              delay: totalIndex * 0.08
            },
            rotate: {
              repeat: Infinity,
              duration: 7.5 + (totalIndex % 2) * 1.0,
              ease: "easeInOut",
              delay: totalIndex * 0.1
            },
            default: {
              duration: 0.6,
              delay: totalIndex * 0.03 + 0.4,
              ease: "easeOut"
            }
          }}
        >
          {char}
        </motion.span>
      );
    });
  };

  // Studio Architecture Background centerpiece parallax variables
  const bgX = useMotionValue(0);
  const bgY = useMotionValue(0);
  const bgSpringX = useSpring(bgX, { damping: 40, stiffness: 80 });
  const bgSpringY = useSpring(bgY, { damping: 40, stiffness: 80 });

  const handleSectionMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (typeof window !== "undefined" && window.matchMedia("(hover: none)").matches) return;
    const el = sectionRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const xPct = (e.clientX - rect.left) / rect.width - 0.5;
    const yPct = (e.clientY - rect.top) / rect.height - 0.5;
    bgX.set(xPct * 40); // 40px gentle movement
    bgY.set(yPct * 40);
  };

  // Track currently hovered project for the redesigned accordian layout
  const [hoveredProject, setHoveredProject] = useState<number | null>(null);

  // Motion values for Hero Perspective
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { damping: 45, stiffness: 120, mass: 1.0 };
  const textRotateX = useSpring(useTransform(mouseY, [-400, 400], [-8, 8]), springConfig);
  const textRotateY = useSpring(useTransform(mouseX, [-400, 400], [8, -8]), springConfig);
  const textTranslateX = useSpring(useTransform(mouseX, [-400, 400], [10, -10]), springConfig);
  const textTranslateY = useSpring(useTransform(mouseY, [-400, 400], [10, -10]), springConfig);

  const handleHeroMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (typeof window !== "undefined" && window.matchMedia("(hover: none)").matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    
    // Smooth dynamic tilt based on cursor offsets from center
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    mouseX.set(e.clientX - cx);
    mouseY.set(e.clientY - cy);

    heroMouseRef.current.x = e.clientX - rect.left;
    heroMouseRef.current.y = e.clientY - rect.top;
    heroMouseRef.current.active = true;
  };

  const handleHeroMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
    heroMouseRef.current.active = false;
  };

  // Motion values for CTA Perspective
  const ctaMouseX = useMotionValue(0);
  const ctaMouseY = useMotionValue(0);
  const ctaRotateX = useSpring(useTransform(ctaMouseY, [-300, 300], [12, -12]), springConfig);
  const ctaRotateY = useSpring(useTransform(ctaMouseX, [-300, 300], [-12, 12]), springConfig);

  const handleCtaMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (typeof window !== "undefined" && window.matchMedia("(hover: none)").matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    ctaMouseX.set(e.clientX - cx);
    ctaMouseY.set(e.clientY - cy);
  };

  const handleCtaMouseLeave = () => {
    ctaMouseX.set(0);
    ctaMouseY.set(0);
  };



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
          trigger: heading.closest("section"),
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
          trigger: heading.closest("section"),
          start: "top bottom-=10%",
          toggleActions: "play reverse play reverse",
        },
      }
    );

    return () => {
      lineAnim.kill();
      charsAnim.kill();
      if (lineAnim.scrollTrigger) lineAnim.scrollTrigger.kill();
      if (charsAnim.scrollTrigger) charsAnim.scrollTrigger.kill();
    };
  }, []);

  // States
  const [showreelOpen, setShowreelOpen] = useState(false);
  const [showreelSrc, setShowreelSrc] = useState<string>("https://youtu.be/-TqO6svV3hY?si=dt-RZpCt3QogsLu0");
  const [activeMobileCard, setActiveMobileCard] = useState(0);

  // Track active scrolled card in mobile carousel to enable static active highlights
  useEffect(() => {
    const el = servicesScrollRef.current;
    if (!el) return;

    const handleScroll = () => {
      const rect = el.getBoundingClientRect();
      const containerCenter = rect.left + rect.width / 2;

      const cards = Array.from(el.children);
      let closestIndex = 0;
      let minDistance = Infinity;

      cards.forEach((card, idx) => {
        const cardRect = card.getBoundingClientRect();
        const cardCenter = cardRect.left + cardRect.width / 2;
        const distance = Math.abs(cardCenter - containerCenter);
        if (distance < minDistance) {
          minDistance = distance;
          closestIndex = idx;
        }
      });

      setActiveMobileCard(closestIndex);
    };

    el.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll(); // Initial active card calculation on mount
    return () => el.removeEventListener("scroll", handleScroll);
  }, []);

  // Close showreel modal on ESC keypress
  useEffect(() => {
    if (!showreelOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setShowreelOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [showreelOpen]);

  // On-Load 3D Typography Entrance Animation (starts slowly 1 second after the loader reaches 100% complete)
  useEffect(() => {
    const heading = headingRef.current;
    if (!heading) return;

    const words = [...heading.querySelectorAll(".word")];
    if (words.length === 0) return;

    // Set perspective on the parent of the words to allow 3D rotations
    words.forEach(word => {
      if (word.parentNode) {
        gsap.set(word.parentNode, { perspective: 1000 });
      }
    });

    // Set initial scattered state (so it is hidden behind the loader doors)
    gsap.set(words, {
      'will-change': 'opacity, transform',
      z: () => gsap.utils.random(500, 950), // Random starting depth
      opacity: 0,
      xPercent: () => gsap.utils.random(-100, 100), // Random horizontal shift
      yPercent: () => gsap.utils.random(-10, 10), // Random vertical shift
      rotationX: () => gsap.utils.random(-90, 90) // Random X-axis rotation
    });

    // Only start the entrance animation if the loader is complete!
    if (!isPortalStarted) return;

    let anim: gsap.core.Tween | null = null;

    const startAnimation = () => {
      // Animate to assembled state slowly
      anim = gsap.to(words, {
        duration: 3.2,
        ease: 'expo.out',
        opacity: 1,
        rotationX: 0,
        rotationY: 0,
        xPercent: 0,
        yPercent: 0,
        z: 0,
        stagger: {
          each: 0.08, // Slower stagger
          from: "random" // Stagger from random order
        }
      });
    };

    // If loader was already complete previously (tab switching), start immediately.
    // Otherwise (initial loader completion), start 1 second after loader hits 100% (transitionState !== "loading").
    const isAlreadyLoaded = typeof window !== "undefined" && (window as any).THIRTY9_LOADER_DONE;
    const delayTime = isAlreadyLoaded ? 0 : 1000;

    const timeoutId = setTimeout(() => {
      startAnimation();
    }, delayTime);

    return () => {
      clearTimeout(timeoutId);
      if (anim) anim.kill();
    };
  }, [isPortalStarted, language]);

  // ScrollTrigger Exit Animation: Lock/pin on scroll with exit zoom animation, split by viewport
  useEffect(() => {
    if (!isLoaderDone) return;

    const hero = heroSectionRef.current;
    const heading = headingRef.current;
    if (!hero || !heading) return;

    const words = heading.querySelectorAll(".word");
    const mm = gsap.matchMedia();

    // Desktop/Tablet: Pin the section and zoom/fade heading words with pinSpacing: false for parallax slide-over
    mm.add("(min-width: 768px)", () => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: hero,
          start: "top top",
          end: "+=130%", // Pin for longer to allow ultra-smooth gradual exit zoom
          scrub: true,
          pin: true,
          pinSpacing: false, // Allows subsequent sections to slide over (parallax overlay)
          anticipatePin: 1,
        }
      });

      // Zoom and fade out heading words one by one smoothly over 75% of the scroll
      tl.to(words, {
        scale: 6.5,
        z: 350,
        yPercent: -150,
        rotationX: -15,
        opacity: 0,
        stagger: {
          amount: 0.35
        },
        duration: 0.45,
        ease: "power2.in"
      });

      // Keep pinned and empty for the remaining 25% of scroll while next section slides up
      tl.to({}, { duration: 0.25 });

      return () => {
        tl.kill();
      };
    });

    // Mobile: Pin the section but with a lower zoom scale and shorter trigger for fluid touch scroll
    mm.add("(max-width: 767px)", () => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: hero,
          start: "top top",
          end: "+=110%", // Extended pin for mobile touch screens to smooth momentum scrolls
          scrub: true,
          pin: true,
          pinSpacing: false, // Parallax slide-over on mobile too
          anticipatePin: 1,
        }
      });

      // Zoom and fade out heading words one by one smoothly over 75% of mobile scroll
      tl.to(words, {
        scale: 2.8,
        z: 150,
        yPercent: -100,
        rotationX: -10,
        opacity: 0,
        stagger: {
          amount: 0.35
        },
        duration: 0.45,
        ease: "power2.in"
      });

      tl.to({}, { duration: 0.25 });

      return () => {
        tl.kill();
      };
    });

    // Synchronously refresh ScrollTrigger
    ScrollTrigger.refresh();

    // Schedule a layout-settled refresh in requestAnimationFrame
    const rafId = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });

    return () => {
      cancelAnimationFrame(rafId);
      mm.revert();
    };
  }, [isLoaderDone]);

  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);

  // Mouse drag-to-scroll implementation for the 3D scroll services track
  useEffect(() => {
    const slider = servicesScrollRef.current;
    if (!slider) return;

    let isDown = false;
    let startX = 0;
    let scrollLeft = 0;

    const handleMouseDown = (e: MouseEvent) => {
      isDown = true;
      slider.classList.add("active");
      startX = e.pageX - slider.offsetLeft;
      scrollLeft = slider.scrollLeft;
    };

    const handleMouseLeave = () => {
      isDown = false;
      slider.classList.remove("active");
    };

    const handleMouseUp = () => {
      isDown = false;
      slider.classList.remove("active");
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (!isDown) return;
      e.preventDefault();
      const x = e.pageX - slider.offsetLeft;
      const walk = (x - startX) * 1.5; // multiplier
      slider.scrollLeft = scrollLeft - walk;
    };

    slider.addEventListener("mousedown", handleMouseDown);
    slider.addEventListener("mouseleave", handleMouseLeave);
    slider.addEventListener("mouseup", handleMouseUp);
    slider.addEventListener("mousemove", handleMouseMove);

    return () => {
      slider.removeEventListener("mousedown", handleMouseDown);
      slider.removeEventListener("mouseleave", handleMouseLeave);
      slider.removeEventListener("mouseup", handleMouseUp);
      slider.removeEventListener("mousemove", handleMouseMove);
    };
  }, []);

  useEffect(() => {
    if (!isAutoPlaying) return;
    const interval = setInterval(() => {
      setActiveStepIndex((prev) => (prev + 1) % (process.length || 5));
    }, 6000);
    return () => clearInterval(interval);
  }, [isAutoPlaying, process.length]);

  const handleVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setShowreelSrc(url);
      setShowreelOpen(true);
    }
  };

  // Maps a schematic component based on step index safely
  const renderSchematic = (index: number) => {
    switch (index) {
      case 0: return <DiscoverSchematic />;
      case 1: return <StrategySchematic />;
      case 2: return <DesignSchematic />;
      case 3: return <BuildSchematic />;
      case 4: return <LaunchSchematic />;
      case 5: return <ScaleSchematic />;
      default: return <DiscoverSchematic />;
    }
  };

  // Animation variants
  const heroContainerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1, 
      transition: { staggerChildren: 0.1, delayChildren: 0.15 } 
    }
  };

  const heroItemVariants = {
    hidden: { opacity: 0, y: 35 },
    visible: { 
      opacity: 1, 
      y: 0, 
      transition: { type: "spring", stiffness: 95, damping: 18 } 
    }
  };

  return (
    <div ref={containerRef} className="w-full relative z-10 bg-black text-zinc-300 overflow-x-hidden">
      
      {/* 1. HERO BANNER — EDITORIAL DESIGN COMPOSITION */}
        <section 
          ref={heroSectionRef}
          className="relative min-h-screen flex items-center justify-center pt-24 pb-16 px-6 overflow-hidden bg-black select-none z-0"
        >
        {/* Precision Layout Indicators (+) */}
        <div className="absolute top-12 left-12 font-mono text-[11px] text-zinc-800 pointer-events-none">+</div>
        <div className="absolute top-12 right-12 font-mono text-[11px] text-zinc-800 pointer-events-none">+</div>
        <div className="absolute bottom-12 left-12 font-mono text-[11px] text-zinc-800 pointer-events-none">+</div>
        <div className="absolute bottom-12 right-12 font-mono text-[11px] text-zinc-800 pointer-events-none">+</div>

        <div className="absolute bottom-16 left-[6%] hidden xl:block font-mono text-[8px] tracking-[0.25em] text-zinc-500 uppercase pointer-events-none z-20 space-y-1 text-left leading-normal">
          <p>MUMBAI STUDIO HQ // LAT 19.07</p>
          <p>CREATIVE EXCELLENCE EST. 2026</p>
        </div>

        {/* Cinematic Intelligent Architectural Environment (glowing monumental circle, symmetric staircases, reflective surfaces, atmospheric fog) */}
        <HeroVideoBackground />

        <div 
          className="max-w-6xl mx-auto w-full flex flex-col items-center justify-center text-center relative z-10 font-sans px-6 pt-6 pb-24"
        >
          {/* CENTER TEXT BLOCK */}
          
          {/* Headline and subhead layout with static editorial layout */}
          <div className="relative w-full max-w-6xl mx-auto group z-20 py-4 flex flex-col items-center">
            <div className="w-full flex flex-col items-center">
              <h1 
                ref={headingRef}
                className="text-4xl md:text-[68px] font-black tracking-tight text-white uppercase leading-[0.85] home-hero-headline text-center z-20 relative max-w-6xl mx-auto will-change-transform"
                style={{ perspective: 1000, transformStyle: "preserve-3d" }}
              >
                {language === "HI" ? (
                  <>
                    <span className="block">
                      {["जहाँ", "साहसिक", "विचार"].map((word, idx) => (
                        <span key={idx} className="word inline-block will-change-transform mr-[0.25em] last:mr-0">
                          {word}
                        </span>
                      ))}
                    </span>
                    <span className="block">
                      {["अपनी", "पहचान", "पाते", "हैं"].map((word, idx, arr) => (
                        <span key={idx} className="word inline-block will-change-transform mr-[0.25em] last:mr-0">
                          {word}
                          {idx === arr.length - 1 && (
                            <span className="text-[#e9262a] drop-shadow-[0_0_12px_rgba(233,38,42,0.85)] font-black">
                              ।
                            </span>
                          )}
                        </span>
                      ))}
                    </span>
                  </>
                ) : (
                  <>
                    <span className="block">
                      {["Where", "bold", "ideas"].map((word, idx) => (
                        <span key={idx} className="word inline-block will-change-transform mr-[0.25em] last:mr-0">
                          {word}
                        </span>
                      ))}
                    </span>
                    <span className="block">
                      {["find", "their", "identity"].map((word, idx, arr) => (
                        <span key={idx} className="word inline-block will-change-transform mr-[0.25em] last:mr-0">
                          {word}
                          {idx === arr.length - 1 && (
                            <span className="text-[#e9262a] drop-shadow-[0_0_12px_rgba(233,38,42,0.85)] font-black">
                              .
                            </span>
                          )}
                        </span>
                      ))}
                    </span>
                  </>
                )}
              </h1>
              
              <div 
                className="w-full max-w-lg sm:max-w-2xl mx-auto mt-7 overflow-hidden border-y border-white/[0.05] py-2.5 bg-black/40 backdrop-blur-[1px] select-none rounded-lg relative z-10 hero-ticker"
              >
                {/* Micro outer light side gradients for neat ticker fades */}
                <div className="absolute inset-y-0 left-0 w-12 bg-gradient-to-r from-black via-black/40 to-transparent z-10 pointer-events-none" />
                <div className="absolute inset-y-0 right-0 w-12 bg-gradient-to-l from-black via-black/40 to-transparent z-10 pointer-events-none" />
                
                <motion.div
                  animate={{ x: ["0%", "-50%"] }}
                  transition={{
                    ease: "linear",
                    duration: 25,
                    repeat: Infinity,
                  }}
                  className="flex items-center gap-6 whitespace-nowrap text-[10px] home-hero-subheadline tracking-[0.3em] text-[#e9262a] uppercase font-normal w-max"
                >
                   {[
                    "BRANDING", "SOCIAL MEDIA", "GRAPHIC DESIGN", "MOTION GRAPHICS/VIDEO EDITING", 
                    "UIxUX & WEB DEVELOPMENT", "CONTENT CREATION", "SEO/GEO", "PAID MEDIA", "EVENTS",
                    "BRANDING", "SOCIAL MEDIA", "GRAPHIC DESIGN", "MOTION GRAPHICS/VIDEO EDITING", 
                    "UIxUX & WEB DEVELOPMENT", "CONTENT CREATION", "SEO/GEO", "PAID MEDIA", "EVENTS"
                  ].map((item, idx) => (
                    <React.Fragment key={idx}>
                      <span>{item}</span>
                      <span className="text-zinc-600 font-light">&bull;</span>
                    </React.Fragment>
                  ))}
                </motion.div>
              </div>
            </div>
          </div>


          {/* Centered CTA Buttons */}
          <div 
            className="flex flex-wrap items-center justify-center gap-4 mt-8 px-4 relative z-25 pointer-events-auto hero-cta"
          >
            <Button
              id="hero-view-projects"
              onClick={() => setCurrentTab("projects")}
              className="bg-white text-black hover:bg-[#e9262a] hover:text-white border-transparent shadow-[0_12px_36px_rgba(255,255,255,0.08)] hover:shadow-[0_12px_36px_rgba(233,38,42,0.22)]"
            >
              EXPLORE OUR WORK
            </Button>
            
            <Button
              id="hero-view-showreel-cta"
              onClick={() => setShowreelOpen(true)}
              className="bg-black/60 backdrop-blur-sm border-white/[0.12] hover:border-[#e9262a] text-white hover:bg-[#e9262a]/10 shadow hover:shadow-[0_0_20px_rgba(233,38,42,0.25)]"
              icon={<Film className="w-3.5 h-3.5" />}
              iconPosition="left"
            >
              SHOWREEL 2026
            </Button>
          </div>

        </div>

        {/* Premium Scroll Indicator */}
        <div
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-3 cursor-pointer z-30 group opacity-90 hover:opacity-100 transition-opacity duration-300 hero-scroll-indicator"
          onClick={() => window.scrollBy({ top: window.innerHeight, behavior: "smooth" })}
        >
          {/* Label */}
          <span className="text-[9px] font-mono tracking-[0.4em] text-white/70 uppercase group-hover:text-[#e9262a] transition-colors duration-300">
            SCROLL
          </span>

          {/* Mouse scroll pill */}
          <div className="relative flex items-center justify-center">
            {/* Soft pulsing glow behind the mouse icon */}
            <div className="absolute w-12 h-12 bg-[#e9262a]/20 rounded-full blur-md animate-pulse-glow pointer-events-none z-[-1]" />

            {/* Rotating dashed ring */}
            <svg
              width="48" height="48" viewBox="0 0 48 48"
              className="absolute animate-spin-slow origin-center"
              style={{ transformOrigin: 'center' }}
            >
              <circle
                cx="24" cy="24" r="22"
                fill="none"
                stroke="#e9262a"
                strokeWidth="1.25"
                strokeDasharray="4 6"
                strokeLinecap="round"
                opacity="0.8"
                className="drop-shadow-[0_0_6px_rgba(233,38,42,0.65)]"
              />
            </svg>

            {/* Static outer ring with hover glow */}
            <div className="w-9 h-9 rounded-full border border-white/20 flex items-center justify-center group-hover:border-[#e9262a] group-hover:shadow-[0_0_15px_rgba(233,38,42,0.4)] transition-all duration-500">
              {/* Mouse body */}
              <div className="w-4 h-6 rounded-full border border-white/40 flex justify-center pt-1 group-hover:border-[#e9262a] transition-colors duration-300">
                {/* Animated scroll dot */}
                <div
                  className="w-[3px] h-[3px] rounded-full bg-[#e9262a] animate-scroll-wheel shadow-[0_0_4px_#e9262a]"
                />
              </div>
            </div>
          </div>

          {/* Glowing vertical line that expands on hover */}
          <div
            className="w-px h-6 bg-gradient-to-b from-[#e9262a] to-transparent opacity-80 group-hover:h-10 transition-all duration-300 shadow-[0_0_6px_#e9262a]"
          />
        </div>

      </section>
      {/* 2. VISIONARY MANIFESTO INTRODUCTION */}
      <div className="w-full bg-black relative z-10">
        <ParallaxZoom disableY={true}>
          <section className="pt-16 pb-8 md:pt-20 md:pb-10 max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-12 gap-10 items-center border-t border-white/[0.05] relative z-10">
            <Parallax speed={-1.5} className="md:col-span-8">
              <div className="text-left">
                <span className="text-[10px] font-mono tracking-[0.3em] text-[#e9262a] uppercase font-bold block mb-2">// STATEMENT OF CRITERION</span>
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-12% 0px" }}
                  transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                  className="text-left"
                >
                  <GlitchHeading text={"We don't loudly\npretend, we choose\nto silently convince."} className="text-3xl md:text-5xl font-bold tracking-tight text-white uppercase text-left" />
                </motion.div>
              </div>
            </Parallax>
            
            <Parallax speed={1.5} className="md:col-span-4 flex items-center md:justify-end">
              <div className="text-left md:text-right pt-4 md:pt-0">
                <button 
                  onClick={() => setCurrentTab("about")}
                  className="group font-mono text-[10px] tracking-widest text-zinc-200 hover:text-[#e9262a] font-bold uppercase inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  KNOW MORE ABOUT US <ChevronRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1.5 text-[#e9262a]" />
                </button>
              </div>
            </Parallax>
          </section>
        </ParallaxZoom>
      </div>



      {/* 3. STUDIO SERVICES ARCHITECTURE INTERACTIVE BLUEPRINT */}
      <ParallaxZoom disableY={true}>
        <section 
          ref={sectionRef}
          onMouseMove={handleSectionMouseMove}
          className="pt-12 pb-24 md:pt-16 md:pb-28 bg-[#050505] border-y border-zinc-900 px-6 relative z-10 overflow-hidden"
        >
        
        {/* Massive Centerpiece Watermark in background behind cards */}
        <div className="absolute inset-0 flex items-center justify-center select-none pointer-events-none z-0 overflow-hidden">
          <Parallax speed={-2.5} className="text-center">
            <h2 className="text-[12vw] sm:text-[14vw] font-black uppercase text-center leading-none tracking-tighter text-transparent bg-clip-text bg-gradient-to-b from-[#e9262a]/15 via-[#e9262a]/5 to-transparent pointer-events-none font-sans font-editorial-headline select-none">
              Studio Architecture
            </h2>
          </Parallax>
        </div>

        {/* Dynamic section header and metadata */}
        <div className="max-w-7xl mx-auto text-left mb-12 relative z-20">
          <span className="text-[9px] font-mono tracking-[0.25em] text-[#e9262a] uppercase font-bold block mb-2">
            // THIRTY9 CAPABILITY BLUEPRINTS // EST.2026
          </span>
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-12% 0px" }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="text-left"
          >
            <GlitchHeading text="Studio Architectures" className="text-2xl md:text-3xl font-extrabold tracking-tight text-white uppercase select-none" />
          </motion.div>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-12% 0px" }}
            transition={{ duration: 0.8, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="text-sm md:text-base text-zinc-400 font-light mt-2 max-w-xl"
          >
            Building an idea properly is where we come in.
          </motion.p>
        </div>

        {/* 1. DESKTOP LAYOUT: 5-Card Scattered Composition exactly like the reference */}
        <div className="hidden lg:block relative max-w-7xl mx-auto h-[740px] z-10">
          {services.map((item, idx) => {
            const cardPositions = [
              {
                desktopClass: "top-[4%] left-[4%] w-[295px]",
                rotation: -5,
                zIndex: 10,
              },
              {
                desktopClass: "top-[2%] right-[5%] w-[300px]",
                rotation: 6,
                zIndex: 20,
              },
              {
                desktopClass: "top-[26%] left-[36%] w-[340px]",
                rotation: -1,
                zIndex: 45, // Central front focus card
              },
              {
                desktopClass: "bottom-[5%] left-[8%] w-[295px]",
                rotation: 7,
                zIndex: 15,
              },
              {
                desktopClass: "bottom-[3%] right-[10%] w-[310px]",
                rotation: -7,
                zIndex: 25,
              }
            ];
            return (
              <DesktopScatterCard
                key={item.id}
                item={item}
                idx={idx}
                pos={cardPositions[idx] || cardPositions[0]}
                setCurrentTab={setCurrentTab}
              />
            );
          })}
        </div>

        {/* 2. TABLET LAYOUT: 3 Cards Top, 2 Cards Bottom */}
        <div className="hidden md:grid lg:hidden grid-cols-6 gap-8 relative z-10 max-w-5xl mx-auto px-4 py-8">
          {services.slice(0, 3).map((item, idx) => {
            const rotations = [-4, 3, -2];
            return (
              <TabletCard
                key={item.id}
                item={item}
                idx={idx}
                rotation={rotations[idx] || 0}
                setCurrentTab={setCurrentTab}
              />
            );
          })}
          
          <div className="col-span-6 flex justify-center gap-8 mt-4">
            {services.slice(3, 5).map((item, idx) => {
              const rotations = [4, -5];
              return (
                <div key={item.id} className="w-[45%]">
                  <TabletCard
                    item={item}
                    idx={idx + 3}
                    rotation={rotations[idx] || 0}
                    setCurrentTab={setCurrentTab}
                  />
                </div>
              );
            })}
          </div>
        </div>

        {/* 3. MOBILE LAYOUT: Horizontal stacked cards with swipe interaction */}
        <div className="block md:hidden relative z-10">
          <div 
            ref={servicesScrollRef}
            className="flex gap-6 overflow-x-auto pb-12 pt-4 px-4 snap-x snap-mandatory scrollbar-none relative active:cursor-grabbing cursor-grab"
            style={{
              perspective: "1200px",
              WebkitOverflowScrolling: "touch",
              scrollbarWidth: "none",
            }}
          >
            {services.map((item, idx) => (
              <MobileCard
                key={item.id}
                item={item}
                idx={idx}
                isActive={idx === activeMobileCard}
                setCurrentTab={setCurrentTab}
              />
            ))}
          </div>

          {/* Swipe indicator drag helper */}
          <div className="flex justify-center items-center gap-3 text-[9px] font-mono font-bold tracking-widest text-[#e9262a]/50 select-none">
            <span>◄ SWIPE OR DRAG METRIC COMPOSITION ►</span>
          </div>
        </div>
      </section>
      </ParallaxZoom>

      {/* 4. LUXURY ANNUAL REPORT METRICS */}
      <ParallaxZoom disableY={true}>
        <section className="py-24 bg-[#e9262a] text-white relative z-10 overflow-hidden">
        {/* Subtle geometry background textures */}
        <div className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.06)_1px,transparent_1px)] bg-[size:24px_24px] opacity-40 pointer-events-none" />
        <div className="absolute right-0 top-0 w-96 h-96 bg-black/10 rounded-full blur-[130px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center">
            {/* Left: text block */}
            <div className="text-left space-y-4">
              <span className="text-[10px] font-mono tracking-[0.25em] text-white uppercase font-black block bg-black/20 px-2 py-0.5 rounded w-max">// QUANTITATIVE PROOF</span>
              <motion.h3 
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-12% 0px" }}
                transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                className="text-2xl md:text-4xl font-extrabold tracking-tight text-white uppercase select-none leading-tight"
              >
                Built fresh, moving fast
              </motion.h3>
              <p className="text-white/90 text-sm leading-relaxed font-light max-w-md">
                We design for high emotional resonance but monitor our execution with severe numeric auditing. We deploy ultra–light assets, optimized code stacks, and responsive architectures.
              </p>
            </div>

            {/* Right: stats grid */}
            <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-8 sm:gap-y-10">
              {stats.map((stat, sIdx) => {
                const statDescription = stat.desc || stat.suffix || "";
                return (
                  <div
                    key={sIdx}
                    className={`relative flex flex-col gap-1 pl-4 border-l-2 ${
                      sIdx % 2 === 0 ? "border-white/30" : "border-white/15"
                    }`}
                  >
                    <AnimatedCounter
                      value={stat.value}
                      label={stat.label}
                      desc={statDescription}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
      </ParallaxZoom>

      {/* 6. TESTIMONIALS MANIFESTO */}
      <ParallaxZoom disableY={true}>
        <section className="py-24 bg-[#070707] border-t border-white/[0.05] px-6 relative z-10 leading-none overflow-hidden">
          <div className="max-w-4xl mx-auto text-center space-y-6 relative z-10">
            <span className="text-[10px] font-mono tracking-[0.25em] text-[#e9262a] uppercase font-bold block">EDITORIAL ACCREDITATION</span>
          
          <AnimatePresence mode="wait">
            <motion.div 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-4"
            >
              <span className="font-serif text-6xl text-[#e9262a]/15 mx-auto block text-center select-none h-12 leading-none">“</span>
              <p className="text-zinc-100 text-lg sm:text-2xl leading-relaxed text-serif-headline text-center max-w-2xl mx-auto">
                "We don't just create visuals. We create experiences people remember and stories they want to be part of."
              </p>
              <div className="font-mono text-[10px] uppercase tracking-[0.2em] font-bold text-zinc-400 pt-3">
                HARSH PANCHAL, FOUNDER, THIRTY9 STUDIO
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </section>
      </ParallaxZoom>



      {/* 8. STRONG CLOSING CTA */}
      <ParallaxZoom disableY={true}>
        <section 
          onMouseMove={handleCtaMouseMove}
          onMouseLeave={handleCtaMouseLeave}
          style={{ perspective: 1000 }}
          className="py-28 bg-[#000000] text-white border-t border-white/[0.05] px-6 text-center relative z-10 leading-none overflow-hidden"
        >
        {/* Subtle glowing red ambient backdrop core */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(233, 38, 42,0.08)_0%,transparent_60%)] pointer-events-none" />

        {/* Huge background drifting watermark behind CTA */}
        <div className="absolute inset-y-0 inset-x-0 flex items-center justify-center opacity-[0.02] pointer-events-none z-0 overflow-hidden">
          <Parallax speed={-2.5}>
            <span className="text-[22vw] font-black uppercase tracking-[0.1em] text-zinc-400 font-sans">THIRTY9</span>
          </Parallax>
        </div>
        
        <div className="space-y-8 max-w-3xl mx-auto relative z-10 text-center flex flex-col items-center">
          <span className="text-[10px] font-mono tracking-[0.3em] text-[#e9262a] uppercase font-bold block">// ESTABLISH CHANNELS</span>
          
          <motion.div 
            style={{ rotateX: ctaRotateX, rotateY: ctaRotateY, transformStyle: "preserve-3d" }}
            className="flex justify-center select-none"
          >
            <h2 
              ref={ctaHeadingRef}
              className="text-4xl md:text-7xl font-black tracking-tight text-white uppercase leading-none text-editorial-headline text-center flex flex-wrap justify-center gap-x-[0.22em] gap-y-2"
            >
              {"LET’S BUILD THE UNEXPECTED".split(" ").map((word, wIdx) => (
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
          <p className="text-zinc-400 text-sm md:text-base font-light leading-relaxed max-w-2xl mx-auto">
            If you are ready to depart from boilerplate solutions and establish a timeless, custom–pilled legacy design, connect directly with our creative team.
          </p>
          <div className="pt-4">
            <Button
              onClick={() => setCurrentTab("contact")}
              className="bg-[#e9262a] hover:bg-red-700 text-white border-transparent shadow-lg hover:shadow-xl"
            >
              INQUIRE WITH STUDIO
            </Button>
          </div>
        </div>
      </section>
      </ParallaxZoom>

      {/* VIDEO PREVIEW SHOWREEL MODAL */}
      {typeof document !== "undefined" && createPortal(
        <AnimatePresence>
          {showreelOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowreelOpen(false)}
              className="fixed inset-0 bg-black/95 z-[500] flex items-center justify-center p-4 md:p-8"
            >
              <div 
                onClick={(e) => e.stopPropagation()}
                className="relative w-full max-w-5xl h-[55vh] min-h-[320px] md:h-auto md:aspect-video bg-[#111111] rounded-2xl border border-zinc-800 overflow-hidden shadow-2xl flex flex-col justify-between"
              >
                
                {/* Header */}
                <div className="flex items-center justify-between p-4 bg-black border-b border-zinc-900 font-mono text-[10px] text-zinc-400">
                  <span>THIRTY9 STUDIO VISUAL ARCHIVE REFERENCE</span>
                  <button 
                    onClick={() => setShowreelOpen(false)}
                    className="px-3 py-1 bg-zinc-900 border border-zinc-800 text-white rounded hover:bg-zinc-800 cursor-pointer"
                  >
                    CLOSE [X]
                  </button>
                </div>

                {/* Video frame */}
                <div className="flex-1 bg-black flex items-center justify-center relative w-full h-full overflow-hidden">
                  {showreelSrc.includes("youtube.com") || showreelSrc.includes("youtu.be") ? (
                    <iframe
                      src={getYoutubeEmbedUrl(showreelSrc)}
                      title="Thirty9 Studio Showreel Video Preview"
                      frameBorder="0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      allowFullScreen
                      className="w-full h-full aspect-video"
                      style={{ border: "none" }}
                    />
                  ) : (
                    <video 
                      src={showreelSrc}
                      className="w-full h-full object-contain"
                      controls
                      loop
                      autoPlay
                      playsInline
                    />
                  )}
                </div>

                {/* Footer */}
                <div className="p-4 bg-black border-t border-zinc-900 flex justify-between items-center text-[9px] font-mono text-[#e9262a]">
                  <span>STREAM RATE: REALTIME // DYNAMIC RHYTHM</span>
                  <span className="text-zinc-500 font-normal">PRESS ESC TO CLOSE</span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}

    </div>
  );
}
