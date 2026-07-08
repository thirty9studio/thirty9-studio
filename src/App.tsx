import React, { useState, useEffect, useRef, Suspense } from "react";
import Lenis from "lenis";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import AICompanion from "./components/AICompanion";
import WhatsAppChatbot from "./components/WhatsAppChatbot";
import ActivePanelModal from "./components/ActivePanelModal";
import Thirty9Logo from "./components/Thirty9Logo";
import CustomCursor from "./components/CustomCursor";
import ScrollProgress from "./components/ScrollProgress";
import Thirty9Sculpture from "./components/Thirty9Sculpture";
import ClientTicker from "./components/ClientTicker";
import ScrollToTop from "./components/ScrollToTop";
import AmbientLightBleed from "./components/AmbientLightBleed";

// Views (lazy loaded for maximum performance and code splitting)
const HomeView = React.lazy(() => import("./components/views/HomeView"));
const AboutView = React.lazy(() => import("./components/views/AboutView"));
const ServicesView = React.lazy(() => import("./components/views/ServicesView"));
const ProjectsView = React.lazy(() => import("./components/views/ProjectsView"));
const CareersView = React.lazy(() => import("./components/views/CareersView"));
const BlogView = React.lazy(() => import("./components/views/BlogView"));
const ContactView = React.lazy(() => import("./components/views/ContactView"));
const PrivacyPolicyView = React.lazy(() => import("./components/views/PrivacyPolicyView"));
const TermsOfServiceView = React.lazy(() => import("./components/views/TermsOfServiceView"));
const SitemapView = React.lazy(() => import("./components/views/SitemapView"));
const NotFoundView = React.lazy(() => import("./components/views/NotFoundView"));

// Data
import {
  PROJECTS_DATA,
  SERVICE_CATEGORIES_DATA,
  STUDIO_STATS,
  PROCESS_STEPS,
  TESTIMONIALS_DATA,
  TEAM_MEMBERS_DATA,
  CAREER_POSITIONS_DATA,
  BLOG_POSTS_DATA,
} from "./data";

import { Project } from "./types";
import { motion, AnimatePresence } from "motion/react";
import { ShieldCheck, Cpu, Aperture, Sparkles, Sliders, ArrowUpRight } from "lucide-react";

// Reference our exact generated premium visual assets
import brandingMockup from "./assets/images/thirty9_branding_mockup_1779700253461.png";
import uxMockup from "./assets/images/thirty9_ux_mockup_1779700274556.png";
import motionMockup from "./assets/images/thirty9_motion_mockup_1779700295426.png";

export default function App() {
  // Derive initial tab from URL path so refresh / deep links work
  const getTabFromPath = (path: string): string => {
    const segment = path.replace(/^\//, "").split("/")[0];
    if (segment === "") return "home";
    const valid = ["home", "services", "about-us", "projects", "careers", "blog", "contact", "privacy-policy", "terms-of-service", "sitemap"];
    return valid.includes(segment) ? segment : "not-found";
  };

  // Extract project slug from /projects/:id URLs
  const getProjectSlugFromPath = (path: string): string | null => {
    const parts = path.replace(/^\//, "").split("/");
    return parts[0] === "projects" && parts[1] ? parts[1] : null;
  };

  const [currentTab, setCurrentTabState] = useState<string>(
    getTabFromPath(window.location.pathname)
  );
  const [language, setLanguage] = useState<"EN" | "HI">("EN");
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  // Wrapper that updates both state and browser URL
  const setCurrentTab = (tab: string) => {
    const path = tab === "home" ? "/" : `/${tab}`;
    window.history.pushState({ tab }, "", path);
    setCurrentTabState(tab);
  };

  // Keep in sync with browser back / forward buttons
  useEffect(() => {
    const onPopState = (e: PopStateEvent) => {
      const tab = e.state?.tab ?? getTabFromPath(window.location.pathname);
      setCurrentTabState(tab);
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  // Initial project slug from URL (e.g. /projects/aether-carbon on page load)
  const initialProjectSlug = getProjectSlugFromPath(window.location.pathname);

  // Custom Loading Animation Screen State
  const [loading, setLoading] = useState(true);
  const [loadProgress, setLoadProgress] = useState(0);
  const [loadingText, setLoadingText] = useState("Calibrating holographic grid...");
  const [transitionState, setTransitionState] = useState<"loading" | "portal" | "done">("loading");
  const globalCanvasRef = useRef<HTMLCanvasElement>(null);
  const globalMouseRef = useRef({ x: 0, y: 0, active: false });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      globalMouseRef.current.x = e.clientX;
      globalMouseRef.current.y = e.clientY;
      globalMouseRef.current.active = true;
    };
    const handleMouseLeave = () => {
      globalMouseRef.current.active = false;
    };
    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseleave", handleMouseLeave);

    // Dynamically expose the global mouse ref for sub-components like the spotlight reveal
    (window as any).globalMouseRef = globalMouseRef;

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseleave", handleMouseLeave);
      delete (window as any).globalMouseRef;
    };
  }, []);

  // Disable automatic scroll restoration on load and force scroll to top
  useEffect(() => {
    if (typeof window !== "undefined" && "scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    window.scrollTo(0, 0);
  }, []);

  // Initialize unified Lenis momentum physics smooth-scrolling engine for buttery fluid zoom parallax
  useEffect(() => {
    const lenisInstance = new Lenis({
      lerp: 0.09,
      orientation: "vertical",
      gestureOrientation: "vertical",
      smoothWheel: true,
      wheelMultiplier: 1.0,
      syncTouch: false, // Let mobile/touch devices use native GPU-accelerated touch scroll for 0 lag
    });

    // Handle frame loops via direct requestAnimationFrame
    let rafId: number;
    const updateLenis = (time: number) => {
      lenisInstance.raf(time);
      rafId = requestAnimationFrame(updateLenis);
    };
    rafId = requestAnimationFrame(updateLenis);

    (window as any).lenis = lenisInstance;

    // Immediately stop Lenis scroll on mount as preloader is active
    lenisInstance.stop();

    return () => {
      cancelAnimationFrame(rafId);
      lenisInstance.destroy();
      delete (window as any).lenis;
    };
  }, []);


  // WebGL Interactive Premium Liquid Gradient Surface (Unified Brand Experience)
  useEffect(() => {
    const canvas = globalCanvasRef.current;
    if (!canvas) return;

    // Skip WebGL and 2D canvas animation loops entirely on mobile/touch screens to avoid scroll lag and battery drain
    const isMobile = window.innerWidth < 768 || ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
    if (isMobile) {
      canvas.width = 0;
      canvas.height = 0;
      canvas.style.display = "none";
      return;
    }

    let gl: WebGLRenderingContext | null = null;
    try {
      gl = canvas.getContext("webgl", { alpha: false, depth: false, antialias: true, stencil: false }) as WebGLRenderingContext | null;
    } catch (e) {
      console.warn("WebGL not supported for global backdrop, resorting to 2D canvas simulation.", e);
    }

    let isWebGL = !!gl;
    let animationFrameId: number;

    // Scale factor for heavy full-screen fragment shader rendering optimization.
    // Downscaling the rendering buffer to 30% of the screen size reduces pixel shading computations by 91%,
    // eliminating scroll and mouse lag completely. Hardware bilinear interpolation natively upscales
    // the soft gaseous liquid gradient back to full screen size with zero loss in visual quality.
    const resolutionScale = 0.3;

    let width = window.innerWidth * resolutionScale;
    let height = window.innerHeight * resolutionScale;
    canvas.width = width;
    canvas.height = height;

    // Resizing logic
    const resizeCanvas = () => {
      if (!canvas) return;
      width = window.innerWidth * resolutionScale;
      height = window.innerHeight * resolutionScale;
      canvas.width = width;
      canvas.height = height;
      if (gl) {
        gl.viewport(0, 0, canvas.width, canvas.height);
      }
    };
    resizeCanvas();

    // Fallback Canvas 2D
    let ctx2d: CanvasRenderingContext2D | null = null;
    if (!gl) {
      isWebGL = false;
      ctx2d = canvas.getContext("2d");
    }

    // Smoothed mouse state
    let currentMouseX = width / 2;
    let currentMouseY = height / 2;
    let targetMouseX = width / 2;
    let targetMouseY = height / 2;

    const vShaderSource = `
      attribute vec2 position;
      void main() {
        gl_Position = vec4(position, 0.0, 1.0);
      }
    `;

    const fShaderSource = `
      precision highp float;
      uniform vec2 u_resolution;
      uniform float u_time;
      uniform vec2 u_mouse;

      float random(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(mix(random(i + vec2(0.0, 0.0)), random(i + vec2(1.0, 0.0)), u.x),
                   mix(random(i + vec2(0.0, 1.0)), random(i + vec2(1.0, 1.0)), u.x), u.y);
      }

      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        vec2 shift = vec2(100.0);
        mat2 rot = mat2(cos(0.5), sin(0.5), -sin(0.5), cos(0.5));
        for (int i = 0; i < 2; ++i) {
          v += a * noise(p);
          p = rot * p * 2.0 + shift;
          a *= 0.5;
        }
        return v;
      }

      void main() {
        vec2 uv = gl_FragCoord.xy / u_resolution.xy;
        vec2 aspectUV = uv;
        aspectUV.x *= u_resolution.x / u_resolution.y;

        // Smoothly process interactive coordinates
        vec2 m = u_mouse / u_resolution.xy;
        m.x *= u_resolution.x / u_resolution.y;

        // Domain warping coordinates
        vec2 p = aspectUV * 1.5;
        float t = u_time * 0.12;

        // Warping layer 1
        vec2 q = vec2(
          fbm(p + vec2(t * 0.4, t * 0.2)),
          fbm(p + vec2(t * -0.15, t * 0.3))
        );

        // Vector tracking mouse distance to shift light
        vec2 mouseDist = aspectUV - m;
        float dist = length(mouseDist);
        float mouseInfluence = smoothstep(1.5, 0.0, dist) * 0.35;

        // Warping layer 2 with parallax mouse influence
        vec2 r = vec2(
          fbm(p + q + vec2(t * 0.5 + mouseDist.x * mouseInfluence, t * 0.7)),
          fbm(p + q + vec2(t * -0.3, t * 0.45 + mouseDist.y * mouseInfluence))
        );

        // Evolving continuous density warping
        float f = fbm(p + r + q);

        // Luxury Dark Brand Palette
        vec3 pureBlack   = vec3(0.0, 0.0, 0.0);
        vec3 darkSurface = vec3(0.05, 0.05, 0.05);
        vec3 primaryRed  = vec3(0.91, 0.15, 0.16); /* #e9262a */
        vec3 secondaryRed = vec3(0.75, 0.08, 0.10); /* Deep crimson red */
        vec3 accentGlow  = vec3(1.0, 0.25, 0.25); /* Vibrant glowing red */

        vec3 color = pureBlack;
        color = mix(color, darkSurface, smoothstep(0.12, 0.60, f));

        float redMask = smoothstep(0.35, 0.75, length(q));
        color = mix(color, primaryRed * 0.12, redMask);

        float secondaryRedMask = smoothstep(0.40, 0.85, length(r));
        color = mix(color, secondaryRed * 0.08, secondaryRedMask);

        // Soft, elegant interaction glow near cursor
        float interactionGlow = smoothstep(0.9, 0.0, dist);
        color = mix(color, accentGlow * 0.22, interactionGlow);

        // Subtle paper grain (Disabled)
        vec2 grainUV = uv * u_resolution.xy;
        float grain = fract(sin(dot(grainUV, vec2(12.9898, 78.233))) * 43758.5453);
        color += (grain - 0.5) * 0.0;

        // Rich subtle luxury book vignette
        float vignette = uv.x * uv.y * (1.0 - uv.x) * (1.0 - uv.y);
        vignette = clamp(pow(16.0 * vignette, 0.22), 0.0, 1.0);
        color *= mix(0.72, 1.0, vignette);

        gl_FragColor = vec4(color, 1.0);
      }
    `;

    // WebGL Initialization Helpers
    let program: WebGLProgram | null = null;
    let positionAttributeLocation = -1;
    let positionBuffer: WebGLBuffer | null = null;
    let uResolutionLocation: WebGLUniformLocation | null = null;
    let uTimeLocation: WebGLUniformLocation | null = null;
    let uMouseLocation: WebGLUniformLocation | null = null;

    if (isWebGL && gl) {
      const vs = gl.createShader(gl.VERTEX_SHADER);
      if (vs) {
        gl.shaderSource(vs, vShaderSource);
        gl.compileShader(vs);
      }

      const fs = gl.createShader(gl.FRAGMENT_SHADER);
      if (fs) {
        gl.shaderSource(fs, fShaderSource);
        gl.compileShader(fs);
        if (!gl.getShaderParameter(fs, gl.COMPILE_STATUS)) {
          console.error("Shader compilation error in global backdrop:", gl.getShaderInfoLog(fs));
          isWebGL = false;
        }
      }

      if (isWebGL && vs && fs) {
        program = gl.createProgram();
        if (program) {
          gl.attachShader(program, vs);
          gl.attachShader(program, fs);
          gl.linkProgram(program);
          if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
            console.error("Program linking error in global backdrop:", gl.getProgramInfoLog(program));
            isWebGL = false;
          }
        }
      }

      if (isWebGL && program) {
        positionAttributeLocation = gl.getAttribLocation(program, "position");
        uResolutionLocation = gl.getUniformLocation(program, "u_resolution");
        uTimeLocation = gl.getUniformLocation(program, "u_time");
        uMouseLocation = gl.getUniformLocation(program, "u_mouse");

        positionBuffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
          -1, -1,
          1, -1,
          -1, 1,
          -1, 1,
          1, -1,
          1, 1,
        ]), gl.STATIC_DRAW);
      }
    }

    let startTime = performance.now();

    const handleResize = () => {
      resizeCanvas();
    };
    window.addEventListener("resize", handleResize);

    const tick = () => {
      // Pause updates and drawing if tab is in the background
      if (document.hidden) {
        animationFrameId = requestAnimationFrame(tick);
        return;
      }

      const currentTime = performance.now();
      const elapsedSeconds = (currentTime - startTime) * 0.001;

      // Mouse interactive position tracking
      const mouseActive = globalMouseRef.current.active;
      if (mouseActive) {
        targetMouseX = globalMouseRef.current.x * resolutionScale;
        targetMouseY = (window.innerHeight - globalMouseRef.current.y) * resolutionScale;
      } else {
        const idleTime = currentTime * 0.0006;
        targetMouseX = (width * 0.5 + Math.cos(idleTime) * width * 0.15);
        targetMouseY = (height * 0.5 + Math.sin(idleTime * 0.8) * height * 0.1);
      }

      // Smooth interpolation for heavy flow feel
      currentMouseX += (targetMouseX - currentMouseX) * 0.035;
      currentMouseY += (targetMouseY - currentMouseY) * 0.035;

      if (isWebGL && gl && program) {
        gl.useProgram(program);
        gl.enableVertexAttribArray(positionAttributeLocation);
        gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
        gl.vertexAttribPointer(positionAttributeLocation, 2, gl.FLOAT, false, 0, 0);

        gl.uniform2f(uResolutionLocation, canvas.width, canvas.height);
        gl.uniform1f(uTimeLocation, elapsedSeconds);
        gl.uniform2f(uMouseLocation, currentMouseX, currentMouseY);

        gl.drawArrays(gl.TRIANGLES, 0, 6);
      } else if (ctx2d) {
        ctx2d.clearRect(0, 0, width, height);

        const gradient = ctx2d.createRadialGradient(
          currentMouseX,
          height - currentMouseY,
          15,
          currentMouseX,
          height - currentMouseY,
          width * 0.7
        );

        gradient.addColorStop(0, "#1F0805");
        gradient.addColorStop(0.32, "#0D0302");
        gradient.addColorStop(0.68, "#050100");
        gradient.addColorStop(1, "#000000");

        ctx2d.fillStyle = gradient;
        ctx2d.fillRect(0, 0, width, height);
      }

      animationFrameId = requestAnimationFrame(tick);
    };

    tick();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  // Simulate premium loading phase
  useEffect(() => {
    const loadingTexts = [
      "CRAFTING VISUAL IDEAS...",
      "PERFECTING TYPOGRAPHY...",
      "BLENDING AMBIENT LIGHTS...",
      "PREPARING CREATIVE VISUALS...",
      "OPENING THE PORTAL..."
    ];

    const startTime = Date.now();
    const duration = 2500; // 2.5 seconds (2500ms) duration

    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const pct = Math.min((elapsed / duration) * 100, 100);

      setLoadProgress(Math.floor(pct));

      // Gently scale loading text
      const textIdx = Math.floor((pct / 100) * loadingTexts.length);
      const safeIdx = Math.min(textIdx, loadingTexts.length - 1);
      if (loadingTexts[safeIdx]) {
        setLoadingText(loadingTexts[safeIdx]);
      }

      if (pct >= 100) {
        clearInterval(interval);
        // Trigger the iris reveal immediately
        setTransitionState("portal");
      }
    }, 40);

    return () => clearInterval(interval);
  }, []);

  // Listen for the portal transition being active and handle loading state cleanup with safety duration
  useEffect(() => {
    if (transitionState === "portal") {
      const timeout = setTimeout(() => {
        setLoading(false);
        setTransitionState("done");
        (window as any).THIRTY9_LOADER_DONE = true;
        window.dispatchEvent(new CustomEvent("loaderDone"));
      }, 3500);
      return () => clearTimeout(timeout);
    }
  }, [transitionState]);

  // Scroll to top of page on tab switch and maintain high-fidelity synchrony with Lenis momentum
  useEffect(() => {
    window.scrollTo(0, 0);
    const lenis = (window as any).lenis;
    if (lenis) {
      lenis.scrollTo(0, { immediate: true });
    }

    // Dynamic SEO Meta updates
    const tabMeta: Record<string, { title: string; desc: string }> = {
      "home": {
        title: "Thirty9 Studio | Creative Design & Branding  Agency",
        desc: "Thirty9 Studio helps businesses create thoughtful identities, websites, and digital experiences that leave a lasting impression."
      },
      "services": {
        title: "Services - Design | Branding | Web Development",
        desc: "Discover how we help brands through strategy, design, websites, content, and creative thinking."
      },
      "about-us": {
        title: "About - Our Story | Thirty9 Studio",
        desc: "Meet the people, ideas, and values behind Thirty9 Studio. Learn how our approach turns business goals into meaningful creative work."
      },
      "projects": {
        title: "Branding Portfolio | Thirty9 Studio",
        desc: "Explore our creativity across branding, websites, social media, and visual identity, created for businesses with ambitious ideas."
      },
      "careers": {
        title: "Careers at Thirty9 Studio",
        desc: "Join our team that values curiosity, collaboration, and work that makes an impact."
      },
      "blog": {
        title: "Branding Insights | Thirty9 Studio",
        desc: "Read our thoughts on branding, creativity, design, and business, along with practical ideas to help brands grow with clarity."
      },
      "contact": {
        title: "Contact | Get in touch - Thirty9 Studio Pvt Ltd",
        desc: "We'd love to hear you out and explore how we can build something meaningful together."
      },
      "privacy-policy": {
        title: "Privacy Policy | Thirty9 Studio",
        desc: "Learn how we collect, use, and protect the information you share while using the Thirty9 Studio website and services."
      },
      "terms-of-service": {
        title: "Terms of Service | Thirty9 Studio",
        desc: "Read the terms that govern your use of our website, services, content, and other information provided by Thirty9 Studio."
      },
      "sitemap": {
        title: "Sitemap | Thirty9 Studio",
        desc: "Browse every page on the Thirty9 Studio website, from services and projects to insights and company information."
      },
      "not-found": {
        title: "404 // Coordinate Out of Boundaries",
        desc: "The requested directory coordinate does not exist. Return to the Thirty9 Studio creative portal."
      }
    };

    const meta = tabMeta[currentTab] || tabMeta["home"];
    document.title = meta.title;

    let descEl = document.querySelector('meta[name="description"]');
    if (!descEl) {
      descEl = document.createElement('meta');
      descEl.setAttribute('name', 'description');
      document.head.appendChild(descEl);
    }
    descEl.setAttribute('content', meta.desc);

    let canonicalEl = document.querySelector('link[rel="canonical"]');
    if (!canonicalEl) {
      canonicalEl = document.createElement('link');
      canonicalEl.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalEl);
    }
    const canonicalUrl = `https://www.thirty9studio.com${currentTab === "home" ? "" : `/${currentTab}`}`;
    canonicalEl.setAttribute('href', canonicalUrl);

    // Update OpenGraph & Twitter tags for dynamic SEO syncing
    const ogTitleEl = document.querySelector('meta[property="og:title"]');
    if (ogTitleEl) ogTitleEl.setAttribute('content', meta.title);

    const ogDescEl = document.querySelector('meta[property="og:description"]');
    if (ogDescEl) ogDescEl.setAttribute('content', meta.desc);

    const ogUrlEl = document.querySelector('meta[property="og:url"]');
    if (ogUrlEl) ogUrlEl.setAttribute('content', canonicalUrl);

    const twitterTitleEl = document.querySelector('meta[name="twitter:title"]');
    if (twitterTitleEl) twitterTitleEl.setAttribute('content', meta.title);

    const twitterDescEl = document.querySelector('meta[name="twitter:description"]');
    if (twitterDescEl) twitterDescEl.setAttribute('content', meta.desc);
  }, [currentTab]);

  // Lock body scroll and Lenis during preloader phase and project details modal overlay
  useEffect(() => {
    const lenis = (window as any).lenis;
    if (transitionState !== "done") {
      document.documentElement.style.overflow = "hidden";
      document.body.style.overflow = "hidden";
      if (lenis) lenis.stop();
    } else {
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
      if (selectedProject) {
        document.body.style.overflow = "hidden";
        if (lenis) lenis.stop();
      } else {
        if (lenis) lenis.start();
      }
    }
    return () => {
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
    };
  }, [transitionState, selectedProject]);


  return (
    <div className="bg-black text-white min-h-screen relative overflow-x-hidden font-sans select-none selection:bg-[#e9262a] selection:text-white">
      {/* Premium custom mouse rendering pointer */}
      <CustomCursor />

      {/* 1. CINEMATIC BACKGROUND COMPONENT — ARTISTIC WEBGL SURFACE */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden bg-black">
        <canvas
          ref={globalCanvasRef}
          className="absolute inset-0 w-full h-full opacity-100"
        />
      </div>

      {/* Global edge light-bleed ambient aura changing with tab selection */}
      <AmbientLightBleed currentTab={currentTab} />

      {/* 2. CORE STUDIO EXPERIENCE VIEW FRAMEWORK (Always mounted, beautifully fades and scales in behind the doors) */}
      <motion.div
        key="experience"
        initial={{ opacity: 0, scale: 0.96 }}
        animate={
          transitionState === "loading"
            ? { opacity: 0, scale: 0.96 }
            : { opacity: 1, scale: 1 }
        }
        transition={{
          duration: 2.2,
          ease: [0.16, 1, 0.3, 1],
          delay: 0.8 // synchronizes precisely as the doors swing open
        }}
        style={{
          filter: transitionState === "loading" ? "blur(6px)" : "none",
          transition: "filter 2.2s cubic-bezier(0.16, 1, 0.3, 1) 0.8s"
        }}
        className="flex flex-col min-h-screen relative z-10 w-full max-w-full"
      >
        {/* Smooth animated scroll indicator */}
        <ScrollProgress />

        {/* Exclusive Global Head Navigation */}
        <Navbar currentTab={currentTab} setCurrentTab={setCurrentTab} language={language} setLanguage={setLanguage} />

        <main className="flex-1 relative w-full max-w-full min-h-[75vh]">
          <AnimatePresence mode="popLayout">
            {transitionState !== "loading" && (
              <motion.div
                key={currentTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="w-full"
              >
                <Suspense fallback={null}>
                  {currentTab === "home" && (
                    <HomeView
                      projects={PROJECTS_DATA}
                      services={SERVICE_CATEGORIES_DATA}
                      stats={STUDIO_STATS}
                      process={PROCESS_STEPS}
                      testimonials={TESTIMONIALS_DATA}
                      setSelectedProject={setSelectedProject}
                      setCurrentTab={setCurrentTab}
                      brandingImg={brandingMockup}
                      uiuxImg={uxMockup}
                      motionImg={motionMockup}
                      language={language}
                      isLoaderDone={transitionState === "done"}
                      isPortalStarted={true}
                    />
                  )}
                  {currentTab === "services" && (
                    <ServicesView
                      services={SERVICE_CATEGORIES_DATA}
                      setCurrentTab={setCurrentTab}
                    />
                  )}
                  {currentTab === "about-us" && (
                    <AboutView team={TEAM_MEMBERS_DATA} setCurrentTab={setCurrentTab} language={language} />
                  )}
                  {currentTab === "projects" && (
                    <ProjectsView
                      projects={PROJECTS_DATA}
                      setSelectedProject={setSelectedProject}
                      brandingImg={brandingMockup}
                      uiuxImg={uxMockup}
                      motionImg={motionMockup}
                      initialProjectSlug={initialProjectSlug}
                    />
                  )}
                  {currentTab === "careers" && (
                    <CareersView positions={CAREER_POSITIONS_DATA} />
                  )}
                  {currentTab === "blog" && (
                    <BlogView
                      posts={BLOG_POSTS_DATA}
                      brandingImg={brandingMockup}
                      uiuxImg={uxMockup}
                      motionImg={motionMockup}
                    />
                  )}
                  {currentTab === "contact" && (
                    <ContactView />
                  )}
                  {currentTab === "privacy-policy" && (
                    <PrivacyPolicyView />
                  )}
                  {currentTab === "terms-of-service" && (
                    <TermsOfServiceView />
                  )}
                  {currentTab === "sitemap" && (
                    <SitemapView setCurrentTab={setCurrentTab} />
                  )}
                  {currentTab === "not-found" && (
                    <NotFoundView setCurrentTab={setCurrentTab} />
                  )}
                </Suspense>
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        {/* Trusted Client logos infinite running strip ticker - home page only */}
        {currentTab === "home" && <ClientTicker />}

        {/* Exclusive Global Footer */}
        <Footer setCurrentTab={setCurrentTab} />

        {/* Synthetic AI Advisory Floating Agent */}
        {currentTab !== "contact" && <AICompanion />}

        {/* Floating WhatsApp Chatbot */}
        {currentTab !== "contact" && <WhatsAppChatbot />}

        {/* Smooth easing Scroll to Top component */}
        <ScrollToTop />

        {/* Storytelling case study popup */}
        <AnimatePresence>
          {selectedProject && (
            <ActivePanelModal
              project={selectedProject}
              onClose={() => setSelectedProject(null)}
              brandingImg={brandingMockup}
              uiuxImg={uxMockup}
              motionImg={motionMockup}
            />
          )}
        </AnimatePresence>
      </motion.div>

      {/* 3. CINEMATIC MULTI-PANEL DOOR PRELOADER OVERLAY */}
      <AnimatePresence>
        {loading && (
          <motion.div
            key="door-loader-container"
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45 }}
            style={{ perspective: "1600px", transformStyle: "preserve-3d" }}
            className="fixed inset-0 z-[100] overflow-hidden pointer-events-none"
          >
            {/* Left Door Panel */}
            <motion.div
              initial={{ rotateY: 0 }}
              animate={
                transitionState === "portal"
                  ? { rotateY: -105, opacity: [1, 1, 0.9, 0] }
                  : { rotateY: 0, opacity: 1 }
              }
              transition={{
                rotateY: { duration: 3.2, ease: [0.3, 0.05, 0.1, 1.0] },
                opacity: { duration: 3.2, times: [0, 0.7, 0.9, 1], ease: "linear" },
                delay: 0.1
              }}
              style={{ transformOrigin: "left center" }}
              className="absolute left-0 top-0 w-1/2 h-full bg-[#050505] pointer-events-auto border-r border-[#e9262a]/25 overflow-hidden flex items-center justify-end shadow-[25px_0_60px_rgba(0,0,0,0.9)]"
            >
              {/* Luxury Inset Panel Border for tactile physical look */}
              <div className="absolute inset-8 sm:inset-12 border border-white/[0.02] pointer-events-none rounded-lg" />
              <div className="absolute inset-16 sm:inset-24 border border-white/[0.01] pointer-events-none rounded" />

              {/* Symmetrical grid backdrop for left door */}
              <div
                className="absolute inset-0 opacity-[0.03] pointer-events-none"
                style={{
                  backgroundImage: "linear-gradient(to right, rgba(255, 255, 255, 0.1) 1px, transparent 1px), linear-gradient(to bottom, rgba(255, 255, 255, 0.1) 1px, transparent 1px)",
                  backgroundSize: "44px 44px",
                  backgroundPosition: "right center"
                }}
              />
              <div className="absolute top-12 left-12 text-left hidden sm:block">
                <span className="font-mono text-[9px] tracking-[0.4em] text-white/40 block mb-1 uppercase font-semibold">
                  Thirty9 Studio
                </span>
                <span className="font-sans font-light text-[8px] text-zinc-400 tracking-[0.2em] block uppercase">
                  CREATIVE PATHWAYS // LVL39
                </span>
              </div>

              {/* Vertical blueprint divider light bleed detail with glow */}
              <div className="h-full w-[2px] bg-gradient-to-b from-transparent via-[#e9262a] to-transparent absolute right-0 top-0 shadow-[0_0_15px_rgba(233,38,42,0.95),_0_0_5px_rgba(233,38,42,0.8)]" />
            </motion.div>

            {/* Right Door Panel */}
            <motion.div
              initial={{ rotateY: 0 }}
              animate={
                transitionState === "portal"
                  ? { rotateY: 105, opacity: [1, 1, 0.9, 0] }
                  : { rotateY: 0, opacity: 1 }
              }
              transition={{
                rotateY: { duration: 3.2, ease: [0.3, 0.05, 0.1, 1.0] },
                opacity: { duration: 3.2, times: [0, 0.7, 0.9, 1], ease: "linear" },
                delay: 0.1
              }}
              style={{ transformOrigin: "right center" }}
              onAnimationComplete={() => {
                if (transitionState === "portal") {
                  setLoading(false);
                  setTransitionState("done");
                }
              }}
              className="absolute right-0 top-0 w-1/2 h-full bg-[#050505] pointer-events-auto border-l border-[#e9262a]/25 overflow-hidden flex items-center justify-start shadow-[-25px_0_60px_rgba(0,0,0,0.9)]"
            >
              {/* Luxury Inset Panel Border for tactile physical look */}
              <div className="absolute inset-8 sm:inset-12 border border-white/[0.02] pointer-events-none rounded-lg" />
              <div className="absolute inset-16 sm:inset-24 border border-white/[0.01] pointer-events-none rounded" />

              {/* Symmetrical grid backdrop for right door */}
              <div
                className="absolute inset-0 opacity-[0.03] pointer-events-none"
                style={{
                  backgroundImage: "linear-gradient(to right, rgba(255, 255, 255, 0.1) 1px, transparent 1px), linear-gradient(to bottom, rgba(255, 255, 255, 0.1) 1px, transparent 1px)",
                  backgroundSize: "44px 44px",
                  backgroundPosition: "left center"
                }}
              />
              <div className="absolute top-12 right-12 text-right hidden sm:block font-mono text-[8px] tracking-[0.2em] text-zinc-500 uppercase">
                WELCOME // EXPLORE
              </div>

              {/* Vertical blueprint divider light bleed detail with glow */}
              <div className="h-full w-[2px] bg-gradient-to-b from-transparent via-[#e9262a] to-transparent absolute left-0 top-0 shadow-[0_0_15px_rgba(233,38,42,0.95),_0_0_5px_rgba(233,38,42,0.8)]" />
            </motion.div>

            {/* Centerpiece Floating Loader Card */}
            <AnimatePresence>
              {transitionState === "loading" && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.85, filter: "blur(12px)" }}
                  transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20 w-full max-w-md sm:max-w-lg px-6 pointer-events-auto"
                >
                  <div className="relative relative-3d-glow flex flex-col items-center justify-center bg-[#070707] border border-white/[0.035] rounded-3xl p-8 sm:p-12 md:p-14 shadow-[0_45px_95px_rgba(0,0,0,0.9)] text-center">
                    <div className="absolute inset-0 bg-gradient-to-b from-white/[0.01] to-transparent rounded-3xl pointer-events-none" />
                    <div className="absolute -inset-4 bg-[#e9262a]/15 rounded-full blur-[40px] pointer-events-none" />

                    <div className="relative z-10 text-white font-sans text-base sm:text-lg md:text-xl lg:text-2xl tracking-[0.05em] font-black uppercase leading-tight select-none">
                      Oh! So you are <br />
                      <span className="text-[#e9262a]">finally here.</span>
                    </div>

                    {/* Slender progression track */}
                    <div className="mt-10 w-full flex flex-col items-center gap-3 relative z-10">
                      <div className="w-full h-[1.5px] bg-[#1a1a1a] overflow-hidden relative rounded-full">
                        <div
                          className="bg-[#e9262a] h-full transition-all duration-150 ease-out"
                          style={{ width: `${loadProgress}%` }}
                        />
                      </div>
                      <div className="flex items-center gap-2 font-mono text-[8.5px] tracking-[0.25em] text-zinc-500 uppercase mt-1">
                        <span className="w-1.5 h-1.5 bg-[#e9262a] rounded-full animate-pulse" />
                        <span>{loadingText} // {loadProgress}%</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
