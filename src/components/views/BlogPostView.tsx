import React, { useEffect, useState } from "react";
import { BlogPost } from "../../types";
import { Clock, Calendar, ArrowLeft } from "lucide-react";
import { motion } from "motion/react";
import LazyImage from "../LazyImage";
import { Button } from "../Button";

interface BlogPostViewProps {
  posts: BlogPost[];
  brandingImg: string;
  uiuxImg: string;
  motionImg: string;
  setCurrentTab: (tab: string, urlParams?: string, customPath?: string) => void;
  initialPostSlug: string | null;
}

export default function BlogPostView({ posts, brandingImg, uiuxImg, motionImg, setCurrentTab, initialPostSlug }: BlogPostViewProps) {
  const [postId, setPostId] = useState<string | null>(initialPostSlug);

  useEffect(() => {
    // If we land directly or navigate, extract the ID from the URL as fallback if state is stale
    const parts = window.location.pathname.replace(/^\//, "").split("/");
    if (parts[0] === "blog" && parts[1]) {
      setPostId(parts[1]);
    }
  }, []);

  const post = posts.find(p => p.id === postId);

  // Scroll to top when view mounts
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [postId]);

  // SEO
  useEffect(() => {
    if (post) {
      document.title = post.metaTitle || `${post.title} | 39 Studio`;

      const setMeta = (name: string, content: string, isProperty = false) => {
        const attr = isProperty ? 'property' : 'name';
        let meta = document.querySelector(`meta[${attr}="${name}"]`);
        if (!meta) {
          meta = document.createElement('meta');
          meta.setAttribute(attr, name);
          document.head.appendChild(meta);
        }
        meta.setAttribute('content', content);
      };

      const tmp = document.createElement('div');
      tmp.innerHTML = post.content.split('\n\n')[0] || '';
      const rawText = tmp.textContent || tmp.innerText || '';
      const excerpt = post.metaDescription || (rawText.length > 155 ? rawText.substring(0, 155) + '...' : rawText);

      setMeta('description', excerpt);
      setMeta('keywords', post.tags.join(', '));
      setMeta('author', post.author);

      // Open Graph
      setMeta('og:title', post.title, true);
      setMeta('og:description', excerpt, true);
      setMeta('og:type', 'article', true);
      setMeta('og:url', window.location.href, true);

      // Resolve image for OG
      let imgUrl = post.visualUrl;
      if (imgUrl === 'branding') imgUrl = brandingImg;
      else if (imgUrl === 'uiux') imgUrl = uiuxImg;
      else if (imgUrl === 'motion') imgUrl = motionImg;

      if (imgUrl) setMeta('og:image', imgUrl, true);

      // Twitter
      setMeta('twitter:card', 'summary_large_image');
      setMeta('twitter:title', post.title);
      setMeta('twitter:description', excerpt);
      if (imgUrl) setMeta('twitter:image', imgUrl);
    }
  }, [post, brandingImg, uiuxImg, motionImg]);

  if (!post) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center text-white flex-col space-y-6">
        <h2 className="text-3xl font-bold font-sans">Article not found</h2>
        <Button onClick={() => setCurrentTab("blog")} className="bg-[#e9262a] text-white hover:bg-[#e9262a]">
          Back to Journal
        </Button>
      </div>
    );
  }

  // Resolve illustrative image paths correctly
  const getImgUrl = (p: BlogPost) => {
    if (p.visualUrl === "branding") return brandingImg;
    if (p.visualUrl === "uiux") return uiuxImg;
    if (p.visualUrl === "motion") return motionImg;
    return p.visualUrl;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="max-w-4xl mx-auto px-6 py-28 md:py-36 space-y-12 text-left"
    >
      {/* Back Button */}
      <button
        onClick={() => setCurrentTab("blog")}
        className="flex items-center gap-2 text-zinc-400 hover:text-white transition-colors group text-sm font-mono uppercase tracking-widest font-bold"
      >
        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> Back to Journal
      </button>

      <article className="space-y-10 text-white">
        {/* Meta block & Title */}
        <div className="space-y-6">
          <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-zinc-500">
            <span className="flex items-center gap-1.5 bg-[#121212] px-3 py-1 border border-zinc-900 rounded-md text-[#e9262a] font-bold uppercase tracking-wider text-[10px]">
              #{post.category.replace(/ /g, '-')}
            </span>
            <span>&bull;</span>
            <span className="flex items-center gap-1.5 text-zinc-400 font-semibold">
              <Calendar className="w-4 h-4 text-[#e9262a]" /> {post.date}
            </span>
            <span>&bull;</span>
            <span className="flex items-center gap-1.5 text-zinc-400 font-semibold">
              <Clock className="w-4 h-4 text-[#e9262a]" /> {post.readTime}
            </span>
          </div>

          <h1 className="text-3xl sm:text-5xl md:text-6xl font-extrabold tracking-tight font-sans leading-[1.1] sm:leading-[1.05] md:leading-[0.95] text-white uppercase max-w-3xl">
            {post.title}
          </h1>

          {post.subtitle && (
            <p className="text-base sm:text-lg md:text-xl font-medium italic text-[#e9262a] tracking-normal leading-snug">
              {post.subtitle}
            </p>
          )}
        </div>

        {/* Cover image */}
        {getImgUrl(post) ? (
          <div className="relative aspect-video rounded-2xl overflow-hidden border border-zinc-900 bg-[#0a0a0a] select-none shadow-2xl">
            <LazyImage
              src={getImgUrl(post)}
              alt={post.visualAlt || post.title}
              className="w-full h-full object-cover opacity-90 hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-transparent to-transparent pointer-events-none"></div>
          </div>
        ) : (
          <div className="relative aspect-[21/9] sm:aspect-video rounded-2xl overflow-hidden border border-zinc-900 bg-gradient-to-br from-[#161616] via-[#0d0d0d] to-[#1a0c0c] flex items-center justify-center p-8 select-none shadow-2xl">
            <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:32px_32px] opacity-40" />
            <div className="text-center relative z-10 space-y-3 max-w-xl">
              <span className="text-[10px] font-mono tracking-[0.3em] text-[#e9262a] uppercase font-bold px-3 py-1 bg-[#0a0a0a]/80 border border-zinc-800 rounded-full inline-block">
                Thirty9 Journal // Editorial
              </span>
              <h2 className="text-2xl sm:text-4xl font-extrabold text-white uppercase tracking-tight font-sans">
                {post.title}
              </h2>
            </div>
            <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-transparent to-transparent pointer-events-none"></div>
          </div>
        )}

        {/* Content */}
        <div className="prose prose-invert prose-red max-w-none text-base md:text-lg leading-relaxed text-zinc-300 font-sans space-y-8">
          {post.content.split("\n\n").map((para, pIdx) => (
            <p
              key={pIdx}
              className="font-light text-zinc-300 tracking-wide"
              dangerouslySetInnerHTML={{ __html: para }}
            />
          ))}
        </div>

        {/* Footer info (Author & Tags) */}
        <div className="pt-10 border-t border-zinc-900 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="space-y-1">
              <span className="text-[10px] uppercase font-mono tracking-widest text-zinc-500 font-bold block">Written By</span>
              <span className="text-lg font-medium text-white">{post.author}</span>
            </div>

            <Button
              onClick={() => setCurrentTab("blog")}
              className="bg-transparent border border-zinc-800 hover:border-[#e9262a] text-zinc-300 hover:text-white"
            >
              Find Your Next Thought.
            </Button>
          </div>

          <div className="flex flex-wrap gap-2 select-none">
            {post.tags.map((tag, tagIdx) => (
              <span
                key={tagIdx}
                className="px-4 py-1.5 bg-[#121212] border border-zinc-900 hover:border-zinc-700 transition-colors font-mono text-[10px] text-zinc-400 font-bold uppercase tracking-wider rounded-full cursor-default"
              >
                #{tag.replace(/ /g, '-')}
              </span>
            ))}
          </div>
        </div>
      </article>
    </motion.div>
  );
}
