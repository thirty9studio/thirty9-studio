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

interface ClientBrand {
  name: string;
  industry: string;
  color: string;
  image: string;
  opticalHeight: number;
}

const CLIENT_BRANDS: ClientBrand[] = [
  {
    name: "COMPOSITE",
    industry: "MATERIALS & DESIGN",
    color: "#38bdf8",
    image: compositeLogo,
    opticalHeight: 36,
  },
  {
    name: "PGR",
    industry: "LUXURY & JEWELLERY",
    color: "#fbbf24",
    image: pgrLogo,
    opticalHeight: 50,
  },
  {
    name: "ON",
    industry: "HOSPITALITY & DINING",
    color: "#f472b6",
    image: onLogo,
    opticalHeight: 54,
  },
  {
    name: "DARSHAN",
    industry: "ALUMINIUM & EXTRUSIONS",
    color: "#60a5fa",
    image: darshanLogo,
    opticalHeight: 48,
  },
  {
    name: "FRIENDS",
    industry: "LIFESTYLE & ENTERTAINMENT",
    color: "#38bdf8",
    image: friendsLogo,
    opticalHeight: 36,
  },
  {
    name: "ARBUDA",
    industry: "LOGISTICS & TRADE",
    color: "#38bdf8",
    image: arbudaLogo,
    opticalHeight: 36,
  },
  {
    name: "SIMPOLO",
    industry: "CERAMIC ARTISTRY",
    color: "#38bdf8",
    image: simpoloLogo,
    opticalHeight: 44,
  },
  {
    name: "ISTREET",
    industry: "RETAIL AUTOMATION",
    color: "#34d399",
    image: istreetLogo,
    opticalHeight: 34,
  },
  {
    name: "FOOD HACKERS LAB",
    industry: "FOOD INNOVATION",
    color: "#34d399",
    image: fhlLogo,
    opticalHeight: 42,
  },
  {
    name: "HAYATI",
    industry: "ATELIER & COUTURE",
    color: "#f472b6",
    image: hayatiLogo,
    opticalHeight: 44,
  },
  {
    name: "DESIGN CIRCUS",
    industry: "DIGITAL CREATIVE",
    color: "#f472b6",
    image: dcLogo,
    opticalHeight: 50,
  },
  {
    name: "AMS",
    industry: "TAX & CONSULTING",
    color: "#60a5fa",
    image: amsLogo,
    opticalHeight: 44,
  },
  {
    name: "SOMA",
    industry: "WELLNESS & CARE",
    color: "#fbbf24",
    image: somaLogo,
    opticalHeight: 40,
  },
  {
    name: "PAWLISH",
    industry: "PET LIFESTYLE",
    color: "#a78bfa",
    image: pawlishLogo,
    opticalHeight: 44,
  }
];

// Duplicate the items so they can loop infinitely and seamlessly
const TICKER_ITEMS = [...CLIENT_BRANDS, ...CLIENT_BRANDS];

interface ClientTickerProps {
  setCurrentTab?: (tab: string) => void;
}

export default function ClientTicker({ setCurrentTab }: ClientTickerProps) {
  return (
    <div className="w-full bg-[#050505] border-t border-b border-white/[0.04] py-8 relative overflow-hidden select-none z-10">
      {/* Subtle blueprint backdrop lines inside running strip */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.01)_1px,transparent_1px)] bg-[size:40px_100%] pointer-events-none" />
      
      {/* Absolute side fade filters for smooth exit gradients */}
      <div className="absolute left-0 top-0 bottom-0 w-16 md:w-32 bg-gradient-to-r from-black to-transparent z-20 pointer-events-none" />
      <div className="absolute right-0 top-0 bottom-0 w-16 md:w-32 bg-gradient-to-l from-black to-transparent z-20 pointer-events-none" />

      {/* Header index marker */}
      <div className="max-w-7xl mx-auto px-6 mb-4 flex items-center text-[8px] font-mono tracking-[0.3em] text-zinc-500 uppercase">
        <span>TRUSTED ALLIANCES</span>
      </div>

      <div className="flex overflow-hidden w-full relative">
        <motion.div
          className="flex gap-4 md:gap-8 items-center whitespace-nowrap min-w-max px-4"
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
              className="group flex items-center justify-center px-4 md:px-6 h-[72px] rounded-lg cursor-pointer transition-all duration-300 hover:bg-white/[0.04] relative shrink-0"
            >
              <div 
                className="flex items-center justify-center w-full h-full transition-transform duration-300 group-hover:scale-105"
                style={{
                  '--client-hover-color': client.color
                } as React.CSSProperties}
              >
                <img 
                  loading="lazy"
                  decoding="async"
                  src={client.image}
                  style={{ height: `${client.opticalHeight}px` }}
                  className="w-auto max-w-[160px] object-contain opacity-85 group-hover:opacity-100 transition-all duration-300 filter drop-shadow-[0_0_1px_rgba(255,255,255,0.35)] group-hover:drop-shadow-[0_0_10px_rgba(255,255,255,0.7)]"
                  alt={`${client.name} Logo`}
                  title={`${client.name} Logo`}
                />
              </div>
            </div>
          ))}
        </motion.div>
      </div>
    </div>
  );
}
