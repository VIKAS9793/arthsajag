import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { buildCanonicalUrl, getAllRouteEntries, SUPPORTED_LANGS } from "../src/data/routes.js";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const clientDir = path.join(rootDir, "dist", "client");

test("prerender emits all 27 multilingual clean routes with SSR HTML, unique canonicals, hreflang, and valid JSON-LD", () => {
  const entries = getAllRouteEntries();
  assert.equal(entries.length, 27);

  for (const entry of entries) {
    const filePath =
      entry.path === "/"
        ? path.join(clientDir, "index.html")
        : path.join(clientDir, entry.path.replace(/^\/|\/$/g, ""), "index.html");

    assert.ok(existsSync(filePath), `Missing pre-rendered file: ${filePath}`);
    const html = readFileSync(filePath, "utf8");

    assert.ok(html.includes(`<html lang="${entry.lang}">`), `Wrong <html lang> in ${entry.path}`);
    assert.ok(
      html.includes('<meta name="google-site-verification" content="jz6TvIapWs3LK9imvigZfsgs5gm7haQflaumQC70o5M" />'),
      `Missing Google Search Console verification tag in ${entry.path}`,
    );
    assert.ok(
      html.includes('https://www.googletagmanager.com/gtm.js?id=GTM-KCG6DWX9'),
      `Missing GA4 / GTM-KCG6DWX9 script in ${entry.path}`,
    );
    assert.ok(
      html.includes("analytics_storage: 'denied'"),
      `Missing cookieless Consent Mode v2 default in ${entry.path}`,
    );
    assert.ok(html.includes(`<link rel="canonical" href="${entry.canonicalUrl}" />`), `Missing canonical in ${entry.path}`);
    assert.ok(/<h1[\s>]/.test(html), `Missing pre-rendered <h1> in ${entry.path}`);
    assert.ok(!html.includes('<div id="root"></div>'), `Empty SSR root found in ${entry.path}`);
    assert.ok(
      html.includes('href="mailto:vikassahani17@gmail.com"'),
      `Missing developer feedback mailto link in footer of ${entry.path}`,
    );
    assert.ok(
      html.includes("footer-report-btn"),
      `Missing Report Error / Feedback button in footer of ${entry.path}`,
    );

    for (const altLang of SUPPORTED_LANGS) {
      assert.ok(
        html.includes(`hreflang="${altLang}" href="${buildCanonicalUrl(altLang, entry.routeKey)}"`),
        `Missing hreflang=${altLang} in ${entry.path}`,
      );
    }
    assert.ok(
      html.includes(`hreflang="x-default" href="${buildCanonicalUrl("en", entry.routeKey)}"`),
      `Missing x-default in ${entry.path}`,
    );

    const ldMatch = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
    assert.ok(ldMatch, `Missing JSON-LD block in ${entry.path}`);
    const parsedLd = JSON.parse(ldMatch[1]);
    assert.ok(Array.isArray(parsedLd["@graph"]) && parsedLd["@graph"].length >= 3, `Invalid JSON-LD @graph in ${entry.path}`);

    if (["borrow", "manage", "pressure", "rights"].includes(entry.routeKey)) {
      assert.ok(html.includes("inline-legal-disclaimer"), `Tool page ${entry.path} must include inline no-liability disclaimer`);
      assert.ok(html.includes("crawlable-reference-box"), `Tool page ${entry.path} must render static crawlable summary`);
    }
  }
});

test("sitemap.xml, robots.txt, llms.txt, llms-full.txt, and 404.html are built cleanly for search & AI crawlers", () => {
  const sitemap = readFileSync(path.join(clientDir, "sitemap.xml"), "utf8");
  for (const entry of getAllRouteEntries()) {
    assert.ok(sitemap.includes(`<loc>${entry.canonicalUrl}</loc>`), `Missing ${entry.canonicalUrl} in sitemap.xml`);
  }

  const robots = readFileSync(path.join(clientDir, "robots.txt"), "utf8");
  for (const bot of ["OAI-SearchBot", "ChatGPT-User", "PerplexityBot", "Claude-SearchBot", "Googlebot"]) {
    assert.ok(robots.includes(bot), `Missing crawler policy for ${bot} in robots.txt`);
  }
  const gscHtml = readFileSync(path.join(clientDir, "google6bb8fb3bebd82d22.html"), "utf8").trim();
  assert.equal(gscHtml, "google-site-verification: google6bb8fb3bebd82d22.html");

  const llms = readFileSync(path.join(clientDir, "llms.txt"), "utf8");
  const llmsFull = readFileSync(path.join(clientDir, "llms-full.txt"), "utf8");
  assert.ok(llms.includes("https://arthsajag.netlify.app/recovery-rights/"));
  assert.ok(robots.includes("Sitemap: https://arthsajag.netlify.app/sitemap.xml"));
  assert.ok(!llms.includes("undefined"), "llms.txt must never contain undefined labels or URLs");
  assert.ok(llms.includes("RBI Integrated Ombudsman (CMS)"), "llms.txt must include portal labels");
  assert.ok(llmsFull.includes("1 Jan 2027"));

  const notFoundHtml = readFileSync(path.join(clientDir, "404.html"), "utf8");
  assert.ok(notFoundHtml.includes('content="noindex, follow"'));
  assert.ok(!notFoundHtml.includes('<script type="module"'), "404.html should remain static without hydration mismatch");

  const ogPath = path.join(clientDir, "assets", "arthsajag-banner.png");
  assert.ok(existsSync(ogPath), "Missing built 1200x630 OG image banner");
  const ogBuf = readFileSync(ogPath);
  assert.equal(ogBuf.readUInt32BE(16), 1200, "OG banner width must be 1200px");
  assert.equal(ogBuf.readUInt32BE(20), 630, "OG banner height must be 630px");
});
