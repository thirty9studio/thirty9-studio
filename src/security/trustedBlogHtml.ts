const trustedTypesApi = typeof window !== "undefined"
  ? (window as Window & { trustedTypes?: any }).trustedTypes
  : undefined;

const parserPolicy = trustedTypesApi?.createPolicy("thirty9-blog-parser", {
  // This policy is only used to parse input into a detached HTML document.
  createHTML: (value: string) => value,
});

function sanitizeBlogMarkup(value: string): string {
  const parsed = new DOMParser().parseFromString(
    (parserPolicy ? parserPolicy.createHTML(value) : value) as string,
    "text/html",
  );
  const elements = Array.from(parsed.body.querySelectorAll("*"));
  const forbiddenTags = new Set(["SCRIPT", "STYLE", "IFRAME", "OBJECT", "EMBED", "SVG", "MATH", "TEMPLATE"]);

  for (const element of elements.reverse()) {
    if (element.tagName === "BR") {
      for (const attribute of Array.from(element.attributes)) element.removeAttribute(attribute.name);
      continue;
    }

    if (element.tagName === "A") {
      const href = element.getAttribute("href");
      let safeHref: string | null = null;
      if (href) {
        try {
          const url = new URL(href, window.location.origin);
          if (["https:", "http:", "mailto:"].includes(url.protocol) && !url.username && !url.password) {
            safeHref = href;
          }
        } catch {
          safeHref = null;
        }
      }

      const safeClass = element.getAttribute("class");
      const opensNewTab = element.getAttribute("target") === "_blank";
      for (const attribute of Array.from(element.attributes)) element.removeAttribute(attribute.name);
      if (safeHref) element.setAttribute("href", safeHref);
      if (safeClass && /^[\w\s\-\[\]#:.%()]+$/.test(safeClass)) element.setAttribute("class", safeClass);
      if (opensNewTab) {
        element.setAttribute("target", "_blank");
        element.setAttribute("rel", "noopener noreferrer");
      }
      continue;
    }

    if (forbiddenTags.has(element.tagName)) {
      element.remove();
    } else {
      element.replaceWith(...Array.from(element.childNodes));
    }
  }

  return parsed.body.innerHTML;
}

const blogHtmlPolicy = trustedTypesApi?.createPolicy("thirty9-blog-html", {
  createHTML: sanitizeBlogMarkup,
});

export function createTrustedBlogHtml(value: string): string {
  if (blogHtmlPolicy) return blogHtmlPolicy.createHTML(value) as string;
  return sanitizeBlogMarkup(value);
}
