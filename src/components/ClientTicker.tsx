import React from "react";
import { motion } from "motion/react";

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
      <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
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
      <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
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
      <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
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
      <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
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
      <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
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
      <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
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
      <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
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
      <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <polygon points="12,3 22,21 2,21" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        <circle cx="12" cy="13" r="2" fill="currentColor" />
        <line x1="12" y1="13" x2="6" y2="18" stroke="currentColor" strokeWidth="1" />
        <line x1="12" y1="13" x2="18" y2="18" stroke="currentColor" strokeWidth="1" />
        <line x1="12" y1="13" x2="12" y2="3" stroke="currentColor" strokeWidth="1" />
      </svg>
    )
  }
];

// Duplicate the items so they can loop infinitely and seamlessly
const TICKER_ITEMS = [...CLIENT_BRANDS, ...CLIENT_BRANDS, ...CLIENT_BRANDS, ...CLIENT_BRANDS];

export default function ClientTicker() {
  return (
    <div className="w-full bg-[#050505] border-t border-b border-white/[0.04] py-8 relative overflow-hidden select-none z-10">
      {/* Subtle blueprint backdrop lines inside running strip */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.01)_1px,transparent_1px)] bg-[size:40px_100%] pointer-events-none" />
      
      {/* Absolute side fade filters for smooth exit gradients */}
      <div className="absolute left-0 top-0 bottom-0 w-16 md:w-32 bg-gradient-to-r from-black to-transparent z-20 pointer-events-none" />
      <div className="absolute right-0 top-0 bottom-0 w-16 md:w-32 bg-gradient-to-l from-black to-transparent z-20 pointer-events-none" />

      {/* Header index marker */}
      <div className="max-w-7xl mx-auto px-6 mb-4 flex items-center justify-between text-[8px] font-mono tracking-[0.3em] text-zinc-500 uppercase">
        <div className="flex items-center gap-1.5">
          <span className="w-1 h-1 bg-[#e9262a] rounded-full animate-ping" />
          <span>REAL-TIME COMPLIANCE LOGOS</span>
        </div>
        <span>TRUSTED ALLIANCES // ACTIVE CONNECTION MARQUEE</span>
      </div>

      <div className="flex overflow-hidden w-full relative">
        <motion.div
          className="flex gap-12 md:gap-20 items-center whitespace-nowrap min-w-max px-4"
          animate={{ x: [0, "-33.333%"] }}
          transition={{
            ease: "linear",
            duration: 25,
            repeat: Infinity,
          }}
        >
          {TICKER_ITEMS.map((client, index) => (
            <div
              key={`${client.name}-${index}`}
              className="group flex items-center gap-4 py-2 px-4 rounded-md cursor-crosshair transition-all duration-300 hover:bg-neutral-900/40 relative"
            >
              <div 
                className="text-zinc-650 group-hover:text-white transition-all duration-500 ease-in-out filter grayscale group-hover:grayscale-0 opacity-40 group-hover:opacity-100 flex items-center gap-3.5"
                style={{
                  '--client-hover-color': client.color
                } as React.CSSProperties}
              >
                {/* SVG Logo icon with its custom glow/hover color */}
                <div className="group-hover:text-[var(--client-hover-color)] transition-colors duration-500 transform group-hover:scale-105 ease-in-out">
                  {client.svg}
                </div>

                <div className="flex flex-col text-left">
                  <span className="text-[11px] font-mono tracking-[0.2em] font-extrabold text-zinc-400 group-hover:text-white transition-colors duration-300">
                    {client.name}
                  </span>
                  <span className="text-[7px] font-mono tracking-widest text-zinc-650 group-hover:text-zinc-400 transition-colors duration-500 uppercase">
                    {client.industry}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </motion.div>
      </div>
    </div>
  );
}
