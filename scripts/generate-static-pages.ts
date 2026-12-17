import fs from "node:fs";
import path from "node:path";
import { PUBLIC_ROUTES, SITE_URL, type RouteMeta } from "../src/seo/routes";
import { buildRouteJsonLd } from "../src/seo/schema";

const distPath = path.resolve("dist");
const htmlPath = path.join(distPath, "index.html");
const pagesPath = path.join(distPath, "__seo-pages");

if (!fs.existsSync(htmlPath)) {
  throw new Error("Build dist/index.html before generating static SEO pages.");
}

const baseHtml = fs.readFileSync(htmlPath, "utf8");
const routePages = PUBLIC_ROUTES.filter((route) => route.inSitemap);
const escapeHtml = (value: string) => value
  .replace(/&/g, "&amp;")
  .replace(/</g, "&lt;")
  .replace(/>/g, "&gt;")
  .replace(/"/g, "&quot;")
  .replace(/'/g, "&#39;");

function upsertMeta(html: string, attribute: "name" | "property", key: string, content: string) {
  const keyPattern = key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = new RegExp(`<meta\\s+[^>]*${attribute}=["']${keyPattern}["'][^>]*\\/?\\s*>`, "i");
  const existing = html.match(pattern);
  const safeContent = escapeHtml(content);
  if (existing) {
    const updated = existing[0].replace(/content=["'][^"']*["']/i, `content="${safeContent}"`);
    return html.replace(pattern, updated);
  }
  return html.replace("</head>", `<meta ${attribute}="${key}" content="${safeContent}" />\n</head>`);
}

function upsertCanonical(html: string, url: string) {
  const canonical = /<link\s+[^>]*rel=["']canonical["'][^>]*\/?\s*>/i;
  const safeUrl = escapeHtml(url);
  if (canonical.test(html)) {
    return html.replace(canonical, (tag) => tag.replace(/href=["'][^"']*["']/i, `href="${safeUrl}"`));
  }
  return html.replace("</head>", `<link rel="canonical" href="${safeUrl}" />\n</head>`);
}

function semanticContent(route: RouteMeta) {
  const title = escapeHtml(route.h1 || route.title);
  const description = escapeHtml(route.description);
  const summary = escapeHtml(route.summary || route.description);
  const topLevelRoutes = routePages.filter((item) =>
    ["/", "/about", "/services", "/projects", "/careers", "/blog", "/contact"].includes(item.path)
  );
  const navigation = topLevelRoutes
    .map((item) => `<a href="${escapeHtml(item.path)}">${escapeHtml(item.h1 || item.title)}</a>`)
    .join(" · ");

  const homepageSections = route.path === "/"
    ? `
      <section>
        <h2>Strategy, design, and digital experiences</h2>
        <p>Thirty9 Studio brings brand strategy, visual identity, website design, UI/UX, social media creative, motion graphics, and video production together under one Mumbai-based studio.</p>
      </section>
      <section>
        <h2>Selected client work</h2>
        <ul>
          <li><a href="/projects/aluslim-india">Aluslim India</a> — architectural systems and a specification-focused website.</li>
          <li><a href="/projects/istreet-network">iStreet Network</a> — an AI-native enterprise technology ecosystem.</li>
          <li><a href="/projects/byvtymudeti">Byvty Mudeti</a> — a digital experience for a Sanskrit education institution.</li>
          <li><a href="/projects/kliq-store">Kliq International</a> — an e-commerce experience for architectural hardware.</li>
          <li><a href="/projects/medinovation">Medinovation</a> — a clear digital presence for healthcare solutions.</li>
        </ul>
      </section>`
    : "";

  return `<main class="seo-fallback-content">
    <p>THIRTY9 STUDIO · MUMBAI, INDIA</p>
    <h1>${title}</h1>
    <p>${summary}</p>
    <p>${description}</p>
    ${homepageSections}
    <nav aria-label="Primary navigation">${navigation}</nav>
  </main>`;
}

fs.rmSync(pagesPath, { recursive: true, force: true });
fs.mkdirSync(pagesPath, { recursive: true });

const rewriteRules = [
  "# Generated route-specific HTML pages; keep these before the SPA fallback.",
  ...routePages.filter((route) => route.path !== "/").map((route) => {
    const pathPattern = route.path.slice(1).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const pageFile = route.path.slice(1).replace(/\//g, "--");
    return `RewriteRule ^${pathPattern}/?$ __seo-pages/${pageFile}.html [END]`;
  }),
  "RewriteRule ^$ __seo-pages/home.html [END]",
].join("\n");

for (const route of routePages) {
  const pageUrl = route.path === "/" ? `${SITE_URL}/` : `${SITE_URL}${route.path}`;
  let html = baseHtml
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(route.title)}</title>`)
    .replace(/<!--SSR_ROOT_START-->[\s\S]*?<!--SSR_ROOT_END-->/, semanticContent(route));

  html = upsertMeta(html, "name", "description", route.description);
  html = upsertMeta(html, "name", "robots", route.robots || "index, follow");
  html = upsertMeta(html, "property", "og:type", route.ogType || "website");
  html = upsertMeta(html, "property", "og:title", route.title);
  html = upsertMeta(html, "property", "og:description", route.description);
  html = upsertMeta(html, "property", "og:url", pageUrl);
  html = upsertMeta(html, "name", "twitter:title", route.title);
  html = upsertMeta(html, "name", "twitter:description", route.description);
  html = upsertCanonical(html, pageUrl);

  const schema = `<script id="route-jsonld" type="application/ld+json">${JSON.stringify(buildRouteJsonLd(route.path, route))}</script>`;
  html = html.replace(/<script id="route-jsonld"[\s\S]*?<\/script>/, "");
  html = html.replace("</head>", `${schema}\n</head>`);

  const pageFile = route.path === "/" ? "home.html" : `${route.path.slice(1).replace(/\//g, "--")}.html`;
  fs.writeFileSync(path.join(pagesPath, pageFile), html);
}

const htaccessPath = path.join(distPath, ".htaccess");
const htaccess = fs.readFileSync(htaccessPath, "utf8");
const marker = "# STATIC_SEO_ROUTE_RULES";
if (!htaccess.includes(marker)) {
  throw new Error("Add the STATIC_SEO_ROUTE_RULES marker to public/.htaccess.");
}
fs.writeFileSync(htaccessPath, htaccess.replace(marker, rewriteRules));

console.log(`Generated static semantic HTML for ${routePages.length} public routes.`);
