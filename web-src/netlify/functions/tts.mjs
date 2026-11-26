/**
 * Optional Netlify Function (v2 Web Request/Response API):
 * Google Cloud Text-to-Speech Neural2 enhancement for online devices lacking local
 * Hindi/Marathi OS packs. Used ONLY for non-PII static educational copy when
 * GOOGLE_TTS_API_KEY is configured in Netlify Functions environment variables.
 */

const GOOGLE_TTS_ENDPOINT = "https://texttospeech.googleapis.com/v1/text:synthesize";
const VOICE_MAP = {
  "hi-IN": { languageCode: "hi-IN", name: "hi-IN-Neural2-A", ssmlGender: "FEMALE" },
  "mr-IN": { languageCode: "mr-IN", name: "mr-IN-Standard-A", ssmlGender: "FEMALE" },
  "en-IN": { languageCode: "en-IN", name: "en-IN-Neural2-A", ssmlGender: "FEMALE" },
};

function readApiKey() {
  if (typeof globalThis.Netlify !== "undefined" && globalThis.Netlify?.env?.get) {
    return globalThis.Netlify.env.get("GOOGLE_TTS_API_KEY");
  }
  return typeof process !== "undefined" ? process.env?.GOOGLE_TTS_API_KEY : "";
}

export default async function handler(req) {
  if (req.method !== "POST") {
    return new Response("Method Not Allowed", { status: 405 });
  }

  const apiKey = readApiKey();
  if (!apiKey) {
    return new Response(JSON.stringify({ error: "Cloud TTS not configured" }), {
      status: 503,
      headers: { "Content-Type": "application/json" },
    });
  }

  try {
    const body = await req.json();
    const rawText = typeof body?.text === "string" ? body.text.trim() : "";
    const langCode = typeof body?.languageCode === "string" ? body.languageCode.trim() : "hi-IN";
    if (!rawText || !Object.hasOwn(VOICE_MAP, langCode)) {
      return new Response(JSON.stringify({ error: "Invalid request payload" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    const safeText = rawText.slice(0, 500);
    const ttsRes = await fetch(`${GOOGLE_TTS_ENDPOINT}?key=${encodeURIComponent(apiKey)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        input: { text: safeText },
        voice: VOICE_MAP[langCode],
        audioConfig: { audioEncoding: "MP3", speakingRate: 0.94 },
      }),
    });

    if (!ttsRes.ok) {
      return new Response(JSON.stringify({ error: "Upstream TTS unavailable" }), {
        status: 502,
        headers: { "Content-Type": "application/json" },
      });
    }

    const payload = await ttsRes.json();
    return new Response(JSON.stringify({ audioContent: payload.audioContent }), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "public, max-age=86400",
      },
    });
  } catch {
    return new Response(JSON.stringify({ error: "Malformed request" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }
}
