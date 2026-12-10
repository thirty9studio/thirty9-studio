import React from "react";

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
    sm: "h-10 sm:h-12",
    md: "h-16 sm:h-20",
    lg: "h-18 sm:h-20",
    xl: "h-22 sm:h-24",
  };

  return (
    <div className="flex h-16 sm:h-20 w-40 sm:w-48 items-center justify-center overflow-hidden text-left select-none no-magnetic" data-no-magnetic="true">
      <img
        src="/Gemini_Generated_Gif.gif"
        alt="Thirty9 Studio"
        title="Thirty9 Studio"
        width={120}
        height={48}
        loading="eager"
        decoding="async"
        fetchPriority="high"
        className={`${logoHeights[iconSize]} w-full object-cover scale-[1.32] pointer-events-none`}
      />
    </div>
  );
}

