/**
 * Module: devanagariPhonetic.js
 * Purpose: Pure offline Devanagari (Hindi & Marathi) to pronounceable Indian-English phonetic
 *          transliteration for offline TTS fallback when a device/OS only has `en-IN` / `en`
 *          voices (e.g., Windows OneCore Ravi/Heera, Firefox Desktop, Linux, or WebViews
 *          without downloaded `hi-IN`/`mr-IN` voice data).
 */

const INDEPENDENT_VOWELS = Object.freeze({
  "\u0905": "a",
  "\u0906": "aa",
  "\u0907": "i",
  "\u0908": "ee",
  "\u0909": "u",
  "\u090A": "oo",
  "\u090B": "ri",
  "\u090F": "e",
  "\u0910": "ai",
  "\u0911": "aw",
  "\u0913": "o",
  "\u0914": "au",
  "\u090D": "ae",
  "\u090E": "e",
  "\u0912": "o",
});

const MATRAS = Object.freeze({
  "\u093E": "aa",
  "\u093F": "i",
  "\u0940": "ee",
  "\u0941": "u",
  "\u0942": "oo",
  "\u0943": "ri",
  "\u0945": "ae",
  "\u0946": "e",
  "\u0947": "e",
  "\u0948": "ai",
  "\u0949": "aw",
  "\u094A": "o",
  "\u094B": "o",
  "\u094C": "au",
});

const CONSONANTS = Object.freeze({
  "\u0915": "k",
  "\u0916": "kh",
  "\u0917": "g",
  "\u0918": "gh",
  "\u0919": "ng",
  "\u091A": "ch",
  "\u091B": "chh",
  "\u091C": "j",
  "\u091D": "jh",
  "\u091E": "ny",
  "\u091F": "t",
  "\u0920": "th",
  "\u0921": "d",
  "\u0922": "dh",
  "\u0923": "n",
  "\u0924": "t",
  "\u0925": "th",
  "\u0926": "d",
  "\u0927": "dh",
  "\u0928": "n",
  "\u0929": "n",
  "\u092A": "p",
  "\u092B": "ph",
  "\u092C": "b",
  "\u092D": "bh",
  "\u092E": "m",
  "\u092F": "y",
  "\u0930": "r",
  "\u0931": "r",
  "\u0932": "l",
  "\u0933": "l", // Marathi /ळ/
  "\u0934": "zh",
  "\u0935": "v",
  "\u0936": "sh",
  "\u0937": "sh",
  "\u0938": "s",
  "\u0939": "h",
});

const NUKTA_CONSONANTS = Object.freeze({
  "\u0915\u093C": "k",
  "\u0916\u093C": "kh",
  "\u0917\u093C": "gh",
  "\u091C\u093C": "z",
  "\u0921\u093C": "d",
  "\u0922\u093C": "dh",
  "\u092B\u093C": "f",
  "\u092F\u093C": "y",
  "\u0958": "k",
  "\u0959": "kh",
  "\u095A": "gh",
  "\u095B": "z",
  "\u095C": "d",
  "\u095D": "dh",
  "\u095E": "f",
  "\u095F": "y",
});

const DEVANAGARI_DIGITS = Object.freeze({
  "०": "0",
  "१": "1",
  "२": "2",
  "३": "3",
  "४": "4",
  "५": "5",
  "६": "6",
  "७": "7",
  "८": "8",
  "९": "9",
});

// High-frequency everyday words & English loanwords in Devanagari script tuned for Indian en-IN voices
const COMMON_WORD_OVERRIDES = Object.freeze({
  "हैं": "hain",
  "है": "hai",
  "मैं": "main",
  "में": "mein",
  "नहीं": "nahin",
  "और": "aur",
  "किस्त": "kist",
  "किस्तें": "kistein",
  "कर्ज़": "karz",
  "कर्ज": "karz",
  "उधार": "udhaar",
  "ब्याज": "byaaj",
  "सिबिल": "cibil",
  "बैंक": "bank",
  "लोन": "loan",
  "कार्ड": "card",
  "क्रेडिट": "credit",
  "अ‍ॅप": "app",
  "ऐप": "app",
  "फ़ोन": "phone",
  "फोन": "phone",
  "पैसे": "paise",
  "पैसों": "paison",
  "रुपये": "rupaye",
  "सकते": "sakte",
  "सुनें": "sunein",
  "ऐका": "aika",
  "रोकें": "rokein",
  "थांबा": "thamba",
  "ऑनलाइन": "online",
  "नोटिस": "notice",
  "स्क्रीन": "screen",
  "ईमेल": "email",
  "शिकायत": "shikaayat",
  "हेल्पलाइन": "helpline",
  "हेल्पलाईन": "helpline",
  "तक्रार": "takraar",
  "आम्ही": "aamhi",
  "तुम्ही": "tumhi",
  "तुमची": "tumchi",
  "तुमचे": "tumche",
  "आहे": "aahe",
  "आहेत": "aahet",
  "नाही": "naahi",
  "किंवा": "kinva",
  "कर्जाचा": "karjaachaa",
  "हप्ता": "haptaa",
  "हप्ते": "hapte",
});

const VIRAMA = "\u094D";
const NUKTA = "\u093C";
const ANUSVARA = "\u0902";
const CHANDRABINDU = "\u0901";
const VISARGA = "\u0903";
const LABIAL_CONSONANTS = new Set(["\u092A", "\u092B", "\u092C", "\u092D", "\u092E"]);

export function hasDevanagari(text) {
  return typeof text === "string" && /[\u0900-\u097F]/.test(text);
}

function transliterateDevanagariWord(word, lang = "hi") {
  if (!word) return "";
  if (Object.hasOwn(COMMON_WORD_OVERRIDES, word)) {
    return COMMON_WORD_OVERRIDES[word];
  }

  let out = "";
  let i = 0;

  while (i < word.length) {
    const ch = word[i];
    const next = word[i + 1] || "";

    if (Object.hasOwn(DEVANAGARI_DIGITS, ch)) {
      out += DEVANAGARI_DIGITS[ch];
      i += 1;
      continue;
    }

    if (ch === "\u0964" || ch === "\u0965") {
      out += ".";
      i += 1;
      continue;
    }

    if (ch === ANUSVARA) {
      out += LABIAL_CONSONANTS.has(next) ? "m" : "n";
      i += 1;
      continue;
    }

    if (ch === CHANDRABINDU) {
      out += "n";
      i += 1;
      continue;
    }

    if (ch === VISARGA) {
      out += "h";
      i += 1;
      continue;
    }

    if (Object.hasOwn(INDEPENDENT_VOWELS, ch)) {
      out += INDEPENDENT_VOWELS[ch];
      i += 1;
      continue;
    }

    // Check special conjuncts before generic consonants
    if (word.slice(i, i + 3) === "\u0915\u094D\u0937") {
      // क्ष
      i += 3;
      const after = word[i] || "";
      if (Object.hasOwn(MATRAS, after)) {
        out += "ksh" + MATRAS[after];
        i += 1;
      } else if (after === VIRAMA) {
        out += "ksh";
        i += 1;
      } else {
        out += i >= word.length ? "ksh" : "ksha";
      }
      continue;
    }

    if (word.slice(i, i + 3) === "\u091C\u094D\u091E") {
      // ज्ञ (Hindi "gya", Marathi "dnya")
      i += 3;
      const baseConj = lang === "mr" ? "dny" : "gy";
      const after = word[i] || "";
      if (Object.hasOwn(MATRAS, after)) {
        out += baseConj + MATRAS[after];
        i += 1;
      } else if (after === VIRAMA) {
        out += baseConj;
        i += 1;
      } else {
        out += baseConj + "a";
      }
      continue;
    }

    const pair = ch + next;
    let cons = null;
    if (Object.hasOwn(NUKTA_CONSONANTS, pair)) {
      cons = NUKTA_CONSONANTS[pair];
      i += 2;
    } else if (Object.hasOwn(NUKTA_CONSONANTS, ch)) {
      cons = NUKTA_CONSONANTS[ch];
      i += 1;
    } else if (Object.hasOwn(CONSONANTS, ch)) {
      cons = CONSONANTS[ch];
      i += 1;
    }

    if (cons !== null) {
      if (word[i] === NUKTA) i += 1;
      const mark = word[i] || "";
      if (mark === VIRAMA) {
        // Explicit halant suppresses inherent schwa; if at very end, keep bare consonant
        out += cons;
        i += 1;
      } else if (Object.hasOwn(MATRAS, mark)) {
        out += cons + MATRAS[mark];
        i += 1;
      } else {
        // Word-final inherent schwa deletion for multichar Hindi/Marathi words ending cleanly
        const atWordEnd = i >= word.length || word[i] === ANUSVARA;
        const precededByHalantVowel = out.length > 0 && !/[aeiou]$/i.test(out);
        if (atWordEnd && out.length >= 1 && !precededByHalantVowel && word[i] !== ANUSVARA) {
          out += cons;
        } else {
          out += cons + "a";
        }
      }
      continue;
    }

    if (Object.hasOwn(MATRAS, ch)) {
      out += MATRAS[ch];
      i += 1;
      continue;
    }

    out += ch;
    i += 1;
  }

  return out;
}

/**
 * Converts mixed Devanagari + English/digit UI text into clean Indian-English phonetic
 * speech for reliable offline playback on `en-IN` / `en` system voices.
 */
export function devanagariToIndianPhonetic(text, lang = "hi") {
  if (typeof text !== "string" || !text.trim()) return "";

  const rupeeWord = lang === "en" ? "rupees" : "rupaye";
  const normalized = text
    .replace(/\u20B9\s*/g, ` ${rupeeWord} `)
    .replace(/\u200D/g, "") // Strip ZWJ so Marathi/Hindi conjuncts parse cleanly
    .replace(/\u200C/g, "")
    .replace(/[\u0964\u0965]/g, ". ");

  return normalized
    .replace(/[\u0900-\u097F]+/g, (segment) => transliterateDevanagariWord(segment, lang))
    .replace(/\s+/g, " ")
    .trim();
}
