"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { PILLARS } from "@/lib/pillars";
import { useSession } from "@/hooks/useSession";
import ChatPanel from "../chat/ChatPanel";
import FloatingHayat from "./FloatingHayat";

export default function AppShell({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState("en");
  const [dockOpen, setDockOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [dockContext, setDockContext] = useState<string | undefined>(undefined);
  const { user, signOut } = useSession();

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  }, [lang]);

  useEffect(() => {
    const onOpen = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      setDockContext(detail?.context);
      setDockOpen(true);
    };
    window.addEventListener("noura:open", onOpen);
    return () => window.removeEventListener("noura:open", onOpen);
  }, []);

  const toggleLang = () => setLang((l) => (l === "en" ? "ar" : "en"));

  return (
    <div className="min-h-dvh bg-slate-50 text-slate-800">
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
          <button
            type="button"
            className="grid h-9 w-9 place-items-center rounded-lg text-lg ring-1 ring-slate-200 md:hidden"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Menu"
          >
            ☰
          </button>
          <Link href="/" className="flex items-center gap-2 font-bold">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-brand-500 to-fuchsia-500 text-white">
              ☯
            </span>
            <span className="hidden text-sm sm:block">TELsTP <span className="text-brand-500">Unity</span></span>
          </Link>

          <nav className="ml-auto hidden items-center gap-1 md:flex">
            {PILLARS.map((p) => (
              <Link
                key={p.slug}
                href={`/hubs#${p.slug}`}
                className="rounded-full px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100"
              >
                {p.emoji} {lang === "ar" ? p.arabic : p.name.split("—")[0].trim()}
              </Link>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-2 md:ml-2">
            <button
              type="button"
              onClick={toggleLang}
              className="rounded-full px-2.5 py-1 text-xs font-semibold text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50"
            >
              {lang === "en" ? "ع" : "EN"}
            </button>
            <button
              type="button"
              onClick={() => setDockOpen(true)}
              className="rounded-full bg-gradient-to-r from-brand-500 to-fuchsia-500 px-4 py-1.5 text-xs font-semibold text-white shadow"
            >
              🔮 Noura
            </button>
            {user && (
              <button
                type="button"
                onClick={signOut}
                className="rounded-full px-2.5 py-1 text-xs text-slate-400 hover:text-slate-600"
                title={user.email || undefined}
              >
                {user.email?.split("@")[0].slice(0, 10)} · exit
              </button>
            )}
          </div>
        </div>
      </header>

      {menuOpen && (
        <nav className="border-b border-slate-200 bg-white px-4 py-2 md:hidden">
          {PILLARS.map((p) => (
            <Link
              key={p.slug}
              href={`/hubs#${p.slug}`}
              onClick={() => setMenuOpen(false)}
              className="block py-2 text-sm text-slate-700"
            >
              {p.emoji} {p.name}
            </Link>
          ))}
        </nav>
      )}

      <main className="mx-auto max-w-6xl px-4 py-6 pb-24 md:pb-10">{children}</main>

      <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-6 border-t border-slate-200 bg-white/95 backdrop-blur md:hidden">
        {PILLARS.map((p) => (
          <Link
            key={p.slug}
            href={`/hubs#${p.slug}`}
            className="flex flex-col items-center gap-0.5 py-2 text-[9px] text-slate-500"
          >
            <span className="text-base">{p.emoji}</span>
            {lang === "ar" ? p.arabic : p.name.split("—")[0].trim()}
          </Link>
        ))}
        <button
          type="button"
          onClick={() => setDockOpen(true)}
          className="flex flex-col items-center gap-0.5 py-2 text-[9px] font-semibold text-brand-600"
        >
          <span className="text-base">🔮</span>Noura
        </button>
      </nav>

      <AnimatePresence>
        {dockOpen && (
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 260 }}
            className="fixed inset-x-0 bottom-0 top-16 z-50 mx-auto flex max-w-2xl flex-col overflow-hidden rounded-t-3xl border border-slate-200 bg-white shadow-2xl md:top-auto md:h-[560px] md:pb-0"
          >
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-2">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span className="text-brand-500">◉</span> live · unified session
              </div>
              <button
                type="button"
                onClick={() => setDockOpen(false)}
                className="rounded-full px-2 py-1 text-xs text-slate-400 hover:bg-slate-100"
                aria-label="Close Noura"
              >
                ✕
              </button>
            </div>
            <ChatPanel persona="noura" context={dockContext} />
          </motion.div>
        )}
      </AnimatePresence>

      <FloatingHayat />
    </div>
  );
}
