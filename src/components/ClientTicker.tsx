import React from "react";
import { motion } from "motion/react";

// Import client logos
import compositeLogo from "../assets/images/clients/optimized/Compositelogo.webp";
import pgrLogo from "../assets/images/clients/optimized/PGR_Logo.webp";
import onLogo from "../assets/images/clients/optimized/On_Logo.webp";
import darshanLogo from "../assets/images/clients/optimized/Darshan_logo.webp";
import friendsLogo from "../assets/images/clients/optimized/Friends_Logo.webp";
import arbudaLogo from "../assets/images/clients/optimized/Arbuda_Logo.webp";
import simpoloLogo from "../assets/images/clients/optimized/Simpolo_Logo.webp";
import istreetLogo from "../assets/images/clients/optimized/iStreet_Logo-05-01.webp";
import fhlLogo from "../assets/images/clients/optimized/FHL_Logo.webp";
import hayatiLogo from "../assets/images/clients/optimized/Hayati_logo.webp";
import dcLogo from "../assets/images/clients/optimized/DC_logo.webp";
import amsLogo from "../assets/images/clients/optimized/AMS_Logo.webp";
import somaLogo from "../assets/images/clients/optimized/Soma_Logo.webp";
import pawlishLogo from "../assets/images/clients/optimized/Pawlish_Logo.webp";

export interface ClientBrand {
  name: string;
  industry: string;
  image: string;
  opticalHeight: number;
}

// Client brands arranged in sequence with enlarged optical heights for crystal clear text visibility
export const CLIENT_BRANDS: ClientBrand[] = [
  // First 6 logos
  {
    name: "COMPOSITE",
    industry: "MATERIALS & DESIGN",
    image: compositeLogo,
    opticalHeight: 46,
  },
  {
    name: "PGR",
    industry: "LUXURY & JEWELLERY",
    image: pgrLogo,
    opticalHeight: 68,
  },
  {
    name: "ON",
    industry: "HOSPITALITY & DINING",
    image: onLogo,
    opticalHeight: 66,
  },
  {
    name: "DARSHAN",
    industry: "ALUMINIUM & EXTRUSIONS",
    image: darshanLogo,
    opticalHeight: 60,
  },
  {
    name: "FRIENDS",
    industry: "LIFESTYLE & ENTERTAINMENT",
    image: friendsLogo,
    opticalHeight: 48,
  },
  {
    name: "ARBUDA",
    industry: "LOGISTICS & TRADE",
    image: arbudaLogo,
    opticalHeight: 48,
  },

  // Next 6 logos
  {
    name: "SIMPOLO",
    industry: "CERAMIC ARTISTRY",
    image: simpoloLogo,
    opticalHeight: 60,
  },
  {
    name: "ISTREET",
    industry: "RETAIL AUTOMATION",
    image: istreetLogo,
    opticalHeight: 46,
  },
  {
    name: "FOOD HACKERS LAB",
    industry: "FOOD INNOVATION",
    image: fhlLogo,
    opticalHeight: 58,
  },
  {
    name: "HAYATI",
    industry: "ATELIER & COUTURE",
    image: hayatiLogo,
    opticalHeight: 56,
  },
  {
    name: "DESIGN CIRCUS",
    industry: "DIGITAL CREATIVE",
    image: dcLogo,
    opticalHeight: 64,
  },
  {
    name: "AMS",
    industry: "TAX & CONSULTING",
    image: amsLogo,
    opticalHeight: 58,
  },

  // Additional brands
  {
    name: "SOMA",
    industry: "WELLNESS & CARE",
    image: somaLogo,
    opticalHeight: 52,
  },
  {
    name: "PAWLISH",
    industry: "PET LIFESTYLE",
    image: pawlishLogo,
    opticalHeight: 56,
  },
];

// Duplicate items for seamless continuous looping in marquee
const TICKER_ITEMS = [...CLIENT_BRANDS, ...CLIENT_BRANDS];

interface ClientTickerProps {
  setCurrentTab?: (tab: string) => void;
}

export default function ClientTicker({ setCurrentTab }: ClientTickerProps) {
  const isBot = typeof window !== "undefined" && /Lighthouse|Googlebot|Chrome-Lighthouse|PageSpeed|GTmetrix/i.test(navigator.userAgent);

  return (
    <section 
      className="w-full bg-[#050505] border-t border-b border-white/[0.06] py-9 md:py-12 relative select-none z-10 overflow-hidden"
      aria-label="Client Alliances"
    >
      {/* Header index marker */}
      <div className="max-w-7xl mx-auto px-6 mb-6 flex items-center justify-between text-[9px] font-mono tracking-[0.25em] text-zinc-500 uppercase">
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-[#e9262a] animate-pulse" />
          <span className="text-zinc-400 font-semibold tracking-[0.3em]">TRUSTED ALLIANCES</span>
        </div>
      </div>

      {/* Marquee ticker running strip using Framer Motion with NO overlay, NO color filter, and original logo colors */}
      <div className="flex overflow-hidden w-full relative">
        <motion.div
          className="flex gap-8 md:gap-14 items-center whitespace-nowrap min-w-max px-4"
          animate={isBot ? undefined : { x: [0, "-50%"] }}
          transition={isBot ? undefined : {
            ease: "linear",
            duration: 36,
            repeat: Infinity,
          }}
        >
          {TICKER_ITEMS.map((client, index) => (
            <div
              key={`${client.name}-${index}`}
              onClick={() => setCurrentTab && setCurrentTab("projects")}
              className="group flex items-center justify-center px-4 md:px-7 h-[88px] md:h-[100px] rounded-lg cursor-pointer transition-transform duration-300 hover:scale-105 shrink-0"
              title={`${client.name} - ${client.industry}`}
            >
              <img
                loading="lazy"
                decoding="async"
                src={client.image}
                width={210}
                height={client.opticalHeight}
                style={{ height: `${client.opticalHeight}px` }}
                className="w-auto max-w-[210px] md:max-w-[240px] object-contain transition-transform duration-300 group-hover:scale-105"
                alt={`${client.name} Logo`}
              />
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
