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
}

const CLIENT_BRANDS: ClientBrand[] = [
  {
    name: "COMPOSITE",
    industry: "MATERIALS & DESIGN",
    color: "#38bdf8", // Sky blue
    image: compositeLogo
  },
  {
    name: "PGR",
    industry: "LUXURY & JEWELLERY",
    color: "#fbbf24", // Amber gold
    image: pgrLogo
  },
  {
    name: "ON",
    industry: "HOSPITALITY & DINING",
    color: "#f472b6", // Pink
    image: onLogo
  },
  {
    name: "DARSHAN",
    industry: "ALUMINIUM & EXTRUSIONS",
    color: "#60a5fa", // Indigo blue
    image: darshanLogo
  },
  {
    name: "FRIENDS",
    industry: "LIFESTYLE & ENTERTAINMENT",
    color: "#38bdf8", // Sky blue
    image: friendsLogo
  },
  {
    name: "ARBUDA",
    industry: "LOGISTICS & TRADE",
    color: "#38bdf8", // Sky blue
    image: arbudaLogo
  },
  {
    name: "SIMPOLO",
    industry: "CERAMIC ARTISTRY",
    color: "#38bdf8", // Sky blue
    image: simpoloLogo
  },
  {
    name: "ISTREET",
    industry: "RETAIL AUTOMATION",
    color: "#34d399", // Emerald green
    image: istreetLogo
  },
  {
    name: "FOOD HACKERS LAB",
    industry: "FOOD INNOVATION",
    color: "#34d399", // Emerald green
    image: fhlLogo
  },
  {
    name: "HAYATI",
    industry: "ATELIER & COUTURE",
    color: "#f472b6", // Pink
    image: hayatiLogo
  },
  {
    name: "DESIGN CIRCUS",
    industry: "DIGITAL CREATIVE",
    color: "#f472b6", // Pink
    image: dcLogo
  },
  {
    name: "AMS",
    industry: "TAX & CONSULTING",
    color: "#60a5fa", // Indigo blue
    image: amsLogo
  },
  {
    name: "SOMA",
    industry: "WELLNESS & CARE",
    color: "#fbbf24", // Amber gold
    image: somaLogo
  },
  {
    name: "PAWLISH",
    industry: "PET LIFESTYLE",
    color: "#a78bfa", // Purple/violet
    image: pawlishLogo
  }
];

// Duplicate the items so they can loop infinitely and seamlessly
const TICKER_ITEMS = [...CLIENT_BRANDS, ...CLIENT_BRANDS, ...CLIENT_BRANDS, ...CLIENT_BRANDS];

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
              onClick={() => setCurrentTab && setCurrentTab("projects")}
              className="group flex items-center gap-4 py-2 px-4 rounded-md cursor-pointer transition-all duration-300 hover:bg-neutral-900/40 relative"
            >
              <div 
                className="text-zinc-650 group-hover:text-white transition-all duration-500 ease-in-out filter grayscale group-hover:grayscale-0 opacity-40 group-hover:opacity-100 flex items-center"
                style={{
                  '--client-hover-color': client.color
                } as React.CSSProperties}
              >
                {/* Logo image with scale/hover effect */}
                <div className="group-hover:text-[var(--client-hover-color)] transition-colors duration-500 transform group-hover:scale-105 ease-in-out">
                  <img 
                    loading="lazy" decoding="async"
                    src={client.image}
                    className="h-25 w-auto object-contain max-w-[200px] brightness-90 group-hover:brightness-100 transition-all duration-300"
                    alt={`${client.name} Logo`}
                    title={`${client.name} Logo`}
                  />
                </div>
              </div>
            </div>
          ))}
        </motion.div>
      </div>
    </div>
  );
}
