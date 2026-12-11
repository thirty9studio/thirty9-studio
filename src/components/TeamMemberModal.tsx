import React, { useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { TeamMember } from "../types";
import { X, ArrowUpRight, Globe, Sparkles } from "lucide-react";
import { FaLinkedinIn, FaInstagram, FaFacebookF } from "react-icons/fa6";

interface TeamMemberModalProps {
  member: TeamMember | null;
  onClose: () => void;
}

const getSocialIcon = (platform: string) => {
  switch (platform.toLowerCase()) {
    case "linkedin":
      return <FaLinkedinIn className="w-4 h-4" />;
    case "instagram":
      return <FaInstagram className="w-4 h-4" />;
    case "facebook":
      return <FaFacebookF className="w-4 h-4" />;
    default:
      return <Globe className="w-4 h-4" />;
  }
};

const toSentenceCase = (str: string) => {
  return str || "";
};

export default function TeamMemberModal({ member, onClose }: TeamMemberModalProps) {
  // Prevent system page scroll when modal is open
  useEffect(() => {
    const lenis = (window as any).lenis;
    if (member) {
      document.body.style.overflow = "hidden";
      if (lenis) lenis.stop();
    } else {
      document.body.style.overflow = "unset";
      if (lenis) lenis.start();
    }
    return () => {
      document.body.style.overflow = "unset";
      if (lenis) lenis.start();
    };
  }, [member]);

  return (
    <AnimatePresence>
      {member && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 sm:p-6 md:p-10 select-none">
          {/* Overlay Backplate */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/85 backdrop-blur-xl cursor-zoom-out"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: "spring", stiffness: 150, damping: 20, mass: 0.9 }}
            className="relative w-full max-w-5xl bg-[#090909] border border-zinc-900 rounded-3xl overflow-hidden shadow-[0_30px_90px_rgba(233,38,42,0.15)] flex flex-col md:flex-row z-10 max-h-[90vh] md:max-h-[80vh]"
          >
            {/* Direct Close Button in right corner */}
            <button
              onClick={onClose}
              className="absolute top-5 right-5 z-50 p-2.5 rounded-full bg-zinc-950/80 border border-zinc-800 text-zinc-400 hover:text-white hover:border-[#e9262a] hover:bg-zinc-900 transition-all duration-300 backdrop-blur-md cursor-pointer group"
              aria-label="Close details"
              id="close-member-modal"
            >
              <X className="w-4 h-4 transition-transform group-hover:rotate-90" />
            </button>

            {/* Left Portion: Cinematic Large Portrait Image & Primary Tags */}
            <div className="relative w-full md:w-[42%] bg-zinc-950 flex-shrink-0 border-r border-zinc-900 overflow-hidden min-h-[250px] md:min-h-full">
              <img
                src={member.image}
                alt={member.name}
                title={member.name}
                referrerPolicy="no-referrer"
                loading="eager"
                className="w-full h-full object-cover grayscale opacity-[0.95] hover:opacity-100 transition-all duration-1000 scale-100 absolute inset-0 [backface-visibility:hidden] [transform:translateZ(0)]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#090909] via-transparent to-transparent md:bg-gradient-to-r md:from-transparent md:via-black/20 md:to-[#090909]" />
              
              {/* Bottom Label overlay for mobile layout */}
              <div className="absolute bottom-6 left-6 right-6 text-left space-y-1 block md:hidden">
                <span className="text-[9px] font-mono tracking-[0.2em] text-[#e9262a] uppercase font-bold">MASTERMIND PROFILE</span>
                <h3 className="text-2xl font-black text-white uppercase tracking-tight font-sans leading-none">{member.name}</h3>
                <p className="text-[10px] font-mono text-[#e9262a] tracking-wider font-semibold">{toSentenceCase(member.role)}</p>
              </div>
            </div>
 
            {/* Right Portion: Immersive Editorial & Project Statistics */}
            <div data-lenis-prevent className="flex-1 p-6 sm:p-10 md:p-12 text-left flex flex-col justify-between overflow-y-auto w-full">
              <div className="space-y-8 select-text">
                {/* Desktop Headline block */}
                <div className="hidden md:block space-y-2 border-b border-zinc-900 pb-6">
                  <div className="flex items-center gap-2 mb-1">
                    <Sparkles className="w-3 h-3 text-[#e9262a] animate-pulse" />
                    <span className="text-[9px] font-mono tracking-[0.25em] text-[#e9262a] uppercase font-bold">
                      MASTERMIND DIRECTORY INDEX
                    </span>
                  </div>
                  <h3 className="text-3xl sm:text-4xl font-extrabold text-white uppercase tracking-tight font-sans">
                    {member.name}
                  </h3>
                  <p className="text-xs font-mono text-zinc-500 tracking-widest uppercase">
                    Role &bull; <span className="text-white font-medium normal-case">{toSentenceCase(member.role)}</span>
                  </p>
                </div>

                {/* Editorial Detailed Biography Section */}
                <div className="space-y-3">
                  <span className="text-[10px] font-mono tracking-[0.2em] text-[#e9262a] uppercase font-bold block">
                    BIOGRAPHY // HISTORY
                  </span>
                  <p className="text-sm sm:text-base text-zinc-350 leading-relaxed font-light">
                    {member.detailedBio || member.bio}
                  </p>
                </div>

                {/* Core Expertise Badges */}
                <div className="space-y-3">
                  <span className="text-[10px] font-mono tracking-[0.2em] text-zinc-500 uppercase font-bold block">
                    CORE EXPERTISE ACCREDITATIONS
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {member.expertise.map((exp, idx) => (
                      <span
                        key={idx}
                        className="px-3 py-1.5 bg-zinc-950 border border-zinc-900 rounded-lg text-[10px] font-mono text-zinc-400 lowercase leading-none"
                      >
                        #{exp.toLowerCase().replace(/ /g, "-")}
                      </span>
                    ))}
                  </div>
                </div>

              </div>

              {/* Footer Row: Social handles and back trigger */}
              <div className="border-t border-zinc-900 pt-8 mt-10 flex flex-col sm:flex-row items-baseline sm:items-center justify-between gap-6">
                {/* Social Networks Link Row */}
                <div className="space-y-3 w-full sm:w-auto">
                  <span className="text-[8px] font-mono tracking-[0.2em] text-zinc-500 uppercase font-bold block">
                    VERIFIED SECURE NETWORKS
                  </span>
                  <div className="flex flex-wrap gap-2.5">
                    {member.socials
                      ?.filter((soc) => soc.platform.toLowerCase() === "linkedin")
                      .map((soc) => (
                        <a
                          key={soc.platform}
                          href={soc.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-zinc-950 border border-zinc-900 text-xs text-zinc-400 hover:text-white hover:border-[#e9262a] hover:bg-zinc-900 transition-all duration-300"
                        >
                          {getSocialIcon(soc.platform)}
                          <span className="font-mono text-[9px] uppercase tracking-wider font-semibold">
                            {soc.platform}
                          </span>
                          <ArrowUpRight className="w-3 h-3 text-zinc-650" />
                        </a>
                      ))}
                  </div>
                </div>

                <div className="font-mono text-[10px] text-zinc-500 self-end sm:self-center">
                  EST. 39STUDIO &bull; INDEX{member.id.substring(member.id.indexOf("-") + 1).toUpperCase()}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
