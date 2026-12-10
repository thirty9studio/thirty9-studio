import React, { useEffect, useRef } from "react";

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
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    videoRef.current?.play().catch(() => {});
  }, []);

  // Brand logo height mapping to keep it responsive and clean
  const logoHeights = {
    sm: "h-10 sm:h-12",
    md: "h-16 sm:h-20",
    lg: "h-18 sm:h-20",
    xl: "h-22 sm:h-24",
  };

  return (
    <div className="flex items-center text-left select-none no-magnetic" data-no-magnetic="true">
      <video
        ref={videoRef}
        src="/christmas_logo.mp4"
        aria-label="Thirty9 Studio"
        title="Thirty9 Studio"
        autoPlay
        loop
        muted
        playsInline
        preload="auto"
        className={`${logoHeights[iconSize]} w-auto object-contain pointer-events-none`}
      />
    </div>
  );
}

