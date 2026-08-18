"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { PILLARS } from "@/lib/pillars";
import { hubsForPillar } from "@/lib/hubs";
import type { HubStatus } from "@/lib/types";

const STATUS_DOT: Record<HubStatus, string> = {
  active: "bg-emerald-500",
  building: "bg-brand-500",
  planned: "bg-slate-300",
  maintenance: "bg-amber-500"
};

const statusOptions: Array<{ value: "all" | HubStatus; label: string }> = [
  { value: "all", label: "All operational states" },
  { value: "active", label: "Active" },
  { value: "building", label: "Building" },
  { value: "planned", label: "Planned" },
  { value: "maintenance", label: "Maintenance" }
];

export default function HubsPage() {
  const [query, setQuery] = useState("");
  const [pillarFilter, setPillarFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState<"all" | HubStatus>("all");

  const filteredPillars = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase();
    return PILLARS
      .filter((pillar) => pillarFilter === "all" || pillar.slug === pillarFilter)
      .map((pillar) => ({
        pillar,
        hubs: hubsForPillar(pillar.slug).filter((hub) => {
          const matchesQuery = !normalized || [hub.name, hub.slug, pillar.name, pillar.arabic, pillar.tagline]
            .join(" ")
            .toLocaleLowerCase()
            .includes(normalized);
          return matchesQuery && (statusFilter === "all" || hub.status === statusFilter);
        })
      }))
      .filter(({ hubs }) => hubs.length > 0);
  }, [pillarFilter, query, statusFilter]);

  const visibleCount = filteredPillars.reduce((total, item) => total + item.hubs.length, 0);
  const totalCount = PILLARS.reduce((total, pillar) => total + pillar.hubSlugs.length, 0);
  const filtering = Boolean(query || pillarFilter !== "all" || statusFilter !== "all");
  const reset = () => { setQuery(""); setPillarFilter("all"); setStatusFilter("all"); };

  return (
    <div className="space-y-8">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-brand-600">Noura experience layer</p>
        <h1 className="mt-2 text-3xl font-bold text-slate-900">The {totalCount} integrated hubs</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-500">
          Search the TELsTP route network by hub name, slug, pillar, Arabic pillar name, or mission context. Every result remains an integrated route of one ecosystem.
        </p>
      </header>

      <section className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm" aria-label="Hub discovery controls">
        <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_auto_auto]">
          <label className="relative block">
            <span className="sr-only">Search TELsTP hubs</span>
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">⌕</span>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search hubs, slugs, pillars, or operational context…"
              className="w-full rounded-2xl border border-slate-200 py-3 pl-9 pr-3 text-sm text-slate-800 outline-none ring-brand-300 transition placeholder:text-slate-400 focus:ring-2"
            />
          </label>
          <label>
            <span className="sr-only">Filter by pillar</span>
            <select value={pillarFilter} onChange={(event) => setPillarFilter(event.target.value)} className="w-full rounded-2xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-700 outline-none ring-brand-300 focus:ring-2 lg:w-52">
              <option value="all">All pillars</option>
              {PILLARS.map((pillar) => <option key={pillar.slug} value={pillar.slug}>{pillar.name}</option>)}
            </select>
          </label>
          <label>
            <span className="sr-only">Filter by operational state</span>
            <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value as "all" | HubStatus)} className="w-full rounded-2xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-700 outline-none ring-brand-300 focus:ring-2 lg:w-52">
              {statusOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
            </select>
          </label>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500" aria-live="polite">
          <p><strong className="text-brand-700">{visibleCount}</strong> of {totalCount} hubs shown{filtering ? " · filtered discovery" : " · all pathways"}</p>
          {filtering && <button type="button" onClick={reset} className="font-semibold text-brand-600 underline decoration-brand-200 underline-offset-4 hover:text-brand-800">Reset filters</button>}
        </div>
      </section>

      {filteredPillars.map(({ pillar, hubs }) => (
        <section key={pillar.slug} data-pillar={pillar.slug} className="pillar-section">
          <div className="mb-3 flex items-center gap-3">
            <span className="text-2xl">{pillar.emoji}</span>
            <div>
              <h2 className="text-lg font-bold" style={{ color: pillar.color }}>{pillar.name}</h2>
              <p className="text-xs text-slate-400">{pillar.tagline}</p>
            </div>
            <span className="ml-auto text-xs font-medium text-slate-400">{hubs.length} shown</span>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {hubs.map((hub) => (
              <Link key={hub.slug} href={`/hub/${hub.slug}`} className="group rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-md">
                <div className="flex items-center gap-2"><span className={`h-2 w-2 rounded-full ${STATUS_DOT[hub.status]}`} aria-hidden /><span className="text-[10px] uppercase tracking-wide text-slate-400">{hub.status}</span></div>
                <div className="mt-2 text-sm font-semibold text-slate-800 group-hover:text-brand-600">{hub.name}</div>
                <div className="mt-1 font-mono text-[10px] text-slate-300">/{hub.slug}</div>
              </Link>
            ))}
          </div>
        </section>
      ))}

      {visibleCount === 0 && <section className="rounded-3xl border border-dashed border-slate-300 bg-slate-50 p-12 text-center"><div className="text-2xl">⌕</div><h2 className="mt-3 text-lg font-bold text-slate-800">No routes match these controls.</h2><p className="mx-auto mt-2 max-w-md text-sm text-slate-500">Try another hub name, a slug fragment, an Arabic pillar term, a different pillar, or another operational state.</p><button type="button" onClick={reset} className="mt-5 rounded-full bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-700">Clear all filters</button></section>}
    </div>
  );
}
