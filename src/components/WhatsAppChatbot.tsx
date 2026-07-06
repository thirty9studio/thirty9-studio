import React, { useState, useEffect, useRef } from "react";
import { Send, X, MessageCircle } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

const WhatsAppIcon = ({ className = "w-6 h-6" }: { className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
  >
    <path d="M12.012 2c-5.506 0-9.989 4.478-9.99 9.984a9.96 9.96 0 001.37 5.054L2 22l5.077-1.332a9.92 9.92 0 004.93 1.302c5.506 0 9.99-4.478 9.991-9.985A9.995 9.995 0 0012.012 2zm5.795 14.282c-.255.719-1.488 1.405-2.032 1.483-.493.07-1.12.13-3.266-.757-2.748-1.137-4.498-3.95-4.636-4.133-.137-.184-1.119-1.487-1.119-2.836 0-1.35.706-2.013.957-2.274.254-.261.55-.326.732-.326l.524.002c.162.002.38-.063.593.447.218.522.749 1.83.813 1.96.064.13.107.283.021.457-.086.174-.129.283-.257.435-.127.152-.267.339-.38.456-.127.13-.26.27-.113.522.148.252.658 1.085 1.41 1.758.969.866 1.785 1.133 2.038 1.263.254.13.402.109.55-.064.148-.174.636-.739.805-1.022.17-.283.339-.239.572-.152.233.087 1.484.7 1.738.83.254.13.424.196.488.304.064.109.064.63-.191 1.35z"/>
  </svg>
);

interface Message {
  role: "user" | "assistant";
  text: string;
}

export default function WhatsAppChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [isFooterVisible, setIsFooterVisible] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      text: "Hello! Welcome to Thirty9 Studio. Let's discuss your next project. Type a message below and we will continue on WhatsApp."
    }
  ]);

  const presets = [
    "Hey Thirty9! I'd love to inquire about Branding & Visuals.",
    "Hi team! I'm interested in UI/UX & Web Development.",
    "Hey! Let's discuss a potential Motion/CGI project.",
    "Hi! I want to start a creative project with your studio."
  ];

  const whatsAppNumber = "919326126355";

  const [showScrollToTop, setShowScrollToTop] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.innerHeight + window.scrollY;
      const threshold = document.documentElement.scrollHeight - 520;
      setIsFooterVisible(scrollPosition >= threshold);
      setShowScrollToTop(window.scrollY > 450);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isOpen]);

  const handleSend = (textToSend: string) => {
    if (!textToSend.trim()) return;

    // Add message to screen
    setMessages((prev) => [...prev, { role: "user", text: textToSend }]);
    setInput("");

    // Dynamically append the current page URL to the message payload
    const currentPageUrl = window.location.href;
    const finalMessage = `${textToSend}\nRef: ${currentPageUrl}`;

    // Build WhatsApp URL and redirect in new tab
    const encodedText = encodeURIComponent(finalMessage);
    const whatsappUrl = `https://wa.me/${whatsAppNumber}?text=${encodedText}`;
    
    setTimeout(() => {
      window.open(whatsappUrl, "_blank");
    }, 400);
  };

  return (
    <>
      {/* Floating Action Button */}
      <div className={`fixed z-50 select-none transition-all duration-300 ease-out right-6 sm:right-8 ${
        showScrollToTop ? "bottom-20 sm:bottom-24" : "bottom-6 sm:bottom-8"
      }`}>
        <button
          id="whatsapp-trigger-btn"
          onClick={() => setIsOpen(!isOpen)}
          className={`group relative flex items-center justify-center w-14 h-14 bg-zinc-950 border border-zinc-800 text-[#25D366] rounded-full cursor-pointer shadow-[0_8px_30px_rgb(0,0,0,0.6)] hover:shadow-[#25d366]/20 transition-all duration-300 active:scale-95 ${
            isFooterVisible ? "opacity-0 pointer-events-none scale-75" : "opacity-100 scale-100"
          }`}
        >
          {/* Subtle pulse effect */}
          <span className="absolute inset-0 rounded-full bg-[#25D366]/5 group-hover:scale-125 animate-ping duration-1000" />
          <span className="absolute inset-0 rounded-full border border-dashed border-[#25D366]/20 animate-spin duration-[20s]" />
          
          <WhatsAppIcon className="w-6 h-6 transition-transform group-hover:scale-110" />
          
          {/* Unread dot */}
          <span className="absolute top-0 right-0 flex h-3.5 w-3.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#25D366] opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-[#25D366]"></span>
          </span>
          
          {/* Tooltip */}
          <span className="absolute right-16 scale-0 group-hover:scale-100 px-3 py-1.5 bg-zinc-950 border border-zinc-800 text-white font-mono text-[9px] uppercase tracking-widest rounded-lg pointer-events-none transition-all duration-200 shadow-md">
            WhatsApp Chat
          </span>
        </button>
      </div>

      {/* Glassmorphic Chat Window */}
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
            className="fixed bottom-24 right-6 w-[360px] sm:w-[410px] max-w-[92vw] h-[550px] bg-black/90 backdrop-blur-xl border border-zinc-800 rounded-2xl z-50 overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.8)] flex flex-col font-sans"
          >
            {/* Header */}
            <div className="p-4 bg-gradient-to-r from-zinc-900 to-black border-b border-zinc-800 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="relative w-9 h-9 rounded-full bg-[#25D366]/10 border border-[#25D366]/20 flex items-center justify-center overflow-hidden">
                  <WhatsAppIcon className="w-5 h-5 text-[#25D366]" />
                </div>
                <div>
                  <h4 className="font-mono text-xs tracking-widest text-white uppercase font-bold">THIRTY9 DIRECT</h4>
                  <p className="text-[9px] font-mono tracking-tight text-[#25D366] uppercase">WhatsApp Chat // Online</p>
                </div>
              </div>
              <button
                id="close-whatsapp-btn"
                onClick={() => setIsOpen(false)}
                className="p-1 rounded-md text-zinc-500 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Chat Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin scrollbar-thumb-zinc-800">
              {messages.map((msg, idx) => (
                <div key={idx} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`max-w-[85%] p-3 rounded-xl border text-sm leading-relaxed ${
                      msg.role === "user"
                        ? "bg-[#25D366]/10 border-[#25D366]/20 text-white"
                        : "bg-zinc-900/60 border-zinc-800 text-zinc-200"
                    }`}
                  >
                    {msg.role === "assistant" && (
                      <div className="flex items-center gap-1.5 mb-1 font-mono text-[9px] tracking-widest text-[#25D366] uppercase font-bold">
                        <MessageCircle className="w-3 h-3 text-[#25D366]" /> Studio Support
                      </div>
                    )}
                    <span className="whitespace-pre-line">{msg.text}</span>
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            {/* Presets List (Clean, vertical, untruncated UI) */}
            <div className="px-4 py-3 border-t border-zinc-800/60 bg-zinc-950/40 select-none">
              <span className="text-[8px] font-mono tracking-widest text-zinc-500 uppercase block mb-1.5">Preset Messages</span>
              <div className="flex flex-col gap-1.5">
                {presets.map((p, pIdx) => (
                  <button
                    key={pIdx}
                    onClick={() => handleSend(p)}
                    className="flex items-center gap-2 p-2 bg-zinc-900/60 hover:bg-[#25D366]/5 border border-zinc-850 hover:border-[#25D366]/20 rounded-lg text-left text-[10px] text-zinc-400 hover:text-white transition-all duration-200 cursor-pointer w-full group"
                  >
                    <span className="w-1 h-1 rounded-full bg-[#25D366] opacity-40 group-hover:opacity-100 transition-opacity" />
                    <span className="leading-tight">{p}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Input Form */}
            <form
              id="whatsapp-chat-form"
              onSubmit={(e) => {
                e.preventDefault();
                handleSend(input);
              }}
              className="p-3 border-t border-zinc-800 bg-black flex gap-2"
            >
              <input
                type="text"
                placeholder="Type your message..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className="flex-1 px-3.5 py-2 bg-zinc-900 border border-zinc-850 rounded-lg text-white text-xs placeholder-zinc-500 focus:outline-none focus:border-[#25D366]/50 focus:bg-zinc-900/80 transition-all font-sans"
              />
              <button
                type="submit"
                id="send-whatsapp-btn"
                disabled={!input.trim()}
                className="p-2.5 bg-zinc-900 hover:bg-[#25D366]/10 disabled:bg-zinc-900/40 text-[#25D366] rounded-lg transition-all cursor-pointer flex items-center justify-center border border-zinc-850 hover:border-[#25D366]/30"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
