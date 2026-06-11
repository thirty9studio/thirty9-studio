import React, { useState, useEffect } from "react";
import { motion, useAnimation } from "motion/react";

interface GlitchHeadingProps {
  text: string;
  className?: string;
  as?: "h1" | "h2" | "h3" | "span" | "div";
}

// Set of sci-fi/cyberpunk glyphs for matrix-style character cycling
const CYBER_GLYPHS = "X█▓░░░_//[010]*#+=%?$#@!";

export default function GlitchHeading({ text, className = "", as: Component = "h2" }: GlitchHeadingProps) {
  const [displayText, setDisplayText] = useState(text);
  const [isHovered, setIsHovered] = useState(false);
  const [isGlitching, setIsGlitching] = useState(false);
  const controls = useAnimation();

  // Matrix character decoding effect on hover
  useEffect(() => {
    if (!isHovered) {
      setDisplayText(text);
      setGlitchingStyle(false);
      return;
    }

    setGlitchingStyle(true);
    let iteration = 0;
    const intervalTime = 30; // ms
    const maxIterations = 8;
    
    const interval = setInterval(() => {
      setDisplayText(
        text
          .split("")
          .map((char, index) => {
            if (char === " ") return " ";
            // Gradually lock letters to their original value as iteration increases
            if (index < (iteration / maxIterations) * text.length) {
              return text[index];
            }
            // Swap to a random sci-fi glyph
            return CYBER_GLYPHS[Math.floor(Math.random() * CYBER_GLYPHS.length)];
          })
          .join("")
      );

      iteration += 1;
      if (iteration >= maxIterations) {
        clearInterval(interval);
        setDisplayText(text);
        // Turn off extreme glitching state shortly after resolve
        setTimeout(() => setGlitchingStyle(false), 120);
      }
    }, intervalTime);

    return () => clearInterval(interval);
  }, [isHovered, text]);

  // Periodic visual glitch tick during active hover state
  const [glitchingStyle, setGlitchingStyle] = useState(false);

  // Smooth but jittery hardware-accelerated transforms matching Twelve-Factor UI specs
  const channelLeftVariants = {
    hover: {
      x: [-3, 2, -1, 3, -4, 0],
      y: [1, -2, 2, -1, 0],
      clipPath: [
        "inset(20% 0 50% 0)",
        "inset(85% 0 5% 0)",
        "inset(5% 0 85% 0)",
        "inset(40% 0 10% 0)",
        "inset(10% 0 80% 0)",
        "inset(0px)"
      ],
      skewX: [0, -12, 10, -5, 8, 0],
      transition: {
        duration: 0.35,
        repeat: Infinity,
        repeatType: "reverse" as const,
        ease: "linear"
      }
    }
  };

  const channelRightVariants = {
    hover: {
      x: [3, -2, 2, -3, 4, 0],
      y: [-1, 2, -2, 1, 0],
      clipPath: [
        "inset(10% 0 75% 0)",
        "inset(45% 0 45% 0)",
        "inset(65% 0 15% 0)",
        "inset(5% 0 60% 0)",
        "inset(80% 0 5% 0)",
        "inset(0px)"
      ],
      skewX: [0, 8, -10, 5, -8, 0],
      transition: {
        duration: 0.28,
        repeat: Infinity,
        repeatType: "reverse" as const,
        ease: "linear"
      }
    }
  };

  return (
    <Component
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`relative inline-block cursor-pointer select-none group/glitch ${className}`}
    >
      {/* Absolute Layer 1: Red Out-of-bounds chromatic channel */}
      {isHovered && (
        <motion.span
          variants={channelLeftVariants}
          animate="hover"
          className="absolute inset-0 text-[#e9262a] opacity-[0.85] mix-blend-screen pointer-events-none select-none glitch-layer font-sans font-black uppercase leading-tight tracking-tight px-1"
          style={{ zIndex: -1, textShadow: "0 0 4px rgba(233, 38, 42, 0.5)" }}
        >
          {displayText}
        </motion.span>
      )}

      {/* Absolute Layer 2: Cyan/Blue chromatic channel */}
      {isHovered && (
        <motion.span
          variants={channelRightVariants}
          animate="hover"
          className="absolute inset-0 text-[#00f3ff] opacity-[0.85] mix-blend-screen pointer-events-none select-none glitch-layer font-sans font-black uppercase leading-tight tracking-tight px-1"
          style={{ zIndex: -1, textShadow: "0 0 4px rgba(0, 243, 255, 0.5)" }}
        >
          {displayText}
        </motion.span>
      )}

      {/* Main Visible Layer: Subtle kinetic hover state */}
      <motion.span
        animate={isHovered ? {
          x: [0, -0.5, 0.5, -1, 1, 0],
          skewX: [0, -1, 1, 0],
          transition: { duration: 0.2, repeat: Infinity, repeatType: "reverse" as const }
        } : { x: 0, skewX: 0 }}
        className="block relative text-white"
      >
        {displayText}
      </motion.span>
    </Component>
  );
}
