# Thirty9 Studio — SEO Maintenance Guide

## Adding or Updating Routes
1. **Update `src/seo/routes.ts`:** Add or edit the route entry in `PUBLIC_ROUTES` with a unique `title`, `description`, `robots`, `lastmod`, `changefreq`, `priority`, `h1`, and `summary`.
2. **Update `public/sitemap.xml`:** Add the corresponding `<url>` entry for any indexable public route (exclude `/admin`, `/cms`, `/api/`).
3. **Update `public/llms.txt`:** If adding a major service or case study page, add its URL to `public/llms.txt`.

## Verification Checklist Before Merging
- Run `npm run lint` (`tsc --noEmit`) to verify TypeScript types.
- Run `npm run build` to verify Vite + esbuild production bundle.
- Verify `GET /sitemap.xml` and `GET /robots.txt` return HTTP 200.
- Verify legacy redirects (`/about-us`, `/work`) return HTTP 301.
- Verify invalid routes return HTTP 404 with `noindex, nofollow`.
