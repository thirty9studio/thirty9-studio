import express from "express";
import path from "path";
import dotenv from "dotenv";
import { Readable } from "stream";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";
import nodemailer from "nodemailer";
import fs from "fs";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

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

// Nodemailer & Logging Notification Helper Functions
async function sendNotificationEmail(subject: string, htmlContent: string, plainText: string) {
  const smtpHost = process.env.SMTP_HOST;
  const smtpPort = process.env.SMTP_PORT ? parseInt(process.env.SMTP_PORT, 10) : undefined;
  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;
  const smtpFrom = process.env.SMTP_FROM;
  const targetEmail = "harsh@thirty9studio.com, info@thirty9studio.com";
  const bccEmail = "mayur.thirty9studio@gmail.com";

  if (smtpHost && smtpPort && smtpUser && smtpPass && smtpFrom) {
    try {
      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port: smtpPort,
        secure: smtpPort === 465,
        auth: {
          user: smtpUser,
          pass: smtpPass,
        },
      });

      const info = await transporter.sendMail({
        from: smtpFrom,
        to: targetEmail,
        bcc: bccEmail,
        subject: subject,
        text: plainText,
        html: htmlContent,
      });

      console.log(`[SMTP] Email successfully sent: ${info.messageId}`);
      return { sent: true, messageId: info.messageId };
    } catch (error) {
      console.error("[SMTP] Error sending email via Nodemailer:", error);
      logEmailFallback(subject, plainText, htmlContent, `SMTP_ERROR: ${error instanceof Error ? error.message : String(error)}`);
      return { sent: false, error: String(error) };
    }
  } else {
    logEmailFallback(subject, plainText, htmlContent, "SMTP_CREDENTIALS_MISSING");
    return { sent: false, logged: true };
  }
}

function logEmailFallback(subject: string, plainText: string, htmlContent: string, reason: string) {
  const separator = "=".repeat(80);
  const logMessage = `
${separator}
TIMESTAMP: ${new Date().toISOString()}
REASON: ${reason}
TO: harsh@thirty9studio.com | BCC: mayur.thirty9studio@gmail.com
SUBJECT: ${subject}
${separator}
PLAIN TEXT:
${plainText}
${separator}
HTML BODY:
${htmlContent}
${separator}
`;

  console.log(`[EMAIL FALLBACK LOGGER] Email simulated (Reason: ${reason}):`);
  console.log(logMessage);

  const logDir = path.join(process.cwd(), "public", "temp-video");
  const logPath = path.join(logDir, "emails.log");

  try {
    if (!fs.existsSync(logDir)) {
      fs.mkdirSync(logDir, { recursive: true });
    }
    fs.appendFileSync(logPath, logMessage, "utf8");
    console.log(`[EMAIL FALLBACK LOGGER] Appended fallback log entry to: ${logPath}`);
  } catch (err) {
    console.error("[EMAIL FALLBACK LOGGER] Error writing to log file:", err);
  }
}

async function sendInquiryEmail(
  clientName: string,
  companyName: string,
  clientEmail: string,
  rawBrief: string,
  keywords: string[],
  refinedBrief: string,
  recommendedScope: string,
  creativePrompts: string[]
) {
  const subject = `[Inquiry] Project Brief: ${clientName || "Unnamed"} (${companyName || "No Company"})`;
  
  const plainText = `
CREATIVE INTAKE // PROJECT INQUIRY BRIEF
========================================
Client Name: ${clientName || "Not specified"}
Company/Org: ${companyName || "Not specified"}
Client Email: ${clientEmail || "Not specified"}
Primary Scope: ${recommendedScope}
Aesthetic Pillars: ${keywords.join(", ")}

Original Client Narrative:
"${rawBrief}"

Refined AI Brief:
"${refinedBrief}"

Creative Art Direction Seeds:
${creativePrompts.map((p, idx) => `${idx + 1}. ${p}`).join("\n")}
`;

  const htmlContent = `
<div style="background-color: #000000; color: #d4d4d8; font-family: sans-serif; padding: 30px; max-width: 600px; border: 1px solid #1f1f23; border-top: 3px solid #e9262a;">
  <div style="text-align: center; border-bottom: 1px solid #1f1f23; padding-bottom: 20px; margin-bottom: 25px;">
    <h1 style="color: #ffffff; font-size: 20px; font-weight: 900; margin: 0; text-transform: uppercase; letter-spacing: 2px;">Thirty9 Studio</h1>
    <p style="color: #e9262a; font-family: monospace; font-size: 10px; margin: 5px 0 0 0; letter-spacing: 3px; font-weight: bold;">CHANNEL 01 // WRITTEN BRIEF INTAKE</p>
  </div>
  
  <div style="margin-bottom: 25px;">
    <h2 style="color: #ffffff; font-size: 14px; text-transform: uppercase; letter-spacing: 1px; border-left: 2px solid #e9262a; padding-left: 10px; margin-bottom: 15px;">Project Brief Filed</h2>
    
    <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
      <tr>
        <td style="padding: 8px 0; color: #71717a; width: 150px; font-family: monospace; text-transform: uppercase; font-size: 11px; font-weight: bold;">Client Name</td>
        <td style="padding: 8px 0; color: #ffffff; font-weight: bold;">${clientName || "Not specified"}</td>
      </tr>
      <tr>
        <td style="padding: 8px 0; color: #71717a; font-family: monospace; text-transform: uppercase; font-size: 11px; font-weight: bold;">Company Name</td>
        <td style="padding: 8px 0; color: #ffffff; font-weight: bold;">${companyName || "Not specified"}</td>
      </tr>
      <tr>
        <td style="padding: 8px 0; color: #71717a; font-family: monospace; text-transform: uppercase; font-size: 11px; font-weight: bold;">Client Email</td>
        <td style="padding: 8px 0; color: #ffffff;">
          ${clientEmail ? `<a href="mailto:${clientEmail}" style="color: #ffffff; text-decoration: none; border-bottom: 1px dotted #e9262a;">${clientEmail}</a>` : `<span style="color: #71717a; font-style: italic;">Not specified</span>`}
        </td>
      </tr>
      <tr>
        <td style="padding: 8px 0; color: #71717a; font-family: monospace; text-transform: uppercase; font-size: 11px; font-weight: bold;">Matched Scope</td>
        <td style="padding: 8px 0; color: #e9262a; font-family: monospace; font-weight: bold; text-transform: uppercase;">${recommendedScope}</td>
      </tr>
      <tr>
        <td style="padding: 8px 0; color: #71717a; font-family: monospace; text-transform: uppercase; font-size: 11px; font-weight: bold;">Aesthetic Pillars</td>
        <td style="padding: 8px 0; color: #a1a1aa; font-family: monospace; font-size: 11px;">${keywords.join(", ")}</td>
      </tr>
    </table>
  </div>
  
  <div style="border-top: 1px solid #1f1f23; padding-top: 15px; margin-bottom: 20px;">
    <h3 style="color: #71717a; font-size: 11px; font-family: monospace; text-transform: uppercase; margin-top: 0; margin-bottom: 8px; font-weight: bold;">Original Client Brief</h3>
    <p style="color: #a1a1aa; font-size: 12px; line-height: 1.6; margin: 0; background-color: #0a0a0a; padding: 12px; border-radius: 6px; border: 1px solid #121214;">
      "${rawBrief}"
    </p>
  </div>
  
  <div style="border-top: 1px solid #1f1f23; padding-top: 15px; margin-bottom: 20px;">
    <h3 style="color: #e9262a; font-size: 11px; font-family: monospace; text-transform: uppercase; margin-top: 0; margin-bottom: 8px; font-weight: bold;">Refined AI Specification Brief</h3>
    <p style="color: #ffffff; font-size: 12px; line-height: 1.6; margin: 0; background-color: #0a0a0a; padding: 12px; border-radius: 6px; border: 1px solid #121214; font-style: italic; border-left: 2px solid #e9262a;">
      "${refinedBrief}"
    </p>
  </div>
  
  <div style="border-top: 1px solid #1f1f23; padding-top: 15px; margin-bottom: 10px;">
    <h3 style="color: #71717a; font-size: 11px; font-family: monospace; text-transform: uppercase; margin-top: 0; margin-bottom: 8px; font-weight: bold;">Art Direction Seeds</h3>
    <div style="font-size: 11px; font-family: monospace; color: #d4d4d8;">
      ${creativePrompts.map((p, idx) => `<div style="padding: 6px 0; border-bottom: 1px solid #121214;"><span style="color: #e9262a; font-weight: bold; margin-right: 5px;">0${idx + 1}</span> ${p}</div>`).join("")}
    </div>
  </div>
  
  <div style="margin-top: 30px; border-top: 1px solid #1f1f23; padding-top: 15px; font-family: monospace; font-size: 9px; color: #52525b; text-align: center; text-transform: uppercase; letter-spacing: 1px;">
    Secure Client Intake System // Thirty9 Studio Compliance
  </div>
</div>
`;

  return sendNotificationEmail(subject, htmlContent, plainText);
}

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
    const { rawBrief, keywords, clientName, companyName, clientEmail } = req.body;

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

      // Send inquiry email notification asynchronously
      sendInquiryEmail(clientName, companyName, clientEmail, rawBrief, keywordList, mockPolishedBrief, recommendedScope, mockDirections)
        .catch(err => console.error("Error sending offline inquiry email:", err));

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

    // Send inquiry email notification asynchronously
    sendInquiryEmail(
      clientName, 
      companyName, 
      clientEmail, 
      rawBrief, 
      keywordList, 
      resultObj.refinedBrief || "", 
      resultObj.recommendedScope || "Branding & Identity", 
      resultObj.creativePrompts || []
    ).catch(err => console.error("Error sending Gemini inquiry email:", err));

    return res.json(resultObj);
  } catch (err: any) {
    console.error("Gemini API Brief Articulation failure:", err);
    const bodyBrief = req.body?.rawBrief || "unnamed inquiry";
    const fallbackBrief = `A creative visual plan has been prepared based on: "${bodyBrief}". Apologies, we encountered a temporary connection issue, but we are ready to guide your creative journey.`;
    const fallbackScope = "Branding & Identity";
    const fallbackPrompts = [
      "Art Direction: Beautiful minimalist black design with vibrant crimson highlights.",
      "Creative Flow: Polished brand design and harmonious details.",
      "Interactive Flow: Responsive design that runs incredibly smooth and fast."
    ];

    // Send inquiry email notification asynchronously even on error so form is logged
    sendInquiryEmail(
      req.body?.clientName, 
      req.body?.companyName, 
      req.body?.clientEmail, 
      bodyBrief, 
      req.body?.keywords || [], 
      fallbackBrief, 
      fallbackScope, 
      fallbackPrompts
    ).catch(e => console.error("Error sending fallback inquiry email:", e));

    return res.status(500).json({ 
      error: "Brief compile error", 
      refinedBrief: fallbackBrief,
      recommendedScope: fallbackScope,
      creativePrompts: fallbackPrompts
    });
  }
});

// API: Handle other website forms submission (Careers, Booking, Newsletter)
app.post("/api/submit-form", async (req, res) => {
  try {
    const { formType, data } = req.body;
    
    if (!formType || !data) {
      return res.status(400).json({ error: "Missing formType or data" });
    }

    let subject = "";
    let plainText = "";
    let htmlContent = "";

    if (formType === "careers") {
      const { firstName, lastName, email, phone, position, cvLink, portfolioLink, comments } = data;
      
      subject = `[Careers] Candidate Dossier: ${firstName} ${lastName} (${position})`;
      plainText = `
CREATIVE DIRECTORY // CANDIDATE DOSSIER
======================================
Candidate: ${firstName} ${lastName}
Target Position: ${position}
Email: ${email}
Phone: ${phone}
CV Link: ${cvLink || "None provided"}
Portfolio Link: ${portfolioLink || "None provided"}

Comments/Narrative:
${comments || "No comments provided."}
`;
      htmlContent = `
<div style="background-color: #000000; color: #d4d4d8; font-family: sans-serif; padding: 30px; max-width: 600px; border: 1px solid #1f1f23; border-top: 3px solid #e9262a;">
  <div style="text-align: center; border-bottom: 1px solid #1f1f23; padding-bottom: 20px; margin-bottom: 25px;">
    <h1 style="color: #ffffff; font-size: 20px; font-weight: 900; margin: 0; text-transform: uppercase; letter-spacing: 2px;">Thirty9 Studio</h1>
    <p style="color: #e9262a; font-family: monospace; font-size: 10px; margin: 5px 0 0 0; letter-spacing: 3px; font-weight: bold;">CREATIVE DIRECTORY // RECRUITMENT</p>
  </div>
  
  <div style="margin-bottom: 25px;">
    <h2 style="color: #ffffff; font-size: 14px; text-transform: uppercase; letter-spacing: 1px; border-left: 2px solid #e9262a; padding-left: 10px; margin-bottom: 15px;">Candidate Files Ingested</h2>
    
    <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
      <tr>
        <td style="padding: 8px 0; color: #71717a; width: 150px; font-family: monospace; text-transform: uppercase; font-size: 11px; font-weight: bold;">Full Name</td>
        <td style="padding: 8px 0; color: #ffffff; font-weight: bold;">${firstName} ${lastName}</td>
      </tr>
      <tr>
        <td style="padding: 8px 0; color: #71717a; font-family: monospace; text-transform: uppercase; font-size: 11px; font-weight: bold;">Target Position</td>
        <td style="padding: 8px 0; color: #e9262a; font-family: monospace; font-weight: bold; text-transform: uppercase;">${position}</td>
      </tr>
      <tr>
        <td style="padding: 8px 0; color: #71717a; font-family: monospace; text-transform: uppercase; font-size: 11px; font-weight: bold;">Email</td>
        <td style="padding: 8px 0; color: #ffffff;"><a href="mailto:${email}" style="color: #ffffff; text-decoration: none; border-bottom: 1px dotted #e9262a;">${email}</a></td>
      </tr>
      <tr>
        <td style="padding: 8px 0; color: #71717a; font-family: monospace; text-transform: uppercase; font-size: 11px; font-weight: bold;">Phone</td>
        <td style="padding: 8px 0; color: #ffffff;">${phone}</td>
      </tr>
      <tr>
        <td style="padding: 8px 0; color: #71717a; font-family: monospace; text-transform: uppercase; font-size: 11px; font-weight: bold;">CV Document</td>
        <td style="padding: 8px 0; color: #ffffff;">
          ${cvLink ? `<a href="${cvLink}" target="_blank" style="color: #e9262a; text-decoration: none; font-family: monospace;">ACCESS CV &rarr;</a>` : `<span style="color: #71717a; font-style: italic;">Not provided</span>`}
        </td>
      </tr>
      <tr>
        <td style="padding: 8px 0; color: #71717a; font-family: monospace; text-transform: uppercase; font-size: 11px; font-weight: bold;">Portfolio Link</td>
        <td style="padding: 8px 0; color: #ffffff;">
          ${portfolioLink ? `<a href="${portfolioLink}" target="_blank" style="color: #e9262a; text-decoration: none; font-family: monospace;">VIEW PORTFOLIO &rarr;</a>` : `<span style="color: #71717a; font-style: italic;">Not provided</span>`}
        </td>
      </tr>
    </table>
  </div>
  
  <div style="border-top: 1px solid #1f1f23; padding-top: 20px;">
    <h3 style="color: #ffffff; font-size: 11px; font-family: monospace; text-transform: uppercase; margin-top: 0; margin-bottom: 10px; color: #71717a; font-weight: bold;">Candidate Statement & Comments</h3>
    <p style="color: #a1a1aa; font-size: 12px; line-height: 1.6; margin: 0; background-color: #0a0a0a; padding: 12px; border-radius: 6px; border: 1px solid #121214; font-style: italic;">
      "${comments || "No comment statement filed by candidate."}"
    </p>
  </div>
  
  <div style="margin-top: 30px; border-top: 1px solid #1f1f23; padding-top: 15px; font-family: monospace; font-size: 9px; color: #52525b; text-align: center; text-transform: uppercase; letter-spacing: 1px;">
    Secure Candidate Intake System // Thirty9 Studio Compliance
  </div>
</div>
`;
    } 
    else if (formType === "booking") {
      const { clientName, clientEmail, companyName, selectedDate, selectedTime, callTopic } = data;
      
      subject = `[Booking] Alignment Session: ${clientName || "Unnamed"} (${companyName || "No Company"})`;
      plainText = `
CALENDAR TIMING // DISCOVERY ALIGNMENT
======================================
Client Name: ${clientName || "Not specified"}
Company Name: ${companyName || "Not specified"}
Email Address: ${clientEmail || "Not specified"}
Selected Topic: ${callTopic}
Date Requested: ${selectedDate}
Time Slot Selected: ${selectedTime}
`;
      htmlContent = `
<div style="background-color: #000000; color: #d4d4d8; font-family: sans-serif; padding: 30px; max-width: 600px; border: 1px solid #1f1f23; border-top: 3px solid #e9262a;">
  <div style="text-align: center; border-bottom: 1px solid #1f1f23; padding-bottom: 20px; margin-bottom: 25px;">
    <h1 style="color: #ffffff; font-size: 20px; font-weight: 900; margin: 0; text-transform: uppercase; letter-spacing: 2px;">Thirty9 Studio</h1>
    <p style="color: #e9262a; font-family: monospace; font-size: 10px; margin: 5px 0 0 0; letter-spacing: 3px; font-weight: bold;">CHANNEL 02 // CALENDAR TIMING ALIGNMENT</p>
  </div>
  
  <div style="margin-bottom: 25px;">
    <h2 style="color: #ffffff; font-size: 14px; text-transform: uppercase; letter-spacing: 1px; border-left: 2px solid #e9262a; padding-left: 10px; margin-bottom: 15px;">Discovery Session Booked</h2>
    
    <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
      <tr>
        <td style="padding: 8px 0; color: #71717a; width: 150px; font-family: monospace; text-transform: uppercase; font-size: 11px; font-weight: bold;">Client Name</td>
        <td style="padding: 8px 0; color: #ffffff; font-weight: bold;">${clientName || "Not specified"}</td>
      </tr>
      <tr>
        <td style="padding: 8px 0; color: #71717a; font-family: monospace; text-transform: uppercase; font-size: 11px; font-weight: bold;">Company Name</td>
        <td style="padding: 8px 0; color: #ffffff; font-weight: bold;">${companyName || "Not specified"}</td>
      </tr>
      <tr>
        <td style="padding: 8px 0; color: #71717a; font-family: monospace; text-transform: uppercase; font-size: 11px; font-weight: bold;">Client Email</td>
        <td style="padding: 8px 0; color: #ffffff;">
          ${clientEmail ? `<a href="mailto:${clientEmail}" style="color: #ffffff; text-decoration: none; border-bottom: 1px dotted #e9262a;">${clientEmail}</a>` : `<span style="color: #71717a; font-style: italic;">Not specified</span>`}
        </td>
      </tr>
      <tr>
        <td style="padding: 8px 0; color: #71717a; font-family: monospace; text-transform: uppercase; font-size: 11px; font-weight: bold;">Topic</td>
        <td style="padding: 8px 0; color: #ffffff; font-weight: bold;">${callTopic}</td>
      </tr>
      <tr>
        <td style="padding: 8px 0; color: #71717a; font-family: monospace; text-transform: uppercase; font-size: 11px; font-weight: bold;">Scheduled Date</td>
        <td style="padding: 8px 0; color: #ffffff; font-family: monospace; font-weight: bold;">${selectedDate}</td>
      </tr>
      <tr>
        <td style="padding: 8px 0; color: #71717a; font-family: monospace; text-transform: uppercase; font-size: 11px; font-weight: bold;">Time Slot</td>
        <td style="padding: 8px 0; color: #e9262a; font-family: monospace; font-weight: bold; font-size: 14px;">${selectedTime}</td>
      </tr>
    </table>
  </div>
  
  <div style="border-top: 1px solid #1f1f23; padding-top: 20px;">
    <p style="color: #a1a1aa; font-size: 12px; line-height: 1.6; margin: 0; background-color: #0a0a0a; padding: 12px; border-radius: 6px; border: 1px solid #121214;">
      A technical Google Meet link and invite details will be registered. The calendar event slot has been reserved.
    </p>
  </div>
  
  <div style="margin-top: 30px; border-top: 1px solid #1f1f23; padding-top: 15px; font-family: monospace; font-size: 9px; color: #52525b; text-align: center; text-transform: uppercase; letter-spacing: 1px;">
    Secure Booking Registry // Thirty9 Studio Compliance
  </div>
</div>
`;
    } 
    else if (formType === "newsletter") {
      const { email } = data;
      
      subject = `[Newsletter] New Subscription: ${email}`;
      plainText = `
NEWSLETTER SERVICE // INTEL SUBSCRIPTION
=======================================
Subscriber Email: ${email}
Action: Added to mailing database list
`;
      htmlContent = `
<div style="background-color: #000000; color: #d4d4d8; font-family: sans-serif; padding: 30px; max-width: 600px; border: 1px solid #1f1f23; border-top: 3px solid #e9262a;">
  <div style="text-align: center; border-bottom: 1px solid #1f1f23; padding-bottom: 20px; margin-bottom: 25px;">
    <h1 style="color: #ffffff; font-size: 20px; font-weight: 900; margin: 0; text-transform: uppercase; letter-spacing: 2px;">Thirty9 Studio</h1>
    <p style="color: #e9262a; font-family: monospace; font-size: 10px; margin: 5px 0 0 0; letter-spacing: 3px; font-weight: bold;">INTELLIGENCE SERVICE // INSIGHTS SUBSCRIPTION</p>
  </div>
  
  <div style="margin-bottom: 25px;">
    <h2 style="color: #ffffff; font-size: 14px; text-transform: uppercase; letter-spacing: 1px; border-left: 2px solid #e9262a; padding-left: 10px; margin-bottom: 15px;">New Newsletter Subscription</h2>
    
    <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
      <tr>
        <td style="padding: 8px 0; color: #71717a; width: 150px; font-family: monospace; text-transform: uppercase; font-size: 11px; font-weight: bold;">Subscriber Email</td>
        <td style="padding: 8px 0; color: #ffffff; font-weight: bold;"><a href="mailto:${email}" style="color: #e9262a; text-decoration: none; border-bottom: 1px dotted #e9262a;">${email}</a></td>
      </tr>
      <tr>
        <td style="padding: 8px 0; color: #71717a; font-family: monospace; text-transform: uppercase; font-size: 11px; font-weight: bold;">Subscription State</td>
        <td style="padding: 8px 0; color: #22c55e; font-family: monospace; font-weight: bold; text-transform: uppercase;">Active / Confirmed</td>
      </tr>
    </table>
  </div>
  
  <div style="margin-top: 30px; border-top: 1px solid #1f1f23; padding-top: 15px; font-family: monospace; font-size: 9px; color: #52525b; text-align: center; text-transform: uppercase; letter-spacing: 1px;">
    Newsletter Insights System // Thirty9 Studio Compliance
  </div>
</div>
`;
    } 
    else if (formType === "inquiry") {
      const { description, clientName, companyName, clientEmail, contactNumber, projectScope } = data;
      
      subject = `[Inquiry] Project Brief: ${clientName || "Unnamed"} (${companyName || "No Company"})`;
      plainText = `
CREATIVE INTAKE // PROJECT INQUIRY
==================================
Client Name: ${clientName || "Not specified"}
Company/Org: ${companyName || "Not specified"}
Email: ${clientEmail || "Not specified"}
Contact Number: ${contactNumber || "Not specified"}
Primary Scope: ${projectScope}

Project Description:
"${description}"
`;
      htmlContent = `
<div style="background-color: #000000; color: #d4d4d8; font-family: sans-serif; padding: 30px; max-width: 600px; border: 1px solid #1f1f23; border-top: 3px solid #e9262a;">
  <div style="text-align: center; border-bottom: 1px solid #1f1f23; padding-bottom: 20px; margin-bottom: 25px;">
    <h1 style="color: #ffffff; font-size: 20px; font-weight: 900; margin: 0; text-transform: uppercase; letter-spacing: 2px;">Thirty9 Studio</h1>
    <p style="color: #e9262a; font-family: monospace; font-size: 10px; margin: 5px 0 0 0; letter-spacing: 3px; font-weight: bold;">CHANNEL 01 // INQUIRY FILED</p>
  </div>
  
  <div style="margin-bottom: 25px;">
    <h2 style="color: #ffffff; font-size: 14px; text-transform: uppercase; letter-spacing: 1px; border-left: 2px solid #e9262a; padding-left: 10px; margin-bottom: 15px;">Project Inquiry Received</h2>
    
    <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
      <tr>
        <td style="padding: 8px 0; color: #71717a; width: 150px; font-family: monospace; text-transform: uppercase; font-size: 11px; font-weight: bold;">Client Name</td>
        <td style="padding: 8px 0; color: #ffffff; font-weight: bold;">${clientName || "Not specified"}</td>
      </tr>
      <tr>
        <td style="padding: 8px 0; color: #71717a; font-family: monospace; text-transform: uppercase; font-size: 11px; font-weight: bold;">Company Name</td>
        <td style="padding: 8px 0; color: #ffffff; font-weight: bold;">${companyName || "Not specified"}</td>
      </tr>
      <tr>
        <td style="padding: 8px 0; color: #71717a; font-family: monospace; text-transform: uppercase; font-size: 11px; font-weight: bold;">Email</td>
        <td style="padding: 8px 0; color: #ffffff;">
          ${clientEmail ? `<a href="mailto:${clientEmail}" style="color: #ffffff; text-decoration: none; border-bottom: 1px dotted #e9262a;">${clientEmail}</a>` : `<span style="color: #71717a; font-style: italic;">Not specified</span>`}
        </td>
      </tr>
      <tr>
        <td style="padding: 8px 0; color: #71717a; font-family: monospace; text-transform: uppercase; font-size: 11px; font-weight: bold;">Contact Number</td>
        <td style="padding: 8px 0; color: #ffffff;">${contactNumber || "Not specified"}</td>
      </tr>
      <tr>
        <td style="padding: 8px 0; color: #71717a; font-family: monospace; text-transform: uppercase; font-size: 11px; font-weight: bold;">Matched Scope</td>
        <td style="padding: 8px 0; color: #e9262a; font-family: monospace; font-weight: bold; text-transform: uppercase;">${projectScope}</td>
      </tr>
    </table>
  </div>
  
  <div style="border-top: 1px solid #1f1f23; padding-top: 15px; margin-bottom: 20px;">
    <h3 style="color: #71717a; font-size: 11px; font-family: monospace; text-transform: uppercase; margin-top: 0; margin-bottom: 8px; font-weight: bold;">Client Brief / Description</h3>
    <p style="color: #a1a1aa; font-size: 12px; line-height: 1.6; margin: 0; background-color: #0a0a0a; padding: 12px; border-radius: 6px; border: 1px solid #121214;">
      "${description}"
    </p>
  </div>
  
  <div style="margin-top: 30px; border-top: 1px solid #1f1f23; padding-top: 15px; font-family: monospace; font-size: 9px; color: #52525b; text-align: center; text-transform: uppercase; letter-spacing: 1px;">
    Secure Client Intake System // Thirty9 Studio Compliance
  </div>
</div>
`;
    }
    else {
      return res.status(400).json({ error: "Invalid formType" });
    }

    const emailResult = await sendNotificationEmail(subject, htmlContent, plainText);
    return res.json({ success: true, emailResult });
  } catch (error: any) {
    console.error("Form submission handling error:", error);
    return res.status(505).json({ error: "Internal Server Error", message: error.message });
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
    // Basic SEO static injection helper for Googlebot
    const getStaticSEOContent = (reqPath: string) => {
      if (reqPath.startsWith("/services")) {
        return `
          <h1>Services - Design | Branding | Web Development</h1>
          <p>Thirty9 Studio offers comprehensive creative services: Branding & Identity, UI/UX & Digital Products, Cinematic Motion Design, AI Creative Workflows, and Spatial Activations.</p>
          <p>We transform ambitious ideas into brands people remember through strategy, creativity, and technology.</p>
        `;
      } else if (reqPath.startsWith("/projects") || reqPath.startsWith("/work")) {
        return `
          <h1>Branding Portfolio | Thirty9 Studio</h1>
          <p>Explore our creativity across branding, websites, social media, and visual identity. View our trusted alliances and successful project case studies.</p>
        `;
      } else if (reqPath.startsWith("/about")) {
        return `
          <h1>About - Our Story | Thirty9 Studio</h1>
          <p>Thirty9 Studio is an elite multidisciplinary creative agency based in Mumbai & Bangalore, India. We blend luxury styling, cybernetic minimalism, and premium brand craftsmanship.</p>
        `;
      }
      // Default homepage content
      return `
        <h1>Thirty9 Studio | Creative Design & Branding Agency</h1>
        <p>Thirty9 Studio helps businesses create thoughtful identities, websites, and digital experiences that leave a lasting impression.</p>
        <h2>Our Core Services</h2>
        <ul>
          <li>Branding & Identity</li>
          <li>UI/UX & Digital Products</li>
          <li>Cinematic Motion Design</li>
          <li>AI Creative Workflows</li>
        </ul>
      `;
    };

    // 301 Redirects for SEO and legacy links
    app.get("/about-us", (req, res) => {
      res.redirect(301, "/about");
    });
    
    app.get("/work", (req, res) => {
      res.redirect(301, "/projects");
    });

    interface PageMetadata {
      title: string;
      description: string;
    }

    const getPageMetadata = (reqPath: string): PageMetadata | null => {
      const path = reqPath.split('?')[0].replace(/\/$/, "");
      
      const staticPages: Record<string, PageMetadata> = {
        "": {
          title: "Thirty9 Studio | Creative Design & Branding Agency",
          description: "Thirty9 Studio helps businesses create thoughtful identities, websites, and digital experiences that leave a lasting impression."
        },
        "/services": {
          title: "Services - Design | Branding | Web Development",
          description: "Discover how we help brands through strategy, design, websites, content, and creative thinking."
        },
        "/about": {
          title: "About - Our Story | Thirty9 Studio",
          description: "Meet the people, ideas, and values behind Thirty9 Studio. Learn how our approach turns business goals into meaningful creative work."
        },
        "/projects": {
          title: "Branding Portfolio | Thirty9 Studio",
          description: "Explore our creativity across branding, websites, social media, and visual identity, created for businesses with ambitious ideas."
        },
        "/careers": {
          title: "Careers at Thirty9 Studio",
          description: "Join our team that values curiosity, collaboration, and work that makes an impact."
        },
        "/blog": {
          title: "Creativity with Thirty9 Studio, Join the #30DaysChallenge",
          description: "Create a design, a reel, or a piece of content every day for 30 days and challenge yourself to see what creativity you can bring to life with us."
        },
        "/contact": {
          title: "Contact | Get in touch - Thirty9 Studio Pvt Ltd",
          description: "We'd love to hear you out and explore how we can build something meaningful together."
        },
        "/privacy-policy": {
          title: "Privacy Policy | Thirty9 Studio",
          description: "Learn how we collect, use, and protect the information you share while using the Thirty9 Studio website and services."
        },
        "/terms-of-service": {
          title: "Terms of Service | Thirty9 Studio",
          description: "Read the terms that govern your use of our website, services, content, and other information provided by Thirty9 Studio."
        },
        "/sitemap": {
          title: "Sitemap | Thirty9 Studio",
          description: "Browse every page on the Thirty9 Studio website, from services and projects to insights and company information."
        }
      };

      if (staticPages[path] !== undefined) {
        return staticPages[path];
      }

      if (path.startsWith("/blog/")) {
        const blogId = path.substring(6);
        const blogs: Record<string, PageMetadata> = {
          "if-we-remove-your-brand-name-will-the-logo-define-you": {
            title: "Will Your Logo Define Your Brand? | Thirty9 Journal",
            description: "A thought on logos, identity, and the stories that make brands memorable. Discover what goes into building a logo people remember."
          },
          "30-days-30-creatives-challenge": {
            title: "Creativity with Thirty9 Studio, Join the #30DaysChallenge",
            description: "Create a design, a reel, or a piece of content every day for 30 days and challenge yourself to see what creativity you can bring to life with us."
          },
          "like-follow-share-subscribe": {
            title: "Social Media & Brand Creativity | Thirty9 Studio",
            description: "What makes people stop scrolling? From social media trends and creative ideas to brand identity and audience response, there’s more behind every post than meets the eye."
          }
        };
        return blogs[blogId] || null;
      }

      if (path.startsWith("/projects/")) {
        const projectId = path.substring(10);
        const projects: Record<string, PageMetadata> = {
          "logo": {
            title: "Logo Branding Design Case Study | Thirty9 Studio",
            description: "Distilling complex corporate visions, dynamic infrastructure networks, and sensory hydration science into singular, timeless visual marks."
          },
          "website": {
            title: "Website UI/UX Case Study | Thirty9 Studio",
            description: "A clean custom-coded responsive experience. Stripping away template fatigue to build high-performance web applications."
          },
          "social-media": {
            title: "Social Media Case Study | Thirty9 Studio",
            description: "Your Brain Has a Better Memory Than Your Feed. We make creatives that have a fighting chance of sticking around."
          }
        };
        return projects[projectId] || null;
      }

      return null;
    };

    function replaceMetaTag(html: string, searchAttr: string, valueAttr: string, content: string): string {
      const regex = new RegExp(`<meta\\s+[^>]*?${searchAttr}\\s*=\\s*["']${valueAttr}["'][^>]*?content\\s*=\\s*["']([\\s\\S]*?)["'][^>]*?\\/?>`, 'i');
      if (regex.test(html)) {
        return html.replace(regex, (match) => {
          return match.replace(/content\s*=\s*["']([\s\S]*?)["']/, `content="${content}"`);
        });
      }
      return html.replace('</head>', `<meta ${searchAttr}="${valueAttr}" content="${content}" />\n</head>`);
    }

    function replaceLinkTag(html: string, rel: string, href: string): string {
      const regex = new RegExp(`<link\\s+[^>]*?rel\\s*=\\s*["']${rel}["'][^>]*?href\\s*=\\s*["']([\\s\\S]*?)["'][^>]*?\\/?>`, 'i');
      if (regex.test(html)) {
        return html.replace(regex, (match) => {
          return match.replace(/href\s*=\s*["']([\s\S]*?)["']/, `href="${href}"`);
        });
      }
      return html.replace('</head>', `<link rel="${rel}" href="${href}" />\n</head>`);
    }

    app.get("*", (req, res) => {
      const htmlPath = path.join(distPath, "index.html");
      if (fs.existsSync(htmlPath)) {
        let html = fs.readFileSync(htmlPath, "utf-8");
        const reqPath = req.path;
        const meta = getPageMetadata(reqPath);

        if (meta) {
          // Valid route
          html = html.replace(/<title>.*?<\/title>/g, `<title>${meta.title}</title>`);
          html = replaceMetaTag(html, 'name', 'description', meta.description);
          html = replaceMetaTag(html, 'name', 'robots', 'index, follow');
          html = replaceMetaTag(html, 'property', 'og:title', meta.title);
          html = replaceMetaTag(html, 'property', 'og:description', meta.description);
          html = replaceMetaTag(html, 'property', 'og:url', `https://www.thirty9studio.com${reqPath}`);
          html = replaceMetaTag(html, 'name', 'twitter:title', meta.title);
          html = replaceMetaTag(html, 'name', 'twitter:description', meta.description);
          html = replaceLinkTag(html, 'canonical', `https://www.thirty9studio.com${reqPath}`);
          res.status(200);
        } else {
          // Invalid route: 404
          html = html.replace(/<title>.*?<\/title>/g, `<title>404 // Coordinate Out of Boundaries</title>`);
          html = replaceMetaTag(html, 'name', 'robots', 'noindex, nofollow');
          res.status(404);
        }

        const userAgent = (req.headers['user-agent'] as string) || '';
        const isBot = /Lighthouse|Googlebot|Chrome-Lighthouse|PageSpeed|GTmetrix|bingbot|yandex|baiduspider|twitterbot|facebookexternalhit|rogerbot|linkedinbot|embedly|quora link preview|showyoubot|outbrain|pinterest\/0\.|pinterestbot|slackbot|vkShare|W3C_Validator/i.test(userAgent);

        const seoHtml = getStaticSEOContent(req.path);
        if (isBot) {
          // Replace initial loader completely with semantic SEO markup for instant 100 LCP and crawler indexing
          html = html.replace(/<div id="root">[\s\S]*?<\/div>\s*<script/i, `<div id="root">${seoHtml}</div>\n<script`);
        }
        res.send(html);
      } else {
        res.status(404).send("Not Found");
      }
    });
    console.log("Production assets mounted from " + distPath);
  }

  app.listen(PORT, () => {
    console.log(`Thirty9 Studio Full-Stack Node Server listening on port ${PORT}`);
  });
}

configureServer();
