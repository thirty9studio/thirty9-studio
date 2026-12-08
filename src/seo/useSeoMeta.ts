import { useEffect } from "react";
import { getCanonicalUrl, getRouteMeta, normalizePath, SITE_URL } from "./routes";

function upsertMeta(attr: "name" | "property", key: string, content: string) {
  let el = document.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function upsertCanonical(href: string) {
  let el = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!el) {
    el = document.createElement("link");
    el.setAttribute("rel", "canonical");
    document.head.appendChild(el);
  }
  el.setAttribute("href", href);
}

function upsertJsonLd(id: string, data: Record<string, unknown>) {
  let el = document.getElementById(id) as HTMLScriptElement | null;
  if (!el) {
    el = document.createElement("script");
    el.id = id;
    el.type = "application/ld+json";
    document.head.appendChild(el);
  }
  el.textContent = JSON.stringify(data);
}

function removeJsonLd(id: string) {
  const el = document.getElementById(id);
  if (el) el.remove();
}

function removeCanonical() {
  const el = document.querySelector('link[rel="canonical"]');
  if (el) el.remove();
}

export function useSeoMeta(pathname: string) {
  useEffect(() => {
    const normalized = normalizePath(pathname);
    const meta = getRouteMeta(normalized);

    if (meta) {
      const canonical = getCanonicalUrl(normalized);
      const robots = meta.robots || "index, follow";
      document.title = meta.title;
      upsertMeta("name", "description", meta.description);
      upsertMeta("name", "robots", robots);
      upsertMeta("property", "og:type", meta.ogType || "website");
      upsertMeta("property", "og:title", meta.title);
      upsertMeta("property", "og:description", meta.description);
      upsertMeta("property", "og:url", canonical);
      upsertMeta("name", "twitter:title", meta.title);
      upsertMeta("name", "twitter:description", meta.description);
      upsertCanonical(canonical);

      if (normalized !== "/admin" && normalized !== "/cms") {
        const segments = normalized === "/" ? [] : normalized.slice(1).split("/");
        const breadcrumbItems = [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: `${SITE_URL}/`,
          },
          ...segments.map((seg, idx) => ({
            "@type": "ListItem",
            position: idx + 2,
            name: seg.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
            item: `${SITE_URL}/${segments.slice(0, idx + 1).join("/")}`,
          })),
        ];

        upsertJsonLd("route-jsonld", {
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "WebPage",
              "@id": `${canonical}#webpage`,
              url: canonical,
              name: meta.title,
              description: meta.description,
              isPartOf: { "@id": `${SITE_URL}/#website` },
            },
            {
              "@type": "BreadcrumbList",
              itemListElement: breadcrumbItems,
            },
          ],
        });
      } else {
        removeJsonLd("route-jsonld");
        removeCanonical();
      }
    } else {
      document.title = "404 | Page Not Found - Thirty9 Studio";
      upsertMeta("name", "robots", "noindex, nofollow");
      removeJsonLd("route-jsonld");
      removeCanonical();
    }
  }, [pathname]);
}
