import { writeFile } from "node:fs/promises";
import { PUBLIC_ROUTES, SITE_URL } from "../src/seo/routes.ts";

const escapeXml = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");

const urls = PUBLIC_ROUTES
  .filter((route) => route.inSitemap)
  .map((route) => {
    const loc = route.path === "/" ? `${SITE_URL}/` : `${SITE_URL}${route.path}`;
    const metadata = [
      route.lastmod && `    <lastmod>${escapeXml(route.lastmod)}</lastmod>`,
      route.changefreq && `    <changefreq>${escapeXml(route.changefreq)}</changefreq>`,
      route.priority && `    <priority>${escapeXml(route.priority)}</priority>`,
    ].filter(Boolean).join("\n");

    return `  <url>\n    <loc>${escapeXml(loc)}</loc>${metadata ? `\n${metadata}` : ""}\n  </url>`;
  })
  .join("\n");

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
await writeFile(new URL("../public/sitemap.xml", import.meta.url), sitemap, "utf8");
console.log(`Generated public/sitemap.xml with ${PUBLIC_ROUTES.filter((route) => route.inSitemap).length} URLs`);
