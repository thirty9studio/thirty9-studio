import { getCanonicalUrl, RouteMeta, SITE_URL } from "./routes";

export function buildRouteJsonLd(normalizedPath: string, meta: RouteMeta): Record<string, unknown> {
  const canonicalUrl = getCanonicalUrl(normalizedPath);
  const segments = normalizedPath === "/" ? [] : normalizedPath.slice(1).split("/");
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

  const graph: Record<string, unknown>[] = [
    {
      "@type": "WebPage",
      "@id": `${canonicalUrl}#webpage`,
      url: canonicalUrl,
      name: meta.title,
      description: meta.description,
      isPartOf: { "@id": `${SITE_URL}/#website` },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: breadcrumbItems,
    },
  ];

  if (normalizedPath.startsWith("/blog/") && normalizedPath !== "/blog") {
    graph.push({
      "@type": "BlogPosting",
      headline: meta.h1 || meta.title,
      description: meta.description,
      url: canonicalUrl,
      datePublished: meta.lastmod || "2026-08-17",
      author: { "@id": `${SITE_URL}/#organization` },
      publisher: { "@id": `${SITE_URL}/#organization` },
    });
  }

  return {
    "@context": "https://schema.org",
    "@graph": graph,
  };
}
