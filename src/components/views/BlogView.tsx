import React, { useState, useEffect } from "react";
import { BlogPost } from "../../types";
import { Clock, Calendar, X, CornerDownLeft } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import Parallax from "../Parallax";
import ParallaxZoom from "../ParallaxZoom";
import LazyImage from "../LazyImage";
import { useTextReveal } from "../../hooks/useTextReveal";
import GlitchHeading from "../GlitchHeading";
import { Button } from "../Button";

interface BlogViewProps {
  posts: BlogPost[];
  brandingImg: string;
  uiuxImg: string;
  motionImg: string;
  setCurrentTab: (tab: string, urlParams?: string, customPath?: string) => void;
}

export default function BlogView({ posts, brandingImg, uiuxImg, motionImg, setCurrentTab }: BlogViewProps) {
  const curatedPillarsReveal = useTextReveal("Curated pillars for the");
  const postAlgorithmReveal = useTextReveal("post-algorithm web.", { startIndex: 4 });

  // Resolve illustrative image paths correctly
  const getImgUrl = (p: BlogPost) => {
    if (p.visualUrl === "branding") return brandingImg;
    if (p.visualUrl === "uiux") return uiuxImg;
    if (p.visualUrl === "motion") return motionImg;
    return p.visualUrl;
  };

  return (
    <div className="space-y-16 py-28 font-sans text-zinc-300 bg-transparent overflow-hidden">
      {/* 1. CINEMATIC PUBLICATION HEADER */}
      <ParallaxZoom>
        <motion.section 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-7xl mx-auto px-6 text-center space-y-4"
        >
          <span className="text-[10px] font-mono tracking-[0.25em] text-[#e9262a] uppercase font-bold block">
            THIRTY9 JOURNAL // ESSAYS OF FOCUS
          </span>
          <GlitchHeading 
            text="Came Here to Read Something?" 
            as="h1" 
            className="text-4xl sm:text-6xl font-black normal-case tracking-tight leading-none font-sans text-white text-editorial-headline text-center max-w-4xl mx-auto" 
          />
          <p className="max-w-xl mx-auto text-sm text-zinc-600 leading-relaxed font-light">
            Step into our world of ideas, curiosity, and the craft behind creativity.
          </p>
        </motion.section>
      </ParallaxZoom>

      {/* 2. JOURNAL EDITORIAL ARTICLES GRID */}
      <ParallaxZoom>
        <section className="max-w-7xl mx-auto px-6 relative z-10 font-sans text-left">
        <motion.div 
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={{
            hidden: { opacity: 0 },
            visible: {
              opacity: 1,
              transition: { staggerChildren: 0.12 }
            }
          }}
          className="grid grid-cols-1 md:grid-cols-3 gap-8"
        >
          {[...posts].reverse().map((post) => (
            <motion.article
              key={post.id}
              variants={{
                hidden: { opacity: 0, y: 30 },
                visible: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 90, damping: 15 } }
              }}
              onClick={() => {
                window.scrollTo(0, 0);
                setCurrentTab("blog-post", undefined, "/blog/" + post.id);
              }}
              className="group cursor-pointer bg-[#121212] border border-zinc-900 rounded-2xl overflow-hidden shadow-sm transition-all duration-300 flex flex-col justify-between hover:shadow-[0_10px_35px_rgba(233, 38, 42,0.15)] hover:border-[#e9262a]"
            >
              <div>
                <div className="relative aspect-video overflow-hidden border-b border-zinc-900 bg-zinc-950">
                  {getImgUrl(post) ? (
                    <Parallax speed={-1} className="w-full h-full absolute inset-0">
                      <LazyImage
                        src={getImgUrl(post)}
                        alt={post.visualAlt || post.title}
                        className="w-full h-full object-contain bg-zinc-950 transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                    </Parallax>
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-[#161616] via-[#0d0d0d] to-[#1a0a0a] flex flex-col justify-center items-center p-6 text-center relative overflow-hidden group-hover:border-[#e9262a]/40 transition-colors">
                      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:20px_20px] opacity-40" />
                      <span className="text-[9px] font-mono tracking-widest text-[#e9262a] uppercase font-bold mb-2 px-2.5 py-0.5 bg-black/60 border border-zinc-800/80 rounded">
                        Thirty9 Journal
                      </span>
                      <p className="text-sm font-bold text-white uppercase tracking-wide line-clamp-2">
                        {post.title}
                      </p>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-80 pointer-events-none"></div>
                </div>

                <div className="p-6 space-y-3">
                  <div className="flex items-center gap-4 text-[9px] font-mono text-zinc-500 font-bold uppercase tracking-wider">
                    <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5 text-[#e9262a]" /> {post.date}</span>
                    <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5 text-[#e9262a]" /> {post.readTime}</span>
                  </div>
                  
                  <h3 className="text-lg font-bold tracking-tight text-white group-hover:text-[#e9262a] transition-colors uppercase font-sans">
                    {post.title}
                  </h3>
                  
                  <p className="text-xs text-zinc-400 leading-relaxed font-light line-clamp-3">
                    {post.summary}
                  </p>
                </div>
              </div>

              {/* Bottom tag bar */}
              <div className="px-6 pb-6 pt-4 border-t border-zinc-900 flex items-center justify-between text-xs font-mono">
                <span className="text-[10px] text-zinc-500 font-medium">By {post.author}</span>
                <span className="text-[#e9262a] font-bold group-hover:text-white transition-colors flex items-center gap-1 uppercase tracking-widest text-[9px]">
                  Read Further <CornerDownLeft className="w-3.5 h-3.5 text-[#e9262a]" />
                </span>
              </div>
            </motion.article>
          ))}
        </motion.div>
      </section>
      </ParallaxZoom>

    </div>
  );
}
