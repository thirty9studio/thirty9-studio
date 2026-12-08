import assert from "node:assert/strict";
import { spawn } from "node:child_process";

const PORT = 3098;
const BASE_URL = `http://localhost:${PORT}`;

const server = spawn("node", ["dist/server.cjs"], {
  env: { ...process.env, NODE_ENV: "production", PORT: String(PORT) },
  stdio: "ignore",
});

async function waitForServer() {
  for (let i = 0; i < 20; i++) {
    try {
      const res = await fetch(`${BASE_URL}/api/health`);
      if (res.ok) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error("Server did not start in time");
}

async function runTests() {
  await waitForServer();

  // 1. Valid public routes
  for (const route of ["/", "/services", "/projects/logo", "/blog/the-festive-post-nobody-asked-for"]) {
    const res = await fetch(`${BASE_URL}${route}`);
    assert.equal(res.status, 200, `${route} should return 200`);
    const html = await res.text();
    assert.match(html, /<h1>/, `${route} should contain <h1>`);
    assert.match(html, /id="route-jsonld"/, `${route} should contain route-jsonld`);
    if (route.startsWith("/blog/")) {
      assert.match(html, /"BlogPosting"/, `${route} should contain BlogPosting schema`);
    }
  }

  // 2. Admin route
  const adminRes = await fetch(`${BASE_URL}/admin`);
  assert.equal(adminRes.status, 200);
  const adminHtml = await adminRes.text();
  assert.match(adminHtml, /noindex, nofollow/);
  assert.doesNotMatch(adminHtml, /id="route-jsonld"/);

  // 3. 404 route
  const notFoundRes = await fetch(`${BASE_URL}/non-existent-page`);
  assert.equal(notFoundRes.status, 404);
  const notFoundHtml = await notFoundRes.text();
  assert.match(notFoundHtml, /noindex, nofollow/);

  // 4. 301 Redirects
  for (const [from, to] of [["/about-us", "/about"], ["/work", "/projects"]]) {
    const redirRes = await fetch(`${BASE_URL}${from}`, { redirect: "manual" });
    assert.equal(redirRes.status, 301, `${from} should return 301`);
    assert.equal(redirRes.headers.get("location"), to, `${from} should redirect to ${to}`);
  }

  // 5. Dynamic sitemap & robots.txt
  const sitemapRes = await fetch(`${BASE_URL}/sitemap.xml`);
  assert.equal(sitemapRes.status, 200);
  assert.match(await sitemapRes.text(), /the-festive-post-nobody-asked-for/);

  const robotsRes = await fetch(`${BASE_URL}/robots.txt`);
  assert.equal(robotsRes.status, 200);
  assert.equal(robotsRes.headers.get("cache-control"), "public, max-age=3600");

  // 6. Verified LocalBusiness / Organization JSON-LD & Contact initial HTML
  const homeHtml = await (await fetch(`${BASE_URL}/`)).text();
  assert.match(homeHtml, /"\+919326126355"/);
  assert.match(homeHtml, /"info@thirty9studio\.com"/);
  assert.match(homeHtml, /"400063"/);
  assert.match(homeHtml, /A-712, 7th Floor, Corporate Avenue/);
  assert.match(homeHtml, /"OpeningHoursSpecification"/);

  const contactHtml = await (await fetch(`${BASE_URL}/contact`)).text();
  assert.match(contactHtml, /tel:\+919326126355/);
  assert.match(contactHtml, /mailto:info@thirty9studio\.com/);
  assert.match(contactHtml, /400063/);

  // 7. Crawler parity
  const bodies = await Promise.all(
    ["Mozilla/5.0", "Googlebot/2.1", "Bingbot/2.0", "OAI-SearchBot/1.0", "PerplexityBot/1.0"].map(
      async (ua) => {
        const r = await fetch(`${BASE_URL}/`, { headers: { "User-Agent": ua } });
        return r.text();
      }
    )
  );
  for (let i = 1; i < bodies.length; i++) {
    assert.equal(bodies[i], bodies[0], "All user agents should receive identical initial HTML");
  }

  console.log("All SEO regression tests passed!");
}

try {
  await runTests();
} finally {
  server.kill("SIGTERM");
}
