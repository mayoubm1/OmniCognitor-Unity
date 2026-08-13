"use client";

import Link from "next/link";
import type { Hub } from "@/lib/types";
import { PILLAR_BY_SLUG } from "@/lib/pillars";

const STATUS_STYLES: Record<Hub["status"], string> = {
  active: "bg-emerald-500/15 text-emerald-700",
  building: "bg-brand-500/15 text-brand-700",
  planned: "bg-slate-100 text-slate-500",
  maintenance: "bg-amber-500/15 text-amber-700"
};

export default function HubShell({ hub }: { hub: Hub }) {
  const pillar = PILLAR_BY_SLUG[hub.pillar];

  return (
    <div className="animate-fadeup">
      <nav className="mb-4 flex items-center gap-1 text-xs text-slate-400">
        <Link href="/" className="hover:text-slate-600">Unity</Link>
        <span>/</span>
        <Link href={`/hubs#${pillar.slug}`} className="hover:text-slate-600">
          {pillar.name}
        </Link>
        <span>/</span>
        <span className="font-semibold text-slate-700">{hub.name}</span>
      </nav>

      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-4xl">{pillar.emoji}</div>
            <h1 className="mt-2 text-2xl font-bold">{hub.name}</h1>
            <p className="mt-1 text-sm text-slate-500">{pillar.tagline}</p>
          </div>
          <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize ${STATUS_STYLES[hub.status]}`}>
            {hub.status}
          </span>
        </div>

        <div className="mt-6 rounded-2xl bg-slate-50 p-4 text-sm text-slate-600 ring-1 ring-slate-100">
          This hub is an integrated route of the {pillar.name} pillar — it shares the unified credential, the same
          Supabase backend, and the living mind of Noura. Its dedicated modules, data, and heartbeat feeds are
          connected through the OmniCognitor and the Quantum Research Engine M2-3M.
        </div>

        <button
          type="button"
          onClick={() =>
            window.dispatchEvent(
              new CustomEvent("noura:open", { detail: { context: `Guiding you through the ${hub.name} hub…` } })
            )
          }
          className="mt-4 w-full rounded-2xl bg-gradient-to-r from-brand-500 to-fuchsia-500 px-4 py-3 text-sm font-semibold text-white shadow-lg transition hover:brightness-110"
        >
          Open {hub.name} with Noura
        </button>
      </div>
    </div>
  );
}
