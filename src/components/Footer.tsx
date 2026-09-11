import React, { useState } from "react";
import { ArrowUpRight, Check, MapPin, Mail, Phone, Calendar, Instagram, Facebook, Youtube, Linkedin, ArrowRight, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import Thirty9Logo from "./Thirty9Logo";
import Thirty9Sculpture from "./Thirty9Sculpture";

interface FooterProps {
  setCurrentTab: (tab: string) => void;
}

export default function Footer({ setCurrentTab }: FooterProps) {
  const currentYear = new Date().getFullYear();
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setStatus("error");
      setErrorMessage("Please enter a valid email address.");
      return;
    }

    setStatus("submitting");
    setErrorMessage("");

    try {
      const response = await fetch("/api/submit-form", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          formType: "newsletter",
          data: { email }
        })
      });

      if (!response.ok) {
        throw new Error("Failed to subscribe email");
      }

      setStatus("success");
      setEmail("");
    } catch (err) {
      setStatus("error");
      setErrorMessage("Something went wrong. Please try again.");
    }
  };

  return (
    <footer className="bg-black text-zinc-350 py-16 px-6 relative overflow-hidden font-sans">
      {/* Sleek crimson laser top-border light highlighting */}
      <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-[#e9262a] via-zinc-900 to-[#e9262a]" />
      <div className="max-w-7xl mx-auto relative z-10 leading-relaxed">

        {/* Minimalist 'Tomorrow's Identity' Newsletter Subscription Block */}
        <div className="border-b border-zinc-900 pb-12 mb-12 flex flex-col md:flex-row md:items-center md:justify-between gap-8">
          <div className="space-y-2 max-w-lg">
            <div className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-zinc-900/60 border border-zinc-850 rounded-full select-none text-[8px] font-mono tracking-widest text-[#e9262a] uppercase font-bold">
              INTELLIGENCE SERVICE // NEWSLETTER
            </div>
            <h4 className="text-xl font-black text-white uppercase tracking-wider font-sans">
              Tomorrow&apos;s Identity Insights
            </h4>
            <p className="text-zinc-400 text-xs sm:text-sm font-light leading-relaxed">
              Subscribe to thirty9 studio&apos;s strategic foresight, visual curation, and digital design breakthroughs.
            </p>
          </div>

          <div className="w-full md:max-w-md">
            <form onSubmit={handleSubscribe} className="space-y-2">
              <div className="relative flex items-center">
                <input
                  type="email"
                  placeholder="Enter your professional email..."
                  value={email}
                  disabled={status === "submitting" || status === "success"}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (status === "error") setStatus("idle");
                  }}
                  className="w-full bg-zinc-950 border border-zinc-900 hover:border-zinc-800 focus:border-[#e9262a] focus:ring-1 focus:ring-[#e9262a] text-xs font-mono text-white placeholder-zinc-650 rounded-xl px-4 py-3.5 outline-none transition-all pr-12 disabled:opacity-60"
                  required
                />
                <button
                  type="submit"
                  disabled={status === "submitting" || status === "success"}
                  className="absolute right-1 text-white hover:text-[#e9262a] p-2.5 transition-colors duration-200 disabled:opacity-50 cursor-pointer"
                  aria-label="Subscribe"
                >
                  {status === "submitting" ? (
                    <Loader2 className="w-4 h-4 animate-spin text-[#e9262a]" />
                  ) : status === "success" ? (
                    <Check className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <ArrowRight className="w-4 h-4" />
                  )}
                </button>
              </div>

              <AnimatePresence mode="wait">
                {status === "error" && (
                  <motion.p
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    className="text-[10px] font-mono text-[#e9262a] uppercase tracking-wider pl-1"
                  >
                    Error: {errorMessage}
                  </motion.p>
                )}
                {status === "success" && (
                  <motion.p
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    className="text-[10px] font-mono text-emerald-400 uppercase tracking-widest font-bold pl-1"
                  >
                    SECURE INTAKE COMPLETE // Welcome to Tomorrow&apos;s Identity.
                  </motion.p>
                )}
              </AnimatePresence>
            </form>
          </div>
        </div>

        <div className="grid grid-cols-12 gap-y-12 gap-x-4 md:gap-12">

          {/* Brand Philosophy */}
          <div className="col-span-12 md:col-span-6 lg:col-span-3 space-y-4">
            <Thirty9Logo iconSize="sm" textSize="sm" interactive={false} textColor="text-white" subtextColor="text-zinc-500" />
            <div className="text-[10px] font-mono tracking-[0.2em] text-[#e9262a] uppercase flex items-center gap-1.5 pt-2 font-bold select-none">
              DESIGNING TOMORROW’S IDENTITY
            </div>
            <p className="text-zinc-400 text-xs font-light leading-relaxed">
              We mix content, design, and development to turn &ldquo;just an idea&rdquo; into something real. Hands-on with brands, businesses, and ideas that refuse to stay on paper.
            </p>
          </div>

          {/* Quick Navigation Pages */}
          <div className="col-span-6 md:col-span-3 lg:col-span-2">
            <span className="text-[10px] font-mono tracking-[0.25em] text-zinc-400 block mb-4 uppercase font-bold">NAVIGATION</span>
            <ul className="space-y-2 text-sm font-mono tracking-wider">
              {["Home", "About Us", "Projects", "Services", "Careers", "Blog", "Contact Us"].map((label) => {
                const id = label === "About Us" ? "about" : label === "Contact Us" ? "contact" : label.toLowerCase();
                return (
                  <li key={label}>
                    <button
                      id={`footer-nav-${id}`}
                      onClick={() => setCurrentTab(id)}
                      className="text-zinc-405 hover:text-white transition-colors duration-200 cursor-pointer flex items-center gap-1 text-xs"
                    >
                      {label}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Legal Pages Section */}
          <div className="col-span-6 md:col-span-3 lg:col-span-2">
            <span className="text-[10px] font-mono tracking-[0.25em] text-zinc-400 block mb-4 uppercase font-bold">LEGAL</span>
            <ul className="space-y-2 text-sm font-mono tracking-wider">
              {[
                { label: "Privacy Policy", id: "privacy-policy" },
                { label: "Terms of Service", id: "terms-of-service" },
                { label: "Sitemap", id: "sitemap" }
              ].map((link) => (
                <li key={link.id}>
                  <button
                    id={`footer-nav-${link.id}`}
                    onClick={() => setCurrentTab(link.id)}
                    className="text-zinc-405 hover:text-white transition-colors duration-200 cursor-pointer flex items-center gap-1 text-xs text-left"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Curation Studios Map */}
          <div className="col-span-12 md:col-span-6 lg:col-span-3">
            <span className="text-[10px] font-mono tracking-[0.25em] text-zinc-400 block mb-4 uppercase font-bold">LOCATIONS</span>
            <div className="space-y-4 text-xs font-mono leading-relaxed">
              <div className="space-y-1">
                <span className="text-zinc-300 flex items-center gap-1 font-bold">
                  <MapPin className="w-3.5 h-3.5 text-[#e9262a]" /> MUMBAI HQ
                </span>
                <span className="text-[10px] text-zinc-500 uppercase tracking-wider block pl-4">
                  Registered Address
                </span>
                <p className="text-zinc-400 pl-4 leading-relaxed text-[11px]">
                  <span className="text-zinc-300 font-sans font-medium block">Thirty9 Studio Private Limited</span>
                  B-1003, Raheja Serenity,<br />
                  Thakur Village, Kandivali (E),<br />
                  Mumbai 400101, India
                </p>
              </div>

              <div className="space-y-1 pt-4 my-2 border-t border-zinc-900/80">
                <span className="text-zinc-300 flex items-center gap-1 font-bold">
                  <MapPin className="w-3.5 h-3.5 text-[#e9262a]" /> GOREGAON STUDIO
                </span>
                <span className="text-[10px] text-zinc-500 uppercase tracking-wider block pl-4">
                  Office / Working Address
                </span>
                <p className="text-zinc-400 pl-4 leading-relaxed text-[11px]">
                  <span className="text-zinc-300 font-sans font-medium block">Thirty9 Studio Private Limited</span>
                  712, Corporate Avenue, Sonawala Rd,<br />
                  Goregaon East, Mumbai, 400063, India
                </p>
              </div>
            </div>
          </div>

          {/* Direct channels */}
          <div className="col-span-12 md:col-span-6 lg:col-span-2">
            <span className="text-[10px] font-mono tracking-[0.25em] text-zinc-400 block mb-4 uppercase font-bold">CHANNELS</span>
            <ul className="space-y-3 text-xs font-mono text-zinc-500">
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#e9262a] shrink-0" />
                <a href="mailto:info@thirty9studio.com" className="hover:text-white transition-all text-zinc-400">info@thirty9studio.com</a>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#e9262a] shrink-0" />
                <a href="tel:+919326126355" className="hover:text-white transition-all text-zinc-405">+91-93261 26355</a>
              </li>
              <li className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#e9262a] shrink-0" />
                <button
                  onClick={() => setCurrentTab("contact")}
                  className="hover:text-white transition-all text-left cursor-pointer text-zinc-400"
                >
                  Book Discovery Call
                </button>
              </li>
            </ul>
          </div>

        </div>

        {/* Big visual statement brand text in background */}
        <div className="mt-16 pt-12 border-t border-zinc-900 flex flex-col md:flex-row items-center justify-between gap-6">
          <span className="text-[10px] font-mono text-zinc-500 text-center md:text-left tracking-wide leading-relaxed">
            © {currentYear} Thirty9 Studio Private Limited. Crafted ahead of time. All Rights Reserved.
          </span>

          <div className="flex flex-wrap items-center gap-4 justify-center md:pr-20">
            <div className="flex items-center gap-2">
              {[
                { icon: <Facebook className="w-4 h-4" />, href: "https://www.facebook.com/share/1GvrogLuAG/?mibextid=wwXIfr", area: "Facebook" },
                { icon: <Youtube className="w-4 h-4" />, href: "https://youtube.com/@thirtyninestudio?si=Rv2_mlL-TU9mZTf9", area: "YouTube" },
                { icon: <Linkedin className="w-4 h-4" />, href: "https://www.linkedin.com/company/thirty9-studio/", area: "LinkedIn" },
                { icon: <Instagram className="w-4 h-4" />, href: "https://www.instagram.com/thirty9_studio", area: "Instagram" },
              ].map((social, sIdx) => (
                <a
                  key={sIdx}
                  href={social.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={social.area}
                  className="p-2 bg-zinc-950 border border-zinc-800 hover:border-[#e9262a] rounded-full transition-all duration-300 hover:scale-105 inline-flex items-center justify-center text-zinc-400 hover:text-white"
                >
                  {social.icon}
                </a>
              ))}
            </div>

            <button
              onClick={() => setCurrentTab("projects")}
              className="flex items-center gap-1.5 px-5 py-2 hover:bg-[#e9262a] bg-[#e9262a] text-white text-[10px] font-mono tracking-widest uppercase rounded-full transition-all duration-300 cursor-pointer shadow hover:shadow-md"
            >
              Portfolio Experience
              <ArrowUpRight className="w-3 h-3 text-white" />
            </button>
          </div>
        </div>
      </div>

      {/* Large ambient floating 3D sculpture in footer background */}
      <div className="absolute right-0 bottom-0 translate-x-[20%] translate-y-[22%] pointer-events-none opacity-[0.08] z-0 hidden md:block">
        <Thirty9Sculpture
          width={450}
          height={450}
          scale={1.85}
          rotationSpeedY={0.15}
          rotationSpeedX={0.05}
          interactive={false}
          ambientGlow={true}
          material="glossy-red"
        />
      </div>
    </footer>
  );
}
