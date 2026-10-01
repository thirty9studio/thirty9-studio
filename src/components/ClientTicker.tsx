import React from "react";
import { motion } from "motion/react";

// Import client logos
import compositeLogo from "../assets/images/clients/Compositelogo.png";
import pgrLogo from "../assets/images/clients/PGR_Logo.png";
import onLogo from "../assets/images/clients/On_Logo.png";
import darshanLogo from "../assets/images/clients/Darshan_logo.png";
import friendsLogo from "../assets/images/clients/Friends_Logo.png";
import arbudaLogo from "../assets/images/clients/Arbuda_Logo.png";
import simpoloLogo from "../assets/images/clients/Simpolo_Logo.png";
import istreetLogo from "../assets/images/clients/iStreet_Logo-05-01.png";
import fhlLogo from "../assets/images/clients/FHL_Logo.png";
import hayatiLogo from "../assets/images/clients/Hayati_logo.png";
import dcLogo from "../assets/images/clients/DC_logo.png";
import amsLogo from "../assets/images/clients/AMS_Logo.png";
import somaLogo from "../assets/images/clients/Soma_Logo.png";
import pawlishLogo from "../assets/images/clients/Pawlish_Logo.png";

export interface ClientBrand {
  name: string;
  industry: string;
  image: string;
  opticalHeight: number;
}

// Client brands arranged in sequence (first 6, then next 6, plus additional partners)
export const CLIENT_BRANDS: ClientBrand[] = [
  // First 6 logos
  {
    name: "COMPOSITE",
    industry: "MATERIALS & DESIGN",
    image: compositeLogo,
    opticalHeight: 38,
  },
  {
    name: "PGR",
    industry: "LUXURY & JEWELLERY",
    image: pgrLogo,
    opticalHeight: 52,
  },
  {
    name: "ON",
    industry: "HOSPITALITY & DINING",
    image: onLogo,
    opticalHeight: 54,
  },
  {
    name: "DARSHAN",
    industry: "ALUMINIUM & EXTRUSIONS",
    image: darshanLogo,
    opticalHeight: 48,
  },
  {
    name: "FRIENDS",
    industry: "LIFESTYLE & ENTERTAINMENT",
    image: friendsLogo,
    opticalHeight: 38,
  },
  {
    name: "ARBUDA",
    industry: "LOGISTICS & TRADE",
    image: arbudaLogo,
    opticalHeight: 38,
  },

  // Next 6 logos
  {
    name: "SIMPOLO",
    industry: "CERAMIC ARTISTRY",
    image: simpoloLogo,
    opticalHeight: 44,
  },
  {
    name: "ISTREET",
    industry: "RETAIL AUTOMATION",
    image: istreetLogo,
    opticalHeight: 36,
  },
  {
    name: "FOOD HACKERS LAB",
    industry: "FOOD INNOVATION",
    image: fhlLogo,
    opticalHeight: 44,
  },
  {
    name: "HAYATI",
    industry: "ATELIER & COUTURE",
    image: hayatiLogo,
    opticalHeight: 44,
  },
  {
    name: "DESIGN CIRCUS",
    industry: "DIGITAL CREATIVE",
    image: dcLogo,
    opticalHeight: 50,
  },
  {
    name: "AMS",
    industry: "TAX & CONSULTING",
    image: amsLogo,
    opticalHeight: 44,
  },

  // Additional brands
  {
    name: "SOMA",
    industry: "WELLNESS & CARE",
    image: somaLogo,
    opticalHeight: 40,
  },
  {
    name: "PAWLISH",
    industry: "PET LIFESTYLE",
    image: pawlishLogo,
    opticalHeight: 44,
  },
];

// Duplicate items for seamless continuous looping in marquee
const TICKER_ITEMS = [...CLIENT_BRANDS, ...CLIENT_BRANDS];

interface ClientTickerProps {
  setCurrentTab?: (tab: string) => void;
}

export default function ClientTicker({ setCurrentTab }: ClientTickerProps) {
  return (
    <section 
      className="w-full bg-[#050505] border-t border-b border-white/[0.06] py-8 md:py-10 relative select-none z-10 overflow-hidden"
      aria-label="Client Alliances"
    >
      {/* Header index marker */}
      <div className="max-w-7xl mx-auto px-6 mb-5 flex items-center justify-between text-[9px] font-mono tracking-[0.25em] text-zinc-500 uppercase">
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-[#e9262a] animate-pulse" />
          <span className="text-zinc-400 font-semibold tracking-[0.3em]">TRUSTED ALLIANCES</span>
        </div>
      </div>

      {/* Marquee ticker running strip using Framer Motion with NO overlay, NO color filter, and original logo colors */}
      <div className="flex overflow-hidden w-full relative">
        <motion.div
          className="flex gap-6 md:gap-12 items-center whitespace-nowrap min-w-max px-4"
          animate={{ x: [0, "-50%"] }}
          transition={{
            ease: "linear",
            duration: 32,
            repeat: Infinity,
          }}
        >
          {TICKER_ITEMS.map((client, index) => (
            <div
              key={`${client.name}-${index}`}
              onClick={() => setCurrentTab && setCurrentTab("projects")}
              className="group flex items-center justify-center px-4 md:px-6 h-[76px] md:h-[84px] rounded-lg cursor-pointer transition-transform duration-300 hover:scale-105 shrink-0"
              title={`${client.name} - ${client.industry}`}
            >
              <img
                loading="lazy"
                decoding="async"
                src={client.image}
                style={{ height: `${client.opticalHeight}px` }}
                className="w-auto max-w-[140px] md:max-w-[170px] object-contain transition-transform duration-300 group-hover:scale-105"
                alt={`${client.name} Logo`}
              />
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
