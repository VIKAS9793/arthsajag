/**
 * Canonical multilingual clean-URL route registry for ArthSajag.
 * Supports pre-rendered SEO/GEO pages, reciprocal hreflang links,
 * legacy #fragment resolution, and Cloudflare/Netlify trailing-slash hygiene.
 */

export const SITE_ORIGIN = "https://arthsajag.netlify.app";
export const SUPPORTED_LANGS = Object.freeze(["en", "hi", "mr"]);

export const ROUTES = Object.freeze({
  home: Object.freeze({ key: "home", slug: "", kind: "home", journeyId: null }),
  borrow: Object.freeze({ key: "borrow", slug: "before-borrowing", kind: "journey", journeyId: "01" }),
  manage: Object.freeze({ key: "manage", slug: "manage-emi", kind: "journey", journeyId: "02" }),
  pressure: Object.freeze({ key: "pressure", slug: "payment-pressure", kind: "journey", journeyId: "03" }),
  rights: Object.freeze({ key: "rights", slug: "recovery-rights", kind: "journey", journeyId: "04" }),
  dosDonts: Object.freeze({ key: "dosDonts", slug: "dos-donts", kind: "info", journeyId: null }),
  faq: Object.freeze({ key: "faq", slug: "faq", kind: "info", journeyId: null }),
  disclaimer: Object.freeze({ key: "disclaimer", slug: "disclaimer", kind: "info", journeyId: null }),
  privacy: Object.freeze({ key: "privacy", slug: "privacy", kind: "info", journeyId: null }),
});

export const ROUTE_KEYS = Object.freeze(Object.keys(ROUTES));

export const JOURNEY_TO_ROUTE = Object.freeze({
  "01": "borrow",
  "02": "manage",
  "03": "pressure",
  "04": "rights",
});

const SLUG_TO_ROUTE = Object.freeze({
  "": "home",
  "before-borrowing": "borrow",
  "manage-emi": "manage",
  "payment-pressure": "pressure",
  "recovery-rights": "rights",
  "dos-donts": "dosDonts",
  faq: "faq",
  disclaimer: "disclaimer",
  scope: "disclaimer",
  privacy: "privacy",
});

const HASH_TO_ROUTE = Object.freeze({
  "#area-01": "borrow",
  "#borrow-smart": "borrow",
  "#area-02": "manage",
  "#manage-credit": "manage",
  "#area-03": "pressure",
  "#pressure-check": "pressure",
  "#area-04": "rights",
  "#know-your-rights": "rights",
  "#dos-donts": "dosDonts",
  "#faq": "faq",
  "#scope": "disclaimer",
  "#disclaimer": "disclaimer",
  "#privacy": "privacy",
});

export function buildPath(lang = "en", routeKey = "home") {
  const safeLang = SUPPORTED_LANGS.includes(lang) ? lang : "en";
  const route = Object.hasOwn(ROUTES, routeKey) ? ROUTES[routeKey] : ROUTES.home;
  const langPrefix = safeLang === "en" ? "" : `/${safeLang}`;
  if (!route.slug) {
    return safeLang === "en" ? "/" : `/${safeLang}/`;
  }
  return `${langPrefix}/${route.slug}/`;
}

export function buildCanonicalUrl(lang = "en", routeKey = "home") {
  return `${SITE_ORIGIN}${buildPath(lang, routeKey)}`;
}

export function resolveRouteFromLocation(pathname = "/", hash = "") {
  const cleanPath = String(pathname || "/").split("?")[0].replace(/^\/+|\/+$/g, "");
  const parts = cleanPath ? cleanPath.split("/") : [];

  let lang = "en";
  if (parts.length > 0 && (parts[0] === "hi" || parts[0] === "mr")) {
    lang = parts[0];
    parts.shift();
  }

  const slug = (parts[0] || "").toLowerCase();
  let routeKey = Object.hasOwn(SLUG_TO_ROUTE, slug) ? SLUG_TO_ROUTE[slug] : "home";

  const cleanHash = String(hash || "").toLowerCase();
  if (routeKey === "home" && Object.hasOwn(HASH_TO_ROUTE, cleanHash)) {
    routeKey = HASH_TO_ROUTE[cleanHash];
  }

  return { lang, routeKey };
}

export function getAllRouteEntries() {
  const entries = [];
  for (const lang of SUPPORTED_LANGS) {
    for (const routeKey of ROUTE_KEYS) {
      entries.push({
        lang,
        routeKey,
        route: ROUTES[routeKey],
        path: buildPath(lang, routeKey),
        canonicalUrl: buildCanonicalUrl(lang, routeKey),
      });
    }
  }
  return entries;
}

export function getNoSlashCanonicalPaths() {
  const set = [];
  for (const entry of getAllRouteEntries()) {
    if (entry.path !== "/") {
      set.push(entry.path.replace(/\/$/, ""));
    }
  }
  // Legacy /scope alias redirect support
  set.push("/scope", "/hi/scope", "/mr/scope");
  return set;
}
