import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const repoDir = path.resolve(rootDir, "..");

function walkFiles(dir, { skipDirs = new Set(["node_modules", ".git", "dist", "dist-ssr"]) } = {}) {
  const entries = readdirSync(dir);
  let results = [];
  for (const entry of entries) {
    if (skipDirs.has(entry)) continue;
    const full = path.join(dir, entry);
    if (statSync(full).isDirectory()) {
      results = results.concat(walkFiles(full, { skipDirs }));
    } else {
      results.push(full);
    }
  }
  return results;
}

function collectShapeKeys(obj, prefix = "") {
  if (Array.isArray(obj)) {
    return [`${prefix}[${obj.length}]`, ...obj.flatMap((item, idx) => (typeof item === "object" && item !== null ? collectShapeKeys(item, `${prefix}[${idx}]`) : []))];
  }
  if (obj && typeof obj === "object") {
    return Object.keys(obj)
      .sort()
      .flatMap((key) => {
        const nextPrefix = prefix ? `${prefix}.${key}` : key;
        return [nextPrefix, ...collectShapeKeys(obj[key], nextPrefix)];
      });
  }
  return [];
}

test("en, hi, and mr localization packs maintain complete structural parity with zero stubs", () => {
  const en = JSON.parse(readFileSync(path.join(rootDir, "content", "en", "landing.json"), "utf8"));
  const hi = JSON.parse(readFileSync(path.join(rootDir, "content", "hi", "landing.json"), "utf8"));
  const mr = JSON.parse(readFileSync(path.join(rootDir, "content", "mr", "landing.json"), "utf8"));

  assert.deepEqual(collectShapeKeys(hi), collectShapeKeys(en), "Hindi translation shape diverges from English");
  assert.deepEqual(collectShapeKeys(mr), collectShapeKeys(en), "Marathi translation shape diverges from English");
  assert.ok(!("note" in hi), "Hindi file must not remain a stub");
  assert.ok(!("note" in mr), "Marathi file must not remain a stub");
});

test("source, content, and styles contain zero banned v1 anti-patterns or PII storage sinks", () => {
  const bannedSnippets = [
    "scenario-01",
    "scenario-02",
    "scenario-03",
    "scenario-04",
    "* 1.85",
    "#2a1512",
    "Kya legal hai",
    "dangerouslySetInnerHTML",
    "localStorage",
    "sessionStorage",
    "indexedDB",
    "document.cookie",
    "eval(",
    "new Function(",
    "sendBeacon",
    "http://",
    "VIKAS SAHANI",
    "Android App Coming Soon",
    "Two Wheeler Loan",
    "handleStoryWheel",
    "brand-reveal",
    "urban-planning-loan",
    "semiurban-paying-loan",
    "rural-repayment-pressure",
    "couple-sharing-smartphone",
    "GOOGLE_TTS_API_KEY",
    "VITE_TTS_ENDPOINT",
    "texttospeech.googleapis.com",
    "generativelanguage.googleapis.com",
    "api.openai.com",
    "allowCloudFallback",
  ];

  // Scan ALL src files and content packs end-to-end
  assert.ok(!existsSync(path.join(rootDir, "netlify")), "Paid serverless API proxy directory web-src/netlify must not exist");
  const filesToCheck = [
    ...walkFiles(path.join(rootDir, "src")),
    ...walkFiles(path.join(rootDir, "content")),
  ];

  for (const filePath of filesToCheck) {
    const body = readFileSync(filePath, "utf8");
    for (const banned of bannedSnippets) {
      assert.ok(!body.includes(banned), `Banned pattern "${banned}" found in ${path.relative(rootDir, filePath)}`);
    }
  }
});

test("Tier-3 text-free scenario PNGs exist and ListenButton never auto-plays speech in useEffect", () => {
  const en = JSON.parse(readFileSync(path.join(rootDir, "content", "en", "landing.json"), "utf8"));
  const expectedVisuals = [
    "/visuals/landing/tier3-01-before-borrow.png",
    "/visuals/landing/tier3-02-manage-credit.png",
    "/visuals/landing/tier3-03-repayment-pressure.png",
    "/visuals/landing/tier3-04-know-rights.png",
  ];

  assert.deepEqual(
    en.home.situations.map((s) => s.image),
    expectedVisuals,
  );

  for (const relUrl of expectedVisuals) {
    const diskPath = path.join(rootDir, "public", relUrl.replace(/^\//, ""));
    assert.ok(existsSync(diskPath), `Missing Tier-3 visual asset on disk: ${diskPath}`);
  }

  const listenSrc = readFileSync(path.join(rootDir, "src", "components", "ListenButton.jsx"), "utf8");
  assert.ok(!/useEffect\([^)]*speakText/.test(listenSrc), "ListenButton must never auto-play speech on mount/effect");
  assert.ok(listenSrc.includes("handleToggle"), "ListenButton must speak only inside click handler");
});

test("vernacular safety guardrails, non-guarantor caveats, clean logo filename, and inline liability disclaimers hold", () => {
  const en = JSON.parse(readFileSync(path.join(rootDir, "content", "en", "landing.json"), "utf8"));
  const hi = JSON.parse(readFileSync(path.join(rootDir, "content", "hi", "landing.json"), "utf8"));
  const mr = JSON.parse(readFileSync(path.join(rootDir, "content", "mr", "landing.json"), "utf8"));

  assert.ok(en.journey4.regulatedBody.rules[1].body.toLowerCase().includes("guarantor"));
  assert.ok(hi.journey4.regulatedBody.rules[1].body.includes("गारंटर"));
  assert.ok(mr.journey4.regulatedBody.rules[1].body.includes("जामीनदार"));

  assert.ok(!hi.journey1.kistAmountLabel.includes("हफ्ता"), "Hindi kistAmountLabel must not conflate bare hafta");
  assert.ok(!en.journey1.freqOptions.weekly.includes("Hafta"), "English weekly frequency must not use bare Hafta");

  for (const pack of [en, hi, mr]) {
    assert.ok(pack.common.inlineToolDisclaimer.length > 40, `Missing inline tool disclaimer in ${pack.meta.lang}`);
    assert.ok(pack.modals.privacy.blocks.length >= 5, `Privacy policy must include 5 clauses in ${pack.meta.lang}`);
    assert.ok(pack.modals.scope.blocks.length >= 5, `Legal disclaimer must include 5 clauses in ${pack.meta.lang}`);
  }

  assert.ok(existsSync(path.join(rootDir, "public", "assets", "arthsajag-logo.png")));
  const calcSrc = readFileSync(path.join(rootDir, "src", "components", "BorrowSmartCalculator.jsx"), "utf8");
  assert.ok(!calcSrc.includes('"N/A"'), "BorrowSmartCalculator must not hardcode N/A");

  for (const relFile of ["index.html", "public/manifest.webmanifest", "src/App.jsx"]) {
    const content = readFileSync(path.join(rootDir, relFile), "utf8");
    assert.ok(!content.includes("Eco Growth Sunrise Logo.png"), `Unencoded space logo ref in ${relFile}`);
  }
});

test("accessibility and RBI contact-centre copy remains explicit across all languages", () => {
  const packs = [
    JSON.parse(readFileSync(path.join(rootDir, "content", "en", "landing.json"), "utf8")),
    JSON.parse(readFileSync(path.join(rootDir, "content", "hi", "landing.json"), "utf8")),
    JSON.parse(readFileSync(path.join(rootDir, "content", "mr", "landing.json"), "utf8")),
  ];
  const appSrc = readFileSync(path.join(rootDir, "src", "App.jsx"), "utf8");

  assert.ok(appSrc.includes("copy.common.skipToContent"), "Skip link must use localized accessible copy");
  assert.deepEqual(
    packs.map((pack) => pack.common.skipToContent),
    ["Skip to main content", "मुख्य सामग्री पर जाएं", "मुख्य मजकुराकडे जा"],
  );

  for (const pack of packs) {
    const recovery = pack.journey4;
    assert.equal(recovery.exits.REGULATED_HARASSMENT_EXIT !== undefined, true);
    assert.equal(recovery.exits.NON_RE_HARASSMENT_EXIT !== undefined, true);
    assert.ok(recovery.portals.RBI_CMS_TEL.includes("14448"));
    assert.ok(!JSON.stringify(pack).includes("1800-599-0019"));
    assert.ok(!JSON.stringify(pack).includes("KIRAN"));
    assert.ok(!recovery.staticGuidePoints.some((point) => point.includes("cms.rbi.org.in / 14448")));
    assert.ok(
      recovery.regulatedBody.statuses.READY_FOR_RBI_CMS.body.includes("14448") ||
        recovery.regulatedBody.statuses.READY_FOR_RBI_CMS.body.includes("१४४४८"),
      `Ready-state copy must preserve the 14448 help route in ${pack.meta.lang}`,
    );
  }

  const rulesPackSrc = readFileSync(path.join(rootDir, "src", "data", "rulesPack.js"), "utf8");
  const analyticsSrc = readFileSync(path.join(rootDir, "src", "utils", "analytics.js"), "utf8");
  const stylesSrc = readFileSync(path.join(rootDir, "src", "styles.css"), "utf8");
  const listenSrc = readFileSync(path.join(rootDir, "src", "components", "ListenButton.jsx"), "utf8");
  const borrowSrc = readFileSync(path.join(rootDir, "src", "components", "BorrowSmartCalculator.jsx"), "utf8");
  assert.ok(!rulesPackSrc.includes("1800-599-0019"));
  assert.ok(!analyticsSrc.includes("18005990019"));
  assert.ok(stylesSrc.includes("min-width: 0"));
  assert.ok(stylesSrc.includes("scroll-margin-top: 92px"));
  assert.ok(listenSrc.includes("voiceschanged"));
  assert.ok(borrowSrc.includes("step === j.steps.length - 1 ?"), "Final Borrowing step must have a real terminal action");
  assert.ok(borrowSrc.includes("copy.common.backToSituations"), "Final Borrowing step must offer a localized exit path");
  assert.ok(borrowSrc.includes('onNavigate?.("home")'), "Final Borrowing exit must return to the situation chooser");
});

test("markdown files and LICENSE contain zero banned em dashes (U+2014) and GA4 stays cookieless Zero-PII", () => {
  const mdFiles = walkFiles(repoDir).filter(
    (filePath) => filePath.endsWith(".md") || path.basename(filePath) === "LICENSE",
  );
  assert.ok(mdFiles.length >= 3, "Expected repository markdown files");

  for (const filePath of mdFiles) {
    const body = readFileSync(filePath, "utf8");
    assert.ok(
      !body.includes("\u2014"),
      `Banned em dash (U+2014) found in ${path.relative(repoDir, filePath)}`,
    );
  }

  const analyticsSrc = readFileSync(path.join(rootDir, "src", "utils", "analytics.js"), "utf8");
  assert.ok(analyticsSrc.includes('analytics_storage: "denied"'), "GA4 must default to cookieless denied mode");
  assert.ok(analyticsSrc.includes("allow_google_signals"), "GA4 must disable Google Signals");
});
