import React from "react";
const logoWebmUrl = "/media/39-logo-transparent.webm";
const logoMovUrl = "/media/39-logo.mov";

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
    md: "h-12 sm:h-16",
    lg: "h-18 sm:h-20",
    xl: "h-22 sm:h-24",
  };

  return (
    <div className="flex items-center text-left select-none no-magnetic" data-no-magnetic="true">
      <video
        autoPlay
        loop
        muted
        playsInline
        aria-label="Thirty9 Studio"
        title="Thirty9 Studio"
        width={880}
        height={390}
        className={`${logoHeights[iconSize]} w-auto object-contain pointer-events-none`}
      >
        <source src={logoWebmUrl} type="video/webm" />
        <source src={logoMovUrl} type="video/quicktime" />
      </video>
    </div>
  );
}

