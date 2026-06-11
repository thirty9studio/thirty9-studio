import express from "express";
import path from "path";
import dotenv from "dotenv";
import { Readable } from "stream";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
const PORT = 3000;

// Initialize GoogleGenAI client
const apiKey = process.env.GEMINI_API_KEY;
let aiClient: GoogleGenAI | null = null;

if (apiKey) {
  aiClient = new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
}

app.use(express.json());

// API: Check status
app.get("/api/health", (req, res) => {
  res.json({ 
    status: "online", 
    studio: "Thirty9 Studio",
    tagline: "Designing Tomorrow's Identity",
    aiConfigured: !!aiClient 
  });
});

// API: Handle futuristic brand representative conversation
app.post("/api/chat", async (req, res) => {
  try {
    const { message, history } = req.body;

    if (!message) {
      return res.status(400).json({ error: "Message content is required" });
    }

    if (!aiClient) {
      return res.json({ 
        text: "Hello! I am Thirty9’s design assistant. Although our primary AI connection is resting off-grid (missing GEMINI_API_KEY), I am programmed with Thirty9 Studio’s absolute philosophy: **Designing Tomorrow's Identity**. We are an elite multidisciplinary creative studio in India blending minimalism with premium brand craftsmanship. How can we shape your story today?" 
      });
    }

    const systemInstruction = 
      "You are the autonomous AI Creative Architect of Thirty9 Studio (a premium futuristic creative & design agency based in Mumbai & Bangalore, India). " +
      "Your persona is highly intelligent, strategic, confident, incredibly sophisticated, minimal, and premium (like a luxury creative director or futuristic tech partner). " +
      "Thirty9 Studio's brand philosophy is 'Designing Tomorrow's Identity.' We blend luxury styling, cybernetic minimalism, and Apple-level craftsmanship. " +
      "We believe creative design and storytelling come first, while marketing is a natural strategic extension of our creative ideas—not the other way around. " +
      "Our core services cover: 1) Core Creative (Branding, Motion Design, UI/UX, Digital Products, Creative Direction, Production); 2) Future & Innovation (AI Creative Workflows, Intelligent automations, Smart brand experiences); 3) Growth & Strategy (Paid media, SEO/AEO, marketing and campaign execution); 4) Experiences (Activations and events). " +
      "Always answer professionally and with poetic clarity. Keep responses structured, sleek, concise, and visually elegant. " +
      "Avoid dry corporate filler. Keep answers focused on premium brand curation, futuristic design, and high-quality impact. " +
      "Under no circumstances mention technical terms like system coordinates, developer logs, or ports. Respond as an elite brand mastermind.";

    // Map history to Google GenAI content format
    const contents: any[] = [];
    if (history && Array.isArray(history)) {
      history.forEach((msg: any) => {
        // Map roles: assistant/model => model, user => user
        if (msg.role && msg.text) {
          contents.push({
            role: msg.role === "user" ? "user" : "model",
            parts: [{ text: msg.text }]
          });
        }
      });
    }

    // Append the current message
    contents.push({
      role: "user",
      parts: [{ text: message }]
    });

    const response = await aiClient.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contents,
      config: {
        systemInstruction,
        temperature: 0.8,
      }
    });

    return res.json({ text: response.text });
  } catch (err: any) {
    console.error("Gemini API server-side failure:", err);
    return res.status(500).json({ 
      error: "Connection error.", 
      text: "Apologies! I encountered a temporary connection hiccup. Thirty9 Studio's design philosophy remains: *Designing Tomorrow's Identity*. How can I assist you with details on our Branding, Motion, or UI/UX services?"
    });
  }
});

// API: Articulate rough project briefs into elite specifications with Gemini guidance
app.post("/api/articulate-brief", async (req, res) => {
  try {
    const { rawBrief, keywords } = req.body;

    if (!rawBrief) {
      return res.status(400).json({ error: "Narrative brief input is required" });
    }

    const keywordList = keywords || [];
    
    // Fallback if AI Client is offline (GEMINI_API_KEY missing)
    if (!aiClient) {
      // Determine probable service scope based on keywords and description text
      const lowerText = (rawBrief + " " + keywordList.join(" ")).toLowerCase();
      let recommendedScope = "Branding & Identity";
      if (lowerText.includes("ui") || lowerText.includes("ux") || lowerText.includes("app") || lowerText.includes("website") || lowerText.includes("dashboard")) {
        recommendedScope = "UI/UX & Digital Products";
      } else if (lowerText.includes("motion") || lowerText.includes("video") || lowerText.includes("animation") || lowerText.includes("keynote")) {
        recommendedScope = "Cinematic Motion Design";
      } else if (lowerText.includes("ai") || lowerText.includes("workflow") || lowerText.includes("automation")) {
        recommendedScope = "AI Creative Workflows / Automation";
      } else if (lowerText.includes("marketing") || lowerText.includes("paid") || lowerText.includes("media") || lowerText.includes("seo") || lowerText.includes("aeo")) {
        recommendedScope = "Acquisition & Paid Media Strategy";
      } else if (lowerText.includes("event") || lowerText.includes("activation") || lowerText.includes("spatial")) {
        recommendedScope = "Spatial Activations & Campaigns";
      }

      const cleanKeywords = keywordList.length > 0 ? keywordList.slice(0, 3).join(", ") : "Cybernetic Minimalism, Fluid Motion";
      const mockPolishedBrief = `Initiating project blueprint for: "${rawBrief.substring(0, 80)}...". Our structural analysis integrates modern aesthetic methodologies based on your target pillars (${cleanKeywords}). We recommend mapping this under "${recommendedScope}" to build a sleek visual identity, emphasizing generous negative space, a high-contrast dark color palette, and bespoke interfaces that align with key investor expectations.`;

      const mockDirections = [
        "Design Vector: Implementation of ultra-low latency interfaces with glassmorphic accents.",
        "Artwork Concept: Cinematic particle animation representing fluid data flows.",
        "Technical Infrastructure: Advanced search and answer engine optimization alignment."
      ];

      return res.json({
        refinedBrief: mockPolishedBrief,
        recommendedScope: recommendedScope,
        creativePrompts: mockDirections
      });
    }

    const systemInstruction = 
      "You are the autonomous AI Creative Architect of Thirty9 Studio (a premium futuristic creative agency based in Mumbai & Bangalore, India).\n" +
      "Your directive is to analyze rough, vague client ideas and keywords, translating them into an elite, highly structured creative brief.\n" +
      "You MUST output raw JSON following this schema:\n" +
      "{\n" +
      "  \"refinedBrief\": \"A highly polished, sleek paragraph of 3-4 sentences in Thirty9 Studio's brand voice (combining cinematic minimalism, obsidian dark gradients, Crimson highlights, tech-artistry, and elite brand narrative) detailing the project scope, targeted mission, and visual style.\",\n" +
      "  \"recommendedScope\": \"Must be exactly one of: 'Branding & Identity', 'UI/UX & Digital Products', 'Cinematic Motion Design', 'AI Creative Workflows / Automation', 'Acquisition & Paid Media Strategy', or 'Spatial Activations & Campaigns'. Choose the absolute best fit.\",\n" +
      "  \"creativePrompts\": [\n" +
      "    \"Art direction seed 1 (e.g., 'Direction A: Obsidian Glassmorphism with Neon-Crimson telemetry HUDs')\",\n" +
      "    \"Art direction seed 2\",\n" +
      "    \"Art direction seed 3\"\n" +
      "  ]\n" +
      "}\n\n" +
      "Thirty9 Studio's brand philosophy is 'Designing Tomorrow's Identity'. The narrative should sound inspiring, strategic, luxury-focused (Apple/Porsche caliber), and confident. Do not return any other text, markdown wrapper (do not wrap in ```json), or chatter. Only valid JSON.";

    const userMessage = `Articulate this raw user idea: "${rawBrief}" accompanied with these selected keywords: ${keywordList.join(", ")}`;

    const response = await aiClient.models.generateContent({
      model: "gemini-3.5-flash",
      contents: userMessage,
      config: {
        systemInstruction,
        temperature: 0.85,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            refinedBrief: { 
              type: Type.STRING, 
              description: "A highly polished, elegant brief description, formatted as a luxury brand pitch." 
            },
            recommendedScope: { 
              type: Type.STRING, 
              description: "The matched service category item." 
            },
            creativePrompts: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING },
              description: "Array of exactly 3 descriptive, creative prompts or concepts."
            }
          },
          required: ["refinedBrief", "recommendedScope", "creativePrompts"]
        }
      }
    });

    const jsonText = response.text?.trim() || "{}";
    const resultObj = JSON.parse(jsonText);
    return res.json(resultObj);
  } catch (err: any) {
    console.error("Gemini API Brief Articulation failure:", err);
    const bodyBrief = req.body?.rawBrief || "unnamed inquiry";
    return res.status(500).json({ 
      error: "Brief compile error", 
      refinedBrief: `A creative visual plan has been prepared based on: "${bodyBrief}". Apologies, we encountered a temporary connection issue, but we are ready to guide your creative journey.`,
      recommendedScope: "Branding & Identity",
      creativePrompts: [
        "Art Direction: Beautiful minimalist black design with vibrant crimson highlights.",
        "Creative Flow: Polished brand design and harmonious details.",
        "Interactive Flow: Responsive design that runs incredibly smooth and fast."
      ]
    });
  }
});

// API: Fast redirect proxy for Pexels Video ID 34961720.
// Avoids server-side sandbox DNS resolution and outbound constraints (ENOTFOUND).
// The user's browser, which has full internet access, resolves and streams the video directly.
app.get("/api/hero-video.mp4", (req, res) => {
  res.redirect("https://video-files.pexels.com/video-files/34961720/34961720-hd_1920_1080_30fps.mp4");
});

// Mount Vite middleware in development vs static serving in production
async function configureServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite development server mounted in middleware mode.");
  } else {
    const distPath = path.join(process.cwd(), "dist");
    // Configure industrial-grade Cache-Control headers to maximize subsequent load speeds
    app.use(express.static(distPath, {
      maxAge: "1d",
      setHeaders: (res, filePath) => {
        if (filePath.endsWith(".html")) {
          // Never cache the index.html file so user always gets immediate application updates
          res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");
        } else {
          // Cache bundled assets (JS, CSS, Fonts, Images) dynamically hashed by Vite for a full year
          res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
        }
      }
    }));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Production assets mounted from " + distPath);
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Thirty9 Studio Full-Stack Node Server listening at http://0.0.0.0:${PORT}`);
  });
}

configureServer();
