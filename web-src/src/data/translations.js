import en from "../../content/en/landing.json" with { type: "json" };
import hi from "../../content/hi/landing.json" with { type: "json" };
import mr from "../../content/mr/landing.json" with { type: "json" };

export const SUPPORTED_LANGUAGES = Object.freeze(["en", "hi", "mr"]);

const PACKS = Object.freeze({ en, hi, mr });

export function getCopy(lang) {
  return Object.hasOwn(PACKS, lang) ? PACKS[lang] : PACKS.en;
}
