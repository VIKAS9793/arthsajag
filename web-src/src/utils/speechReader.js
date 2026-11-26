/**
 * Module: speechReader.js
 * Purpose: Offline-first, cross-platform Web Speech & optional Cloud Neural TTS helper
 *          for English (`en-IN`), Hindi (`hi-IN`), and Marathi (`mr-IN`).
 * Architecture (Offline-First, Internet Enhances Rather Than Restricts):
 *   Tier 1: Local on-device OS Web Speech (`hi-IN` / `mr-IN` / `en-IN`, `localService === true`).
 *   Tier 2: Online browser cloud Web Speech (`Google हिन्दी`, `Microsoft Swara/Aarohi`) with
 *           `1500ms` `onstart` stall watchdog and sentence chunking for Chromium's 15s cutoff bug.
 *   Tier 3: Optional configured serverless Google Cloud Neural TTS (`VITE_TTS_ENDPOINT`), strictly
 *           when online + configured + static non-PII copy (`allowCloudFallback === true`).
 *   Tier 4: Universal zero-network fallback converting Devanagari (`hi`/`mr`) via
 *           `devanagariToIndianPhonetic()` for `en-IN` / `en` offline OS voices (e.g., Windows
 *           OneCore Ravi/Heera, Firefox Desktop, Linux) so Hindi/Marathi stays audible everywhere.
 */

import { devanagariToIndianPhonetic, hasDevanagari } from "./devanagariPhonetic.js";

const LOCALE_MAP = Object.freeze({
  en: "en-IN",
  hi: "hi-IN",
  mr: "mr-IN",
});

const VOICE_NAME_HINTS = Object.freeze({
  mr: ["marathi", "मराठी", "aarohi", "manohar"],
  hi: ["hindi", "हिन्दी", "हिंदी", "swara", "madhur", "kalpana", "hemant", "lekha", "neerja"],
  enIn: ["india", "ravi", "heera", "rishi", "veena", "isha"],
});

const STALL_TIMEOUT_MS = 1600;
const CANCEL_SETTLE_DELAY_MS = 85;
const MAX_CHUNK_CHARS = 140;

let activeSessionId = 0;
let activeResetHandler = null;
let activeTimerId = null;
let activeWatchdogId = null;
let activeUtteranceRef = null;
let activeAudioEl = null;
let cachedVoices = [];
let voicesWarmupBound = false;

export function resolveSpeechLocale(lang) {
  return Object.hasOwn(LOCALE_MAP, lang) ? LOCALE_MAP[lang] : "en-IN";
}

export function normalizeVoiceLang(langTag) {
  return String(langTag || "")
    .trim()
    .replace(/_/g, "-")
    .toLowerCase();
}

function voiceMatchesHint(voice, hints) {
  const name = String(voice?.name || "").toLowerCase();
  return hints.some((hint) => name.includes(hint));
}

/**
 * Selects the best matching native voice for the requested language (`en`/`hi`/`mr`),
 * normalizing underscore tags (`hi_IN`), preferring local offline voices when offline,
 * and cross-falling back `mr <-> hi` for Devanagari before returning null.
 */
export function selectMatchingVoice(voices, lang, { isOnline = true } = {}) {
  if (!Array.isArray(voices) || voices.length === 0) return null;

  const pool = isOnline
    ? voices
    : voices.filter((v) => v?.localService !== false);
  if (pool.length === 0) return null;

  const rankFind = (predicate) => {
    const matches = pool.filter(predicate);
    if (matches.length === 0) return null;
    // Prefer local offline-capable voices first unless an exact remote neural voice is needed
    const localMatch = matches.find((v) => v?.localService === true);
    if (!isOnline || localMatch) return localMatch || matches[0];
    return matches[0];
  };

  const target = resolveSpeechLocale(lang).toLowerCase();
  const base = target.split("-")[0];

  const exact = rankFind((v) => normalizeVoiceLang(v?.lang) === target);
  if (exact) return exact;

  const prefix = rankFind((v) => normalizeVoiceLang(v?.lang).startsWith(base));
  if (prefix) return prefix;

  if (lang === "mr") {
    return (
      rankFind((v) => voiceMatchesHint(v, VOICE_NAME_HINTS.mr)) ||
      rankFind((v) => normalizeVoiceLang(v?.lang) === "hi-in") ||
      rankFind((v) => normalizeVoiceLang(v?.lang).startsWith("hi")) ||
      rankFind((v) => voiceMatchesHint(v, VOICE_NAME_HINTS.hi)) ||
      null
    );
  }

  if (lang === "hi") {
    return (
      rankFind((v) => voiceMatchesHint(v, VOICE_NAME_HINTS.hi)) ||
      rankFind((v) => normalizeVoiceLang(v?.lang) === "mr-in") ||
      rankFind((v) => normalizeVoiceLang(v?.lang).startsWith("mr")) ||
      rankFind((v) => voiceMatchesHint(v, VOICE_NAME_HINTS.mr)) ||
      null
    );
  }

  return (
    rankFind((v) => normalizeVoiceLang(v?.lang).startsWith("en-in")) ||
    rankFind((v) => voiceMatchesHint(v, VOICE_NAME_HINTS.enIn)) ||
    null
  );
}

/**
 * Finds the best Indian-English or generic English offline voice for universal
 * Devanagari phonetic fallback when zero `hi`/`mr` voices exist on the machine.
 */
export function selectPhoneticFallbackVoice(voices, { isOnline = true } = {}) {
  if (!Array.isArray(voices) || voices.length === 0) return null;
  const localPool = voices.filter((v) => v?.localService === true);
  const pool = localPool.length > 0 ? localPool : isOnline ? voices : [];

  return (
    pool.find((v) => normalizeVoiceLang(v?.lang) === "en-in") ||
    pool.find((v) => voiceMatchesHint(v, VOICE_NAME_HINTS.enIn)) ||
    pool.find((v) => normalizeVoiceLang(v?.lang).startsWith("en-gb")) ||
    pool.find((v) => normalizeVoiceLang(v?.lang).startsWith("en")) ||
    pool[0] ||
    null
  );
}

/**
 * Splits long Hindi/Marathi/English prose at Devanagari danda (`।` / `॥`) and punctuation
 * boundaries into <=140-character chunks to prevent Chrome's 15-second cutoff freeze.
 */
export function splitSpeechChunks(text, maxChars = MAX_CHUNK_CHARS) {
  if (typeof text !== "string") return [];
  const cleaned = text.replace(/\s+/g, " ").trim();
  if (!cleaned) return [];
  if (cleaned.length <= maxChars) return [cleaned];

  // Split after Devanagari sentence markers (। ॥) or sentence punctuation followed by space
  const sentences = cleaned.split(/(?<=[\u0964\u0965?!:\n])\s+|(?<=[.;])\s+(?=[A-Z\u0900-\u097F])/);
  const chunks = [];
  let buffer = "";

  const pushWrapped = (piece) => {
    let rest = piece.trim();
    while (rest.length > maxChars) {
      let cut = rest.lastIndexOf(" ", maxChars);
      if (cut < Math.floor(maxChars * 0.4)) cut = maxChars;
      chunks.push(rest.slice(0, cut).trim());
      rest = rest.slice(cut).trim();
    }
    if (rest) chunks.push(rest);
  };

  for (const sentence of sentences) {
    const part = sentence.trim();
    if (!part) continue;
    if (!buffer) {
      if (part.length <= maxChars) buffer = part;
      else pushWrapped(part);
    } else if (buffer.length + 1 + part.length <= maxChars) {
      buffer = `${buffer} ${part}`;
    } else {
      chunks.push(buffer);
      if (part.length <= maxChars) buffer = part;
      else {
        buffer = "";
        pushWrapped(part);
      }
    }
  }
  if (buffer) chunks.push(buffer);

  return chunks;
}

export function isSpeechSupported() {
  return (
    typeof window !== "undefined" &&
    (("speechSynthesis" in window && typeof window.SpeechSynthesisUtterance === "function") ||
      typeof window.Audio === "function")
  );
}

function isBrowserOnline() {
  return typeof navigator === "undefined" || navigator.onLine !== false;
}

/**
 * Pre-warms browser voices asynchronously so Chrome/Edge/Safari/Android WebView expose
 * `getVoices()` immediately when the user clicks Listen.
 */
export function warmUpSpeechVoices() {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return [];
  try {
    const synth = window.speechSynthesis;
    const current = synth.getVoices();
    if (Array.isArray(current) && current.length > 0) {
      cachedVoices = current;
    }
    if (!voicesWarmupBound && typeof synth.addEventListener === "function") {
      voicesWarmupBound = true;
      synth.addEventListener("voiceschanged", () => {
        const updated = synth.getVoices();
        if (Array.isArray(updated) && updated.length > 0) {
          cachedVoices = updated;
        }
      });
    }
    return cachedVoices.length > 0 ? cachedVoices : current || [];
  } catch {
    return [];
  }
}

function clearTimers() {
  if (activeTimerId !== null) {
    clearTimeout(activeTimerId);
    activeTimerId = null;
  }
  if (activeWatchdogId !== null) {
    clearTimeout(activeWatchdogId);
    activeWatchdogId = null;
  }
}

function clearActiveReset() {
  clearTimers();
  activeUtteranceRef = null;
  if (activeAudioEl) {
    try {
      activeAudioEl.pause();
      activeAudioEl.src = "";
    } catch {
      // Ignore audio cleanup issues
    }
    activeAudioEl = null;
  }
  if (activeResetHandler) {
    const resetFn = activeResetHandler;
    activeResetHandler = null;
    resetFn();
  }
}

export function stopSpeaking() {
  activeSessionId += 1;
  clearActiveReset();
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    try {
      const synth = window.speechSynthesis;
      if (synth.speaking || synth.pending) {
        synth.cancel();
      }
    } catch {
      // Ignore browser synthesis cancel edge errors
    }
  }
}

async function tryConfiguredCloudTts({ text, lang, endpoint, sessionId, onEnd }) {
  if (!endpoint || !isBrowserOnline() || typeof window.Audio !== "function") return false;
  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: text.slice(0, 500), languageCode: resolveSpeechLocale(lang) }),
    });
    if (!res.ok || sessionId !== activeSessionId) return false;
    const data = await res.json();
    if (!data?.audioContent || sessionId !== activeSessionId) return false;

    const audio = new window.Audio(`data:audio/mp3;base64,${data.audioContent}`);
    activeAudioEl = audio;
    audio.onended = () => {
      if (sessionId !== activeSessionId) return;
      activeAudioEl = null;
      activeResetHandler = null;
      if (onEnd) onEnd();
    };
    audio.onerror = () => {
      if (sessionId !== activeSessionId) return;
      activeAudioEl = null;
    };
    await audio.play();
    return true;
  } catch {
    return false;
  }
}

/**
 * Speaks provided UI text with Chromium race-condition protection, Devanagari chunking,
 * stall watchdog, offline phonetic fallback (`en-IN`), and optional online Neural TTS.
 */
export function speakText({
  text,
  lang,
  onEnd,
  onUnavailable,
  onModeSelected,
  allowCloudFallback = false,
  cloudEndpoint = null,
}) {
  clearActiveReset();
  activeSessionId += 1;
  const sessionId = activeSessionId;

  if (!isSpeechSupported() || typeof text !== "string" || !text.trim()) {
    if (onUnavailable) onUnavailable("unsupported");
    return false;
  }

  const trimmed = text.trim();
  const hasSynth =
    typeof window !== "undefined" &&
    "speechSynthesis" in window &&
    typeof window.SpeechSynthesisUtterance === "function";

  const finish = () => {
    if (sessionId !== activeSessionId) return;
    clearTimers();
    activeUtteranceRef = null;
    if (activeResetHandler === finish) {
      activeResetHandler = null;
    }
    if (onEnd) onEnd();
  };
  activeResetHandler = finish;

  const failOut = (reason = "unavailable") => {
    if (sessionId !== activeSessionId) return;
    clearTimers();
    activeUtteranceRef = null;
    activeResetHandler = null;
    if (onUnavailable) onUnavailable(reason);
  };

  if (!hasSynth) {
    if (allowCloudFallback && cloudEndpoint) {
      if (onModeSelected) onModeSelected("cloud-neural");
      tryConfiguredCloudTts({ text: trimmed, lang, endpoint: cloudEndpoint, sessionId, onEnd }).then((ok) => {
        if (!ok) failOut("no_synth");
      });
      return true;
    }
    failOut("no_synth");
    return false;
  }

  const synth = window.speechSynthesis;
  const wasActive = Boolean(synth.speaking || synth.pending);
  if (wasActive) {
    try {
      synth.cancel();
    } catch {
      // Ignore cancel errors
    }
  }
  if (synth.paused) {
    try {
      synth.resume();
    } catch {
      // Ignore resume errors
    }
  }

  const isOnline = isBrowserOnline();
  const liveVoices = warmUpSpeechVoices();
  const voices = liveVoices.length > 0 ? liveVoices : cachedVoices;
  const nativeVoice = selectMatchingVoice(voices, lang, { isOnline });
  const needsPhoneticFallback =
    (lang === "hi" || lang === "mr") &&
    hasDevanagari(trimmed) &&
    voices.length > 0 &&
    !nativeVoice;

  const phoneticVoice = needsPhoneticFallback
    ? selectPhoneticFallbackVoice(voices, { isOnline })
    : null;

  const startChunkSequence = ({ speechText, voiceObj, localeTag, rate, allowPhoneticRetry }) => {
    const chunks = splitSpeechChunks(speechText, MAX_CHUNK_CHARS);
    if (chunks.length === 0) {
      finish();
      return;
    }

    let chunkIndex = 0;

    const triggerPhoneticOrFail = (reason, attemptedVoice) => {
      if (sessionId !== activeSessionId) return;
      const freshVoices = warmUpSpeechVoices();
      const latestPool = freshVoices.length > 0 ? freshVoices : voices;

      // Retry native regional voice once if async voiceschanged loaded a new native voice
      if (allowPhoneticRetry) {
        const refreshedNative = selectMatchingVoice(latestPool, lang, { isOnline });
        if (refreshedNative && refreshedNative.name !== attemptedVoice?.name) {
          try {
            if (synth.speaking || synth.pending) synth.cancel();
          } catch {
            // Ignore cancel errors
          }
          activeTimerId = setTimeout(() => {
            if (sessionId !== activeSessionId) return;
            startChunkSequence({
              speechText: trimmed,
              voiceObj: refreshedNative,
              localeTag: refreshedNative.lang,
              rate: 0.92,
              allowPhoneticRetry: false,
            });
          }, CANCEL_SETTLE_DELAY_MS);
          return;
        }
      }

      if (allowPhoneticRetry && (lang === "hi" || lang === "mr") && hasDevanagari(trimmed)) {
        const retryVoice = selectPhoneticFallbackVoice(latestPool, { isOnline });
        const phoneticText = devanagariToIndianPhonetic(trimmed, lang);
        if (phoneticText) {
          if (onModeSelected) onModeSelected("phonetic-offline");
          try {
            if (synth.speaking || synth.pending) synth.cancel();
          } catch {
            // Ignore cancel errors
          }
          activeTimerId = setTimeout(() => {
            if (sessionId !== activeSessionId) return;
            startChunkSequence({
              speechText: phoneticText,
              voiceObj: retryVoice,
              localeTag: retryVoice?.lang || "en-IN",
              rate: 0.88,
              allowPhoneticRetry: false,
            });
          }, CANCEL_SETTLE_DELAY_MS);
          return;
        }
      }

      if (allowCloudFallback && cloudEndpoint && isOnline) {
        tryConfiguredCloudTts({ text: trimmed, lang, endpoint: cloudEndpoint, sessionId, onEnd }).then((ok) => {
          if (ok && onModeSelected) onModeSelected("cloud-neural");
          if (!ok) failOut(reason);
        });
        return;
      }

      failOut(reason);
    };

    const speakNextChunk = () => {
      if (sessionId !== activeSessionId) return;
      if (chunkIndex >= chunks.length) {
        finish();
        return;
      }

      const chunk = chunks[chunkIndex];
      const utterance = new window.SpeechSynthesisUtterance(chunk);
      activeUtteranceRef = utterance; // Prevent V8 GC dropping utterance mid-playback

      if (voiceObj) {
        utterance.voice = voiceObj;
        utterance.lang = voiceObj.lang;
      } else {
        utterance.lang = localeTag;
      }
      utterance.rate = rate;

      let chunkStarted = false;
      clearTimers();
      activeWatchdogId = setTimeout(() => {
        if (sessionId !== activeSessionId || chunkStarted) return;
        // Online/OS voice stalled silently without firing onstart -> fail over cleanly offline
        triggerPhoneticOrFail("timeout_stalled", voiceObj);
      }, STALL_TIMEOUT_MS);

      utterance.onstart = () => {
        if (sessionId !== activeSessionId) return;
        chunkStarted = true;
        if (activeWatchdogId !== null) {
          clearTimeout(activeWatchdogId);
          activeWatchdogId = null;
        }
      };

      utterance.onend = () => {
        if (sessionId !== activeSessionId) return;
        if (activeWatchdogId !== null) {
          clearTimeout(activeWatchdogId);
          activeWatchdogId = null;
        }
        chunkIndex += 1;
        speakNextChunk();
      };

      utterance.onerror = (evt) => {
        if (sessionId !== activeSessionId) return;
        if (activeWatchdogId !== null) {
          clearTimeout(activeWatchdogId);
          activeWatchdogId = null;
        }
        const errCode = evt?.error || "synthesis_error";
        if (errCode === "canceled" || errCode === "interrupted") {
          finish();
          return;
        }
        triggerPhoneticOrFail(errCode, voiceObj);
      };

      if (synth.paused) {
        try {
          synth.resume();
        } catch {
          // Ignore resume errors
        }
      }
      synth.speak(utterance);
    };

    speakNextChunk();
  };

  const launch = () => {
    if (sessionId !== activeSessionId) return;
    if (needsPhoneticFallback) {
      if (allowCloudFallback && cloudEndpoint && isOnline) {
        tryConfiguredCloudTts({ text: trimmed, lang, endpoint: cloudEndpoint, sessionId, onEnd }).then((ok) => {
          if (sessionId !== activeSessionId) return;
          if (ok) {
            if (onModeSelected) onModeSelected("cloud-neural");
            return;
          }
          if (onModeSelected) onModeSelected("phonetic-offline");
          const phoneticText = devanagariToIndianPhonetic(trimmed, lang);
          startChunkSequence({
            speechText: phoneticText || trimmed,
            voiceObj: phoneticVoice,
            localeTag: phoneticVoice?.lang || "en-IN",
            rate: 0.88,
            allowPhoneticRetry: false,
          });
        });
        return;
      }

      if (onModeSelected) onModeSelected("phonetic-offline");
      const phoneticText = devanagariToIndianPhonetic(trimmed, lang);
      startChunkSequence({
        speechText: phoneticText || trimmed,
        voiceObj: phoneticVoice,
        localeTag: phoneticVoice?.lang || "en-IN",
        rate: 0.88,
        allowPhoneticRetry: false,
      });
      return;
    }

    if (onModeSelected) {
      onModeSelected(nativeVoice?.localService === false ? "native-cloud" : "native-local");
    }
    startChunkSequence({
      speechText: trimmed,
      voiceObj: nativeVoice,
      localeTag: nativeVoice?.lang || resolveSpeechLocale(lang),
      rate: 0.92,
      allowPhoneticRetry: true,
    });
  };

  try {
    if (wasActive) {
      // Allow Chromium audio queue to drain after cancel() before queueing next speech
      activeTimerId = setTimeout(launch, CANCEL_SETTLE_DELAY_MS);
    } else {
      // Synchronous call preserves user-activation gesture lock on iOS Safari & mobile Chrome
      launch();
    }
    return true;
  } catch {
    failOut("speak_exception");
    return false;
  }
}
