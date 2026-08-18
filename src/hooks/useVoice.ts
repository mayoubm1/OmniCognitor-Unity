"use client";

import { useCallback, useRef, useState } from "react";
import { createRecognition, detectLanguage, type RecognitionHandle } from "@/lib/voice/recognition";

const AUTO_SEND_ON_FINAL = true;

export type UseVoiceResult = {
  supported: boolean;
  recording: boolean;
  interim: string;
  lang: string;
  levels: number[];
  error: string | null;
  start: () => void;
  stop: () => void;
};

export function useVoice(opts?: {
  onFinal?: (text: string, lang: string) => void;
  onInterim?: (text: string) => void;
}): UseVoiceResult {
  const [recording, setRecording] = useState(false);
  const [interim, setInterim] = useState("");
  const [lang, setLang] = useState("en");
  const [levels, setLevels] = useState<number[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handleRef = useRef<RecognitionHandle | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number>(0);
  const finalBufferRef = useRef("");

  const recognitionWindow = typeof window === "undefined"
    ? null
    : (window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown });
  const supported = Boolean(recognitionWindow?.SpeechRecognition || recognitionWindow?.webkitSpeechRecognition);

  const teardownAudio = useCallback(() => {
    cancelAnimationFrame(rafRef.current);
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    audioCtxRef.current?.close().catch(() => undefined);
    audioCtxRef.current = null;
    analyserRef.current = null;
  }, []);

  const startAnalyser = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    streamRef.current = stream;
    const ctx = new AudioContext();
    audioCtxRef.current = ctx;
    const source = ctx.createMediaStreamSource(stream);
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 64;
    source.connect(analyser);
    analyserRef.current = analyser;
    const data = new Uint8Array(analyser.frequencyBinCount);
    const draw = () => {
      analyser.getByteFrequencyData(data);
      const windowed: number[] = [];
      for (let i = 0; i < 24; i++) {
        const idx = Math.floor((i / 24) * data.length);
        windowed.push(data[idx] / 255);
      }
      setLevels([...windowed]);
      rafRef.current = requestAnimationFrame(draw);
    };
    draw();
  };

  const start = useCallback(async () => {
    if (!supported) {
      setError("Speech recognition is not supported in this browser.");
      return;
    }
    try {
      await startAnalyser();
    } catch {
      // Mic permission denied — still allow recognition-only if the browser supports it.
    }
    setError(null);
    setInterim("");
    finalBufferRef.current = "";

    const rec = createRecognition({
      onInterim: (text) => {
        setInterim(text);
        const detected = detectLanguage(text);
        if (detected !== lang) setLang(detected);
        opts?.onInterim?.(text);
      },
      onFinal: (text) => {
        const trimmed = text.trim();
        if (trimmed) {
          const detected = detectLanguage(trimmed);
          setLang(detected);
          if (AUTO_SEND_ON_FINAL) {
            opts?.onFinal?.(trimmed, detected);
          } else {
            finalBufferRef.current = trimmed;
          }
        }
        setInterim("");
        setLevels([]);
      },
      onEnd: () => {
        setRecording(false);
        teardownAudio();
      },
      onError: (err) => {
        if (err === "no-speech" || err === "aborted") return;
        setError(err);
        setRecording(false);
        teardownAudio();
      }
    });

    if (!rec) {
      setError("Speech recognition is not supported in this browser.");
      return;
    }
    handleRef.current = rec;
    setRecording(true);
    try {
      rec.start();
    } catch {
      setRecording(false);
    }
  }, [supported, lang, opts, teardownAudio]);

  const stop = useCallback(() => {
    handleRef.current?.stop();
    if (finalBufferRef.current && !AUTO_SEND_ON_FINAL) {
      opts?.onFinal?.(finalBufferRef.current, detectLanguage(finalBufferRef.current));
      finalBufferRef.current = "";
    }
  }, [opts]);

  return { supported, recording, interim, lang, levels, error, start, stop };
}
