import React from "react";
import { motion } from "motion/react";
import { ShieldCheck, Eye, Lock, FileText } from "lucide-react";
import GlitchHeading from "../GlitchHeading";
import ScrollRevealHeading from "../ScrollRevealHeading";

export default function PrivacyPolicyView() {
  return (
    <div className="max-w-4xl mx-auto px-6 py-28 text-left text-zinc-300 font-sans space-y-12 relative z-10">
      {/* Decorative Blur Background Element */}
      <div className="absolute -left-20 -top-20 w-72 h-72 bg-[#e9262a]/5 rounded-full blur-[80px] pointer-events-none" />

      <div className="space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-zinc-900 border border-zinc-800 rounded-full select-none text-[8.5px] font-mono tracking-widest text-[#e9262a] uppercase font-black">
          <ShieldCheck className="w-3.5 h-3.5 text-[#e9262a]" /> PRIVACY PROTOCOLS
        </div>
        <GlitchHeading 
          text="Privacy Policy" 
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
            <Eye className="w-4 h-4 shrink-0 text-[#e9262a]" />
            <ScrollRevealHeading as="h3" text="1. Data Collection & Intake" className="text-lg font-bold text-white uppercase tracking-wider" />
          </div>
          <p>
            At Thirty9 Studio, we collect minimal personal information necessary to deliver exceptional branding, web design, and digital experiences. When you complete our onboarding forms or request a discovery call, we collect your name, company email address, phone number, and project goals.
          </p>
        </section>

        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 shrink-0 text-[#e9262a]" />
            <ScrollRevealHeading as="h3" text="2. Information Usage & Security" className="text-lg font-bold text-white uppercase tracking-wider" />
          </div>
          <p>
            Your information is stored on secure servers and used exclusively for communication, project onboarding, and service delivery. We do not sell, distribute, or license your contact details or project brief data to third parties. All client-agency collaboration files and specifications remain strictly confidential.
          </p>
        </section>

        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 shrink-0 text-[#e9262a]" />
            <ScrollRevealHeading as="h3" text="3. Cookies & Analytical Logs" className="text-lg font-bold text-white uppercase tracking-wider" />
          </div>
          <p>
            We use essential security cookies and anonymous performance metrics to optimize page loads and track user engagement. This website runs native optimization structures designed to minimize network request payloads, ensuring your IP coordinates and device specs are handled efficiently.
          </p>
        </section>
      </div>
    </div>
  );
}
