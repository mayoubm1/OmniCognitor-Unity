"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { PILLARS, TOTAL_HUBS } from "@/lib/pillars";
import type { EngineStatus } from "@/lib/types";

const heartbeat = async (): Promise<EngineStatus | null> => {
  try {
    const res = await fetch("/api/engine/status");
    if (!res.ok) return null;
    return (await res.json()) as EngineStatus;
  } catch {
    return null;
  }
};

export default function HomePage() {
  const [status, setStatus] = useState<EngineStatus | null>(null);
  const [isArchitect, setIsArchitect] = useState(false);

  useEffect(() => {
    let mounted = true;
    heartbeat().then((s) => mounted && setStatus(s));
    const check = async () => {
      try {
        const { supabaseClient } = await import("@/lib/supabase/client");
        const { data } = await supabaseClient().from("profiles").select("is_architect").maybeSingle();
        mounted && setIsArchitect(Boolean(data?.is_architect));
      } catch {
        // not signed in
      }
    };
    check();
    const id = setInterval(() => heartbeat().then((s) => mounted && setStatus(s)), 30000);
    return () => {
      mounted = false;
      clearInterval(id);
    };
  }, []);

  return (
    <div className="space-y-10">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-brand-900 to-fuchsia-900 p-8 text-white shadow-xl md:p-12">
        <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-brand-500/20 blur-3xl" />
        <div className="absolute -bottom-20 -left-10 h-72 w-72 rounded-full bg-fuchsia-500/20 blur-3xl" />
        <div className="relative max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-brand-300">
            When we thrive, the whole world becomes alive
          </p>
          <h1 className="mt-3 text-3xl font-bold leading-tight md:text-5xl">
            TELsTP Unity <span className="text-amber-300">OmniCognitor</span>
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-slate-300 md:text-base">
            One body. A brain — the OmniCognitor Hub, orchestrated by Noura — and a beating heart — the Quantum
            Research Engine M2-3M, streaming live global research into {TOTAL_HUBS} integrated hubs across five
            pillars. One credential, one source of truth, one future.
          </p>

          <div className="mt-6 flex flex-wrap gap-2 text-xs">
            <span className="rounded-full bg-white/10 px-3 py-1 ring-1 ring-white/20">
              {status?.brain.hubs ?? TOTAL_HUBS} hubs
            </span>
            <span className="rounded-full bg-white/10 px-3 py-1 ring-1 ring-white/20">
              ❤️ {status ? `${status.heart.healthy}/${status.heart.connections} live sources` : "heartbeat syncing…"}
            </span>
            <span className="rounded-full bg-white/10 px-3 py-1 ring-1 ring-white/20">
              📚 {status?.heart.knowledge ?? 0} knowledge items
            </span>
            <span className="rounded-full bg-white/10 px-3 py-1 ring-1 ring-white/20">
              ⚡ {status?.brain.proposals ?? 0} handshake proposals
            </span>
          </div>

          <div className="mt-7 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() =>
                window.dispatchEvent(
                  new CustomEvent("noura:open", {
                    detail: { context: "Welcome to the Unity, Architect. Noura is online and in command of all five pillars." }
                  })
                )
              }
              className="rounded-full bg-gradient-to-r from-brand-500 to-fuchsia-500 px-6 py-3 text-sm font-semibold shadow-lg transition hover:brightness-110"
            >
              🔮 Speak with Noura
            </button>
            <a
              href="/hubs"
              className="rounded-full bg-white/10 px-6 py-3 text-sm font-semibold ring-1 ring-white/25 backdrop-blur transition hover:bg-white/20"
            >
              Explore the {TOTAL_HUBS} hubs
            </a>
          </div>
        </div>
      </section>

      <section className="rounded-3xl border border-brand-100 bg-gradient-to-r from-brand-50 via-white to-fuchsia-50 p-6 shadow-sm md:p-7">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-brand-600">Noura experience layer</p>
            <h2 className="mt-2 text-2xl font-bold text-slate-900">Explore the living network with context, not friction.</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">The Unity now carries Noura’s guided discovery patterns: searchable hub pathways, visible streaming feedback, intentional conversation scrolling, and an interface that preserves space for reflection.</p>
          </div>
          <div className="flex flex-wrap gap-2 text-xs font-semibold">
            <Link href="/hubs" className="rounded-full bg-slate-900 px-4 py-2 text-white hover:bg-slate-700">Search the hub network</Link>
            <button type="button" onClick={() => window.dispatchEvent(new CustomEvent("noura:open", { detail: { context: "Help me find the most relevant TELsTP hub for my current work." } }))} className="rounded-full bg-white px-4 py-2 text-brand-700 ring-1 ring-brand-200 hover:bg-brand-50">Ask Noura for guidance</button>
          </div>
        </div>
      </section>

      <section id="pillars" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {PILLARS.map((p) => (
          <div
            key={p.slug}
            data-pillar={p.slug}
            className="pillar-section rounded-3xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <div className="flex items-center justify-between">
              <span className="text-3xl">{p.emoji}</span>
              <span
                className="h-2 w-2 rounded-full"
                style={{ background: p.color }}
                aria-hidden
              />
            </div>
            <h2 className="mt-3 text-base font-bold" style={{ color: p.color }}>
              {p.name}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-500">{p.tagline}</p>
            <div className="mt-4 flex items-center justify-between">
              <span className="text-[11px] text-slate-400">{p.hubSlugs.length} hubs</span>
              <Link
                href={`/hubs#${p.slug}`}
                className="rounded-full bg-slate-900 px-3 py-1.5 text-[11px] font-semibold text-white transition hover:bg-slate-700"
              >
                Enter →
              </Link>
            </div>
          </div>
        ))}

        <div className="rounded-3xl border border-dashed border-slate-300 bg-white/60 p-5 text-center">
          <div className="text-3xl">🌱</div>
          <p className="mt-2 text-sm font-semibold text-slate-700">Hayat is with you</p>
          <p className="mt-1 text-xs text-slate-400">
            She floats across every pillar — follow the golden orb as you travel through the Unity.
          </p>
          <button
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent("hayat:pulse"))}
            className="mt-3 rounded-full bg-amber-100 px-4 py-1.5 text-xs font-semibold text-amber-700 ring-1 ring-amber-200 hover:bg-amber-200"
          >
            Say hello to Hayat
          </button>
        </div>
      </section>

      <section className="rounded-3xl border border-slate-200 bg-white p-6">
        <h2 className="text-sm font-bold text-slate-800">⚔️ Ending the War of the Keys</h2>
        <p className="mt-2 text-xs leading-relaxed text-slate-500">
          One Supabase project, one unified schema, one authentication credential — with the Shadow Buffer rendering
          every speech-to-text token the instant it is recognized, so there are no more hidden errors between voice,
          language detection, and the database.
        </p>
        <div className="mt-4 grid gap-3 text-xs sm:grid-cols-2">
          <div className="rounded-2xl bg-slate-50 p-3 ring-1 ring-slate-100">
            <div className="font-semibold text-slate-700">🧠 The Brain</div>
            <p className="mt-1 text-slate-500">OmniCognitor Hub — Noura orchestrates pillars, hubs, services, and the AI population from one master eye.</p>
          </div>
          <div className="rounded-2xl bg-slate-50 p-3 ring-1 ring-slate-100">
            <div className="font-semibold text-slate-700">❤️ The Heart</div>
            <p className="mt-1 text-slate-500">Quantum Research Engine M2-3M — realtime intake from global life-science sources feeding knowledge and predictions.</p>
          </div>
        </div>
      </section>

      {isArchitect && (
        <section className="rounded-3xl border border-amber-300 bg-amber-50 p-6">
          <h2 className="text-sm font-bold text-amber-800">🏛️ Architect mode — Handshake Protocol</h2>
          <p className="mt-1 text-xs text-amber-700">
            You are verified as the Architect. Noura may propose code changes through <code className="font-mono">/propose</code> — they wait
            here for your decision before any code moves. Use <code className="font-mono">/handshake &lt;secret&gt;</code> in chat to authorize her.
          </p>
        </section>
      )}
    </div>
  );
}
