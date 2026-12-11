import React, { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform, MotionValue, HTMLMotionProps } from "motion/react";

type HeadingLevel = "h1" | "h2" | "h3";

interface ScrollRevealHeadingProps extends Omit<HTMLMotionProps<HeadingLevel>, "children"> {
  text: string;
  as?: HeadingLevel;
}

function RevealWord({ word, index, count, progress, reducedMotion }: {
  word: string;
  index: number;
  count: number;
  progress: MotionValue<number>;
  reducedMotion: boolean | null;
}) {
  const start = count <= 1 ? 0 : (index / count) * 0.76;
  const end = Math.min(1, start + 0.24);
  const opacity = useTransform(progress, [start, end], [0.14, 1]);

  return (
    <motion.span
      aria-hidden="true"
      className="inline-block mr-[0.24em] last:mr-0"
      style={{ opacity: reducedMotion ? 1 : opacity }}
    >
      {word}
    </motion.span>
  );
}

/** Brightens each word in sequence as the heading scrolls into view. */
export default function ScrollRevealHeading({ text, as = "h2", className = "", ...props }: ScrollRevealHeadingProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const reducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: headingRef,
    offset: ["start 92%", "start 20%"],
  });
  const Heading = motion[as];
  const lines = text.trim().split(/\n/).map((line) => line.trim().split(/\s+/).filter(Boolean));
  const wordCount = lines.reduce((count, line) => count + line.length, 0);
  let wordIndex = 0;

  return (
    <Heading ref={headingRef} className={className} aria-label={text} {...props}>
      {lines.map((line, lineIndex) => (
        <span className={lines.length > 1 ? "block" : undefined} key={`line-${lineIndex}`}>
          {line.map((word) => {
            const index = wordIndex++;
            return (
              <RevealWord
                key={`${index}-${word}`}
                word={word}
                index={index}
                count={wordCount}
                progress={scrollYProgress}
                reducedMotion={reducedMotion}
              />
            );
          })}
        </span>
      ))}
    </Heading>
  );
}
