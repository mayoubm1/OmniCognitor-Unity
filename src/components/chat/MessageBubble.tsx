"use client";

import { speak } from "@/lib/voice/synthesis";
import type { Message } from "@/lib/types";
import { PERSONAS } from "@/lib/ai/personas";

export default function MessageBubble({ message }: { message: Message }) {
  const isUser = message.kind === "user";
  const persona = PERSONAS[message.persona];
  const accent = isUser ? "#6366f1" : persona?.color || "#0ea5e9";

  return (
    <div className={`flex gap-2 ${isUser ? "flex-row-reverse" : ""} animate-fadeup`}>
      <div
        className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-base shadow"
        style={{ background: `${accent}18`, border: `1px solid ${accent}44` }}
        aria-hidden
      >
        {isUser ? "🧑" : persona?.emoji || "🤖"}
      </div>

      <div className={`max-w-[78%] ${isUser ? "items-end" : "items-start"} flex flex-col`}>
        <div
          className="rounded-2xl px-3 py-2 text-sm leading-relaxed shadow-sm"
          style={{
            background: isUser ? "#eef2ff" : "#ffffff",
            border: `1px solid ${isUser ? "#c7d2fe" : "#e2e8f0"}`,
            color: "#1e293b",
            direction: message.language === "ar" ? "rtl" : "ltr"
          }}
        >
          {message.body || <span className="animate-pulse text-slate-400">● ● ●</span>}
        </div>

        <div className="mt-1 flex items-center gap-2 text-[10px] text-slate-400">
          <span>{persona?.name || "Noura"}</span>
          <span>·</span>
          <span>{new Date(message.created_at).toLocaleTimeString()}</span>
          {!isUser && message.body && (
            <button
              type="button"
              onClick={() => speak(message.body, message.language)}
              aria-label="Replay response"
              className="text-xs text-slate-400 hover:text-brand-500"
            >
              🔊
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
