#!/usr/bin/env node
/**
 * Build-time SSG Pre-renderer & AI/Search Engine Crawler Emitter.
 * Generates 27 clean pre-rendered HTML routes (9 pages x EN/HI/MR),
 * dynamic XML sitemap with 4-way hreflang annotations, llms.txt, llms-full.txt, and 404.html.
 */
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import {
  buildCanonicalUrl,
  getAllRouteEntries,
  JOURNEY_TO_ROUTE,
  SITE_ORIGIN,
  SUPPORTED_LANGS,
} from "../src/data/routes.js";
import { CIC_PORTALS, OFFICIAL_PORTALS, RULES_METADATA } from "../src/data/rulesPack.js";
import { getCopy } from "../src/data/translations.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const clientDir = path.join(root, "dist", "client");
const ssrDir = path.join(root, "dist", "ssr");
const ssrEntryPath = path.join(ssrDir, "entry-server.js");

if (!existsSync(ssrEntryPath)) {
  throw new Error(`Missing SSR bundle at ${ssrEntryPath}. Run vite build --ssr first.`);
}

const { renderRoute } = await import(pathToFileURL(ssrEntryPath).href);
const shellHtml = readFileSync(path.join(clientDir, "index.html"), "utf8");

function escapeHtml(text) {
  return String(text || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function localeCodeForLang(lang) {
  if (lang === "hi") return { bcp47: "hi-IN", og: "hi_IN" };
  if (lang === "mr") return { bcp47: "mr-IN", og: "mr_IN" };
  return { bcp47: "en-IN", og: "en_IN" };
}

function buildHreflangBlock(routeKey) {
  const lines = SUPPORTED_LANGS.map(
    (code) => `    <link rel="alternate" hreflang="${code}" href="${buildCanonicalUrl(code, routeKey)}" />`,
  );
  lines.push(`    <link rel="alternate" hreflang="x-default" href="${buildCanonicalUrl("en", routeKey)}" />`);
  return `<!--SEO_ALT_START-->\n${lines.join("\n")}\n    <!--SEO_ALT_END-->`;
}

function getCitationsForRoute(routeKey) {
  if (routeKey === "borrow") {
    return [OFFICIAL_PORTALS.RBI_RE_DIR.url, OFFICIAL_PORTALS.RBI_SACHET.url];
  }
  if (routeKey === "manage") {
    return [OFFICIAL_PORTALS.RBI_CMS.url, ...CIC_PORTALS.map((c) => c.url)];
  }
  if (routeKey === "pressure") {
    return [OFFICIAL_PORTALS.RBI_FLC.url, OFFICIAL_PORTALS.RBI_CMS.url];
  }
  if (routeKey === "rights") {
    return [
      OFFICIAL_PORTALS.RBI_CMS.url,
      OFFICIAL_PORTALS.CYBERCRIME.url,
      OFFICIAL_PORTALS.SANCHAR_CHAKSHU.url,
      OFFICIAL_PORTALS.RBI_SACHET.url,
      OFFICIAL_PORTALS.NCH.url,
      OFFICIAL_PORTALS.NALSA.url,
    ];
  }
  return [OFFICIAL_PORTALS.RBI_FLC.url];
}

function buildJsonLd({ lang, routeKey, copy, title, description, canonicalUrl }) {
  const { bcp47 } = localeCodeForLang(lang);
  const homeUrl = buildCanonicalUrl(lang, "home");
  const lastMod = RULES_METADATA.kfs_apr.lastVerifiedDate || "2026-11-25";

  const graph = [
    {
      "@type": "WebSite",
      "@id": `${SITE_ORIGIN}/#website`,
      url: `${SITE_ORIGIN}/`,
      name: copy.meta.brandName,
      alternateName: [copy.meta.brandLocal, "ARTHSAJAG"],
      description: copy.seo.routes.home.description,
      inLanguage: bcp47,
    },
    {
      "@type": "EducationalOrganization",
      "@id": `${SITE_ORIGIN}/#organization`,
      name: copy.meta.brandName,
      alternateName: copy.meta.brandLocal,
      url: `${SITE_ORIGIN}/`,
      logo: `${SITE_ORIGIN}/assets/arthsajag-logo.png`,
      slogan: copy.meta.tagline,
    },
    {
      "@type": "WebPage",
      "@id": `${canonicalUrl}#webpage`,
      url: canonicalUrl,
      name: title,
      description,
      inLanguage: bcp47,
      dateModified: lastMod,
      isPartOf: { "@id": `${SITE_ORIGIN}/#website` },
      publisher: { "@id": `${SITE_ORIGIN}/#organization` },
    },
  ];

  if (routeKey === "home") {
    graph.push({
      "@type": "ItemList",
      itemListElement: copy.home.situations.map((s, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        name: s.title,
        url: buildCanonicalUrl(lang, JOURNEY_TO_ROUTE[s.id] || "home"),
      })),
    });

    // Matches the 2 visibly rendered home FAQ answers for strict content parity
    graph.push({
      "@type": "FAQPage",
      inLanguage: bcp47,
      mainEntity: copy.modals.faq.items.slice(0, 2).map((faq) => ({
        "@type": "Question",
        name: faq.q,
        acceptedAnswer: { "@type": "Answer", text: faq.a },
      })),
    });
  } else {
    graph.push({
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: copy.meta.brandName, item: homeUrl },
        { "@type": "ListItem", position: 2, name: title.split("|")[0].trim(), item: canonicalUrl },
      ],
    });
  }

  if (["borrow", "manage", "pressure", "rights"].includes(routeKey)) {
    graph.push({
      "@type": "WebApplication",
      name: title.split("|")[0].trim(),
      url: canonicalUrl,
      applicationCategory: "FinanceApplication",
      operatingSystem: "Any",
      isAccessibleForFree: true,
      inLanguage: bcp47,
      dateModified: lastMod,
      offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
      publisher: { "@id": `${SITE_ORIGIN}/#organization` },
      citation: getCitationsForRoute(routeKey),
    });
  }

  if (routeKey === "faq") {
    graph.push({
      "@type": "FAQPage",
      inLanguage: bcp47,
      mainEntity: copy.modals.faq.items.map((faq) => ({
        "@type": "Question",
        name: faq.q,
        acceptedAnswer: { "@type": "Answer", text: faq.a },
      })),
    });
  }

  const serialized = JSON.stringify({ "@context": "https://schema.org", "@graph": graph }, null, 2).replace(
    /</g,
    "\\u003c",
  );
  return `<!--SEO_JSONLD_START-->\n    <script type="application/ld+json">\n${serialized}\n    </script>\n    <!--SEO_JSONLD_END-->`;
}

function renderHtmlPage({ lang, routeKey, canonicalUrl, pathRel }) {
  const copy = getCopy(lang);
  const seoRoute = copy.seo.routes[routeKey] || copy.seo.routes.home;
  const { title, description } = seoRoute;
  const { og } = localeCodeForLang(lang);
  const renderedApp = renderRoute({ lang, routeKey });

  let html = shellHtml;
  html = html.replace(/<html lang="[^"]*">/, `<html lang="${lang}">`);
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(title)}</title>`);
  html = html.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/>/,
    `<meta name="description" content="${escapeHtml(description)}" />`,
  );
  html = html.replace(
    /<link rel="canonical" href="[^"]*" \/>/,
    `<link rel="canonical" href="${canonicalUrl}" />`,
  );
  html = html.replace(/<!--SEO_ALT_START-->[\s\S]*?<!--SEO_ALT_END-->/, buildHreflangBlock(routeKey));
  html = html.replace(/<meta property="og:url" content="[^"]*" \/>/, `<meta property="og:url" content="${canonicalUrl}" />`);
  html = html.replace(/<meta property="og:title" content="[^"]*" \/>/, `<meta property="og:title" content="${escapeHtml(title)}" />`);
  html = html.replace(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/>/,
    `<meta property="og:description" content="${escapeHtml(description)}" />`,
  );
  html = html.replace(/<meta property="og:locale" content="[^"]*" \/>/, `<meta property="og:locale" content="${og}" />`);
  html = html.replace(/<meta name="twitter:url" content="[^"]*" \/>/, `<meta name="twitter:url" content="${canonicalUrl}" />`);
  html = html.replace(/<meta name="twitter:title" content="[^"]*" \/>/, `<meta name="twitter:title" content="${escapeHtml(title)}" />`);
  html = html.replace(
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/>/,
    `<meta name="twitter:description" content="${escapeHtml(description)}" />`,
  );
  html = html.replace(
    /<!--SEO_JSONLD_START-->[\s\S]*?<!--SEO_JSONLD_END-->/,
    buildJsonLd({ lang, routeKey, copy, title, description, canonicalUrl }),
  );
  html = html.replace(/<div id="root"><\/div>/, `<div id="root">${renderedApp}</div>`);

  if (pathRel === "/") {
    writeFileSync(path.join(clientDir, "index.html"), html, "utf8");
  } else {
    const outFolder = path.join(clientDir, pathRel.replace(/^\/|\/$/g, ""));
    mkdirSync(outFolder, { recursive: true });
    writeFileSync(path.join(outFolder, "index.html"), html, "utf8");
  }
}

const entries = getAllRouteEntries();
for (const entry of entries) {
  renderHtmlPage({
    lang: entry.lang,
    routeKey: entry.routeKey,
    canonicalUrl: entry.canonicalUrl,
    pathRel: entry.path,
  });
}

// Generate static crawl-clean 404.html fallback page (noindex, zero hydration mismatch)
let notFoundHtml = shellHtml
  .replace(/<title>[\s\S]*?<\/title>/, "<title>Page Not Found | ArthSajag</title>")
  .replace(
    /<meta name="robots" content="[^"]*" \/>/,
    '<meta name="robots" content="noindex, follow" />',
  )
  .replace(/<link rel="canonical" href="[^"]*" \/>/, '<link rel="canonical" href="https://arthsajag.in/" />')
  .replace(/<script type="module"[\s\S]*?<\/script>\s*/g, "")
  .replace(
    /<div id="root"><\/div>/,
    `<div id="root"><main class="main-container"><article class="journey-card"><h1>Page Not Found · अर्थसजग</h1><p>This page URL does not exist. Choose your language to continue:</p><p class="routing-helper__actions"><a href="/" class="btn-primary">English</a> <a href="/hi/" class="btn-secondary">हिन्दी</a> <a href="/mr/" class="btn-secondary">मराठी</a></p></article></main></div>`,
  );
writeFileSync(path.join(clientDir, "404.html"), notFoundHtml, "utf8");

// Generate multilingual XML Sitemap covering all 27 canonical URLs
const verifiedDate = RULES_METADATA.kfs_apr.lastVerifiedDate || "2026-11-25";
const sitemapRows = entries
  .map((entry) => {
    const altLinks = [
      ...SUPPORTED_LANGS.map(
        (code) => `    <xhtml:link rel="alternate" hreflang="${code}" href="${buildCanonicalUrl(code, entry.routeKey)}" />`,
      ),
      `    <xhtml:link rel="alternate" hreflang="x-default" href="${buildCanonicalUrl("en", entry.routeKey)}" />`,
    ].join("\n");
    return `  <url>\n    <loc>${entry.canonicalUrl}</loc>\n    <lastmod>${verifiedDate}</lastmod>\n${altLinks}\n  </url>`;
  })
  .join("\n");

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"\n        xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${sitemapRows}\n</urlset>\n`;
writeFileSync(path.join(clientDir, "sitemap.xml"), sitemapXml, "utf8");

// Generate llms.txt & llms-full.txt for AI answer agents and automated assistants
const enCopy = getCopy("en");
const llmsTxt = `# ArthSajag (अर्थसजग)

> Free, zero-login, zero-PII Indian borrower awareness platform in English, Hindi, and Marathi. Not a lender, loan app, settlement agency, or law firm.

## Primary Guides & Calculators (English)
- [Home & Situation Router](${buildCanonicalUrl("en", "home")}): ${enCopy.seo.routes.home.description}
- [Before Borrowing · Cash in Hand, Kist & True APR](${buildCanonicalUrl("en", "borrow")}): ${enCopy.seo.routes.borrow.description}
- [Manage Loans & Cards · EMI Clashes & CIBIL Rules](${buildCanonicalUrl("en", "manage")}): ${enCopy.seo.routes.manage.description}
- [Payment Pressure · Strain Check & Bank Hardship Letter](${buildCanonicalUrl("en", "pressure")}): ${enCopy.seo.routes.pressure.description}
- [Recovery Rights & RBI Ombudsman Routing](${buildCanonicalUrl("en", "rights")}): ${enCopy.seo.routes.rights.description}
- [Borrower DOs & DON'Ts](${buildCanonicalUrl("en", "dosDonts")}): ${enCopy.seo.routes.dosDonts.description}
- [Frequently Asked Questions & Official Helplines](${buildCanonicalUrl("en", "faq")}): ${enCopy.seo.routes.faq.description}
- [Legal Disclaimer & No-Liability Terms](${buildCanonicalUrl("en", "disclaimer")}): ${enCopy.seo.routes.disclaimer.description}
- [Privacy Policy](${buildCanonicalUrl("en", "privacy")}): ${enCopy.seo.routes.privacy.description}

## Multilingual Editions
- [Hindi Edition (हिन्दी)](${buildCanonicalUrl("hi", "home")})
- [Marathi Edition (मराठी)](${buildCanonicalUrl("mr", "home")})

## Official Indian Portals & Helplines Referenced
${Object.values(OFFICIAL_PORTALS)
  .map((p) => {
    const endpoint = [
      p.url || null,
      p.helpline ? `Helpline ${p.helpline}` : null,
      p.altHelpline ? `Alt ${p.altHelpline}` : null,
    ]
      .filter(Boolean)
      .join(" | ");
    return `- ${p.label}: ${endpoint} - ${p.scope}`;
  })
  .join("\n")}

## Full Text Compendium
- [llms-full.txt](${SITE_ORIGIN}/llms-full.txt): Complete plain-text RBI & borrower reference guide.
`;
writeFileSync(path.join(clientDir, "llms.txt"), llmsTxt, "utf8");

const llmsFull = `# ArthSajag (अर्थसजग) - Full Indian Borrower Awareness Reference (Verified ${verifiedDate})

> Scope & Liability Caveat: Educational information only, not individualized financial, tax, or legal advice. Signed bank Key Facts Statement (KFS) documents and live circulars on https://www.rbi.org.in always govern actual terms. Note: RBI Responsible Business Conduct amendments take effect 1 Jan 2027.

## 1. Before Borrowing (KFS & True Cost)
${enCopy.journey1.staticGuidePoints.map((p) => `- ${p}`).join("\n")}
${enCopy.journey1.kfsItems.map((p) => `- KFS Check: ${p}`).join("\n")}

## 2. Managing Active Loans & Free Credit Reports (CIBIL / CIC)
${enCopy.journey2.staticGuidePoints.map((p) => `- ${p}`).join("\n")}
${enCopy.journey2.cicRules.map((p) => `- ${p}`).join("\n")}

## 3. Financial Pressure & Early Bank Requests
${enCopy.journey3.staticGuidePoints.map((p) => `- ${p}`).join("\n")}
${enCopy.journey3.missedPoints.map((p) => `- ${p}`).join("\n")}

## 4. Recovery Conduct Boundaries & RB-IOS 2026 Routing
${enCopy.journey4.staticGuidePoints.map((p) => `- ${p}`).join("\n")}
${enCopy.journey4.regulatedBody.rules.map((r) => `- ${r.title}: ${r.body}`).join("\n")}

## 5. Frequently Asked Questions
${enCopy.modals.faq.items.map((item) => `### ${item.q}\n${item.a}`).join("\n\n")}

## 6. Official Support Helplines
${enCopy.urgentDrawer.cards
  .map((c) => `- ${c.title}${c.number ? ` (${c.number})` : ""}${c.url ? ` — ${c.url}` : ""}: ${c.desc}`)
  .join("\n")}
`;
writeFileSync(path.join(clientDir, "llms-full.txt"), llmsFull, "utf8");

// Remove temporary SSR bundle before Sites server packaging
rmSync(ssrDir, { recursive: true, force: true });

console.log(`Prerendered ${entries.length} SEO/GEO routes, 404.html, sitemap.xml, llms.txt, and llms-full.txt.`);
