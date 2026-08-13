"use client";

import Link from "next/link";
import { PILLARS } from "@/lib/pillars";
import { hubsForPillar } from "@/lib/hubs";

const STATUS_DOT: Record<string, string> = {
  active: "bg-emerald-500",
  building: "bg-brand-500",
  planned: "bg-slate-300",
  maintenance: "bg-amber-500"
};

export default function HubsPage() {
  return (
    <div className="space-y-10">
      <header>
        <h1 className="text-2xl font-bold">The {PILLARS.reduce((n, p) => n + p.hubSlugs.length, 0)} Hubs</h1>
        <p className="mt-1 text-sm text-slate-500">
          Integrated routes of one ecosystem — not separate sites. Each shares the unified credential, the same
          Supabase backbone, and the living mind of Noura.
        </p>
      </header>

      {PILLARS.map((p) => (
        <section key={p.slug} data-pillar={p.slug} className="pillar-section">
          <div className="mb-3 flex items-center gap-3">
            <span className="text-2xl">{p.emoji}</span>
            <div>
              <h2 className="text-lg font-bold" style={{ color: p.color }}>
                {p.name}
              </h2>
              <p className="text-xs text-slate-400">{p.tagline}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {hubsForPillar(p.slug).map((hub) => (
              <Link
                key={hub.slug}
                href={`/hub/${hub.slug}`}
                className="group rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-md"
              >
                <div className="flex items-center gap-2">
                  <span className={`h-2 w-2 rounded-full ${STATUS_DOT[hub.status]}`} aria-hidden />
                  <span className="text-[10px] uppercase tracking-wide text-slate-400">{hub.status}</span>
                </div>
                <div className="mt-2 text-sm font-semibold text-slate-800 group-hover:text-brand-600">
                  {hub.name}
                </div>
                <div className="mt-1 font-mono text-[10px] text-slate-300">/{hub.slug}</div>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
