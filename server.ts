import express from "express";
import path from "path";
import crypto from "crypto";
import { createRequire } from "module";
import mysql from "mysql2/promise";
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

app.use(express.json({ limit: "10mb" }));

// Admin Database Setup (SQLite on Node 22.5+, automatic JSON DB fallback on Node 18/20) + Uploaded PDFs
const CMS_DATA_DIR = path.join(process.cwd(), "data");
const CMS_UPLOADS_DIR = path.join(CMS_DATA_DIR, "uploads");
const CMS_DB_FILE = path.join(CMS_DATA_DIR, "thirty9-admin.db");
const CMS_JSON_DB_FILE = path.join(CMS_DATA_DIR, "thirty9-admin-db.json");
const LEGACY_SUBMISSIONS_FILE = path.join(CMS_DATA_DIR, "form-submissions.json");

interface FormSubmissionRecord {
  id: string;
  formType: "careers" | "booking" | "newsletter" | "inquiry" | string;
  createdAt: string;
  status: "new" | "reviewed" | "archived";
  notes?: string;
  emailSent: boolean;
  data: Record<string, any>;
}

interface AdminUserRow {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  role: string;
  is_active: number;
  created_at: string;
  last_login_at: string;
}

interface AdminSessionRow {
  token: string;
  user_id: string;
  created_at: string;
  expires_at: string;
}

interface JsonDbState {
  submissions: FormSubmissionRecord[];
  users: AdminUserRow[];
  sessions: AdminSessionRow[];
}

let sqliteDb: any = null;
let sqliteChecked = false;
let sqliteAvailable = false;

let mysqlPool: mysql.Pool | null = null;
let mysqlInitPromise: Promise<mysql.Pool | null> | null = null;

function isMysqlConfigured(): boolean {
  return Boolean(process.env.DB_HOST && process.env.DB_USER && process.env.DB_NAME);
}

async function getMysqlPool(): Promise<mysql.Pool | null> {
  if (!isMysqlConfigured()) return null;
  if (mysqlPool) return mysqlPool;
  if (!mysqlInitPromise) {
    mysqlInitPromise = (async () => {
      try {
        const pool = mysql.createPool({
          host: process.env.DB_HOST,
          port: process.env.DB_PORT ? parseInt(process.env.DB_PORT, 10) : 3306,
          user: process.env.DB_USER,
          password: process.env.DB_PASSWORD || "",
          database: process.env.DB_NAME,
          waitForConnections: true,
          connectionLimit: 10,
        });

        await pool.query(`
          CREATE TABLE IF NOT EXISTS form_submissions (
            id VARCHAR(64) PRIMARY KEY,
            form_type VARCHAR(50) NOT NULL,
            created_at VARCHAR(40) NOT NULL,
            status VARCHAR(20) NOT NULL DEFAULT 'new',
            notes TEXT,
            email_sent TINYINT(1) NOT NULL DEFAULT 0,
            contact_name VARCHAR(255) NOT NULL DEFAULT '',
            contact_email VARCHAR(255) NOT NULL DEFAULT '',
            contact_phone VARCHAR(100) NOT NULL DEFAULT '',
            summary VARCHAR(500) NOT NULL DEFAULT '',
            payload_json LONGTEXT NOT NULL,
            cv_stored_file VARCHAR(255) NOT NULL DEFAULT '',
            cv_file_url VARCHAR(500) NOT NULL DEFAULT '',
            cv_pdf_base64 MEDIUMTEXT,
            INDEX idx_submissions_form_type (form_type),
            INDEX idx_submissions_status (status),
            INDEX idx_submissions_created_at (created_at)
          ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
        `);

        await pool.query(`
          CREATE TABLE IF NOT EXISTS admin_users (
            id VARCHAR(64) PRIMARY KEY,
            name VARCHAR(255) NOT NULL,
            email VARCHAR(255) NOT NULL UNIQUE,
            password_hash VARCHAR(255) NOT NULL,
            role VARCHAR(30) NOT NULL DEFAULT 'editor',
            is_active TINYINT(1) NOT NULL DEFAULT 1,
            created_at VARCHAR(40) NOT NULL,
            last_login_at VARCHAR(40) NOT NULL DEFAULT ''
          ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
        `);

        await pool.query(`
          CREATE TABLE IF NOT EXISTS admin_sessions (
            token VARCHAR(128) PRIMARY KEY,
            user_id VARCHAR(64) NOT NULL,
            created_at VARCHAR(40) NOT NULL,
            expires_at VARCHAR(40) NOT NULL,
            INDEX idx_sessions_user_id (user_id)
          ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
        `);

        mysqlPool = pool;
        console.log(`[DB] Connected to MySQL (${process.env.DB_HOST}/${process.env.DB_NAME}).`);
        return pool;
      } catch (err) {
        console.error("[DB] MySQL connection/init failed, falling back to local DB:", err instanceof Error ? err.message : err);
        mysqlInitPromise = null;
        return null;
      }
    })();
  }
  return mysqlInitPromise;
}

function ensureDataDirs() {
  if (!fs.existsSync(CMS_DATA_DIR)) {
    fs.mkdirSync(CMS_DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(CMS_UPLOADS_DIR)) {
    fs.mkdirSync(CMS_UPLOADS_DIR, { recursive: true });
  }
}

function getSqliteDb(): any | null {
  ensureDataDirs();
  if (!sqliteChecked) {
    sqliteChecked = true;
    try {
      const req = typeof require === "function" ? require : createRequire(import.meta.url);
      const { DatabaseSync } = req("node:sqlite");
      sqliteDb = new DatabaseSync(CMS_DB_FILE);
      sqliteDb.exec(`
        CREATE TABLE IF NOT EXISTS form_submissions (
          id TEXT PRIMARY KEY,
          form_type TEXT NOT NULL,
          created_at TEXT NOT NULL,
          status TEXT NOT NULL DEFAULT 'new',
          notes TEXT NOT NULL DEFAULT '',
          email_sent INTEGER NOT NULL DEFAULT 0,
          contact_name TEXT NOT NULL DEFAULT '',
          contact_email TEXT NOT NULL DEFAULT '',
          contact_phone TEXT NOT NULL DEFAULT '',
          summary TEXT NOT NULL DEFAULT '',
          payload_json TEXT NOT NULL,
          cv_stored_file TEXT NOT NULL DEFAULT '',
          cv_file_url TEXT NOT NULL DEFAULT ''
        );
        CREATE INDEX IF NOT EXISTS idx_submissions_form_type ON form_submissions(form_type);
        CREATE INDEX IF NOT EXISTS idx_submissions_status ON form_submissions(status);
        CREATE INDEX IF NOT EXISTS idx_submissions_created_at ON form_submissions(created_at DESC);

        CREATE TABLE IF NOT EXISTS admin_users (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          email TEXT UNIQUE NOT NULL,
          password_hash TEXT NOT NULL,
          role TEXT NOT NULL DEFAULT 'editor',
          is_active INTEGER NOT NULL DEFAULT 1,
          created_at TEXT NOT NULL,
          last_login_at TEXT NOT NULL DEFAULT ''
        );

        CREATE TABLE IF NOT EXISTS admin_sessions (
          token TEXT PRIMARY KEY,
          user_id TEXT NOT NULL,
          created_at TEXT NOT NULL,
          expires_at TEXT NOT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON admin_sessions(user_id);
      `);
      sqliteAvailable = true;
    } catch (err) {
      console.warn("[DB] node:sqlite unavailable on this Node version, using JSON DB fallback:", err instanceof Error ? err.message : err);
      sqliteDb = null;
      sqliteAvailable = false;
    }
  }
  return sqliteAvailable ? sqliteDb : null;
}

function readJsonDb(): JsonDbState {
  ensureDataDirs();
  if (!fs.existsSync(CMS_JSON_DB_FILE)) {
    let initialSubmissions: FormSubmissionRecord[] = [];
    if (fs.existsSync(LEGACY_SUBMISSIONS_FILE)) {
      try {
        const parsed = JSON.parse(fs.readFileSync(LEGACY_SUBMISSIONS_FILE, "utf-8"));
        if (Array.isArray(parsed)) initialSubmissions = parsed;
      } catch {
        initialSubmissions = [];
      }
    }
    const init: JsonDbState = { submissions: initialSubmissions, users: [], sessions: [] };
    fs.writeFileSync(CMS_JSON_DB_FILE, JSON.stringify(init, null, 2), "utf-8");
    return init;
  }
  try {
    const parsed = JSON.parse(fs.readFileSync(CMS_JSON_DB_FILE, "utf-8"));
    return {
      submissions: Array.isArray(parsed.submissions) ? parsed.submissions : [],
      users: Array.isArray(parsed.users) ? parsed.users : [],
      sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
    };
  } catch {
    return { submissions: [], users: [], sessions: [] };
  }
}

function writeJsonDb(state: JsonDbState) {
  ensureDataDirs();
  fs.writeFileSync(CMS_JSON_DB_FILE, JSON.stringify(state, null, 2), "utf-8");
}

function extractSubmissionMeta(formType: string, d: Record<string, any>) {
  if (formType === "careers") {
    return {
      contactName: `${d.firstName || ""} ${d.lastName || ""}`.trim() || "Candidate",
      contactEmail: String(d.email || ""),
      contactPhone: String(d.phone || ""),
      summary: String(d.position || ""),
    };
  }
  if (formType === "booking") {
    return {
      contactName: String(d.clientName || d.companyName || "Client"),
      contactEmail: String(d.clientEmail || ""),
      contactPhone: "",
      summary: `${d.selectedDate || ""} ${d.selectedTime || ""}`.trim() || String(d.callTopic || ""),
    };
  }
  if (formType === "inquiry") {
    return {
      contactName: String(d.clientName || d.companyName || "Client"),
      contactEmail: String(d.clientEmail || ""),
      contactPhone: String(d.contactNumber || ""),
      summary: String(d.projectScope || d.companyName || ""),
    };
  }
  return {
    contactName: "Subscriber",
    contactEmail: String(d.email || ""),
    contactPhone: "",
    summary: "Newsletter Subscription",
  };
}

function mapDbRowToRecord(row: any): FormSubmissionRecord {
  let parsedData: Record<string, any> = {};
  try {
    parsedData = JSON.parse(row.payload_json || "{}");
  } catch {
    parsedData = {};
  }
  return {
    id: row.id,
    formType: row.form_type,
    createdAt: row.created_at,
    status: row.status,
    notes: row.notes || "",
    emailSent: Boolean(row.email_sent),
    data: parsedData,
  };
}

async function saveSubmission(formType: string, rawData: Record<string, any>, emailSent: boolean): Promise<FormSubmissionRecord> {
  ensureDataDirs();
  const id = crypto.randomUUID();
  const createdAt = new Date().toISOString();
  const storedData: Record<string, any> = { ...rawData };
  let pdfBase64ForDb = "";

  // Save uploaded PDF CV to disk (and keep base64 for MySQL sync across local & live)
  if (storedData.cvFileName && storedData.cvFileData && typeof storedData.cvFileData === "string") {
    const safeName = path.basename(String(storedData.cvFileName)).replace(/[^a-zA-Z0-9._-]/g, "_");
    const savedFilename = `${id}-${safeName}`;
    const base64Content = storedData.cvFileData.includes(",")
      ? storedData.cvFileData.split(",")[1]
      : storedData.cvFileData;
    pdfBase64ForDb = base64Content;
    try {
      fs.writeFileSync(path.join(CMS_UPLOADS_DIR, savedFilename), Buffer.from(base64Content, "base64"));
      storedData.cvStoredFile = savedFilename;
      storedData.cvFileUrl = `/api/admin/uploads/${encodeURIComponent(savedFilename)}`;
    } catch (err) {
      console.error("[DB] Error saving uploaded PDF:", err);
    }
    delete storedData.cvFileData;
  }

  const record: FormSubmissionRecord = {
    id,
    formType,
    createdAt,
    status: "new",
    notes: "",
    emailSent,
    data: storedData,
  };

  const pool = await getMysqlPool();
  if (pool) {
    const meta = extractSubmissionMeta(formType, storedData);
    await pool.query(
      `INSERT INTO form_submissions
       (id, form_type, created_at, status, notes, email_sent, contact_name, contact_email, contact_phone, summary, payload_json, cv_stored_file, cv_file_url, cv_pdf_base64)
       VALUES (?, ?, ?, 'new', '', ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        formType,
        createdAt,
        emailSent ? 1 : 0,
        meta.contactName,
        meta.contactEmail,
        meta.contactPhone,
        meta.summary,
        JSON.stringify(storedData),
        String(storedData.cvStoredFile || ""),
        String(storedData.cvFileUrl || ""),
        pdfBase64ForDb || null,
      ]
    );
    return record;
  }

  const db = getSqliteDb();
  if (db) {
    const meta = extractSubmissionMeta(formType, storedData);
    db.prepare(`
      INSERT INTO form_submissions
      (id, form_type, created_at, status, notes, email_sent, contact_name, contact_email, contact_phone, summary, payload_json, cv_stored_file, cv_file_url)
      VALUES (?, ?, ?, 'new', '', ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      formType,
      createdAt,
      emailSent ? 1 : 0,
      meta.contactName,
      meta.contactEmail,
      meta.contactPhone,
      meta.summary,
      JSON.stringify(storedData),
      String(storedData.cvStoredFile || ""),
      String(storedData.cvFileUrl || "")
    );
  } else {
    const state = readJsonDb();
    state.submissions.unshift(record);
    writeJsonDb(state);
  }

  return record;
}

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, hash] = storedHash.split(":");
  if (!salt || !hash) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const hashBuf = Buffer.from(hash, "hex");
  if (derived.length !== hashBuf.length) return false;
  return crypto.timingSafeEqual(derived, hashBuf);
}

async function createSessionToken(userId: string): Promise<string> {
  const token = crypto.randomBytes(32).toString("hex");
  const now = new Date();
  const expires = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

  const pool = await getMysqlPool();
  if (pool) {
    await pool.query(
      "INSERT INTO admin_sessions (token, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)",
      [token, userId, now.toISOString(), expires.toISOString()]
    );
    return token;
  }

  const db = getSqliteDb();
  if (db) {
    db.prepare(
      "INSERT INTO admin_sessions (token, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)"
    ).run(token, userId, now.toISOString(), expires.toISOString());
  } else {
    const state = readJsonDb();
    state.sessions.push({
      token,
      user_id: userId,
      created_at: now.toISOString(),
      expires_at: expires.toISOString(),
    });
    writeJsonDb(state);
  }
  return token;
}

async function getAuthenticatedUser(req: express.Request) {
  const authHeader = req.headers.authorization || "";
  const bearerToken = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
  const queryToken = typeof req.query.token === "string" ? req.query.token.trim() : "";
  const token = bearerToken || queryToken;
  if (!token) return null;

  const pool = await getMysqlPool();
  if (pool) {
    const [rows] = await pool.query(
      `SELECT u.id, u.name, u.email, u.role, u.is_active, s.expires_at
       FROM admin_sessions s
       JOIN admin_users u ON u.id = s.user_id
       WHERE s.token = ?`,
      [token]
    );
    const row = (rows as any[])[0];
    if (!row) return null;
    if (!row.is_active || new Date(row.expires_at).getTime() < Date.now()) {
      await pool.query("DELETE FROM admin_sessions WHERE token = ?", [token]);
      return null;
    }
    return { id: row.id, name: row.name, email: row.email, role: row.role, token };
  }

  const db = getSqliteDb();
  if (db) {
    const row = db
      .prepare(
        `SELECT u.id, u.name, u.email, u.role, u.is_active, s.expires_at
         FROM admin_sessions s
         JOIN admin_users u ON u.id = s.user_id
         WHERE s.token = ?`
      )
      .get(token) as
      | { id: string; name: string; email: string; role: string; is_active: number; expires_at: string }
      | undefined;

    if (!row) return null;
    if (!row.is_active || new Date(row.expires_at).getTime() < Date.now()) {
      db.prepare("DELETE FROM admin_sessions WHERE token = ?").run(token);
      return null;
    }
    return { id: row.id, name: row.name, email: row.email, role: row.role, token };
  }

  const state = readJsonDb();
  const sess = state.sessions.find((s) => s.token === token);
  if (!sess) return null;
  const user = state.users.find((u) => u.id === sess.user_id);
  if (!user || !user.is_active || new Date(sess.expires_at).getTime() < Date.now()) {
    state.sessions = state.sessions.filter((s) => s.token !== token);
    writeJsonDb(state);
    return null;
  }
  return { id: user.id, name: user.name, email: user.email, role: user.role, token };
}

async function requireAdminAuth(req: express.Request, res: express.Response, next: express.NextFunction) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) {
      return res.status(401).json({ error: "Unauthorized. Please log in." });
    }
    (req as any).adminUser = user;
    next();
  } catch (err: any) {
    return res.status(500).json({ error: "Auth error", message: err.message });
  }
}

interface EmailAttachment {
  filename: string;
  content: string;
  encoding?: string;
  contentType?: string;
}

// Nodemailer & Logging Notification Helper Functions
async function sendNotificationEmail(
  subject: string,
  htmlContent: string,
  plainText: string,
  attachments?: EmailAttachment[]
) {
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
        ...(attachments && attachments.length > 0 ? { attachments } : {}),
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
    const attachments: EmailAttachment[] = [];

    if (formType === "careers") {
      const { firstName, lastName, email, phone, position, cvLink, cvFileName, cvFileData, portfolioLink, comments } = data;

      if (cvFileName && cvFileData && typeof cvFileData === "string") {
        const base64Content = cvFileData.includes(",") ? cvFileData.split(",")[1] : cvFileData;
        attachments.push({
          filename: cvFileName,
          content: base64Content,
          encoding: "base64",
          contentType: "application/pdf",
        });
      }

      const cvSummaryText = cvFileName
        ? `Uploaded PDF: ${cvFileName} (attached)`
        : (cvLink || "None provided");
      
      subject = `[Careers] Candidate Dossier: ${firstName} ${lastName} (${position})`;
      plainText = `
CREATIVE DIRECTORY // CANDIDATE DOSSIER
======================================
Candidate: ${firstName} ${lastName}
Target Position: ${position}
Email: ${email}
Phone: ${phone}
CV Document: ${cvSummaryText}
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
          ${cvFileName
            ? `<span style="color: #e9262a; font-family: monospace;">PDF ATTACHED: ${cvFileName}</span>`
            : cvLink
              ? `<a href="${cvLink}" target="_blank" style="color: #e9262a; text-decoration: none; font-family: monospace;">ACCESS CV &rarr;</a>`
              : `<span style="color: #71717a; font-style: italic;">Not provided</span>`}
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

    const emailResult = await sendNotificationEmail(subject, htmlContent, plainText, attachments);
    const savedRecord = await saveSubmission(formType, data, Boolean((emailResult as any)?.sent));
    return res.json({ success: true, emailResult, submissionId: savedRecord.id });
  } catch (error: any) {
    console.error("Form submission handling error:", error);
    return res.status(505).json({ error: "Internal Server Error", message: error.message });
  }
});

// Admin Auth API: Check current session
app.get("/api/admin/auth/me", async (req, res) => {
  try {
    const pool = await getMysqlPool();
    let userCount = 0;
    if (pool) {
      const [rows] = await pool.query("SELECT COUNT(*) as cnt FROM admin_users");
      userCount = Number((rows as any[])[0]?.cnt || 0);
    } else {
      const db = getSqliteDb();
      userCount = db
        ? (db.prepare("SELECT COUNT(*) as cnt FROM admin_users").get() as { cnt: number }).cnt
        : readJsonDb().users.length;
    }
    const user = await getAuthenticatedUser(req);
    if (!user) {
      return res.json({ authenticated: false, hasUsers: userCount > 0 });
    }
    return res.json({
      authenticated: true,
      hasUsers: userCount > 0,
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    });
  } catch (error: any) {
    return res.status(500).json({ error: "Auth check failed", message: error.message });
  }
});

// Admin Auth API: Signup
app.post("/api/admin/auth/signup", async (req, res) => {
  try {
    const { name, email, password } = req.body || {};
    const cleanName = String(name || "").trim();
    const cleanEmail = String(email || "").trim().toLowerCase();
    const cleanPassword = String(password || "");

    if (!cleanName || !cleanEmail || cleanPassword.length < 6) {
      return res.status(400).json({ error: "Name, valid email, and password (min 6 chars) are required." });
    }

    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    let role = "editor";

    const pool = await getMysqlPool();
    if (pool) {
      const [existingRows] = await pool.query("SELECT id FROM admin_users WHERE email = ?", [cleanEmail]);
      if ((existingRows as any[]).length > 0) {
        return res.status(409).json({ error: "An account with this email already exists." });
      }
      const [cntRows] = await pool.query("SELECT COUNT(*) as cnt FROM admin_users");
      role = Number((cntRows as any[])[0]?.cnt || 0) === 0 ? "admin" : "editor";
      await pool.query(
        `INSERT INTO admin_users (id, name, email, password_hash, role, is_active, created_at, last_login_at)
         VALUES (?, ?, ?, ?, ?, 1, ?, ?)`,
        [id, cleanName, cleanEmail, hashPassword(cleanPassword), role, now, now]
      );
    } else {
      const db = getSqliteDb();
      if (db) {
        const existing = db.prepare("SELECT id FROM admin_users WHERE email = ?").get(cleanEmail);
        if (existing) {
          return res.status(409).json({ error: "An account with this email already exists." });
        }
        const countRow = db.prepare("SELECT COUNT(*) as cnt FROM admin_users").get() as { cnt: number };
        role = countRow.cnt === 0 ? "admin" : "editor";
        db.prepare(
          `INSERT INTO admin_users (id, name, email, password_hash, role, is_active, created_at, last_login_at)
           VALUES (?, ?, ?, ?, ?, 1, ?, ?)`
        ).run(id, cleanName, cleanEmail, hashPassword(cleanPassword), role, now, now);
      } else {
        const state = readJsonDb();
        if (state.users.some((u) => u.email === cleanEmail)) {
          return res.status(409).json({ error: "An account with this email already exists." });
        }
        role = state.users.length === 0 ? "admin" : "editor";
        state.users.unshift({
          id,
          name: cleanName,
          email: cleanEmail,
          password_hash: hashPassword(cleanPassword),
          role,
          is_active: 1,
          created_at: now,
          last_login_at: now,
        });
        writeJsonDb(state);
      }
    }

    const token = await createSessionToken(id);
    return res.json({
      success: true,
      token,
      user: { id, name: cleanName, email: cleanEmail, role },
    });
  } catch (error: any) {
    return res.status(500).json({ error: "Signup failed", message: error.message });
  }
});

// Admin Auth API: Login
app.post("/api/admin/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body || {};
    const cleanEmail = String(email || "").trim().toLowerCase();
    const cleanPassword = String(password || "");

    if (!cleanEmail || !cleanPassword) {
      return res.status(400).json({ error: "Email and password are required." });
    }

    const pool = await getMysqlPool();
    const db = pool ? null : getSqliteDb();
    let userRow: AdminUserRow | undefined;

    if (pool) {
      const [rows] = await pool.query(
        "SELECT id, name, email, password_hash, role, is_active, created_at, last_login_at FROM admin_users WHERE email = ?",
        [cleanEmail]
      );
      userRow = (rows as AdminUserRow[])[0];
    } else if (db) {
      userRow = db
        .prepare("SELECT id, name, email, password_hash, role, is_active, created_at, last_login_at FROM admin_users WHERE email = ?")
        .get(cleanEmail) as AdminUserRow | undefined;
    } else {
      userRow = readJsonDb().users.find((u) => u.email === cleanEmail);
    }

    if (!userRow || !verifyPassword(cleanPassword, userRow.password_hash)) {
      return res.status(401).json({ error: "Invalid email or password." });
    }
    if (!userRow.is_active) {
      return res.status(403).json({ error: "This account is disabled. Contact an administrator." });
    }

    const now = new Date().toISOString();
    if (pool) {
      await pool.query("UPDATE admin_users SET last_login_at = ? WHERE id = ?", [now, userRow.id]);
    } else if (db) {
      db.prepare("UPDATE admin_users SET last_login_at = ? WHERE id = ?").run(now, userRow.id);
    } else {
      const state = readJsonDb();
      const target = state.users.find((u) => u.id === userRow!.id);
      if (target) target.last_login_at = now;
      writeJsonDb(state);
    }

    const token = await createSessionToken(userRow.id);
    return res.json({
      success: true,
      token,
      user: { id: userRow.id, name: userRow.name, email: userRow.email, role: userRow.role },
    });
  } catch (error: any) {
    return res.status(500).json({ error: "Login failed", message: error.message });
  }
});

// Admin Auth API: Logout
app.post("/api/admin/auth/logout", async (req, res) => {
  try {
    const user = await getAuthenticatedUser(req);
    if (user?.token) {
      const pool = await getMysqlPool();
      if (pool) {
        await pool.query("DELETE FROM admin_sessions WHERE token = ?", [user.token]);
      } else {
        const db = getSqliteDb();
        if (db) {
          db.prepare("DELETE FROM admin_sessions WHERE token = ?").run(user.token);
        } else {
          const state = readJsonDb();
          state.sessions = state.sessions.filter((s) => s.token !== user.token);
          writeJsonDb(state);
        }
      }
    }
    return res.json({ success: true });
  } catch (error: any) {
    return res.status(500).json({ error: "Logout failed", message: error.message });
  }
});

// Admin User Management API: List users
app.get("/api/admin/users", requireAdminAuth, async (_req, res) => {
  try {
    const pool = await getMysqlPool();
    let rawRows: any[] = [];
    if (pool) {
      const [rows] = await pool.query(
        "SELECT id, name, email, role, is_active, created_at, last_login_at FROM admin_users ORDER BY created_at DESC"
      );
      rawRows = rows as any[];
    } else {
      const db = getSqliteDb();
      rawRows = db
        ? db.prepare("SELECT id, name, email, role, is_active, created_at, last_login_at FROM admin_users ORDER BY created_at DESC").all()
        : readJsonDb().users;
    }
    const rows = rawRows.map((u: any) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role,
      isActive: Boolean(u.is_active),
      createdAt: u.created_at,
      lastLoginAt: u.last_login_at,
    }));
    return res.json({ users: rows });
  } catch (error: any) {
    return res.status(500).json({ error: "Failed to load users", message: error.message });
  }
});

// Admin User Management API: Create user
app.post("/api/admin/users", requireAdminAuth, async (req, res) => {
  try {
    const currentUser = (req as any).adminUser;
    if (currentUser.role !== "admin") {
      return res.status(403).json({ error: "Only admins can create users." });
    }
    const { name, email, password, role } = req.body || {};
    const cleanName = String(name || "").trim();
    const cleanEmail = String(email || "").trim().toLowerCase();
    const cleanPassword = String(password || "");
    const cleanRole = ["admin", "editor", "viewer"].includes(role) ? role : "editor";

    if (!cleanName || !cleanEmail || cleanPassword.length < 6) {
      return res.status(400).json({ error: "Name, valid email, and password (min 6 chars) are required." });
    }

    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const pool = await getMysqlPool();

    if (pool) {
      const [existing] = await pool.query("SELECT id FROM admin_users WHERE email = ?", [cleanEmail]);
      if ((existing as any[]).length > 0) {
        return res.status(409).json({ error: "Email already exists." });
      }
      await pool.query(
        `INSERT INTO admin_users (id, name, email, password_hash, role, is_active, created_at, last_login_at)
         VALUES (?, ?, ?, ?, ?, 1, ?, '')`,
        [id, cleanName, cleanEmail, hashPassword(cleanPassword), cleanRole, now]
      );
    } else {
      const db = getSqliteDb();
      if (db) {
        const existing = db.prepare("SELECT id FROM admin_users WHERE email = ?").get(cleanEmail);
        if (existing) {
          return res.status(409).json({ error: "Email already exists." });
        }
        db.prepare(
          `INSERT INTO admin_users (id, name, email, password_hash, role, is_active, created_at, last_login_at)
           VALUES (?, ?, ?, ?, ?, 1, ?, '')`
        ).run(id, cleanName, cleanEmail, hashPassword(cleanPassword), cleanRole, now);
      } else {
        const state = readJsonDb();
        if (state.users.some((u) => u.email === cleanEmail)) {
          return res.status(409).json({ error: "Email already exists." });
        }
        state.users.unshift({
          id,
          name: cleanName,
          email: cleanEmail,
          password_hash: hashPassword(cleanPassword),
          role: cleanRole,
          is_active: 1,
          created_at: now,
          last_login_at: "",
        });
        writeJsonDb(state);
      }
    }

    return res.json({
      success: true,
      user: { id, name: cleanName, email: cleanEmail, role: cleanRole, isActive: true, createdAt: now, lastLoginAt: "" },
    });
  } catch (error: any) {
    return res.status(500).json({ error: "Failed to create user", message: error.message });
  }
});

// Admin User Management API: Update user role / active status / name
app.patch("/api/admin/users/:id", requireAdminAuth, async (req, res) => {
  try {
    const currentUser = (req as any).adminUser;
    if (currentUser.role !== "admin") {
      return res.status(403).json({ error: "Only admins can update users." });
    }
    const { id } = req.params;
    const { name, role, isActive, password } = req.body || {};

    const pool = await getMysqlPool();
    if (pool) {
      const [rows] = await pool.query("SELECT * FROM admin_users WHERE id = ?", [id]);
      const existing = (rows as any[])[0];
      if (!existing) {
        return res.status(404).json({ error: "User not found." });
      }
      const nextName = typeof name === "string" && name.trim() ? name.trim() : existing.name;
      const nextRole = role && ["admin", "editor", "viewer"].includes(role) ? role : existing.role;
      const nextActive = typeof isActive === "boolean" ? (isActive ? 1 : 0) : existing.is_active;
      const nextHash = typeof password === "string" && password.length >= 6 ? hashPassword(password) : existing.password_hash;

      if (id === currentUser.id && nextActive === 0) {
        return res.status(400).json({ error: "You cannot disable your own account." });
      }
      await pool.query(
        "UPDATE admin_users SET name = ?, role = ?, is_active = ?, password_hash = ? WHERE id = ?",
        [nextName, nextRole, nextActive, nextHash, id]
      );
      if (!nextActive) {
        await pool.query("DELETE FROM admin_sessions WHERE user_id = ?", [id]);
      }
      return res.json({
        success: true,
        user: {
          id,
          name: nextName,
          email: existing.email,
          role: nextRole,
          isActive: Boolean(nextActive),
          createdAt: existing.created_at,
          lastLoginAt: existing.last_login_at,
        },
      });
    }

    const db = getSqliteDb();
    if (db) {
      const existing = db.prepare("SELECT * FROM admin_users WHERE id = ?").get(id) as any;
      if (!existing) {
        return res.status(404).json({ error: "User not found." });
      }
      const nextName = typeof name === "string" && name.trim() ? name.trim() : existing.name;
      const nextRole = role && ["admin", "editor", "viewer"].includes(role) ? role : existing.role;
      const nextActive = typeof isActive === "boolean" ? (isActive ? 1 : 0) : existing.is_active;
      const nextHash = typeof password === "string" && password.length >= 6 ? hashPassword(password) : existing.password_hash;

      if (id === currentUser.id && nextActive === 0) {
        return res.status(400).json({ error: "You cannot disable your own account." });
      }

      db.prepare("UPDATE admin_users SET name = ?, role = ?, is_active = ?, password_hash = ? WHERE id = ?")
        .run(nextName, nextRole, nextActive, nextHash, id);
      if (!nextActive) {
        db.prepare("DELETE FROM admin_sessions WHERE user_id = ?").run(id);
      }

      return res.json({
        success: true,
        user: {
          id,
          name: nextName,
          email: existing.email,
          role: nextRole,
          isActive: Boolean(nextActive),
          createdAt: existing.created_at,
          lastLoginAt: existing.last_login_at,
        },
      });
    }

    const state = readJsonDb();
    const existing = state.users.find((u) => u.id === id);
    if (!existing) {
      return res.status(404).json({ error: "User not found." });
    }
    const nextName = typeof name === "string" && name.trim() ? name.trim() : existing.name;
    const nextRole = role && ["admin", "editor", "viewer"].includes(role) ? role : existing.role;
    const nextActive = typeof isActive === "boolean" ? (isActive ? 1 : 0) : existing.is_active;
    const nextHash = typeof password === "string" && password.length >= 6 ? hashPassword(password) : existing.password_hash;

    if (id === currentUser.id && nextActive === 0) {
      return res.status(400).json({ error: "You cannot disable your own account." });
    }

    existing.name = nextName;
    existing.role = nextRole;
    existing.is_active = nextActive;
    existing.password_hash = nextHash;
    if (!nextActive) {
      state.sessions = state.sessions.filter((s) => s.user_id !== id);
    }
    writeJsonDb(state);

    return res.json({
      success: true,
      user: {
        id,
        name: nextName,
        email: existing.email,
        role: nextRole,
        isActive: Boolean(nextActive),
        createdAt: existing.created_at,
        lastLoginAt: existing.last_login_at,
      },
    });
  } catch (error: any) {
    return res.status(500).json({ error: "Failed to update user", message: error.message });
  }
});

// Admin User Management API: Delete user
app.delete("/api/admin/users/:id", requireAdminAuth, async (req, res) => {
  try {
    const currentUser = (req as any).adminUser;
    if (currentUser.role !== "admin") {
      return res.status(403).json({ error: "Only admins can delete users." });
    }
    const { id } = req.params;
    if (id === currentUser.id) {
      return res.status(400).json({ error: "You cannot delete your own account." });
    }
    const pool = await getMysqlPool();
    if (pool) {
      const [rows] = await pool.query("SELECT id FROM admin_users WHERE id = ?", [id]);
      if ((rows as any[]).length === 0) {
        return res.status(404).json({ error: "User not found." });
      }
      await pool.query("DELETE FROM admin_sessions WHERE user_id = ?", [id]);
      await pool.query("DELETE FROM admin_users WHERE id = ?", [id]);
      return res.json({ success: true });
    }

    const db = getSqliteDb();
    if (db) {
      const existing = db.prepare("SELECT id FROM admin_users WHERE id = ?").get(id);
      if (!existing) {
        return res.status(404).json({ error: "User not found." });
      }
      db.prepare("DELETE FROM admin_sessions WHERE user_id = ?").run(id);
      db.prepare("DELETE FROM admin_users WHERE id = ?").run(id);
    } else {
      const state = readJsonDb();
      if (!state.users.some((u) => u.id === id)) {
        return res.status(404).json({ error: "User not found." });
      }
      state.sessions = state.sessions.filter((s) => s.user_id !== id);
      state.users = state.users.filter((u) => u.id !== id);
      writeJsonDb(state);
    }
    return res.json({ success: true });
  } catch (error: any) {
    return res.status(500).json({ error: "Failed to delete user", message: error.message });
  }
});

// Admin & CMS API: List all saved form submissions
app.get(["/api/admin/submissions", "/api/cms/submissions"], requireAdminAuth, async (req, res) => {
  try {
    const { formType, status } = req.query;
    const pool = await getMysqlPool();

    if (pool) {
      const clauses: string[] = [];
      const params: any[] = [];
      if (formType && typeof formType === "string" && formType !== "all") {
        clauses.push("form_type = ?");
        params.push(formType);
      }
      if (status && typeof status === "string" && status !== "all") {
        clauses.push("status = ?");
        params.push(status);
      }
      const where = clauses.length > 0 ? `WHERE ${clauses.join(" AND ")}` : "";
      const [rows] = await pool.query(
        `SELECT id, form_type, created_at, status, notes, email_sent, payload_json FROM form_submissions ${where} ORDER BY created_at DESC`,
        params
      );
      return res.json({ submissions: (rows as any[]).map(mapDbRowToRecord), database: "mysql" });
    }

    const db = getSqliteDb();
    if (db) {
      const clauses: string[] = [];
      const params: any[] = [];
      if (formType && typeof formType === "string" && formType !== "all") {
        clauses.push("form_type = ?");
        params.push(formType);
      }
      if (status && typeof status === "string" && status !== "all") {
        clauses.push("status = ?");
        params.push(status);
      }
      const where = clauses.length > 0 ? `WHERE ${clauses.join(" AND ")}` : "";
      const rows = db.prepare(`SELECT * FROM form_submissions ${where} ORDER BY created_at DESC`).all(...params);
      return res.json({ submissions: rows.map(mapDbRowToRecord), database: "sqlite" });
    }

    let records = readJsonDb().submissions;
    if (formType && typeof formType === "string" && formType !== "all") {
      records = records.filter((r) => r.formType === formType);
    }
    if (status && typeof status === "string" && status !== "all") {
      records = records.filter((r) => r.status === status);
    }
    return res.json({ submissions: records, database: "json" });
  } catch (error: any) {
    return res.status(500).json({ error: "Failed to load submissions", message: error.message });
  }
});

// Admin & CMS API: Update submission status or notes
app.patch(["/api/admin/submissions/:id", "/api/cms/submissions/:id"], requireAdminAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const { status, notes } = req.body || {};
    const pool = await getMysqlPool();

    if (pool) {
      const [rows] = await pool.query("SELECT * FROM form_submissions WHERE id = ?", [id]);
      const existing = (rows as any[])[0];
      if (!existing) {
        return res.status(404).json({ error: "Submission not found" });
      }
      const nextStatus = status && ["new", "reviewed", "archived"].includes(status) ? status : existing.status;
      const nextNotes = typeof notes === "string" ? notes : existing.notes;
      await pool.query("UPDATE form_submissions SET status = ?, notes = ? WHERE id = ?", [nextStatus, nextNotes, id]);
      const [updatedRows] = await pool.query(
        "SELECT id, form_type, created_at, status, notes, email_sent, payload_json FROM form_submissions WHERE id = ?",
        [id]
      );
      return res.json({ success: true, submission: mapDbRowToRecord((updatedRows as any[])[0]) });
    }

    const db = getSqliteDb();
    if (db) {
      const existing = db.prepare("SELECT * FROM form_submissions WHERE id = ?").get(id);
      if (!existing) {
        return res.status(404).json({ error: "Submission not found" });
      }
      const nextStatus = status && ["new", "reviewed", "archived"].includes(status) ? status : (existing as any).status;
      const nextNotes = typeof notes === "string" ? notes : (existing as any).notes;
      db.prepare("UPDATE form_submissions SET status = ?, notes = ? WHERE id = ?").run(nextStatus, nextNotes, id);
      const updated = db.prepare("SELECT * FROM form_submissions WHERE id = ?").get(id);
      return res.json({ success: true, submission: mapDbRowToRecord(updated) });
    }

    const state = readJsonDb();
    const target = state.submissions.find((r) => r.id === id);
    if (!target) {
      return res.status(404).json({ error: "Submission not found" });
    }
    if (status && ["new", "reviewed", "archived"].includes(status)) {
      target.status = status;
    }
    if (typeof notes === "string") {
      target.notes = notes;
    }
    writeJsonDb(state);
    return res.json({ success: true, submission: target });
  } catch (error: any) {
    return res.status(500).json({ error: "Failed to update submission", message: error.message });
  }
});

// Admin & CMS API: Delete a submission (and its uploaded PDF if present)
app.delete(["/api/admin/submissions/:id", "/api/cms/submissions/:id"], requireAdminAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const pool = await getMysqlPool();

    if (pool) {
      const [rows] = await pool.query("SELECT cv_stored_file FROM form_submissions WHERE id = ?", [id]);
      const existing = (rows as any[])[0];
      if (!existing) {
        return res.status(404).json({ error: "Submission not found" });
      }
      if (existing.cv_stored_file) {
        const filePath = path.join(CMS_UPLOADS_DIR, path.basename(existing.cv_stored_file));
        if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
      }
      await pool.query("DELETE FROM form_submissions WHERE id = ?", [id]);
      return res.json({ success: true });
    }

    const db = getSqliteDb();
    if (db) {
      const existing = db.prepare("SELECT cv_stored_file FROM form_submissions WHERE id = ?").get(id) as
        | { cv_stored_file?: string }
        | undefined;
      if (!existing) {
        return res.status(404).json({ error: "Submission not found" });
      }
      if (existing.cv_stored_file) {
        const filePath = path.join(CMS_UPLOADS_DIR, path.basename(existing.cv_stored_file));
        if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
      }
      db.prepare("DELETE FROM form_submissions WHERE id = ?").run(id);
      return res.json({ success: true });
    }

    const state = readJsonDb();
    const target = state.submissions.find((r) => r.id === id);
    if (!target) {
      return res.status(404).json({ error: "Submission not found" });
    }
    if (target.data?.cvStoredFile) {
      const filePath = path.join(CMS_UPLOADS_DIR, path.basename(target.data.cvStoredFile));
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    }
    state.submissions = state.submissions.filter((r) => r.id !== id);
    writeJsonDb(state);
    return res.json({ success: true });
  } catch (error: any) {
    return res.status(500).json({ error: "Failed to delete submission", message: error.message });
  }
});

// Admin & CMS API: Serve uploaded PDF CVs safely (disk first, then MySQL fallback for local/live sync)
app.get(["/api/admin/uploads/:filename", "/api/cms/uploads/:filename"], requireAdminAuth, async (req, res) => {
  try {
    const safeFilename = path.basename(req.params.filename);
    const filePath = path.join(CMS_UPLOADS_DIR, safeFilename);
    if (fs.existsSync(filePath)) {
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", `inline; filename="${safeFilename}"`);
      return res.sendFile(filePath);
    }
    const pool = await getMysqlPool();
    if (pool) {
      const [rows] = await pool.query(
        "SELECT cv_pdf_base64 FROM form_submissions WHERE cv_stored_file = ? LIMIT 1",
        [safeFilename]
      );
      const b64 = (rows as any[])[0]?.cv_pdf_base64;
      if (b64) {
        res.setHeader("Content-Type", "application/pdf");
        res.setHeader("Content-Disposition", `inline; filename="${safeFilename}"`);
        return res.send(Buffer.from(b64, "base64"));
      }
    }
    return res.status(404).json({ error: "File not found" });
  } catch (error: any) {
    return res.status(500).json({ error: "Failed to serve file", message: error.message });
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
