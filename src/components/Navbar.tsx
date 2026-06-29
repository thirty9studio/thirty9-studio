import React, { useState, useEffect } from "react";
import { Menu, X, ArrowUpRight, Share2, Check } from "lucide-react";
import { motion, AnimatePresence, useMotionValue, useSpring } from "motion/react";
import Thirty9Logo from "./Thirty9Logo";

interface MagneticButtonProps {
  children: React.ReactNode;
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  className?: string;
  id?: string;
  key?: string | number;
}

function MagneticButton({ children, onClick, className, id }: MagneticButtonProps) {
  const ref = React.useRef<HTMLButtonElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  // Responsive spring with smooth snappy damping for elegant physical interaction
  const springConfig = { damping: 15, stiffness: 150, mass: 0.15 };
  const xSpring = useSpring(x, springConfig);
  const ySpring = useSpring(y, springConfig);

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    
    // Smooth responsive offset capped within standard tactile limits
    const distanceX = e.clientX - centerX;
    const distanceY = e.clientY - centerY;

    x.set(distanceX * 0.35);
    y.set(distanceY * 0.35);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.button
      ref={ref}
      id={id}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ x: xSpring, y: ySpring }}
      className={`${className || ""} select-none`}
    >
      {children}
    </motion.button>
  );
}

interface NavbarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  language?: "EN" | "HI";
  setLanguage?: (lang: "EN" | "HI") => void;
}

export default function Navbar({ currentTab, setCurrentTab, language = "EN", setLanguage }: NavbarProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [visible, setVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      // Keep header visible when mobile menu is open
      if (isMenuOpen) {
        setVisible(true);
        return;
      }

      // Always show header at the very top
      if (currentScrollY < 80) {
        setVisible(true);
        setLastScrollY(currentScrollY);
        return;
      }

      if (currentScrollY > lastScrollY) {
        // Scrolling down: hide header
        setVisible(false);
      } else {
        // Scrolling up: show header
        setVisible(true);
      }
      setLastScrollY(currentScrollY);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, [lastScrollY, isMenuOpen]);

  useEffect(() => {
    if (isMenuOpen) {
      setVisible(true);
    }
  }, [isMenuOpen]);

  const tabs = language === "HI" ? [
    { id: "home", label: "होम" },
    { id: "about-us", label: "हमारे बारे में" },
    { id: "projects", label: "परियोजनाएं" },
    { id: "services", label: "सेवाएं" },
    { id: "careers", label: "करियर" },
    { id: "blog", label: "ब्लॉग" },
    { id: "contact", label: "संपर्क करें" },
  ] : [
    { id: "home", label: "Home" },
    { id: "about-us", label: "About Us" },
    { id: "projects", label: "Projects" },
    { id: "services", label: "Services" },
    { id: "careers", label: "Careers" },
    { id: "blog", label: "Blog" },
    { id: "contact", label: "Contact Us" },
  ];

  const handleShare = () => {
    try {
      const url = window.location.href || "https://www.thirty9studio.com";
      navigator.clipboard.writeText(url)
        .then(() => {
          setShowToast(true);
          const timer = setTimeout(() => setShowToast(false), 2500);
          return () => clearTimeout(timer);
        })
        .catch(() => {
          const textArea = document.createElement("textarea");
          textArea.value = url;
          textArea.style.position = "fixed";
          textArea.style.opacity = "0";
          document.body.appendChild(textArea);
          textArea.focus();
          textArea.select();
          try {
            document.execCommand("copy");
          } catch (e) {
            console.error("Fallback copy failed", e);
          }
          document.body.removeChild(textArea);
          setShowToast(true);
          const timer = setTimeout(() => setShowToast(false), 2500);
          return () => clearTimeout(timer);
        });
    } catch {
      setShowToast(true);
      const timer = setTimeout(() => setShowToast(false), 2500);
      return () => clearTimeout(timer);
    }
  };

  return (
    <motion.header
      className="fixed top-0 left-0 w-full z-50"
      initial={{ y: 0 }}
      animate={{ y: visible ? 0 : -100 }}
      transition={{ duration: 0.3, ease: "easeInOut" }}
    >
      {/* Toast Notification */}
      <AnimatePresence>
        {showToast && (
          <motion.div
            initial={{ opacity: 0, y: -30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -15, scale: 0.95 }}
            className="fixed top-24 left-1/2 -translate-x-1/2 z-[250] flex items-center gap-3 px-5 py-3.5 bg-[#111111] text-white border border-black/10 rounded-xl shadow-2xl font-mono"
          >
            <div className="w-4 h-4 rounded-full bg-[#e9262a] flex items-center justify-center">
              <Check className="w-2.5 h-2.5 text-white" />
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] uppercase tracking-[0.15em] text-white font-bold leading-none">
                Link Copied
              </span>
              <span className="text-[8px] uppercase tracking-[0.1em] text-zinc-400 leading-none mt-1">
                Copied to clipboard // Ready to share
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Horizontal Bar */}
      <div className="w-full bg-[#000000]/70 backdrop-blur-md border-b border-white/[0.05] shadow-[0_4px_30px_rgba(0,0,0,0.5)] leading-none">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          {/* Brand Logo */}
          <button
            onClick={() => {
              setCurrentTab("home");
              setIsMenuOpen(false);
            }}
            className="group cursor-pointer no-magnetic"
            data-no-magnetic="true"
          >
            <Thirty9Logo iconSize="md" textSize="sm" interactive={false} textColor="text-white" subtextColor="text-zinc-500" />
          </button>

          {/* Desktop Navigation Tabs */}
          <nav className="hidden lg:flex items-center gap-1 bg-white/[0.03] p-1 rounded-full border border-white/[0.05] backdrop-blur-sm">
            {tabs.map((tab) => {
              const isActive = currentTab === tab.id;
              return (
                <MagneticButton
                  key={tab.id}
                  id={`nav-tab-${tab.id}`}
                  onClick={() => setCurrentTab(tab.id)}
                  className={`relative px-4 py-2.5 text-[10px] font-mono tracking-wider uppercase transition-all duration-300 rounded-full cursor-pointer font-medium ${
                    isActive ? "text-[#e9262a] font-semibold" : "text-zinc-400 hover:text-white"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="activeTabGlow"
                      className="absolute inset-0 bg-white/[0.05] border border-white/[0.1] rounded-full z-0"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </MagneticButton>
              );
            })}
          </nav>

          {/* Right actions container */}
          <div className="flex items-center gap-3">
            {/* Language Toggle (EN/HI) */}
            <div className="flex items-center bg-white/[0.03] border border-white/[0.08] p-0.5 rounded-full z-10 font-mono text-[9px] relative select-none leading-none">
              <button
                id="lang-toggle-en"
                type="button"
                onClick={() => setLanguage?.("EN")}
                className={`px-2.5 py-1.5 rounded-full uppercase tracking-wider font-bold transition-all duration-300 cursor-pointer ${
                  language === "EN"
                    ? "bg-[#e9262a] text-white"
                    : "text-zinc-500 hover:text-zinc-300"
                }`}
              >
                EN
              </button>
              <button
                id="lang-toggle-hi"
                type="button"
                onClick={() => setLanguage?.("HI")}
                className={`px-2.5 py-1.5 rounded-full uppercase tracking-wider font-bold transition-all duration-300 cursor-pointer ${
                  language === "HI"
                    ? "bg-[#e9262a] text-white font-sans"
                    : "text-zinc-500 hover:text-zinc-300"
                }`}
              >
                HI
              </button>
            </div>

            <button
              id={`header-start-journey`}
              onClick={() => setCurrentTab("contact")}
              className="hidden sm:flex items-center gap-1.5 px-5 py-2.5 bg-white hover:bg-[#e9262a] text-[10px] text-black hover:text-white font-mono tracking-wider uppercase rounded-full transition-all duration-300 cursor-pointer shadow hover:shadow-lg font-medium"
            >
              {language === "HI" ? "शुरुआत करें" : "Start Journey"}
              <ArrowUpRight className="w-3 h-3" />
            </button>

            {/* Mobile menu trigger */}
            <button
              id="mobile-nav-toggle"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="lg:hidden p-2.5 text-zinc-400 hover:text-white bg-white/[0.03] hover:bg-white/[0.08] border border-white/[0.05] rounded-full cursor-pointer active:scale-95 transition-all flex items-center justify-center min-w-[44px] min-h-[44px]"
              aria-label="Toggle Menu"
            >
              {isMenuOpen ? <X className="w-5 h-5 text-[#e9262a]" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Full-Screen Mobile Drawer */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed inset-x-0 bottom-0 top-20 bg-[#0F0F0F]/95 backdrop-blur-3xl z-[100] overflow-y-auto px-6 py-8 flex flex-col justify-between lg:hidden border-t border-white/[0.05] shadow-2xl text-white"
          >
            {/* Nav links */}
            <div className="space-y-4">
              <span className="text-[10px] font-mono tracking-widest text-zinc-500 block mb-3 uppercase font-bold">
                {language === "HI" ? "मेनू चयन" : "MENU SELECTION"}
              </span>
              <nav className="space-y-1">
                {tabs.map((tab, index) => {
                  const isActive = currentTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      id={`mobile-nav-tab-${tab.id}`}
                      onClick={() => {
                        setCurrentTab(tab.id);
                        setIsMenuOpen(false);
                      }}
                      className="w-full text-left py-4 border-b border-white/[0.05] flex items-center justify-between group cursor-pointer"
                    >
                      <div className="flex items-baseline gap-4">
                        <span className="text-xs font-mono text-[#e9262a] font-semibold">0{index + 1}</span>
                        <span
                          className={`text-lg font-bold tracking-widest uppercase transition-all duration-300 ${
                            isActive ? "text-[#e9262a] translate-x-2 font-black" : "text-zinc-400 group-hover:text-white"
                          }`}
                        >
                          {tab.label}
                        </span>
                      </div>
                      <ArrowUpRight
                        className={`w-4 h-4 transition-transform duration-300 ${
                          isActive ? "text-[#e9262a] translate-x-1" : "text-zinc-500 group-hover:text-white group-hover:translate-x-1"
                        }`}
                      />
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Bottom panel */}
            <div className="pt-6 border-t border-white/[0.05] space-y-3 font-mono">
              {/* Mobile Language Selector Row */}
              <div className="flex items-center justify-between py-2 border-b border-white/[0.05]">
                <span className="text-[10px] uppercase text-zinc-500 tracking-wider">
                  {language === "HI" ? "भाषा बदलें" : "Language"}
                </span>
                <div className="flex items-center bg-white/[0.03] border border-white/[0.08] p-0.5 rounded-full font-mono text-[9px]">
                  <button
                    id="mobile-lang-en"
                    type="button"
                    onClick={() => setLanguage?.("EN")}
                    className={`px-3 py-1.5 rounded-full uppercase tracking-wider font-bold transition-all duration-300 cursor-pointer ${
                      language === "EN"
                        ? "bg-[#e9262a] text-white"
                        : "text-zinc-500 hover:text-zinc-300"
                    }`}
                  >
                    EN
                  </button>
                  <button
                    id="mobile-lang-hi"
                    type="button"
                    onClick={() => setLanguage?.("HI")}
                    className={`px-3 py-1.5 rounded-full uppercase tracking-wider font-bold transition-all duration-300 cursor-pointer ${
                      language === "HI"
                        ? "bg-[#e9262a] text-white font-sans"
                        : "text-zinc-500 hover:text-zinc-300"
                    }`}
                  >
                    HI
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-[11px] text-zinc-500">
                <span>ESTHETIC</span>
                <span className="text-[#e9262a] font-bold">EDITORIAL // DARK LUXURY PORTAL</span>
              </div>
              <button
                id="mobile-drawer-share"
                onClick={handleShare}
                className="w-full py-3.5 bg-white/[0.03] hover:bg-white/[0.08] border border-white/[0.05] text-zinc-350 hover:text-white font-mono tracking-widest text-xs uppercase flex items-center justify-center gap-2 rounded-full transition-all cursor-pointer min-h-[44px] active:scale-[0.98]"
              >
                <Share2 className="w-3.5 h-3.5 text-[#e9262a]" />
                {language === "HI" ? "स्टूडियो लिंक साझा करें" : "Share Studio Link"}
              </button>
              <button
                id="mobile-drawer-cta"
                onClick={() => {
                  setCurrentTab("contact");
                  setIsMenuOpen(false);
                }}
                className="w-full py-3.5 bg-[#e9262a] hover:bg-[#e9262a] text-white font-mono tracking-widest text-xs uppercase flex items-center justify-center gap-2 rounded-full transition-all cursor-pointer min-h-[44px] shadow"
              >
                {language === "HI" ? "निर्देशक से पूछताछ करें" : "Inquire With Director"}
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
