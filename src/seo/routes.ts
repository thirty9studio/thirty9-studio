export interface RouteMeta {
  path: string;
  title: string;
  description: string;
  robots?: string;
  ogType?: "website" | "article";
  lastmod?: string;
  changefreq?: "daily" | "weekly" | "monthly" | "yearly";
  priority?: string;
  inSitemap?: boolean;
  h1?: string;
  summary?: string;
}

export const SITE_URL = "https://www.thirty9studio.com";

export const LEGACY_REDIRECTS: Record<string, string> = {
  "/about-us": "/about",
  "/work": "/projects",
  "/jobs": "/careers",
  "/accessibility-statement": "/",
};

const STATIC_PUBLIC_ROUTES: RouteMeta[] = [
  {
    path: "/",
    title: "Creative & Branding Agency in Mumbai | Thirty9 Studio",
    description:
      "Thirty9 Studio is a Mumbai-based creative agency specialising in branding, graphic design, social media, motion graphics and website development.",
    robots: "index, follow",
    ogType: "website",
    lastmod: "2026-12-08",
    changefreq: "daily",
    priority: "1.0",
    inSitemap: true,
    h1: "Creative & Branding Agency in Mumbai | Thirty9 Studio",
    summary:
      "Thirty9 Studio Private Limited is a creative, branding, and digital design agency in Goregaon East, Mumbai, India. Designing Tomorrow's Identity through branding, graphic design, UI/UX, website development, motion graphics, social media, and AI creative solutions.",
  },
  {
    path: "/about",
    title: "About - Our Story | Thirty9 Studio",
    description:
      "Meet the people, ideas, and values behind Thirty9 Studio in Goregaon East, Mumbai. Learn how our approach turns business goals into meaningful creative work.",
    robots: "index, follow",
    ogType: "website",
    lastmod: "2026-12-08",
    changefreq: "monthly",
    priority: "0.8",
    inSitemap: true,
    h1: "About Thirty9 Studio — Creative & Branding Agency in Mumbai",
    summary:
      "Founded in Mumbai, Thirty9 Studio Private Limited is a multidisciplinary creative agency in Goregaon East, Mumbai, Maharashtra, India, serving Indian and international clients.",
  },
  {
    path: "/services",
    title: "Services - Branding, Design & Web Development | Thirty9 Studio",
    description:
      "Explore Thirty9 Studio's creative services in Mumbai: brand identity, graphic design, packaging, social media, UI/UX, website development, motion graphics, and AI creative solutions.",
    robots: "index, follow",
    ogType: "website",
    lastmod: "2026-12-08",
    changefreq: "monthly",
    priority: "0.9",
    inSitemap: true,
    h1: "Creative, Branding & Digital Design Services",
    summary:
      "Core services include Branding & Brand Identity, Graphic Design, Packaging Design, Social Media Creative, Website Design & Development, UI/UX Design, Motion Graphics, Video Production, AI Creative Solutions, Content & Copywriting, and Event Branding.",
  },
  {
    path: "/projects",
    title: "Branding & Design Portfolio | Thirty9 Studio",
    description:
      "Explore our creativity across branding, websites, social media, and visual identity, created for ambitious businesses in India and globally.",
    robots: "index, follow",
    ogType: "website",
    lastmod: "2026-12-08",
    changefreq: "weekly",
    priority: "0.9",
    inSitemap: true,
    h1: "Branding, Website & Social Media Portfolio",
    summary:
      "Selected case studies and creative work by Thirty9 Studio across brand identity, logo design, custom-coded websites, and social media campaigns.",
  },
  {
    path: "/projects/logo",
    title: "Logo & Brand Identity Case Study | Thirty9 Studio",
    description:
      "Distilling complex corporate visions, dynamic infrastructure networks, and sensory hydration science into singular, timeless visual marks.",
    robots: "index, follow",
    ogType: "article",
    lastmod: "2026-08-17",
    changefreq: "monthly",
    priority: "0.8",
    inSitemap: true,
    h1: "Logo & Brand Identity Design Case Study",
    summary:
      "Brand identity and logo design case studies by Thirty9 Studio, showcasing visual mark creation and brand systems.",
  },
  {
    path: "/projects/website",
    title: "Website UI/UX Design & Development Case Study | Thirty9 Studio",
    description:
      "A clean custom-coded responsive experience. Stripping away template fatigue to build high-performance web applications.",
    robots: "index, follow",
    ogType: "article",
    lastmod: "2026-08-17",
    changefreq: "monthly",
    priority: "0.8",
    inSitemap: true,
    h1: "Website UI/UX Design & Development Case Study",
    summary:
      "Custom-coded responsive website and UI/UX case studies engineered by Thirty9 Studio.",
  },
  {
    path: "/projects/social-media",
    title: "Social Media Creative Case Study | Thirty9 Studio",
    description:
      "Your Brain Has a Better Memory Than Your Feed. We make creatives that have a fighting chance of sticking around.",
    robots: "index, follow",
    ogType: "article",
    lastmod: "2026-08-17",
    changefreq: "monthly",
    priority: "0.8",
    inSitemap: true,
    h1: "Social Media Creative Case Study",
    summary:
      "Social media creative campaigns, reels, carousels, and brand storytelling by Thirty9 Studio.",
  },
  {
    path: "/careers",
    title: "Careers at Thirty9 Studio | Mumbai Creative Agency",
    description:
      "Join our creative team in Goregaon East, Mumbai that values curiosity, collaboration, and work that makes an impact.",
    robots: "index, follow",
    ogType: "website",
    lastmod: "2026-08-17",
    changefreq: "monthly",
    priority: "0.7",
    inSitemap: true,
    h1: "Careers at Thirty9 Studio",
    summary:
      "Explore open roles in design, branding, motion graphics, and development at Thirty9 Studio in Mumbai.",
  },
  {
    path: "/blog",
    title: "Insights & Creative Journal | Thirty9 Studio",
    description:
      "Thoughts on branding, logo design, social media creativity, and the #30DaysChallenge from Thirty9 Studio in Mumbai.",
    robots: "index, follow",
    ogType: "website",
    lastmod: "2026-09-01",
    changefreq: "weekly",
    priority: "0.8",
    inSitemap: true,
    h1: "Thirty9 Studio Journal & Insights",
    summary:
      "Articles on brand identity, social media strategy, and creative challenges by Thirty9 Studio.",
  },
  {
    path: "/blog/if-we-remove-your-brand-name-will-the-logo-define-you",
    title: "Will Your Logo Define Your Brand? | Thirty9 Journal",
    description:
      "A thought on logos, identity, and the stories that make brands memorable. Discover what goes into building a logo people remember.",
    robots: "index, follow",
    ogType: "article",
    lastmod: "2026-07-26",
    changefreq: "monthly",
    priority: "0.7",
    inSitemap: true,
    h1: "If We Remove Your Brand Name, Will The Logo Define You?",
    summary:
      "An exploration of timeless logo design, brand recognition, and visual identity.",
  },
  {
    path: "/blog/30-days-30-creatives-challenge",
    title: "Creativity with Thirty9 Studio, Join the #30DaysChallenge",
    description:
      "Create a design, a reel, or a piece of content every day for 30 days and challenge yourself to see what creativity you can bring to life with us.",
    robots: "index, follow",
    ogType: "article",
    lastmod: "2026-07-13",
    changefreq: "monthly",
    priority: "0.7",
    inSitemap: true,
    h1: "30 Days 30 Creatives Challenge",
    summary:
      "A 30-day creative discipline challenge by Thirty9 Studio.",
  },
  {
    path: "/blog/like-follow-share-subscribe",
    title: "Social Media & Brand Creativity | Thirty9 Studio",
    description:
      "What makes people stop scrolling? From social media trends and creative ideas to brand identity and audience response, there’s more behind every post than meets the eye.",
    robots: "index, follow",
    ogType: "article",
    lastmod: "2026-08-14",
    changefreq: "monthly",
    priority: "0.7",
    inSitemap: true,
    h1: "Like, Follow, Share, Subscribe",
    summary:
      "How creative social media storytelling turns scrolling into brand memory.",
  },
  {
    path: "/blog/the-festive-post-nobody-asked-for",
    title: "The Festive Post Nobody Asked For | Thirty9 Studio",
    description:
      "Why do brands post for every festival? Explore what makes a festive social media post relevant, creative and worth noticing.",
    robots: "index, follow",
    ogType: "article",
    lastmod: "2026-09-01",
    changefreq: "monthly",
    priority: "0.7",
    inSitemap: true,
    h1: "The Festive Post Nobody Asked For",
    summary:
      "Why brands keep showing up for every festival and what makes a festive post worth noticing.",
  },
  {
    path: "/contact",
    title: "Contact | Get in Touch - Thirty9 Studio Pvt Ltd",
    description:
      "Contact Thirty9 Studio in Goregaon East, Mumbai. We'd love to hear from you and explore how we can build something meaningful together.",
    robots: "index, follow",
    ogType: "website",
    lastmod: "2026-12-08",
    changefreq: "monthly",
    priority: "0.9",
    inSitemap: true,
    h1: "Contact Thirty9 Studio — Goregaon East, Mumbai",
    summary:
      "Start a branding, design, or website project with Thirty9 Studio Private Limited in Goregaon East, Mumbai, India.",
  },
  {
    path: "/privacy-policy",
    title: "Privacy Policy | Thirty9 Studio",
    description:
      "Learn how we collect, use, and protect the information you share while using the Thirty9 Studio website and services.",
    robots: "index, follow",
    ogType: "website",
    lastmod: "2026-08-17",
    changefreq: "yearly",
    priority: "0.3",
    inSitemap: true,
    h1: "Privacy Policy",
  },
  {
    path: "/terms-of-service",
    title: "Terms of Service | Thirty9 Studio",
    description:
      "Read the terms that govern your use of our website, services, content, and other information provided by Thirty9 Studio.",
    robots: "index, follow",
    ogType: "website",
    lastmod: "2026-08-17",
    changefreq: "yearly",
    priority: "0.3",
    inSitemap: true,
    h1: "Terms of Service",
  },
  {
    path: "/sitemap",
    title: "Sitemap | Thirty9 Studio",
    description:
      "Browse every page on the Thirty9 Studio website, from services and projects to insights and company information.",
    robots: "index, follow",
    ogType: "website",
    lastmod: "2026-12-08",
    changefreq: "monthly",
    priority: "0.5",
    inSitemap: true,
    h1: "Website Sitemap",
  },
  {
    path: "/admin",
    title: "Admin | Thirty9 Studio",
    description: "Thirty9 Studio internal administration.",
    robots: "noindex, nofollow",
    inSitemap: false,
  },
  {
    path: "/cms",
    title: "CMS | Thirty9 Studio",
    description: "Thirty9 Studio internal content management.",
    robots: "noindex, nofollow",
    inSitemap: false,
  },
];

const PROJECT_DETAIL_ROUTES: RouteMeta[] = [
  {
    path: "/projects/aluslim-india",
    title: "Aluslim India Website Case Study | Thirty9 Studio",
    description: "Premium aluminium systems, built for modern architecture. The website mirrors that craftsmanship with structured product journeys and a clean, specification-first experience.",
    robots: "index, follow", ogType: "article", lastmod: "2026-12-17", changefreq: "monthly", priority: "0.7", inSitemap: true,
    h1: "Aluslim India Website Design & Development",
    summary: "Industrial complexity, architectural interface, and high-end engagement in a refined website experience.",
  },
  {
    path: "/projects/istreet-network",
    title: "iStreet Network Website Case Study | Thirty9 Studio",
    description: "A technology ecosystem enabling intelligent, AI-native enterprises. Designed to simplify complexity with intuitive navigation and a purposeful information flow.",
    robots: "index, follow", ogType: "article", lastmod: "2026-12-17", changefreq: "monthly", priority: "0.7", inSitemap: true,
    h1: "iStreet Network Website Design & Development",
    summary: "A purposeful digital experience designed to simplify complexity for an intelligent, AI-native enterprise.",
  },
  {
    path: "/projects/byvtymudeti",
    title: "Byvty Mudeti Website Case Study | Thirty9 Studio",
    description: "A centuries-old Sanskrit institution preserving knowledge for generations to come. The website blends heritage with modern design, making every journey feel timeless yet intuitive.",
    robots: "index, follow", ogType: "article", lastmod: "2026-12-17", changefreq: "monthly", priority: "0.7", inSitemap: true,
    h1: "Byvty Mudeti Website Design & Development",
    summary: "A modern, intuitive website experience for a centuries-old Sanskrit institution.",
  },
  {
    path: "/projects/kliq-store",
    title: "Kliq International Website Case Study | Thirty9 Studio",
    description: "Premium architectural hardware curated for contemporary spaces. We built an e-commerce experience where every collection is effortless to discover and explore.",
    robots: "index, follow", ogType: "article", lastmod: "2026-12-17", changefreq: "monthly", priority: "0.7", inSitemap: true,
    h1: "Kliq International Website Design & Development",
    summary: "A premium e-commerce experience for architectural hardware, designed around effortless product discovery.",
  },
  {
    path: "/projects/medinovation",
    title: "Medinovation Website Case Study | Thirty9 Studio",
    description: "Healthcare solutions backed by innovation and expertise. The website builds confidence through clear hierarchy, refined layouts, and meaningful content flow.",
    robots: "index, follow", ogType: "article", lastmod: "2026-12-17", changefreq: "monthly", priority: "0.7", inSitemap: true,
    h1: "Medinovation Website Design & Development",
    summary: "A clear, accessible website that helps healthcare partners understand complex diagnostic solutions.",
  },
  {
    path: "/projects/krypton-webos",
    title: "Krypton WebOS UI/UX Case Study | Thirty9 Studio",
    description: "Conceptualization, interface styling, and user experience mapping for Krypton’s new creative interface layouts.",
    robots: "index, follow", ogType: "article", lastmod: "2026-12-17", changefreq: "monthly", priority: "0.7", inSitemap: true,
    h1: "Krypton WebOS",
  },
  {
    path: "/projects/synapse-cinematic",
    title: "Synapse Cinematic Motion Design Case Study | Thirty9 Studio",
    description: "Custom ambient liquid silk opening titles and transitions representing data flows through neural nodes.",
    robots: "index, follow", ogType: "article", lastmod: "2026-12-17", changefreq: "monthly", priority: "0.7", inSitemap: true,
    h1: "Synapse Cinematic",
  },
  {
    path: "/projects/veloce-launch",
    title: "Veloce Launch Campaign Case Study | Thirty9 Studio",
    description: "A multi-channel, high-concept campaign bridging physical events in Mumbai and digital experiences across global markets.",
    robots: "index, follow", ogType: "article", lastmod: "2026-12-17", changefreq: "monthly", priority: "0.7", inSitemap: true,
    h1: "Veloce Launch",
  },
  {
    path: "/projects/genesis-event",
    title: "Genesis Event Experience Case Study | Thirty9 Studio",
    description: "Interactive workspace experience setup, hybrid set design, and real-time volumetric projection displays.",
    robots: "index, follow", ogType: "article", lastmod: "2026-12-17", changefreq: "monthly", priority: "0.7", inSitemap: true,
    h1: "Genesis Event",
  },
  {
    path: "/projects/zenith-design",
    title: "Zenith Design Website Case Study | Thirty9 Studio",
    description: "Interactive 3D real estate mapping, cinematic transitions, and fluid editorial scrolling typography.",
    robots: "index, follow", ogType: "article", lastmod: "2026-12-17", changefreq: "monthly", priority: "0.7", inSitemap: true,
    h1: "Zenith Design",
  },
];

export const PUBLIC_ROUTES: RouteMeta[] = [...STATIC_PUBLIC_ROUTES, ...PROJECT_DETAIL_ROUTES];

const ROUTE_MAP = new Map<string, RouteMeta>(
  PUBLIC_ROUTES.map((route) => [route.path, route])
);

export function normalizePath(reqPath: string): string {
  const clean = reqPath.split("?")[0].replace(/\/+$/, "");
  return clean === "" ? "/" : clean;
}

export function getRouteMeta(reqPath: string): RouteMeta | null {
  const normalized = normalizePath(reqPath);
  return ROUTE_MAP.get(normalized) ?? null;
}

export function getCanonicalUrl(reqPath: string): string {
  const normalized = normalizePath(reqPath);
  return normalized === "/" ? `${SITE_URL}/` : `${SITE_URL}${normalized}`;
}
