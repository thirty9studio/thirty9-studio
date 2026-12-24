import { useEffect } from "react";
import { getCanonicalUrl, getRouteMeta, normalizePath, type RouteMeta } from "./routes";
import { buildRouteJsonLd } from "./schema";
import { WEBSITE_PROJECTS_DATA } from "../data";

const trustedTypesApi = typeof window !== "undefined"
  ? (window as Window & { trustedTypes?: any }).trustedTypes
  : undefined;

const jsonLdPolicy = trustedTypesApi?.createPolicy("thirty9-jsonld", {
  createScript: (value: string) => {
    JSON.parse(value);
    return value;
  },
});

function getWebsiteProjectMeta(path: string): RouteMeta | null {
  const match = path.match(/^\/projects\/([^/]+)$/);
  if (!match) return null;

  const project = WEBSITE_PROJECTS_DATA.find((website) => website.id === match[1]);
  if (!project) return null;

  return {
    path,
    title: `${project.name} Website Case Study | Thirty9 Studio`,
    description: project.description.replace(/\s+/g, " ").trim(),
    robots: "index, follow",
    ogType: "article",
    h1: `${project.name} Website Design & Development`,
    summary: `${project.challengeDesc || "Website design and development"} ${project.approachDesc || ""} ${project.resultDesc || ""}`.trim(),
  };
}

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
  const jsonLd = JSON.stringify(data);
  el.textContent = jsonLdPolicy ? jsonLdPolicy.createScript(jsonLd) as string : jsonLd;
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
    const meta = getRouteMeta(normalized) ?? getWebsiteProjectMeta(normalized);

    if (meta) {
      const canonical = getCanonicalUrl(normalized);
      const robots = meta.robots || "index, follow";
      document.title = meta.title;
      upsertMeta("name", "description", meta.description);
      upsertMeta("name", "robots", robots);
      upsertMeta("name", "author", "Thirty9 Studio");
      upsertMeta("name", "publisher", "Thirty9 Studio Private Limited");
      upsertMeta("property", "og:type", meta.ogType || "website");
      upsertMeta("property", "og:title", meta.title);
      upsertMeta("property", "og:description", meta.description);
      upsertMeta("property", "og:url", canonical);
      upsertMeta("name", "twitter:title", meta.title);
      upsertMeta("name", "twitter:description", meta.description);
      upsertCanonical(canonical);

      if (normalized !== "/admin" && normalized !== "/cms") {
        upsertJsonLd("route-jsonld", buildRouteJsonLd(normalized, meta));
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
