import React from "react";
import { 
  Network, 
  Home, 
  Folder, 
  BookOpen, 
  ArrowRight
} from "lucide-react";
import GlitchHeading from "../GlitchHeading";
import { PUBLIC_ROUTES } from "../../seo/routes";

interface SitemapViewProps {
  setCurrentTab: (tab: string, urlParams?: string, customPath?: string) => void;
}

export default function SitemapView({ setCurrentTab }: SitemapViewProps) {
  const sitemapRoutes = PUBLIC_ROUTES.filter((route) => route.inSitemap);
  const projectRoutes = sitemapRoutes.filter((route) => route.path.startsWith("/projects/"));
  const blogRoutes = sitemapRoutes.filter((route) => route.path.startsWith("/blog/"));
  const coreRoutes = sitemapRoutes.filter(
    (route) => !route.path.startsWith("/projects/") && !route.path.startsWith("/blog/")
  );

  const categories: {
    title: string;
    description: string;
    links: { label: string; href: string; desc: string; icon: React.ReactNode }[];
  }[] = [
    {
      title: "Main Pages",
      description: "Primary pages, services, and site information.",
      links: coreRoutes.map((route) => ({
        label: route.path === "/" ? "Home" : route.h1 || route.title,
        href: route.path,
        desc: route.description,
        icon: route.path === "/" ? <Home className="w-4 h-4 text-[#e9262a]" /> : <Network className="w-4 h-4 text-[#e9262a]" />,
      })),
    },
    {
      title: "Project Case Studies",
      description: "Project categories and every individual project detail page.",
      links: projectRoutes.map((route) => ({
        label: route.h1 || route.title,
        href: route.path,
        desc: route.description,
        icon: <Folder className="w-4 h-4 text-[#e9262a]" />,
      })),
    },
    {
      title: "Blog Articles",
      description: "Every article published in the Thirty9 Studio journal.",
      links: blogRoutes.map((route) => ({
        label: route.h1 || route.title,
        href: route.path,
        desc: route.description,
        icon: <BookOpen className="w-4 h-4 text-[#e9262a]" />,
      })),
    },
  ];

  return (
    <div className="max-w-5xl mx-auto px-6 py-28 text-left text-zinc-300 font-sans space-y-16 relative z-10">
      {/* Soft floating background aura */}
      <div className="absolute -left-20 top-20 w-96 h-96 bg-[#e9262a]/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute -right-20 bottom-20 w-96 h-96 bg-[#e9262a]/5 rounded-full blur-[120px] pointer-events-none" />

      {/* Header Block */}
      <div className="space-y-4 max-w-2xl border-l-2 border-[#e9262a] pl-6 py-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-zinc-950 border border-zinc-900 rounded-full select-none text-[8.5px] font-mono tracking-widest text-[#e9262a] uppercase font-black">
          <Network className="w-3.5 h-3.5 text-[#e9262a]" /> PORTAL DIRECTORY MAP
        </div>
        <GlitchHeading 
          text="HTML Sitemap" 
          as="h1" 
          className="text-4xl sm:text-5xl font-black text-white uppercase tracking-tight"
        />
        <p className="text-zinc-400 text-xs sm:text-sm font-light leading-relaxed">
          Semantic crawl coordinates optimized for search engine bots and user search index indexing.
        </p>
      </div>

      {/* Sitemap Grid Layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {categories.map((cat, cIdx) => (
          <div 
            key={cIdx} 
            className="flex flex-col justify-between bg-zinc-950/40 backdrop-blur-md border border-white/[0.03] hover:border-[#e9262a]/20 rounded-2xl p-6 sm:p-8 shadow-2xl hover:shadow-[0_20px_50px_rgba(233,38,42,0.04)] transition-all duration-500 group relative overflow-hidden"
          >
            {/* Tech Radar Grid Background */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.01)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.01)_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none opacity-40" />

            <div className="space-y-6 relative z-10">
              <div className="space-y-2">
                <span className="font-mono text-[9px] tracking-[0.25em] text-zinc-500 uppercase font-black block">
                  // INDEX CATEGORY 0{cIdx + 1}
                </span>
                <h3 className="text-lg font-bold text-white uppercase tracking-tight group-hover:text-[#e9262a] transition-colors duration-300">
                  {cat.title}
                </h3>
                <p className="text-zinc-500 text-xs font-light leading-relaxed">
                  {cat.description}
                </p>
              </div>

              <div className="h-[1px] w-full bg-gradient-to-r from-[#e9262a]/20 via-transparent to-transparent" />

              <ul className="space-y-4">
                {cat.links.map((link, lIdx) => {
                  const href = link.href;
                  const isArticleOrProject = href.startsWith("/blog/") || href.startsWith("/projects/");
                  const tab = href === "/" ? "home" : href.replace(/^\//, "");
                  return (
                    <li key={lIdx}>
                      <a
                        href={href}
                        onClick={(e) => {
                          if (!isArticleOrProject) {
                            e.preventDefault();
                            setCurrentTab(tab, undefined, href);
                          }
                        }}
                        className="flex items-start gap-3.5 p-3 rounded-xl bg-zinc-900/10 hover:bg-zinc-900/60 border border-transparent hover:border-white/[0.04] transition-all duration-300 group/link"
                      >
                        <div className="mt-0.5 p-1.5 rounded-lg bg-zinc-950 border border-zinc-900 group-hover/link:border-[#e9262a]/20 transition-colors">
                          {link.icon}
                        </div>
                        <div className="space-y-0.5 text-left flex-1">
                          <span className="text-xs font-mono text-zinc-300 group-hover/link:text-white transition-colors flex items-center gap-1.5 font-bold uppercase tracking-wider">
                            {link.label}
                            <ArrowRight className="w-3 h-3 text-zinc-500 group-hover/link:text-[#e9262a] transition-all transform translate-x-0 group-hover/link:translate-x-1" />
                          </span>
                          <span className="text-[10px] text-zinc-500 block font-light leading-normal">
                            {link.desc}
                          </span>
                        </div>
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
