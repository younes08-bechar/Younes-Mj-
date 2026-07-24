"use client";

import { useEffect, useRef, useState } from "react";

// Minimal shape of the non-standard SpeechRecognition API we need.
type SpeechRecognitionLike = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};

type Props = {
  onTranscript: (text: string) => void;
  disabled?: boolean;
};

export function VoiceInputButton({ onTranscript, disabled }: Props) {
  const [supported, setSupported] = useState(false);
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  useEffect(() => {
    const w = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const Impl = w.SpeechRecognition ?? w.webkitSpeechRecognition;
    if (!Impl) return;

    const recognition = new Impl();
    recognition.lang = "ar-SA";
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript;
      if (transcript) onTranscript(transcript);
    };
    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);

    recognitionRef.current = recognition;
    setSupported(true);
    // onTranscript is intentionally excluded: recreating the recognizer on
    // every keystroke-driven re-render would cancel in-progress listening.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!supported) return null;

  function toggle() {
    if (!recognitionRef.current) return;
    if (listening) {
      recognitionRef.current.stop();
      setListening(false);
    } else {
      recognitionRef.current.start();
      setListening(true);
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={disabled}
      title={listening ? "جارٍ الاستماع... اضغط للإيقاف" : "التحدث بدل الكتابة"}
      className={`shrink-0 rounded-full border px-3 py-3 text-sm transition ${
        listening
          ? "animate-pulse border-rose-300 bg-rose-50 text-rose-600"
          : "border-slate-200 text-slate-500 hover:bg-slate-100"
      }`}
    >
      🎙️
    </button>
  );
}
