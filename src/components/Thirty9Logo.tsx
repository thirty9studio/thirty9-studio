import React from "react";
import logoUrl from "../assets/images/logo.png";

interface Thirty9LogoProps {
  iconSize?: "sm" | "md" | "lg" | "xl";
  showText?: boolean;
  textSize?: "sm" | "md" | "lg" | "xl";
  interactive?: boolean;
  textColor?: string;
  subtextColor?: string;
}

export default function Thirty9Logo({
  iconSize = "md",
  showText = true,
  textSize = "md",
  interactive = true,
  textColor = "text-white",
  subtextColor = "text-[#888888]",
}: Thirty9LogoProps) {
  // Brand logo height mapping to keep it responsive and clean
  const logoHeights = {
    sm: "h-9 sm:h-10",
    md: "h-11 sm:h-12",
    lg: "h-16 sm:h-18",
    xl: "h-20 sm:h-22",
  };

  return (
    <div className="flex items-center text-left select-none">
      <img
        src={logoUrl}
        alt="Thirty9 Studio"
        className={`${logoHeights[iconSize]} w-auto object-contain transition-transform duration-500 group-hover:scale-[1.03]`}
      />
    </div>
  );
}

