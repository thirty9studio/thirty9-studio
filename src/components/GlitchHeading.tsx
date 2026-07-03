import React from "react";
import { motion, Variants } from "motion/react";

interface GlitchHeadingProps {
  text: string;
  className?: string;
  as?: "h1" | "h2" | "h3" | "span" | "div";
  dotClassName?: string;
}

const containerVariants: Variants = {
  hidden: {},
  visible: (loaderDelay: number) => ({
    transition: {
      staggerChildren: 0.14,
      delayChildren: loaderDelay,
    },
  }),
};

const wordVariants: Variants = {
  hidden: {
    opacity: 0,
    filter: "blur(16px)",
    y: 0,
  },
  visible: {
    opacity: 1,
    filter: "blur(0px)",
    y: 0,
    transition: {
      duration: 2.0,
      ease: [0.16, 1, 0.3, 1],
    },
  },
};

export default function GlitchHeading({ text, className = "", as: Component = "h2", dotClassName }: GlitchHeadingProps) {
  const lines = text.split("\n");
  
  // Sync with global loader state
  const loaderDelay = (window as any).THIRTY9_LOADER_DONE ? 0 : 0.85;

  // Dynamically resolve motion component type
  const MotionComponent = motion[Component] as any;

  // Determine flex alignment based on className alignment properties
  const isLeftAligned = className.includes("text-left");
  const isRightAligned = className.includes("text-right");
  const justifyClass = isLeftAligned ? "justify-start" : isRightAligned ? "justify-end" : "justify-center";

  return (
    <MotionComponent
      initial="hidden"
      whileInView="visible"
      custom={loaderDelay}
      viewport={{ once: true, margin: "-12%" }}
      variants={containerVariants}
      className={`inline-flex flex-col ${isLeftAligned ? "items-start text-left" : isRightAligned ? "items-end text-right" : "items-center text-center"} ${className}`}
    >
      {lines.map((line, lineIdx) => {
        const words = line.split(" ");
        return (
          <div key={lineIdx} className={`inline-flex flex-wrap ${justifyClass} w-full`}>
            {words.map((word, idx) => {
              // Highlight trailing periods with the brand's signature glowing red dot
              const hasPeriod = word.endsWith(".");
              const displayWord = hasPeriod ? word.slice(0, -1) : word;
              
              return (
                <span key={idx} className="inline-block whitespace-nowrap mr-[0.25em] last:mr-0 z-10">
                  <motion.span
                    variants={wordVariants}
                    className="inline-block will-change-[opacity,filter]"
                  >
                    {displayWord}
                  </motion.span>
                  {hasPeriod && (
                    <motion.span
                      variants={wordVariants}
                      className={`inline-block ${dotClassName || "text-[#e9262a] drop-shadow-[0_0_12px_rgba(233,38,42,0.85)]"} font-black will-change-[opacity,filter]`}
                    >
                      .
                    </motion.span>
                  )}
                </span>
              );
            })}
          </div>
        );
      })}
    </MotionComponent>
  );
}
