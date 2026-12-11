import React from "react";
import { motion } from "motion/react";
import { Scale, FileSignature, KeyRound, AlertTriangle } from "lucide-react";
import GlitchHeading from "../GlitchHeading";
import ScrollRevealHeading from "../ScrollRevealHeading";

export default function TermsOfServiceView() {
  return (
    <div className="max-w-4xl mx-auto px-6 py-28 text-left text-zinc-300 font-sans space-y-12 relative z-10">
      {/* Decorative Blur Background Element */}
      <div className="absolute -right-20 -top-20 w-72 h-72 bg-[#e9262a]/5 rounded-full blur-[80px] pointer-events-none" />

      <div className="space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-zinc-900 border border-zinc-800 rounded-full select-none text-[8.5px] font-mono tracking-widest text-[#e9262a] uppercase font-black">
          <Scale className="w-3.5 h-3.5 text-[#e9262a]" /> LEGAL FRAMEWORK
        </div>
        <GlitchHeading 
          text="Terms of Service" 
          as="h1" 
          className="text-4xl sm:text-5xl font-black text-white uppercase tracking-tight"
        />
        <p className="text-zinc-500 font-mono text-[10px] tracking-wider uppercase">
          LAST MODIFIED // JUNE 15, 2026
        </p>
      </div>

      <div className="border-t border-zinc-900 pt-10 space-y-8 leading-relaxed font-light text-sm sm:text-base">
        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <FileSignature className="w-4 h-4 shrink-0 text-[#e9262a]" />
            <ScrollRevealHeading as="h3" text="1. Project Engagements" className="text-lg font-bold text-white uppercase tracking-wider" />
          </div>
          <p>
            All custom creative campaigns, visual identity projects, design systems, and web application assets built by Thirty9 Studio are governed by specific client contract specifications. Final source files and intellectual property rights transfer only upon complete invoice settlement.
          </p>
        </section>

        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <KeyRound className="w-4 h-4 shrink-0 text-[#e9262a]" />
            <ScrollRevealHeading as="h3" text="2. Proprietary Assets" className="text-lg font-bold text-white uppercase tracking-wider" />
          </div>
          <p>
            This website, including its 3D graphics, customized layout configurations, particles, and branding elements, is the sole intellectual property of Thirty9 Studio. Unauthorized duplication, modification, or distribution of this site's design or underlying React code is strictly prohibited.
          </p>
        </section>

        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 text-[#e9262a]" />
            <ScrollRevealHeading as="h3" text="3. Liability Limits" className="text-lg font-bold text-white uppercase tracking-wider" />
          </div>
          <p>
            Thirty9 Studio provides design consultancy and technical development on an "as-is" basis. We optimize for speed, security, and scalability, but are not liable for direct, indirect, or incidental damages resulting from server downtime, marketing metrics shifts, or third-party platform alterations.
          </p>
        </section>
      </div>
    </div>
  );
}
