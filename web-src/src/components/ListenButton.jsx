import { useEffect, useState } from "react";
import { trackGa4Event } from "../utils/analytics.js";
import {
  isSpeechSupported,
  speakText,
  stopSpeaking,
  warmUpSpeechVoices,
} from "../utils/speechReader.js";
import { ListenWaveIcon, StopSquareIcon } from "./ExpressiveIcons.jsx";

/**
 * Accessible 1-tap Read-Aloud button (`Listen` / `सुनें` / `ऐका`).
 * Hydration-safe for pre-rendered SSR; pre-warms async voices; works offline across OSes.
 */
export function ListenButton({
  text,
  lang,
  copy,
  compact = false,
  routeKey = "home",
  allowCloudFallback = true,
}) {
  const [supported, setSupported] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const [ttsMode, setTtsMode] = useState("");

  useEffect(() => {
    setSupported(isSpeechSupported());
    warmUpSpeechVoices();
    return () => stopSpeaking();
  }, []);

  if (!supported || !text) return null;

  const cloudEndpoint = allowCloudFallback ? import.meta.env?.VITE_TTS_ENDPOINT || null : null;

  const handleToggle = (e) => {
    e.stopPropagation();
    if (speaking) {
      stopSpeaking();
      setSpeaking(false);
      return;
    }

    setUnavailable(false);
    setSpeaking(true);
    const started = speakText({
      text,
      lang,
      allowCloudFallback,
      cloudEndpoint,
      onModeSelected: (mode) => setTtsMode(mode),
      onEnd: () => setSpeaking(false),
      onUnavailable: () => {
        setSpeaking(false);
        setUnavailable(true);
      },
    });
    if (!started) {
      setSpeaking(false);
    } else {
      trackGa4Event("listen_audio_play", {
        language: lang,
        route_key: routeKey,
        action_name: compact ? "listen_compact" : "listen_section",
      });
    }
  };

  return (
    <span className="listen-btn-wrap no-print">
      <button
        type="button"
        className={`listen-btn ${speaking ? "is-speaking" : ""} ${compact ? "is-compact" : ""}`}
        onClick={handleToggle}
        aria-pressed={speaking}
        data-tts-mode={ttsMode || undefined}
        aria-label={speaking ? copy.common.stopListening : copy.common.listenBtn}
      >
        {speaking ? <StopSquareIcon size={18} /> : <ListenWaveIcon size={18} />}
        <span>{speaking ? copy.common.stopListening : copy.common.listenBtn}</span>
      </button>
      {unavailable && <small className="listen-unavailable">{copy.common.voiceUnavailable}</small>}
    </span>
  );
}
