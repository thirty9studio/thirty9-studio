import React, { useState, useEffect, useRef } from "react";
import { motion } from "motion/react";

interface LazyImageProps {
  src: string;
  alt: string;
  title?: string;
  className?: string;
  wrapperClassName?: string;
  width?: number;
  height?: number;
  initial?: any;
  variants?: any;
  transition?: any;
  whileHover?: any;
}

export default function LazyImage({
  src,
  alt,
  title,
  className = "",
  wrapperClassName = "",
  width,
  height,
  initial,
  variants,
  transition,
  whileHover,
}: LazyImageProps) {
  const [isInView, setIsInView] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    // If browser doesn't support IntersectionObserver, load immediately
    if (!("IntersectionObserver" in window)) {
      setIsInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsInView(true);
            // Once in view, we can stop observing
            if (containerRef.current) {
              observer.unobserve(containerRef.current);
            }
          }
        });
      },
      {
        rootMargin: "200px", // pre-fetch 200px before coming into view
        threshold: 0.01,
      }
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => {
      observer.disconnect();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden w-full h-full bg-[#080808] ${wrapperClassName}`}
    >
      {/* Editorial Tech-forward Skeleton Placeholder */}
      {!isLoaded && (
        <div className="absolute inset-0 flex flex-col justify-between p-4 z-5 overflow-hidden">
          {/* Shimmer pulse effect background */}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/[0.03] to-transparent animate-shimmer" 
               style={{ 
                 backgroundSize: "200% 100%",
                 animation: "shimmer 1.6s infinite linear"
               }} 
          />
          
          {/* Decorative precise aesthetic grid line */}
          <div className="w-8 h-[1px] bg-[#e9262a]/35 self-start animate-pulse" />
          
          {/* Bottom small scale status light */}
          <div className="flex items-center gap-1.5 self-end">
            <span className="w-1 h-3 bg-[#e9262a]/20 rounded-full overflow-hidden block">
              <span className="w-full h-full bg-[#e9262a] block animate-bounce" style={{ animationDuration: "1s" }} />
            </span>
            <span className="text-[7px] font-mono tracking-widest text-[#e9262a]/60 uppercase font-bold animate-pulse">
              LOADING COMPONENT
            </span>
          </div>
        </div>
      )}

      {/* Actual High-Res Progressive Image */}
      {isInView && (
        <motion.img
          src={src}
          alt={alt}
          title={title || alt}
          width={width}
          height={height}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onLoad={() => setIsLoaded(true)}
          initial={{ opacity: 0, ...(initial || {}) }}
          animate={{ opacity: isLoaded ? 1 : 0 }}
          variants={variants}
          whileHover={whileHover}
          transition={{
            opacity: { duration: 0.65, ease: [0.16, 1, 0.3, 1] },
            ...(transition || {}),
          }}
          className={`${className} ${
            isLoaded ? "filter-none" : "filter blur-sm brightness-[0.7]"
          } transition-all duration-[600ms] ease-out`}
        />
      )}
    </div>
  );
}
