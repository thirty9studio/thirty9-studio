import React, { useState, useRef, useEffect } from "react";
import { Send, Sparkles, MessageSquare, X, ArrowUpRight, Cpu, Layers, HelpCircle, CornerDownLeft } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import gsap from "gsap";

interface Message {
  role: "user" | "assistant";
  text: string;
}

export default function AICompanion() {
  const [isOpen, setIsOpen] = useState(false);
  const [ripples, setRipples] = useState<{ id: number; x: number; y: number }[]>([]);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      text: "Hello there! I am Thirty9's creative design assistant. I am here to share our creative philosophy, brand design approaches, and studio achievements. Tell me about your ideas or ask anything about us."
    }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const iconRef = useRef<SVGSVGElement | null>(null);
  const [isFooterVisible, setIsFooterVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.innerHeight + window.scrollY;
      const threshold = document.documentElement.scrollHeight - 500;
      setIsFooterVisible(scrollPosition >= threshold);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  // GSAP Rotation animation on icon state toggle between idle and loading
  useEffect(() => {
    if (iconRef.current) {
      if (loading) {
        // Spin continuously when loading
        gsap.to(iconRef.current, {
          rotation: "+=360",
          duration: 1.5,
          ease: "none",
          repeat: -1,
          overwrite: "auto",
        });
      } else {
        // Smoothly return to 0 rotation when idle
        gsap.to(iconRef.current, {
          rotation: 0,
          duration: 0.8,
          ease: "power2.out",
          overwrite: "auto",
        });
      }
    }
  }, [loading]);

  const presets = [
    { text: "Explain: Designing Tomorrow‘s Identity", icon: <Sparkles className="w-3 h-3 text-red-500" /> },
    { text: "What are your core creative capabilities?", icon: <Layers className="w-3 h-3 text-red-500" /> },
    { text: "How do you integrate AI in workflows?", icon: <Cpu className="w-3 h-3 text-red-500" /> },
    { text: "How can I start a project with you?", icon: <ArrowUpRight className="w-3 h-3 text-red-500" /> }
  ];

  // Auto-scroll messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const handleSend = async (textToSend: string) => {
    if (!textToSend.trim() || loading) return;

    const userMsg: Message = { role: "user", text: textToSend };
    // Optimistically construct the local list of past messages with the user's latest addition
    const historyPayload = [...messages, userMsg];

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          message: textToSend,
          history: messages // pass the history up to before this message
        })
      });
      const data = await response.json();
      
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: data.text || "Something went wrong. Let's try again." }
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: "My connection is a bit slow at the moment, but Thirty9's philosophy remains: *Designing Tomorrow's Identity*. How can I help you learn about our Branding, UI/UX, or Motion expertise?" }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleTriggerClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const newRipple = {
      id: Date.now() + Math.random(),
      x,
      y,
    };
    
    setRipples((prev) => [...prev, newRipple]);
    setIsOpen(true);
  };

  return (
    <>
      {/* Pulse button trigger - Commented out to hide from the site completely
      <div className="fixed bottom-6 right-6 z-50">
        <button
          id="ai-trigger-btn"
          onClick={handleTriggerClick}
          className={`group relative flex items-center justify-center w-14 h-14 bg-black rounded-full cursor-pointer shadow-lg transition-all duration-300 active:scale-95 ${
            (isFooterVisible || isOpen) ? "opacity-0 pointer-events-none scale-75" : "opacity-100 scale-100"
          } ${
            loading 
              ? "border-2 border-red-500 shadow-red-500/40 scale-105" 
              : "border border-red-500/40 shadow-red-950/20 hover:border-red-500 hover:shadow-red-500/20"
          }`}
        >
          <div className="absolute inset-0 rounded-full overflow-hidden pointer-events-none">
            <AnimatePresence>
              {ripples.map((ripple) => (
                <motion.span
                  key={ripple.id}
                  className="absolute bg-red-500/80 rounded-full pointer-events-none"
                  style={{
                    left: ripple.x,
                    top: ripple.y,
                    width: 10,
                    height: 10,
                    x: "-50%",
                    y: "-50%",
                  }}
                  initial={{ scale: 0, opacity: 0.9 }}
                  animate={{ scale: 15, opacity: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.6, ease: "easeOut" }}
                  onAnimationComplete={() => {
                    setRipples((prev) => prev.filter((r) => r.id !== ripple.id));
                  }}
                />
              ))}
            </AnimatePresence>
          </div>

          {loading ? (
            <>
              <motion.span
                className="absolute inset-0 rounded-full bg-red-500 border border-red-400"
                initial={{ opacity: 0.9, scale: 0.9 }}
                animate={{
                  opacity: 0,
                  scale: 2.3,
                }}
                transition={{
                  repeat: Infinity,
                  duration: 1.0,
                  ease: "easeOut",
                }}
              />
              <motion.span
                className="absolute inset-0 rounded-full bg-red-500/60"
                initial={{ opacity: 0.8, scale: 0.9 }}
                animate={{
                  opacity: 0,
                  scale: 1.8,
                }}
                transition={{
                  repeat: Infinity,
                  duration: 1.0,
                  delay: 0.3,
                  ease: "easeOut",
                }}
              />
              <motion.span
                className="absolute inset-0 rounded-full bg-red-500/30"
                initial={{ opacity: 0.7, scale: 0.9 }}
                animate={{
                  opacity: 0,
                  scale: 1.3,
                }}
                transition={{
                  repeat: Infinity,
                  duration: 1.0,
                  delay: 0.6,
                  ease: "easeOut",
                }}
              />
              <span className="absolute inset-0 rounded-full bg-red-500/25 animate-pulse" />
            </>
          ) : (
            <>
              <span className="absolute animate-ping inline-flex h-full w-full rounded-full bg-red-500/10 opacity-75"></span>
            </>
          )}
          
          <span className={`absolute inset-0 rounded-full border border-dashed border-red-500/25 animate-spin ${loading ? "duration-1000" : "duration-1000000"}`}></span>
          
          <MessageSquare ref={iconRef} className={`w-6 h-6 text-red-500 transition-transform group-hover:scale-110 ${loading ? "animate-pulse scale-115 text-white" : ""}`} />
          <span className="absolute -top-1 -right-1 flex h-3 w-3">
            <span className={`absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75 ${loading ? "animate-ping [animation-duration:0.4s]" : "animate-ping"}`}></span>
            <span className={`relative inline-flex rounded-full h-3 w-3 ${loading ? "bg-red-400 animate-pulse" : "bg-red-500"}`}></span>
          </span>
        </button>
      </div>
      */}

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={
              isFooterVisible
                ? { opacity: 0, scale: 0.95, y: 20, pointerEvents: "none" as const }
                : { opacity: 1, scale: 1, y: 0, pointerEvents: "auto" as const }
            }
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: "spring", damping: 25, stiffness: 350 }}
            className="fixed bottom-24 right-6 w-[380px] sm:w-[420px] max-w-[92vw] h-[580px] bg-black/90 backdrop-blur-xl border border-white/10 rounded-2xl z-50 overflow-hidden shadow-2xl shadow-black flex flex-col"
          >
            {/* Header */}
            <div className="p-4 bg-gradient-to-r from-red-950/30 to-black/30 border-b border-white/5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="relative w-8 h-8 rounded-full bg-red-950/60 border border-red-500/30 flex items-center justify-center overflow-hidden">
                  <div className="absolute inset-0 bg-red-500/10 animate-pulse"></div>
                  <Sparkles className="w-4 h-4 text-red-500 animate-pulse" />
                </div>
                <div>
                  <h4 className="font-mono text-sm tracking-widest text-white uppercase font-bold">THIRTY9 NODE</h4>
                  <p className="text-[10px] font-mono tracking-tight text-red-400">AI SYNTHETIC ADVISORY // ONLINE</p>
                </div>
              </div>
              <button
                id="close-ai-btn"
                onClick={() => setIsOpen(false)}
                className="p-1 rounded-md text-white/40 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Chat Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin scrollbar-thumb-white/10">
              {messages.map((msg, idx) => (
                <div key={idx} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`max-w-[85%] p-3 rounded-xl border font-sans text-sm leading-relaxed ${
                      msg.role === "user"
                        ? "bg-red-950/20 border-red-500/30 text-white"
                        : "bg-white/5 border-white/10 text-white/90"
                    }`}
                  >
                    {msg.role === "assistant" && (
                      <div className="flex items-center gap-1.5 mb-1.5 font-mono text-[9px] tracking-widest text-red-400 uppercase font-bold">
                        <Cpu className="w-3 h-3 text-red-500" /> THIRTY9 ADVISOR
                      </div>
                    )}
                    <span className="whitespace-pre-line">{msg.text}</span>
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div className="max-w-[80%] p-3 rounded-xl bg-white/5 border border-white/10 text-white/50 flex items-center gap-2">
                    <span className="flex gap-1">
                      <span className="w-2 h-2 rounded-full bg-red-500 animate-bounce"></span>
                      <span className="w-2 h-2 rounded-full bg-red-500 animate-bounce delays-100" style={{ animationDelay: "0.2s" }}></span>
                      <span className="w-2 h-2 rounded-full bg-red-500 animate-bounce delays-200" style={{ animationDelay: "0.4s" }}></span>
                    </span>
                    <span className="text-xs font-mono tracking-widest uppercase">Processing vector signals...</span>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Presets Grid */}
            <div className="px-4 py-2 border-t border-white/5 bg-black/40">
              <span className="text-[9px] font-mono tracking-widest text-white/40 uppercase block mb-1.5">Preset Queries</span>
              <div className="grid grid-cols-2 gap-1.5">
                {presets.map((p, pIdx) => (
                  <button
                    key={pIdx}
                    id={`preset-${pIdx}`}
                    onClick={() => handleSend(p.text.replace("Explain: ", "").replace("What are your ", "").replace("How do you ", "").replace("How can I ", ""))}
                    className="flex items-center gap-1.5 p-1.5 bg-white/5 hover:bg-red-950/20 border border-white/5 hover:border-red-500/30 rounded text-left text-[11px] text-white/70 hover:text-white transition-all duration-200 cursor-pointer"
                  >
                    {p.icon}
                    <span className="truncate">{p.text}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Input form */}
            <form
              id="ai-chat-form"
              onSubmit={(e) => {
                e.preventDefault();
                handleSend(input);
              }}
              className="p-3 border-t border-white/5 bg-black/80 flex gap-2"
            >
              <input
                type="text"
                placeholder="Ask our AI companion..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className="flex-1 px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white text-sm placeholder-white/30 focus:outline-none focus:border-red-500/50 focus:bg-white/10 transition-all font-sans"
              />
              <button
                type="submit"
                id="send-message-btn"
                disabled={!input.trim() || loading}
                className="p-2.5 bg-red-650 hover:bg-red-600 disabled:bg-white/10 active:scale-95 text-white rounded-lg transition-all cursor-pointer flex items-center justify-center border border-red-500/40 hover:border-red-500"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
