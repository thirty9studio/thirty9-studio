import React, { useState } from "react";
import { CareerPosition } from "../../types";
import { ChevronDown, ChevronUp, Check, ArrowRight, UserCheck, Upload, FileText, X } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import ParallaxZoom from "../ParallaxZoom";
import GlitchHeading from "../GlitchHeading";
import { Button } from "../Button";

interface CareersViewProps {
  positions: CareerPosition[];
}

export default function CareersView({ positions }: CareersViewProps) {


  const [expandedId, setExpandedId] = useState<string | null>(null);
  // Temporarily hide accordion behavior while keeping the implementation intact
  const showAccordion = false;
  
  // Application Form State
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [position, setPosition] = useState("");
  const [cvLink, setCvLink] = useState("");
  const [cvMode, setCvMode] = useState<"link" | "pdf">("link");
  const [cvFileName, setCvFileName] = useState("");
  const [cvFileData, setCvFileData] = useState("");
  const [portfolioLink, setPortfolioLink] = useState("");
  const [comments, setComments] = useState("");
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const toggleExpand = (id: string) => {
    if (expandedId === id) {
      setExpandedId(null);
    } else {
      setExpandedId(id);
    }
  };

  const handleCvFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      alert("Please upload a valid PDF file.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("PDF file size must be 5MB or less.");
      e.target.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setCvFileName(file.name);
        setCvFileData(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleApplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cvMode === "pdf" && !cvFileData) {
      alert("Please upload your CV PDF or switch to Link mode.");
      return;
    }
    setIsSubmitting(true);
    try {
      const response = await fetch("/api/submit-form.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          formType: "careers",
          data: {
            firstName,
            lastName,
            email,
            phone,
            position,
            cvLink: cvMode === "link" ? cvLink : "",
            cvFileName: cvMode === "pdf" ? cvFileName : "",
            cvFileData: cvMode === "pdf" ? cvFileData : "",
            portfolioLink,
            comments
          }
        })
      });

      if (!response.ok) {
        throw new Error("Failed to file candidate dossier");
      }

      setFormSubmitted(true);
      // Clean form fields
      setFirstName("");
      setLastName("");
      setEmail("");
      setPhone("");
      setCvLink("");
      setCvFileName("");
      setCvFileData("");
      setPortfolioLink("");
      setComments("");
    } catch (err) {
      console.error("Error filing dossier:", err);
      alert("Filing encountered a secure gateway delay. Please verify connection and retry.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-20 py-28 font-sans text-zinc-300 bg-transparent overflow-hidden">
      {/* 1. EDITORIAL HEADER */}
      <ParallaxZoom>
        <motion.section 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-7xl mx-auto px-6 text-center space-y-6"
        >
          <span className="text-[10px] font-mono tracking-[0.25em] text-[#e9262a] uppercase font-bold block">
            CREATIVE DIRECTORY // RECRUITMENT SERVICES
          </span>
          <GlitchHeading 
            text="Want to help design tomorrow's identity?" 
            as="h1" 
            className="text-4xl sm:text-5xl md:text-6xl font-black normal-case tracking-tight leading-tight text-white max-w-4xl mx-auto text-center" 
          />
          <p className="max-w-2xl mx-auto text-sm sm:text-base text-zinc-400 leading-relaxed font-light">
            Fair warning: it involves big ideas, bigger ambitions, and a team that believes great work rarely happens by accident.
          </p>

          <div className="pt-4 flex justify-center">
            <Button
              id="cta-join-crazy"
              onClick={() => {
                document.getElementById("careers-application-form")?.scrollIntoView({ behavior: "smooth" });
              }}
              className="bg-[#e9262a] hover:bg-red-500 text-white border-transparent shadow-lg shadow-red-950/25"
              icon={<ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />}
            >
              Join the Good Kind of Crazy
            </Button>
          </div>
        </motion.section>
      </ParallaxZoom>

      {/* 2. ACTIVE VACANT RECORDS */}
      <ParallaxZoom>
        <section className="max-w-4xl mx-auto px-6 space-y-8 text-left">
          <div className="space-y-2">
            <motion.span 
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-[10px] font-mono tracking-widest text-[#e9262a] uppercase font-bold block"
            >
              01 // OPPORTUNITIES
            </motion.span>
            <h2 className="text-2xl md:text-3xl font-black tracking-tight text-white uppercase font-sans">
              <GlitchHeading text="ACTIVE VACANT RECORDS" as="span" className="text-2xl md:text-3xl font-black tracking-tight uppercase text-left" />
            </h2>
          </div>

          <motion.div 
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-60px" }}
            variants={{
              hidden: { opacity: 0 },
              visible: {
                opacity: 1,
                transition: { staggerChildren: 0.12 }
              }
            }}
            className="space-y-4"
          >
            {positions.map((pos) => {
              const isExpanded = expandedId === pos.id;
              return (
                <motion.div
                  key={pos.id}
                  variants={{
                    hidden: { opacity: 0, y: 20 },
                    visible: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 100, damping: 16 } }
                  }}
                  className={`bg-[#121212] border border-zinc-900 rounded-2xl hover:border-[#e9262a] transition-all overflow-hidden shadow-sm hover:shadow-[0_10px_35px_rgba(233,38,42,0.15)] ${showAccordion ? "cursor-pointer" : ""}`}
                >
                  {/* Accordion Trigger Header */}
                  <div
                    id={`career-hdr-${pos.id}`}
                    onClick={showAccordion ? () => toggleExpand(pos.id) : undefined}
                    className={`p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 select-none group ${showAccordion ? "cursor-pointer" : ""}`}
                  >
                    <div className="space-y-1.5 font-sans">
                      <span className="px-2.5 py-0.5 bg-zinc-900 border border-zinc-800 text-[#e9262a] font-mono text-[9px] tracking-widest uppercase rounded font-bold">
                        {pos.department}
                      </span>
                      <h3 className="text-lg font-bold text-white group-hover:text-[#e9262a] transition-colors uppercase leading-none mt-2 font-sans">
                        {pos.title}
                      </h3>
                      <div className="flex items-center gap-4 text-xs text-zinc-405 text-zinc-400 font-mono">
                        <span>{pos.location}</span>
                        <span>&bull;</span>
                        <span>{pos.type}</span>
                      </div>
                    </div>
                    
                    {showAccordion ? (
                      <motion.div 
                        whileHover={{ scale: 1.1 }}
                        className="p-2 border border-zinc-800 group-hover:border-[#e9262a] rounded-full transition-colors text-zinc-500 group-hover:text-white"
                      >
                        {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                      </motion.div>
                    ) : (
                      <Button
                        id={`apply-now-btn-${pos.id}`}
                        onClick={() => {
                          setPosition(pos.title);
                          document.getElementById("careers-application-form")?.scrollIntoView({ behavior: "smooth" });
                        }}
                        className="bg-[#e9262a] hover:bg-red-500 text-white border-transparent shadow-sm self-start sm:self-center shrink-0"
                        icon={<ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />}
                      >
                        Apply Now
                      </Button>
                    )}
                  </div>

                  {/* Collapsible content panel */}
                  <AnimatePresence>
                    {showAccordion && isExpanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3 }}
                        className="border-t border-zinc-900 bg-black px-6 pb-8 pt-6 space-y-6 text-sm"
                      >
                        <div className="space-y-2">
                          <span className="text-[8px] font-mono tracking-widest text-zinc-505 text-zinc-500 uppercase block font-black">
                            ROLE SPECIFICATION / SUMMARY:
                          </span>
                          <p className="text-zinc-400 leading-relaxed font-light">{pos.description}</p>
                        </div>

                        {/* Requirements List */}
                        <div className="space-y-3">
                          <span className="text-[8px] font-mono tracking-widest text-[#e9262a] uppercase block font-black">
                            CRITICAL REQUIREMENTS // CRITERIA:
                          </span>
                          <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs leading-normal">
                            {pos.requirements.map((req, rIdx) => (
                              <li key={rIdx} className="flex items-start gap-2.5 text-zinc-400 font-light">
                                <Check className="w-4 h-4 text-[#e9262a] mt-0.5 flex-shrink-0" />
                                <span>{req}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* Career perks */}
                        <div className="space-y-3 pt-4 border-t border-zinc-900">
                          <span className="text-[8px] font-mono tracking-widest text-zinc-505 text-zinc-500 uppercase block font-black">
                            SPECIFIC CONTRACTUAL BENEFITS:
                          </span>
                          <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs leading-none">
                            {pos.benefits.map((ben, bIdx) => (
                              <li key={bIdx} className="flex items-start gap-2 text-zinc-400 font-light">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#e9262a] inline-block mt-1.5 flex-shrink-0" />
                                <span>{ben}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* Apply button container */}
                        <div className="pt-6 border-t border-zinc-900 flex items-center justify-between flex-wrap gap-4 text-xs font-mono">
                          <span className="text-zinc-500">Do you align with these parameters?</span>
                          <Button
                            id={`apply-btn-${pos.id}`}
                            onClick={() => {
                              setPosition(pos.title);
                              document.getElementById("careers-application-form")?.scrollIntoView({ behavior: "smooth" });
                            }}
                            className="bg-[#e9262a] hover:bg-red-500 text-white border-transparent shadow-sm"
                          >
                            Fill Application Dossier
                          </Button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </motion.div>
        </section>
      </ParallaxZoom>

      {/* 3. APPLICATION FORM */}
      <ParallaxZoom>
        <section id="careers-application-form" className="max-w-4xl mx-auto px-6 pt-12 text-left">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="space-y-8 bg-[#111111] border border-zinc-900 rounded-3xl p-8 md:p-12 shadow-2xl relative overflow-hidden"
          >
            <div className="absolute top-0 left-0 right-0 h-[2.5px] bg-[#e9262a]" />

            <div className="space-y-2">
              <span className="text-[10px] font-mono tracking-widest text-[#e9262a] uppercase font-bold block">
                02 // APPLICATION CONSOLE
              </span>
              <h2 className="text-2xl md:text-3xl font-black text-white uppercase tracking-tight font-sans">
                Join the Team
              </h2>
              <p className="text-zinc-400 text-xs sm:text-sm font-light leading-relaxed">
                Share your journey and explore opportunities in our creative design workspace. Complete the quick form below.
              </p>
            </div>

            {formSubmitted ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="py-12 flex flex-col items-center justify-center text-center space-y-4 border border-zinc-800 bg-black/40 rounded-2xl"
              >
                <div className="p-4 bg-green-950/30 border border-green-900 rounded-full text-green-400">
                  <UserCheck className="w-8 h-8" />
                </div>
                <div className="space-y-1.5 px-4">
                  <h3 className="text-xl font-bold text-white uppercase tracking-tight">
                    Application Sent
                  </h3>
                  <p className="text-xs text-zinc-400 max-w-md mx-auto leading-relaxed">
                    Success! We have recorded your application details. Our creative directorate will analyze your visual and strategic velocity.
                  </p>
                </div>
              </motion.div>
            ) : (
              <form onSubmit={handleApplySubmit} className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {/* First name */}
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-mono text-zinc-400 uppercase block font-bold tracking-wider">
                      First name:
                    </label>
                    <input
                      type="text"
                      required
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      className="w-full h-11 px-3.5 bg-black border border-zinc-800 focus:border-[#e9262a] rounded-lg text-white text-sm focus:outline-none transition-colors"
                      placeholder="e.g. Liam"
                    />
                  </div>

                  {/* Last name */}
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-mono text-zinc-400 uppercase block font-bold tracking-wider">
                      Last name:
                    </label>
                    <input
                      type="text"
                      required
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      className="w-full h-11 px-3.5 bg-black border border-zinc-800 focus:border-[#e9262a] rounded-lg text-white text-sm focus:outline-none transition-colors"
                      placeholder="e.g. Sharma"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {/* Email */}
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-mono text-zinc-400 uppercase block font-bold tracking-wider">
                      Email:
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full h-11 px-3.5 bg-black border border-zinc-800 focus:border-[#e9262a] rounded-lg text-white text-sm focus:outline-none transition-colors"
                      placeholder="e.g. candidate@domain.com"
                    />
                  </div>

                  {/* Phone number */}
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-mono text-zinc-400 uppercase block font-bold tracking-wider">
                      Phone number:
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full h-11 px-3.5 bg-black border border-zinc-800 focus:border-[#e9262a] rounded-lg text-white text-sm focus:outline-none transition-colors"
                      placeholder="e.g. +91 98765 43210"
                    />
                  </div>
                </div>

                {/* Position */}
                <div className="space-y-1.5">
                  <label className="text-[9px] font-mono text-zinc-400 uppercase block font-bold tracking-wider">
                    Position:
                  </label>
                  <select
                    required
                    value={position}
                    onChange={(e) => setPosition(e.target.value)}
                    className="w-full h-11 px-3 bg-black border border-zinc-800 focus:border-[#e9262a] rounded-lg text-white text-sm focus:outline-none transition-colors cursor-pointer"
                  >
                    <option value="" disabled>Select target role...</option>
                    {positions.map((pos) => (
                      <option key={pos.id} value={pos.title} className="bg-[#111111] text-white">
                        {pos.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {/* Link to CV / PDF Upload */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <label className="text-[9px] font-mono text-zinc-400 uppercase block font-bold tracking-wider">
                        {cvMode === "link" ? "Link to CV:" : "Upload CV (PDF):"}
                      </label>
                      <div className="inline-flex rounded-md border border-zinc-800 bg-black p-0.5 text-[9px] font-mono uppercase">
                        <button
                          type="button"
                          onClick={() => setCvMode("link")}
                          className={`px-2 py-0.5 rounded transition-colors cursor-pointer ${
                            cvMode === "link"
                              ? "bg-[#e9262a] text-white font-bold"
                              : "text-zinc-400 hover:text-white"
                          }`}
                        >
                          Link
                        </button>
                        <button
                          type="button"
                          onClick={() => setCvMode("pdf")}
                          className={`px-2 py-0.5 rounded transition-colors cursor-pointer ${
                            cvMode === "pdf"
                              ? "bg-[#e9262a] text-white font-bold"
                              : "text-zinc-400 hover:text-white"
                          }`}
                        >
                          PDF
                        </button>
                      </div>
                    </div>

                    {cvMode === "link" ? (
                      <input
                        type="url"
                        required
                        value={cvLink}
                        onChange={(e) => setCvLink(e.target.value)}
                        className="w-full h-11 px-3.5 bg-black border border-zinc-800 focus:border-[#e9262a] rounded-lg text-white text-sm focus:outline-none transition-colors"
                        placeholder="https://drive.google.com/file/d/..."
                      />
                    ) : (
                      <div className="relative">
                        <input
                          id="cv-pdf-upload"
                          type="file"
                          accept=".pdf,application/pdf"
                          onChange={handleCvFileChange}
                          className="sr-only"
                        />
                        <div className="w-full h-11 px-3.5 bg-black border border-zinc-800 hover:border-[#e9262a] rounded-lg text-sm flex items-center justify-between gap-2 transition-colors">
                          <label
                            htmlFor="cv-pdf-upload"
                            className="flex items-center gap-2 cursor-pointer flex-1 min-w-0 text-zinc-400 hover:text-white transition-colors"
                          >
                            {cvFileName ? (
                              <>
                                <FileText className="w-4 h-4 text-[#e9262a] shrink-0" />
                                <span className="text-white truncate">{cvFileName}</span>
                              </>
                            ) : (
                              <>
                                <Upload className="w-4 h-4 text-zinc-500 shrink-0" />
                                <span className="truncate">Choose PDF file (max 5MB)...</span>
                              </>
                            )}
                          </label>
                          {cvFileName && (
                            <button
                              type="button"
                              onClick={() => {
                                setCvFileName("");
                                setCvFileData("");
                              }}
                              aria-label="Remove uploaded PDF"
                              className="text-zinc-500 hover:text-white transition-colors cursor-pointer shrink-0"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Portfolio link */}
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-mono text-zinc-400 uppercase block font-bold tracking-wider">
                      Portfolio link:
                    </label>
                    <input
                      type="url"
                      required
                      value={portfolioLink}
                      onChange={(e) => setPortfolioLink(e.target.value)}
                      className="w-full h-11 px-3.5 bg-black border border-zinc-800 focus:border-[#e9262a] rounded-lg text-white text-sm focus:outline-none transition-colors"
                      placeholder="https://behance.net/... or similar"
                    />
                  </div>
                </div>

                {/* Comments (If Any) */}
                <div className="space-y-1.5">
                  <label className="text-[9px] font-mono text-zinc-400 uppercase block font-bold tracking-wider">
                    Comments (If Any):
                  </label>
                  <textarea
                    rows={4}
                    value={comments}
                    onChange={(e) => setComments(e.target.value)}
                    className="w-full p-3.5 bg-black border border-zinc-800 focus:border-[#e9262a] rounded-lg text-white text-sm focus:outline-none transition-colors resize-y"
                    placeholder="Provide comments or visual statement details..."
                  />
                </div>

                <Button
                  type="submit"
                  disabled={isSubmitting}
                  isLoading={isSubmitting}
                  loadingText="Filing Professional Dossier..."
                  className="w-full bg-[#e9262a] hover:bg-red-500 text-white border-transparent shadow-lg shadow-red-950/20"
                >
                  Submit Candidate Files
                </Button>
              </form>
            )}
          </motion.div>
        </section>
      </ParallaxZoom>
    </div>
  );
}
