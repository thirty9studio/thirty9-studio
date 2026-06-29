import React, { useState, useEffect } from "react";
import { BlogPost } from "../../types";
import { Clock, Calendar, X, CornerDownLeft } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import Parallax from "../Parallax";
import ParallaxZoom from "../ParallaxZoom";
import LazyImage from "../LazyImage";
import { useTextReveal } from "../../hooks/useTextReveal";
import GlitchHeading from "../GlitchHeading";

interface BlogViewProps {
  posts: BlogPost[];
  brandingImg: string;
  uiuxImg: string;
  motionImg: string;
}

export default function BlogView({ posts, brandingImg, uiuxImg, motionImg }: BlogViewProps) {
  const curatedPillarsReveal = useTextReveal("Curated pillars for the");
  const postAlgorithmReveal = useTextReveal("post-algorithm web.", { startIndex: 4 });

  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);

  // Prevent system page scroll when blog popup modal is open
  useEffect(() => {
    const lenis = (window as any).lenis;
    if (selectedPostId) {
      document.body.style.overflow = "hidden";
      if (lenis) lenis.stop();
    } else {
      document.body.style.overflow = "unset";
      if (lenis) lenis.start();
    }
    return () => {
      document.body.style.overflow = "unset";
      if (lenis) lenis.start();
    };
  }, [selectedPostId]);

  const selectedPost = posts.find((p) => p.id === selectedPostId);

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
            text="Curated pillars for the post-algorithm web." 
            as="h1" 
            className="text-4xl sm:text-6xl font-black normal-case tracking-tight leading-none font-sans text-white text-editorial-headline text-center max-w-4xl mx-auto" 
          />
          <p className="max-w-xl mx-auto text-sm text-zinc-600 leading-relaxed font-light">
            Deep strategic assessments of visual luxury structures, technical workflow systems, and pristine brand identity configurations. Filtered archives below.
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
          {posts.map((post) => (
            <motion.article
              key={post.id}
              variants={{
                hidden: { opacity: 0, y: 30 },
                visible: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 90, damping: 15 } }
              }}
              onClick={() => setSelectedPostId(post.id)}
              className="group cursor-pointer bg-[#121212] border border-zinc-900 rounded-2xl overflow-hidden shadow-sm transition-all duration-300 flex flex-col justify-between hover:shadow-[0_10px_35px_rgba(233, 38, 42,0.15)] hover:border-[#e9262a]"
            >
              <div>
                <div className="relative aspect-video overflow-hidden border-b border-zinc-900 bg-zinc-950">
                  <Parallax speed={-1} className="w-full h-full absolute inset-0">
                    <LazyImage
                      src={getImgUrl(post)}
                      alt={post.title}
                      className="w-full h-[120%] -translate-y-[10%] object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                  </Parallax>
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-80 pointer-events-none"></div>
                  <span className="absolute top-4 left-4 px-2.5 py-1 bg-black rounded font-mono text-[9px] tracking-widest uppercase text-white border border-zinc-900 font-bold shadow-sm select-none">
                    {post.category}
                  </span>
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
                  Read Essay <CornerDownLeft className="w-3.5 h-3.5 text-[#e9262a]" />
                </span>
              </div>
            </motion.article>
          ))}
        </motion.div>
      </section>
      </ParallaxZoom>

      {/* 3. EXPANDED ARTICLE POPUP DIALOG */}
      <AnimatePresence>
        {selectedPost && (
          <div className="fixed inset-0 z-[500] bg-black/60 backdrop-blur-md overflow-hidden p-4 sm:p-6 md:p-10 flex items-center justify-center">
            
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 30 }}
              className="w-full max-w-4xl bg-[#111111] border border-zinc-900 rounded-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh] text-left text-white"
            >
              {/* Sticky dialog control header */}
              <div className="p-5 bg-[#0a0a0a] border-b border-zinc-900 flex items-center justify-between text-white font-mono text-xs select-none">
                <span className="text-[#e9262a] tracking-widest uppercase font-bold">READ JOURNAL ESSAY // THIRTY9 PUBLISHING</span>
                <button
                  id={`article-close-${selectedPost.id}`}
                  onClick={() => setSelectedPostId(null)}
                  className="p-1.5 hover:bg-zinc-900 border border-zinc-800 rounded-full text-zinc-500 hover:text-white transition-all cursor-pointer font-bold"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Interactive Reading Core */}
              <div data-lenis-prevent className="flex-1 overflow-y-auto p-6 md:p-10 space-y-8 text-white">
                
                {/* Meta block & Title */}
                <div className="space-y-4">
                  <div className="flex items-center gap-3 text-xs font-mono text-zinc-550">
                    <span className="flex items-center gap-1.5 bg-zinc-950 px-2.5 py-0.5 border border-zinc-900 rounded text-[#e9262a] font-bold uppercase tracking-wider text-[9px]">
                      #{selectedPost.category.replace(/ /g, '-')}
                    </span>
                    <span>&bull;</span>
                    <span className="flex items-center gap-1 text-zinc-400 font-semibold"><Calendar className="w-3.5 h-3.5 text-[#e9262a]" /> {selectedPost.date}</span>
                    <span>&bull;</span>
                    <span className="flex items-center gap-1 text-zinc-400 font-semibold"><Clock className="w-3.5 h-3.5 text-[#e9262a]" /> {selectedPost.readTime}</span>
                  </div>
                  
                  <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight font-sans leading-tight text-white uppercase">
                    {selectedPost.title}
                  </h2>
                </div>

                {/* Cover representation graphic inside reading dialog */}
                <div className="relative aspect-video rounded-xl overflow-hidden border border-zinc-900 bg-zinc-950 select-none">
                  <LazyImage
                    src={getImgUrl(selectedPost)}
                    alt={selectedPost.title}
                    className="w-full h-full object-cover opacity-90"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent"></div>
                  <div className="absolute bottom-4 left-4 font-mono text-[9px] text-white/80 font-bold uppercase tracking-widest">
                    THIRTY9 CURATIVE JOURNAL // ESSAY RECORD
                  </div>
                </div>

                {/* Actual Article content block */}
                <div className="prose prose-red max-w-none text-sm md:text-base leading-relaxed text-zinc-300 font-sans space-y-6">
                  {selectedPost.content.split("\n\n").map((para, pIdx) => (
                    <p key={pIdx} className="font-light text-zinc-300">
                      {para}
                    </p>
                  ))}
                </div>

                {/* Tags block */}
                <div className="pt-6 border-t border-zinc-900 flex flex-wrap gap-2 select-none">
                  {selectedPost.tags.map((tag, tagIdx) => (
                    <span
                      key={tagIdx}
                      className="px-3 py-1 bg-zinc-950 border border-zinc-900 font-mono text-[9px] text-zinc-400 font-bold uppercase tracking-wider rounded-full"
                    >
                      #{tag.replace(/ /g, '-')}
                    </span>
                  ))}
                </div>

              </div>

              {/* Sticky dialog action footer */}
              <div className="p-4 bg-[#0a0a0a] border-t border-zinc-900 flex items-center justify-between text-xs font-mono">
                <span className="text-zinc-500 font-medium">Authored by {selectedPost.author} &mdash; Director</span>
                <button
                  id={`article-back-btn`}
                  onClick={() => setSelectedPostId(null)}
                  className="px-5 py-2.5 bg-[#e9262a] hover:bg-[#e9262a] text-white rounded-full cursor-pointer transition-all font-bold tracking-wider uppercase text-[10px]"
                >
                  Return to Publication Index
                </button>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
