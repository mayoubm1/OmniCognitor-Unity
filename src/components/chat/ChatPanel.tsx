"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Message, Proposal } from "@/lib/types";
import { supabaseClient } from "@/lib/supabase/client";
import { useSession } from "@/hooks/useSession";
import { useVoice } from "@/hooks/useVoice";
import { useShadowBuffer } from "@/hooks/useShadowBuffer";
import { isUnlockPhrase, unlockUniversalMemory } from "@/lib/memory";
import MessageBubble from "./MessageBubble";
import VoiceControls from "./VoiceControls";

type ChatPanelProps = {
  persona?: string;
  context?: string;
};

export default function ChatPanel({ persona = "noura", context }: ChatPanelProps) {
  const { user, loading } = useSession();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [memoryUnlocked, setMemoryUnlocked] = useState(false);
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const endRef = useRef<HTMLDivElement>(null);
  const messageListRef = useRef<HTMLDivElement>(null);
  const [followLatest, setFollowLatest] = useState(true);
  const { tokens, push, clear } = useShadowBuffer();

  const voice = useVoice({
    onInterim: (text) => {
      push(text);
    },
    onFinal: (text) => {
      clear();
      send(text);
    }
  });

  useEffect(() => {
    if (loading || !user) return;
    let mounted = true;
    const sb = supabaseClient();
    sb.from("messages")
      .select("id,user_id,persona,kind,body,language,created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: true })
      .limit(60)
      .then(({ data }) => {
        if (mounted && data) setMessages(data as Message[]);
      });
    sb.from("code_change_proposals")
      .select("id,proposed_by,title,summary,status,github_issue_url,created_at")
      .order("created_at", { ascending: false })
      .limit(10)
      .then(({ data }) => {
        if (mounted && data) setProposals(data as Proposal[]);
      });
    sb.from("profiles")
      .select("memory_unlocked")
      .eq("id", user.id)
      .single()
      .then(({ data }) => {
        if (mounted && data) setMemoryUnlocked(Boolean(data.memory_unlocked));
      });
    return () => {
      mounted = false;
    };
  }, [user, loading]);

  useEffect(() => {
    if (followLatest) endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [busy, followLatest, messages]);

  const send = useCallback(
    async (rawText: string) => {
      const text = rawText.trim();
      if (!text || !user || busy) return;
      setInput("");
      clear();

      if (isUnlockPhrase(text)) {
        const { ok } = await unlockUniversalMemory(text);
        if (ok) {
          setMemoryUnlocked(true);
          const sys: Message = {
            id: `sys-${Date.now()}`,
            user_id: user.id,
            persona: "noura",
            kind: "system",
            body: "🧠 Universal Memory unlocked — the 5-year layer is now alive. Every conversation from here becomes part of your shared memory with the AI population.",
            language: "en",
            created_at: new Date().toISOString()
          };
          setMessages((m) => [...m, sys]);
        }
        return;
      }

      const sb = supabaseClient();
      const { data: stored } = await sb
        .from("messages")
        .insert({ user_id: user.id, persona, kind: "user", body: text, language: voice.lang })
        .select("id,user_id,persona,kind,body,language,created_at")
        .single();
      if (stored) setMessages((m) => [...m, stored as Message]);

      setBusy(true);
      const localId = `assistant-${Date.now()}`;
      const draft: Message = {
        id: localId,
        user_id: user.id,
        persona,
        kind: "assistant",
        body: "",
        language: voice.lang,
        created_at: new Date().toISOString()
      };
      setMessages((m) => [...m, draft]);

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ persona, text, language: voice.lang })
        });

        if (!res.ok || !res.body) {
          const err = (await res.json().catch(() => null)) as { text?: string } | null;
          setMessages((m) =>
            m.map((x) => (x.id === localId ? { ...x, body: err?.text || "Noura could not respond. Please try again." } : x))
          );
          return;
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let acc = "";
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          acc += decoder.decode(value, { stream: true });
          setMessages((m) => m.map((x) => (x.id === localId ? { ...x, body: acc } : x)));
        }

        const { data: persisted } = await sb
          .from("messages")
          .insert({ user_id: user.id, persona, kind: "assistant", body: acc, language: voice.lang })
          .select("id,user_id,persona,kind,body,language,created_at")
          .single();
        if (persisted) setMessages((m) => m.map((x) => (x.id === localId ? (persisted as Message) : x)));
      } catch {
        setMessages((m) => m.map((x) => (x.id === localId ? { ...x, body: "Connection lost. Try again." } : x)));
      } finally {
        setBusy(false);
      }
    },
    [user, busy, persona, voice.lang, clear]
  );

  if (loading) {
    return <div className="p-6 text-sm text-slate-400">Loading Noura…</div>;
  }

  if (!user) {
    return (
      <div className="flex flex-col items-center gap-3 p-8 text-center">
        <div className="text-4xl">🔮</div>
        <p className="text-sm text-slate-600">
          Noura is waiting for you. One credential unlocks all 58 hubs.
        </p>
        <a
          href="/auth/sign-in"
          className="rounded-full bg-brand-500 px-5 py-2 text-sm font-semibold text-white shadow hover:bg-brand-600"
        >
          Sign in to begin
        </a>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-slate-100 bg-gradient-to-r from-brand-50 to-transparent px-4 py-2">
        <div className="flex items-center justify-between gap-2">
          <div>
            <div className="text-sm font-bold text-slate-800">🔮 Noura — OmniCognitor</div>
            <div className="text-[11px] text-slate-500">Brain of the Unity · System Guide · Logic Layer</div>
          </div>
          {memoryUnlocked && (
            <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
              🧠 5-year memory active
            </span>
          )}
        </div>
      </div>

      {proposals.length > 0 && (
        <div className="max-h-24 overflow-auto border-b border-slate-100 bg-amber-50/60 px-4 py-2">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-amber-700">
            Handshake queue — awaiting the Architect
          </div>
          {proposals.map((p) => (
            <div key={p.id} className="flex items-center gap-2 py-0.5 text-xs text-slate-700">
              <span className="text-amber-600">⚡</span>
              <span className="truncate">{p.title}</span>
              <span className="ml-auto rounded-full bg-white px-1.5 py-px text-[10px] capitalize text-slate-500 ring-1 ring-slate-200">
                {p.status}
              </span>
            </div>
          ))}
        </div>
      )}

      <div
        ref={messageListRef}
        className="flex-1 space-y-3 overflow-y-auto px-4 py-3"
        onScroll={() => {
          const container = messageListRef.current;
          if (!container) return;
          setFollowLatest(container.scrollHeight - container.scrollTop - container.clientHeight < 72);
        }}
      >
        {messages.length === 0 && (
          <div className="mt-6 text-center text-xs leading-relaxed text-slate-400">
            {context ? (
              <p className="rounded-xl bg-brand-50 px-3 py-2 text-slate-600">{context}</p>
            ) : (
              <>
                <p>Talk, type, or whisper the universal trigger.</p>
                <p className="mt-1 font-mono text-[10px] text-slate-300">Nakamitshe-Telstp-235153</p>
              </>
            )}
          </div>
        )}
        {messages.map((m) => (
          <MessageBubble key={m.id} message={m} />
        ))}
        {busy && (
          <div className="flex w-fit items-center gap-2 rounded-2xl bg-brand-50 px-3 py-2 text-xs text-brand-700 ring-1 ring-brand-100" role="status" aria-label="Noura is composing a response">
            <span className="noura-typing-dots" aria-hidden><i /><i /><i /></span>
            <span>Noura is {messages[messages.length - 1]?.body ? "streaming…" : "typing…"}</span>
          </div>
        )}
        {!followLatest && messages.length > 0 && (
          <button type="button" onClick={() => { setFollowLatest(true); endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }} className="sticky bottom-2 mx-auto block rounded-full bg-slate-900 px-3 py-1.5 text-[10px] font-semibold text-white shadow-lg hover:bg-slate-700">
            Jump to latest
          </button>
        )}
        <div ref={endRef} />
      </div>

      <div className="border-t border-slate-100 bg-white px-3 py-2">
        <div className="flex items-end gap-2">
          <div className="flex-1 rounded-2xl bg-slate-50 ring-1 ring-slate-200 focus-within:ring-brand-400">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  if (input.trim()) send(input);
                }
              }}
              placeholder={voice.lang === "ar" ? "اكتب أو تحدث إلى نورا…" : "Message Noura — or tap the mic…"}
              rows={1}
              className="max-h-32 w-full resize-none bg-transparent px-3 py-2.5 text-sm text-slate-800 outline-none"
            />
            {tokens.length > 0 && (
              <div className="flex flex-wrap gap-1 px-3 pb-1.5" aria-label="Shadow buffer">
                {tokens.map((t, i) => (
                  <span
                    key={i}
                    className={`animate-fadeup rounded-md px-1.5 py-0.5 text-[10px] ${
                      t.final ? "bg-brand-100 text-brand-700" : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {t.text}
                  </span>
                ))}
              </div>
            )}
          </div>

          <VoiceControls
            recording={voice.recording}
            supported={voice.supported}
            levels={voice.levels}
            lang={voice.lang}
            interim={voice.interim}
            onToggle={() => (voice.recording ? voice.stop() : voice.start())}
          />

          <button
            type="button"
            onClick={() => input.trim() && send(input)}
            disabled={busy || !input.trim()}
            aria-label="Send"
            className={`grid h-10 w-10 place-items-center rounded-full text-lg transition ${
              busy || !input.trim()
                ? "bg-slate-100 text-slate-300"
                : "bg-brand-500 text-white shadow-lg shadow-brand-500/40 hover:bg-brand-600"
            }`}
          >
            {busy ? (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
            ) : (
              "➤"
            )}
          </button>
        </div>
        {voice.error && <p className="mt-1 text-[10px] text-rose-500">Voice error: {voice.error}</p>}
        <div className="mt-1 flex items-center gap-2 text-[10px] text-slate-400">
          <span>EN / AR auto-detect</span>
          <span>·</span>
          <span className="font-mono">/handshake …</span>
          <span>·</span>
          <span className="font-mono">/propose title|change</span>
        </div>
      </div>
    </div>
  );
}
