"use client";

import { useEffect } from "react";
import { motion } from "framer-motion";

type VoiceControlsProps = {
  recording: boolean;
  supported: boolean;
  levels: number[];
  lang: string;
  interim: string;
  onToggle: () => void;
};

export default function VoiceControls({ recording, supported, levels, lang, interim, onToggle }: VoiceControlsProps) {
  useEffect(() => {
    if (!recording) return;
    const canvas = document.getElementById("waveform") as HTMLCanvasElement | null;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const draw = () => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      const barCount = levels.length || 24;
      const gap = 3;
      const bw = (w - gap * (barCount - 1)) / barCount;
      for (let i = 0; i < barCount; i++) {
        const v = levels[i] ?? 0.12;
        const bh = Math.max(4, v * h);
        const x = i * (bw + gap);
        const y = (h - bh) / 2;
        const grad = ctx.createLinearGradient(0, 0, 0, h);
        grad.addColorStop(0, "#22d3ee");
        grad.addColorStop(1, "#6366f1");
        ctx.fillStyle = grad;
        if (typeof ctx.roundRect === "function") {
          ctx.beginPath();
          ctx.roundRect(x, y, bw, bh, 2);
          ctx.fill();
        } else {
          ctx.fillRect(x, y, bw, bh);
        }
      }
    };
    draw();
    const id = setInterval(draw, 60);
    return () => clearInterval(id);
  }, [recording, levels]);

  return (
    <div className="flex items-center gap-2">
      {recording && (
        <span className="animate-pulse rounded-full bg-rose-500/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-rose-600">
          {lang === "ar" ? "يُستمع الآن · " : "listening · "} {lang}
        </span>
      )}
      <canvas id="waveform" width={120} height={28} className={recording ? "block" : "hidden"} aria-hidden />
      {interim && recording && (
        <span className="max-w-[160px] truncate text-xs italic text-slate-500" title={interim}>
          {interim}
        </span>
      )}
      <motion.button
        type="button"
        onClick={onToggle}
        whileTap={{ scale: 0.88 }}
        animate={recording ? { scale: [1, 1.12, 1] } : {}}
        transition={recording ? { duration: 0.8, repeat: Infinity } : {}}
        disabled={!supported}
        aria-label={recording ? "Stop listening" : "Speak to Noura"}
        className={`grid h-10 w-10 place-items-center rounded-full text-lg transition ${
          recording
            ? "bg-rose-500 text-white shadow-lg shadow-rose-500/40"
            : supported
              ? "bg-white text-slate-700 ring-1 ring-slate-300 hover:bg-slate-50"
              : "cursor-not-allowed bg-slate-100 text-slate-300"
        }`}
      >
        {recording ? "⏹" : "🎙️"}
      </motion.button>
    </div>
  );
}
