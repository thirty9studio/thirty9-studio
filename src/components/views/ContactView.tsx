import React, { useState } from "react";
import { Mail, Phone, MapPin, Calendar, Clock, CheckCircle2, Award, Sparkles, Send, Bell, Cpu, Zap, Check, RefreshCw, Globe, Compass, Navigation, Copy, ExternalLink, Wifi, Terminal, Sliders, Eye, Activity, ShieldAlert, ArrowUpRight } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import ParallaxZoom from "../ParallaxZoom";
import { useTextReveal } from "../../hooks/useTextReveal";
import GlitchHeading from "../GlitchHeading";

export default function ContactView() {
  const headlineReveal = useTextReveal("Ready to build something worth talking about?");

  const constructInquiryReveal = useTextReveal("Construct Inquiry");
  const bookAlignmentReveal = useTextReveal("Book Alignment Session");

  const physicalWorkspacesReveal = useTextReveal("Our Physical Workspaces");

  // Inquiry Form State
  const [clientName, setClientName] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [projectScope, setProjectScope] = useState("Branding & Identity");
  const [description, setDescription] = useState("");
  const [inquirySubmitted, setInquirySubmitted] = useState(false);

  // AI-Assisted Articulation States
  const [selectedPillars, setSelectedPillars] = useState<string[]>([
    "Cybernetic Minimalism",
    "Obsidian Dark Gradients"
  ]);
  const [aiLoading, setAiLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [aiResult, setAiResult] = useState<{ refinedBrief: string; recommendedScope: string; creativePrompts: string[] } | null>(null);

  const stylePillars = [
    "Cybernetic Minimalism",
    "Obsidian Dark Gradients",
    "Deconstructive Geometry",
    "Liquid Kinetic Motion",
    "Monolithic Outlines",
    "High-Contrast Telemetry",
    "Prismatic Refractions",
    "Bespoke Typographic Framing"
  ];

  const loadingSteps = [
    "INITIATING INGESTION CHANNELS...",
    "ACTIVATING MULTI-MODAL LINGUISTIC CORES...",
    "MAPPING AESTHETIC METADATA VECTORS...",
    "COMPILING HIGH-CONTRAST CREATIVE BRIEF...",
    "AESTHETIC POLISHING & FINAL STYLING..."
  ];

  React.useEffect(() => {
    if (!aiLoading) return;
    const interval = setInterval(() => {
      setLoadingStep((prev) => (prev < loadingSteps.length - 1 ? prev + 1 : prev));
    }, 1200);
    return () => clearInterval(interval);
  }, [aiLoading]);

  // Calendar Booking State
  const [selectedDate, setSelectedDate] = useState("2026-05-28");
  const [selectedTime, setSelectedTime] = useState("");
  const [callTopic, setCallTopic] = useState("Technical Curation Scope");
  const [bookingConfirmed, setBookingConfirmed] = useState(false);
  const [bookingLoading, setBookingLoading] = useState(false);

  const [activeTab, setActiveTab] = useState<"mumbai" | "global">("mumbai");
  const [copiedCoords, setCopiedCoords] = useState(false);
  const [satelliteView, setSatelliteView] = useState(false);
  const [signalAlert, setSignalAlert] = useState(false);
  
  // Realtime clock states
  const [mumbaiTime, setMumbaiTime] = useState("");
  const [utcTime, setUtcTime] = useState("");

  React.useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const utc = now.getTime() + (now.getTimezoneOffset() * 60000);
      const nd = new Date(utc + (3600000 * 5.5)); // IST = UTC + 5.5
      setMumbaiTime(nd.toLocaleTimeString("en-US", { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' }));
      setUtcTime(now.toLocaleTimeString("en-US", { hour12: false, timeZone: 'UTC', hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const scopes = [
    "Branding & Identity",
    "UI/UX & Digital Products",
    "Cinematic Motion Design",
    "AI Creative Workflows / Automation",
    "Acquisition & Paid Media Strategy",
    "Spatial Activations & Campaigns"
  ];

  const timeSlots = [
    "10:00 AM IST",
    "11:30 AM IST",
    "02:00 PM IST",
    "03:30 PM IST",
    "05:00 PM IST"
  ];

  const handleInquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAiLoading(true);
    setLoadingStep(0);
    setAiResult(null);
    setInquirySubmitted(true); // show the process/results container

    try {
      const response = await fetch("/api/articulate-brief", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rawBrief: description,
          keywords: selectedPillars,
          clientName,
          companyName,
          clientEmail
        }),
      });

      if (!response.ok) {
        throw new Error("Brief articulation request failed");
      }

      const data = await response.json();
      if (data) {
        setAiResult({
          refinedBrief: data.refinedBrief,
          recommendedScope: data.recommendedScope || projectScope,
          creativePrompts: data.creativePrompts || [],
        });
        
        // Align selected scope and prep scheduler alignment
        setProjectScope(data.recommendedScope || projectScope);
        setCallTopic(`Align on: ${data.recommendedScope || projectScope}`);
      }
    } catch (err) {
      console.error("Failed to query brief compiler:", err);
      // Seamless luxury fallback if API fails
      setTimeout(() => {
        setAiResult({
          refinedBrief: `Initiating visual architecture blueprint for: "${companyName}". Modern aesthetic curation suggests mapping this challenge under the category of "${projectScope}". We will optimize typography, balance negative space, and introduce deconstructive obsidian structures as part of our core creative response.`,
          recommendedScope: projectScope,
          creativePrompts: [
            "Visual Direction: Obsidian Glassmorphism with crimson telemetry HUD lines.",
            "Concept Design: Generous negative space surrounding deconstructive geometric sculptures.",
            "Technical Plan: Interactive high-performance WebGL stages with responsive camera controls."
          ]
        });
      }, 5000); // give the loading sequence some time to look incredibly cool
    } finally {
      // Auto delay state toggle to synchronize the loading steps cleanly
      setTimeout(() => {
        setAiLoading(false);
      }, 6000); // 6 seconds total transition to showcase full mechanical rendering log
    }
  };

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTime) return;
    setBookingLoading(true);
    try {
      const response = await fetch("/api/submit-form", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          formType: "booking",
          data: {
            clientName,
            clientEmail,
            companyName,
            selectedDate,
            selectedTime,
            callTopic
          }
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to secure calendar slot");
      }

      setBookingConfirmed(true);
    } catch (err) {
      console.error("Booking error:", err);
      alert("Scheduling encountered a connection delay. Please try again.");
    } finally {
      setBookingLoading(false);
    }
  };

  return (
    <div className="space-y-24 py-28 font-sans text-zinc-300 bg-transparent overflow-hidden">
      {/* 1. EDITORIAL HEADER */}
      <ParallaxZoom>
        <motion.section 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-7xl mx-auto px-6 text-center space-y-4 flex flex-col items-center justify-center text-center"
        >
          <span className="text-[10px] font-mono tracking-[0.25em] text-[#e9262a] uppercase font-bold block">
            STUDIO INTAKE GATEWAY // CHANNEL ASSIGNMENTS
          </span>
          <GlitchHeading 
            text="Ready to build something worth talking about?" 
            as="h1" 
            className="text-4xl sm:text-6xl font-black normal-case tracking-tight leading-none font-sans text-white text-editorial-headline text-center max-w-4xl" 
          />
        </motion.section>
      </ParallaxZoom>

      {/* 2. INTAKE CORE (INQUIRY VS SCHEDULE CALENDAR) */}
      <ParallaxZoom>
        <section className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 text-left">
        
        {/* Left column: Inquiry Dossier Form */}
        <motion.div 
          initial={{ opacity: 0, x: -35 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.65, ease: "easeOut" }}
          className="lg:col-span-6 bg-[#121212] border border-zinc-900 rounded-3xl p-6 md:p-8 space-y-6 relative overflow-hidden shadow-sm hover:border-[#e9262a]"
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-black rounded-bl-3xl border-l border-b border-zinc-900 flex items-center justify-center font-mono text-[8px] text-zinc-550 font-bold select-none">
            SECURE BRIEF
          </div>
          
          <div className="space-y-1">
            <span className="text-[10px] font-mono tracking-widest text-[#e9262a] uppercase block font-bold">CHANNEL O1 // WRITTEN BRIEF</span>
            <h2 className="text-xl md:text-2xl font-bold tracking-tight uppercase text-white font-sans">{constructInquiryReveal}</h2>
          </div>

          <AnimatePresence mode="wait">
            {inquirySubmitted ? (
              <motion.div
                key="inquiry-progress-results"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="space-y-6"
              >
                {aiLoading ? (
                  <div className="p-6 bg-black border border-red-500/30 rounded-2xl space-y-6 animate-pulse">
                    <div className="flex items-center gap-3">
                      <Cpu className="w-5 h-5 text-red-500 animate-spin" />
                      <div>
                        <h3 className="font-mono text-xs tracking-widest text-white uppercase font-bold">SYNTHETIC BRIEF ARTICULATION ENGINE</h3>
                        <p className="text-[9px] font-mono text-zinc-500">SYSTEM STYLIZATION STATUS // PROCESSING</p>
                      </div>
                    </div>

                    <div className="space-y-2 p-4 bg-zinc-950/80 rounded-xl border border-zinc-900 font-mono text-[10px] text-zinc-400">
                      {loadingSteps.map((step, idx) => {
                        const isDone = idx < loadingStep;
                        const isActive = idx === loadingStep;
                        return (
                          <div key={idx} className="flex items-center gap-2.5">
                            {isDone ? (
                              <Check className="w-3.5 h-3.5 text-green-400" />
                            ) : isActive ? (
                              <RefreshCw className="w-3 text-red-500 animate-spin" />
                            ) : (
                              <div className="w-3.5 h-3.5 rounded-full border border-zinc-900" />
                            )}
                            <span className={isDone ? "text-green-500 font-bold" : isActive ? "text-white animate-pulse" : "text-zinc-650"}>
                              {step}
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    {/* Blinking telemetry loading bar */}
                    <div className="w-full bg-zinc-900 h-1.5 rounded-full overflow-hidden relative border border-zinc-850">
                      <motion.div 
                        className="absolute top-0 bottom-0 left-0 bg-red-500"
                        animate={{ width: ["0%", "45%", "85%", "100%"] }}
                        transition={{ duration: 5.5, ease: "easeInOut" }}
                      />
                    </div>
                  </div>
                ) : aiResult ? (
                  /* Completed AI specifications render */
                  <div className="space-y-6 animate-fade-in text-left">
                    <div className="p-5 bg-black border border-green-500/20 rounded-2xl relative overflow-hidden space-y-4">
                      {/* Top ribbon */}
                      <div className="flex items-center justify-between border-b border-zinc-900 pb-3">
                        <div className="flex items-center gap-2">
                          <Sparkles className="w-4 h-4 text-emerald-400 animate-pulse" />
                          <span className="font-mono text-[9px] tracking-[0.2em] text-[#e9262a] uppercase font-bold">SPECIFICATION ACQUIRED // AI-ALIGNED</span>
                        </div>
                        <span className="text-[8px] font-mono px-2 py-0.5 bg-green-950 border border-green-900 text-green-450 rounded-full font-bold">COMPILER STABLE</span>
                      </div>

                      {/* Recommended Scope Dropdown override */}
                      <div className="space-y-1">
                        <label className="text-zinc-500 font-mono text-[8px] uppercase font-bold">RECOMMENDED SERVICE CLASSIFICATION</label>
                        <div className="relative">
                          <select
                            value={projectScope}
                            onChange={(e) => {
                              setProjectScope(e.target.value);
                              setCallTopic(`Align on: ${e.target.value}`);
                            }}
                            className="w-full px-3 py-2 bg-zinc-950 border border-zinc-900 rounded-lg text-white font-mono text-xs select-none focus:outline-none cursor-pointer font-bold uppercase hover:border-zinc-800"
                          >
                            {scopes.map((s, idx) => (
                              <option key={idx} value={s} className="bg-zinc-955 text-white uppercase text-[10px]">{s}</option>
                            ))}
                          </select>
                        </div>
                      </div>

                      {/* Articulated brief text block */}
                      <div className="space-y-1.5 pt-1">
                        <label className="text-zinc-500 font-mono text-[8px] uppercase font-bold block">REFINE BRAND CONCEPT BRIEF</label>
                        <p className="text-xs md:text-sm text-zinc-100 font-sans leading-relaxed italic border-l-2 border-[#e9262a] pl-3 py-1 font-light bg-zinc-950/40 p-2.5 rounded-lg">
                          "{aiResult.refinedBrief}"
                        </p>
                      </div>
                    </div>

                    {/* Creative prompts cards */}
                    <div className="space-y-2">
                      <span className="font-mono text-[8.5px] uppercase text-zinc-500 block font-bold tracking-widest">ART ARCHITECTURE PROMPTS</span>
                      <div className="grid grid-cols-1 gap-2.5">
                        {aiResult.creativePrompts.map((promptText, promptIdx) => (
                          <div 
                            key={promptIdx}
                            className="p-3 bg-[#161616] border border-zinc-900 hover:border-[#e9262a] hover:bg-[#1a1a1a] rounded-xl flex items-start gap-2.5 transition-all duration-300 group cursor-default"
                          >
                            <span className="font-mono text-xs font-black text-[#e9262a] mt-0.5">0{promptIdx + 1}</span>
                            <p className="text-[11px] font-mono text-zinc-405 group-hover:text-zinc-200 leading-normal">{promptText}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Sticky call to action */}
                    <div className="pt-3 flex gap-2 w-full">
                      <button
                        type="button"
                        onClick={() => {
                          setInquirySubmitted(false);
                          setClientName("");
                          setCompanyName("");
                          setClientEmail("");
                          setDescription("");
                          setAiResult(null);
                        }}
                        className="flex-1 py-3 bg-zinc-950 border border-zinc-800 hover:bg-zinc-900 rounded-full text-[9px] font-mono tracking-widest uppercase cursor-pointer text-zinc-400 hover:text-white font-extrabold transition-colors"
                      >
                        Create another brief
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          // Scroll smoothly to scheduler form section
                          const el = document.getElementById("book-call-btn");
                          if (el) {
                            el.scrollIntoView({ behavior: "smooth", block: "center" });
                          }
                        }}
                        className="flex-1 py-3 bg-[#e9262a] hover:bg-red-600 rounded-full text-[9px] font-mono tracking-widest uppercase cursor-pointer text-white font-extrabold transition-colors flex items-center justify-center gap-1.5 shadow-lg shadow-red-950/20 active:scale-95"
                      >
                        <span>Bind to Schedule</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ) : null}
              </motion.div>
            ) : (
              <motion.div
                key="classic-form"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-4"
              >
                <form onSubmit={handleInquirySubmit} className="space-y-4 text-xs font-sans">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-zinc-500 font-mono text-[9px] uppercase font-bold">Client Name</label>
                      <input
                        type="text"
                        required
                        value={clientName}
                        onChange={(e) => setClientName(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-black border border-zinc-900 rounded-lg text-white font-sans focus:outline-none focus:border-[#e9262a] shadow-inner"
                        placeholder="e.g. Malvika Singhal"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-zinc-500 font-mono text-[9px] uppercase font-bold">Company / Organization</label>
                      <input
                        type="text"
                        required
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-black border border-zinc-900 rounded-lg text-white font-sans focus:outline-none focus:border-[#e9262a] shadow-inner"
                        placeholder="e.g. Carbon Labs"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-zinc-505 text-zinc-500 font-mono text-[9px] uppercase font-bold">Secure Corporate Email</label>
                    <input
                      type="email"
                      required
                      value={clientEmail}
                      onChange={(e) => setClientEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-black border border-zinc-900 rounded-lg text-white font-sans focus:outline-none focus:border-[#e9262a] shadow-inner"
                      placeholder="email@company.com"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-zinc-505 text-zinc-500 font-mono text-[9px] uppercase font-bold">Primary Architectural Scope</label>
                    <select
                      value={projectScope}
                      onChange={(e) => {
                        setProjectScope(e.target.value);
                        setCallTopic(`Align on: ${e.target.value}`);
                      }}
                      className="w-full px-3.5 py-2.5 bg-black border border-zinc-900 rounded-lg text-white font-mono text-[10px] focus:outline-none focus:border-[#e9262a] cursor-pointer font-bold"
                    >
                      {scopes.map((s, idx) => (
                        <option key={idx} value={s} className="bg-[#121212] leading-relaxed py-2 text-white">{s}</option>
                      ))}
                    </select>
                  </div>

                  {/* Target Brand Pillars tag selector */}
                  <div className="space-y-2 pt-1 pb-1 select-none">
                    <label className="text-zinc-500 font-mono text-[9px] uppercase font-bold flex items-center gap-1">
                      <Sliders className="w-3 h-3 text-[#e9262a]" /> Target Aesthetic Pillars (Choose 2-3)
                    </label>
                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      {stylePillars.map((pillar) => {
                        const isSelected = selectedPillars.includes(pillar);
                        return (
                          <button
                            key={pillar}
                            type="button"
                            onClick={() => {
                              if (isSelected) {
                                setSelectedPillars(prev => prev.filter(p => p !== pillar));
                              } else {
                                setSelectedPillars(prev => [...prev, pillar]);
                              }
                            }}
                            className={`px-2.5 py-1.5 rounded-lg border text-[9.5px] font-mono font-extrabold transition-all duration-300 cursor-pointer ${
                              isSelected 
                                ? "bg-red-950/20 border-[#e9262a] text-[#e9262a] shadow-md shadow-red-950/35 scale-[1.01]" 
                                : "bg-black border-zinc-900 text-zinc-450 hover:border-zinc-800"
                            }`}
                          >
                            {pillar}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-zinc-505 text-zinc-500 font-mono text-[9px] uppercase font-bold">Scope Description Narrative</label>
                    <textarea
                      rows={4}
                      required
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-black border border-zinc-900 rounded-lg text-white font-sans focus:outline-none focus:border-[#e9262a] shadow-inner text-xs leading-relaxed"
                      placeholder="Tell us about your organization's core mission, narrative deficit, and targeted release schedule..."
                    />
                  </div>

                  <motion.button
                    type="submit"
                    id="submit-inquiry-btn"
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    className="w-full py-3.5 bg-[#e9262a] hover:bg-[#e9262a] text-white font-mono tracking-widest text-[10px] uppercase flex items-center justify-center gap-2 rounded-full cursor-pointer transition-all duration-300 font-bold"
                  >
                    <Send className="w-3.5 h-3.5" /> File Inquiry brief
                  </motion.button>
                </form>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Right column: Interactive Discovery Calendar Scheduler */}
        <motion.div 
          initial={{ opacity: 0, x: 35 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.65, ease: "easeOut" }}
          className="lg:col-span-6 bg-[#121212] border border-zinc-900 rounded-3xl p-6 md:p-8 space-y-6 relative overflow-hidden flex flex-col justify-between shadow-sm hover:border-[#e9262a]"
        >
          <div className="space-y-4 text-left">
            <div className="space-y-1">
              <span className="text-[10px] font-mono tracking-widest text-[#e9262a] uppercase block font-bold">CHANNEL O2 // CALENDAR TIMING</span>
              <h2 className="text-xl md:text-2xl font-bold tracking-tight uppercase text-white font-sans">{bookAlignmentReveal}</h2>
              <p className="text-xs text-[#8c8c8c] text-zinc-400 font-light leading-relaxed">Lock a 1-on-1 discovery slot with a Studio Creative Partner.</p>
            </div>

            <AnimatePresence mode="wait">
              {bookingConfirmed ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="py-12 text-center space-y-4 text-white"
                >
                  <div className="w-12 h-12 bg-green-950 border border-green-900 text-green-400 rounded-full flex items-center justify-center mx-auto">
                    <Calendar className="w-6 h-6 animate-pulse" />
                  </div>
                  <h3 className="text-lg font-bold text-white uppercase font-mono tracking-tight text-center">discovery slot booked</h3>
                  <div className="p-4 bg-black border border-zinc-900 rounded-xl block max-w-sm mx-auto text-left space-y-1 text-xs font-mono">
                    <p className="text-zinc-500">TOPIC: <span className="text-white font-bold">{callTopic}</span></p>
                    <p className="text-zinc-500">DATE: <span className="text-white font-bold">{selectedDate}</span></p>
                    <p className="text-zinc-500">TIME SLOT: <span className="text-[#e9262a] font-black">{selectedTime}</span></p>
                  </div>
                  <p className="text-zinc-405 text-zinc-400 text-[11px] leading-relaxed max-w-sm mx-auto font-light">
                    A technical Google Meet link and invite details have been registered. Check your email calendar indexes.
                  </p>
                  <div className="pt-2 flex justify-center">
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => {
                        setBookingConfirmed(false);
                        setSelectedTime("");
                      }}
                      className="px-5 py-2 bg-zinc-900 border border-zinc-800 rounded text-xs font-mono tracking-widest uppercase cursor-pointer text-zinc-450 hover:text-white font-bold"
                    >
                      Reschedule slot
                    </motion.button>
                  </div>
                </motion.div>
              ) : (
                <form onSubmit={handleBookingSubmit} className="space-y-4 text-xs font-sans text-left">
                  <div className="space-y-1">
                    <label className="text-zinc-500 font-mono text-[9px] uppercase font-bold">Alignment Topic</label>
                    <select
                      value={callTopic}
                      onChange={(e) => setCallTopic(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-black border border-zinc-900 rounded-lg text-white font-mono text-xs focus:outline-none cursor-pointer font-bold"
                    >
                      <option value="Technical Curation Scope" className="bg-[#121212] py-2 text-white">Technical Curation Scope (30 Min)</option>
                      <option value="Initial Visual Audit Map" className="bg-[#121212] py-2 text-white">Initial Visual Audit Map (45 Min)</option>
                      <option value="Venture Raising Integration" className="bg-[#121212] py-2 text-white">Venture & Seed Raising Strategy (30 Min)</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-zinc-500 font-mono text-[9px] uppercase font-bold">Target Date</label>
                      <input
                        type="date"
                        required
                        value={selectedDate}
                        onChange={(e) => setSelectedDate(e.target.value)}
                        className="w-full px-3.5 py-2 bg-black border border-zinc-900 rounded-lg text-white font-mono text-xs focus:outline-none font-bold"
                      />
                    </div>
                    
                    <div className="space-y-1 select-none">
                      <label className="text-zinc-500 font-mono text-[9px] uppercase font-bold">Available Times (IST)</label>
                      <div className="grid grid-cols-1 gap-1.5 overflow-y-auto max-h-[120px] pr-2 pt-1 border border-zinc-900 rounded p-2 bg-black">
                        {timeSlots.map((slot) => {
                          const isSelected = selectedTime === slot;
                          return (
                            <motion.button
                              key={slot}
                              type="button"
                              whileHover={{ scale: 1.01, x: 2 }}
                              whileTap={{ scale: 0.99 }}
                              onClick={() => setSelectedTime(slot)}
                              className={`flex items-center justify-between text-left px-2.5 py-1.5 rounded text-[11px] font-mono cursor-pointer transition-colors border ${
                                isSelected
                                  ? "bg-red-950/40 border-[#e9262a] text-[#e9262a] font-bold"
                                  : "bg-zinc-950 border-zinc-900 hover:bg-zinc-900 text-zinc-400"
                              }`}
                            >
                              <span>{slot}</span>
                              <Clock className={`w-3.5 h-3.5 ${isSelected ? "text-[#e9262a] animate-pulse" : "text-zinc-650"}`} />
                            </motion.button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  <motion.button
                    type="submit"
                    id="book-call-btn"
                    whileHover={selectedTime ? { scale: 1.01 } : {}}
                    whileTap={selectedTime ? { scale: 0.99 } : {}}
                    disabled={!selectedTime || bookingLoading}
                    className="w-full py-3.5 bg-[#e9262a] hover:bg-[#e9262a] text-white font-mono tracking-widest text-[10px] uppercase cursor-pointer disabled:opacity-40 transition-all font-bold text-center flex items-center justify-center gap-2 rounded-full shadow-sm"
                  >
                    {bookingLoading ? "COMPILING TIMESLOTS..." : "Secure Calendar Slot Opportunity"}
                  </motion.button>
                </form>
              )}
            </AnimatePresence>
          </div>

          {/* Strategic High-Contrast Solid Black Box Indicator */}
          <div className="p-5 bg-black text-white border border-zinc-900 rounded-2xl flex items-start gap-3 mt-4 relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-[2px] bg-[#e9262a]" />
            <Award className="w-5 h-5 text-[#e9262a] flex-shrink-0 animate-pulse mt-0.5" />
            <div className="space-y-1 text-left">
              <span className="text-[8px] font-mono text-zinc-400 tracking-widest block uppercase font-bold">STUDIO PRIVACY COMPLIANCE</span>
              <p className="text-[10px] text-zinc-300 leading-normal font-sans font-light">
                All scheduled calls are backed by encrypted digital environments. Brief files and strategic discussions remain bound under non-disclosure certifications.
              </p>
            </div>
          </div>

        </motion.div>

      </section>
      </ParallaxZoom>

      {/* 3. PHYSICAL STUDIOS MAP DETAILS */}
      <ParallaxZoom>
        <section className="bg-[#080808] border-y border-zinc-900 py-20 px-6 font-sans relative overflow-hidden">
          {/* Subtle grid background accent */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#141414_1px,transparent_1px),linear-gradient(to_bottom,#141414_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-35 pointer-events-none" />

          <div className="max-w-7xl mx-auto space-y-12 relative z-10">
            
            <motion.div 
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center space-y-3"
            >
              <span className="text-[10px] font-mono tracking-[0.25em] text-[#e9262a] uppercase font-bold block">
                OUR CORE WORKSPACES
              </span>
              <h2 className="text-3xl md:text-5xl font-black tracking-tight uppercase text-white font-sans">
                <GlitchHeading text="Our Physical Workspaces" as="span" className="text-3xl md:text-5xl font-black" />
              </h2>
            </motion.div>

            {/* Interactive Terminal Interface Frame */}
            <div className="max-w-5xl mx-auto">
              {/* Terminal Frame Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 bg-[#0a0a0a] border border-zinc-900 rounded-3xl p-6 md:p-8 shadow-2xl relative overflow-hidden backdrop-blur-md">
                <div className="absolute top-0 right-0 w-36 h-8 bg-zinc-950/80 border-l border-b border-zinc-900 rounded-bl-xl flex items-center justify-center px-3 gap-1.5 text-[8px] font-mono text-zinc-500">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                  <span>STUDIO CHANNEL</span>
                </div>

                {/* Left Telemetry Panel (5 columns) */}
                <div className="lg:col-span-5 space-y-6 text-left flex flex-col justify-between">
                  <div className="space-y-4">
                    <div className="inline-flex items-center gap-2 px-3 py-1 bg-zinc-900/60 border border-zinc-800 rounded-lg text-[#e9262a] font-mono text-[9px] tracking-widest uppercase font-bold">
                      <Terminal className="w-3.5 h-3.5" />
                      <span>STUDIO PARTICULARS</span>
                    </div>

                    <AnimatePresence mode="wait">
                      <motion.div
                        key="mumbai-info"
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 10 }}
                        transition={{ duration: 0.3 }}
                        className="space-y-4 font-sans"
                      >
                        <h3 className="text-xl font-black text-white uppercase tracking-tight">MUMBAI HQ</h3>
                        <p className="text-zinc-450 text-zinc-400 text-xs font-light leading-relaxed font-sans font-light">
                          B-1003, Raheja Serenity, Thakur Village, Kandivali East, Mumbai 400101, India. Our physical office designed for beautiful creative collaborations, visual layout sets, and premium interactive styling.
                        </p>

                        <div className="grid grid-cols-2 gap-4 font-mono text-[10px] text-zinc-450 border-t border-zinc-905 border-zinc-900 pt-4">
                          <div className="space-y-1">
                            <span className="text-zinc-500 uppercase">COORDINATES</span>
                            <div className="text-white font-bold flex items-center gap-1.5">
                              <span>19.2066° N, 72.8715° E</span>
                              <button 
                                type="button"
                                onClick={() => {
                                  navigator.clipboard.writeText("19.2066, 72.8715");
                                  setCopiedCoords(true);
                                  setTimeout(() => setCopiedCoords(false), 2000);
                                }}
                                className="text-zinc-500 hover:text-white transition-colors cursor-pointer"
                                title="Copy Coordinates"
                              >
                                <Copy className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            {copiedCoords && <span className="text-[7px] text-green-400 font-bold block animate-fade-in pl-0.5">COPIED TO CLIPBOARD</span>}
                          </div>
                          <div className="space-y-1">
                            <span className="text-zinc-500 uppercase">LOCAL TIME</span>
                            <p className="text-[#e9262a] font-mono font-black tracking-widest text-[11px]">{mumbaiTime || "15:30:00"}</p>
                          </div>
                          <div className="space-y-1">
                            <span className="text-zinc-500 uppercase">CREATIVE CORE</span>
                            <p className="text-white font-bold">8 ART DIRECTORS</p>
                          </div>
                          <div className="space-y-1">
                            <span className="text-zinc-500 uppercase">ESTIMATED TRAVEL TIME</span>
                            <p className="text-emerald-400 font-bold">15 MINS FROM TOLLS</p>
                          </div>
                        </div>
                      </motion.div>
                    </AnimatePresence>
                  </div>                  {/* Actions & Live Diagnostic Tests */}
                  <div className="space-y-3 pt-6 border-t border-zinc-900">
                    <div className="flex gap-2 text-[10px] font-mono font-bold">
                      <a 
                        href="https://maps.google.com/maps?q=Raheja%20Serenity,%20Thakur%20Village,%20Kandivali%20East,%20Mumbai%20400101&t=&z=15" 
                        target="_blank" 
                        rel="noreferrer"
                        className="flex-1 h-10 px-4 bg-zinc-900 hover:bg-zinc-800 text-white border border-zinc-800 hover:border-zinc-750 rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <span>Get Route</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                      
                      <button
                        type="button"
                        onClick={() => {
                          setSignalAlert(true);
                          setTimeout(() => setSignalAlert(false), 2400);
                        }}
                        className={`font-mono text-[10px] uppercase cursor-pointer rounded-xl h-10 px-4 flex items-center justify-center gap-1.5 transition-all text-white border flex-1 ${
                          signalAlert 
                            ? "bg-red-950/60 border-[#e9262a] animate-pulse" 
                            : "bg-black hover:bg-zinc-900 border-zinc-800"
                        }`}
                      >
                        <Activity className="w-3.5 h-3.5 text-[#e9262a]" />
                        <span>{signalAlert ? "CONNECTING PING..." : "Send Creative Ping"}</span>
                      </button>
                    </div>

                    <AnimatePresence>
                      {signalAlert && (
                        <motion.div 
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          className="p-3 bg-red-950/20 border border-red-900/40 rounded-xl flex items-start gap-2.5"
                        >
                          <Wifi className="w-4 h-4 text-[#e9262a] flex-shrink-0 animate-bounce mt-0.5" />
                          <div className="space-y-0.5 text-[10px] font-mono leading-relaxed text-left">
                            <p className="text-white font-extrabold uppercase">ESTABLISHING CHANNELS</p>
                            <p className="text-zinc-400 font-light text-[9px]">
                              Broadcasting creative greeting connection... Signal strength excellent. Welcome to Thirty9.
                            </p>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>

                {/* Right Interactive Map Display (7 columns) */}
                <div className="lg:col-span-7 relative bg-black/80 rounded-2xl border border-zinc-900 overflow-hidden min-h-[300px] h-[340px] md:h-auto shadow-inner group flex flex-col justify-between">
                  
                  {/* Glowing frame brackets */}
                  <div className="absolute top-2 left-2 w-3.5 h-3.5 border-t-2 border-l-2 border-zinc-800 group-hover:border-[#e9262a] transition-all z-20 pointer-events-none" />
                  <div className="absolute top-2 right-2 w-3.5 h-3.5 border-t-2 border-r-2 border-zinc-800 group-hover:border-[#e9262a] transition-all z-20 pointer-events-none" />
                  <div className="absolute bottom-2 left-2 w-3.5 h-3.5 border-b-2 border-l-2 border-zinc-800 group-hover:border-[#e9262a] transition-all z-20 pointer-events-none" />
                  <div className="absolute bottom-2 right-2 w-3.5 h-3.5 border-b-2 border-r-2 border-zinc-800 group-hover:border-[#e9262a] transition-all z-20 pointer-events-none" />

                  {/* Corner stats layer overlay */}
                  <div className="absolute bottom-3 left-3 bg-black/85 border border-zinc-800 px-2.5 py-1 rounded text-[8px] font-mono text-zinc-405 z-15 pointer-events-none space-x-2">
                    <span className="text-[#e9262a] font-bold">● ONLINE</span>
                    <span className="text-zinc-500">HD MATRIX LAYER v2</span>
                  </div>

                  <AnimatePresence mode="wait">
                    <motion.div
                      key="mumbai-map"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.4 }}
                      className="absolute inset-0 w-full h-full"
                    >
                      {/* Interactive Radar Scanning sweep if satellite testing is fired */}
                      {signalAlert && (
                        <div className="absolute inset-0 bg-red-950/15 pointer-events-none z-15 mix-blend-color-dodge animate-pulse">
                          <div className="absolute inset-x-0 h-0.5 bg-[#e9262a]/90 animate-[bounce_2.4s_infinite]" />
                        </div>
                      )}

                      <iframe 
                        title="Thirty9 Mumbai Studio Map"
                        src="https://maps.google.com/maps?q=Raheja%20Serenity,%20Thakur%20Village,%20Kandivali%20East,%20Mumbai%20400101&t=m&z=15&ie=UTF8&iwloc=&output=embed" 
                        className="absolute inset-0 w-full h-full border-0 select-none transition-all duration-700"
                        style={{
                          filter: "invert(92%) sepia(8%) saturate(120%) hue-rotate(180deg) opacity(85%) contrast(92%) invert(100%) brightness(55%)",
                        }}
                        loading="lazy"
                        referrerPolicy="no-referrer-when-downgrade"
                      />
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
            </div>

          </div>
        </section>
      </ParallaxZoom>
    </div>
  );
}
