import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const distDir = path.resolve("dist");
const indexPath = path.join(distDir, "index.html");
const headersPath = path.join(distDir, ".htaccess");
const securityHeadersPath = path.join(distDir, "security-headers.json");
let html = fs.readFileSync(indexPath, "utf8");

const inlineScript = html.match(/<script>([\s\S]*?)<\/script>/i)?.[1];
if (inlineScript === undefined) {
  throw new Error("Could not find the inline analytics loader in dist/index.html.");
}

const moduleTag = html.match(/<script\b(?=[^>]*\btype="module")(?=[^>]*\bsrc="[^"]+")[^>]*><\/script>/i);
const moduleUrl = moduleTag?.[0].match(/\bsrc="([^"]+)"/i)?.[1];
if (!moduleTag || !moduleUrl) {
  throw new Error("Could not find the Vite module entry in dist/index.html.");
}

const modulePath = path.join(distDir, decodeURIComponent(moduleUrl.replace(/^\//, "")));
const sha256 = (value: Buffer | string) => createHash("sha256").update(value).digest("base64");
const inlineHash = sha256(inlineScript);
const moduleHash = sha256(fs.readFileSync(modulePath));

const integrityTag = moduleTag[0].replace(/\s*><\/script>$/i, ` integrity="sha256-${moduleHash}"></script>`);
html = html.replace(moduleTag[0], integrityTag);
fs.writeFileSync(indexPath, html);

let headers = fs.readFileSync(headersPath, "utf8");
if (!headers.includes("__CSP_INLINE_HASH__") || !headers.includes("__CSP_ENTRY_HASH__")) {
  throw new Error("CSP hash placeholders are missing from dist/.htaccess.");
}
headers = headers
  .replace("__CSP_INLINE_HASH__", inlineHash)
  .replace("__CSP_ENTRY_HASH__", moduleHash);
fs.writeFileSync(headersPath, headers);

const contentSecurityPolicy = `script-src 'self' https: 'sha256-${inlineHash}' 'sha256-${moduleHash}'; object-src 'none'; base-uri 'self'; trusted-types thirty9-blog-parser thirty9-blog-html thirty9-script-url thirty9-jsonld goog#html; require-trusted-types-for 'script'`;
fs.writeFileSync(securityHeadersPath, JSON.stringify({
  "Strict-Transport-Security": "max-age=31536000",
  "Cross-Origin-Opener-Policy": "same-origin-allow-popups",
  "Content-Security-Policy": contentSecurityPolicy,
}, null, 2));
