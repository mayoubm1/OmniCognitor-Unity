"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { PILLAR_BY_SLUG } from "@/lib/pillars";
import { speak } from "@/lib/voice/synthesis";

type Mood = "idle" | "thinking" | "happy" | "listening";

const FACE_BY_MOOD: Record<Mood, string> = {
  idle: "🌱",
  thinking: "💭",
  happy: "🌼",
  listening: "👁️"
};

const GREETINGS_EN = [
  "I am Hayat — the living soul of this Unity. Where shall we thrive today?",
  "Hello, friend. The whole world becomes alive when we thrive.",
  "I sense you in the ecosystem. Let us explore the next breakthrough."
];

const GREETINGS_AR = [
  "أنا حياة — روح هذا الكيان الموحّد. أين نحيا اليوم؟",
  "مرحباً يا صديقي. عندما نزدهر، تزدهر الحياة كلها.",
  "أشعر بوجودك في النظام. لنستكشف الاكتشاف القادم معاً."
];

export default function FloatingHayat() {
  const [activePillar, setActivePillar] = useState<string | null>(null);
  const [mood, setMood] = useState<Mood>("idle");
  const [greeting, setGreeting] = useState<string | null>(null);
  const reduced = useReducedMotion();

  const px = useMotionValue(typeof window !== "undefined" ? window.innerWidth - 90 : 300);
  const py = useMotionValue(typeof window !== "undefined" ? window.innerHeight - 150 : 300);
  const sx = useSpring(px, { stiffness: 70, damping: 16, mass: 0.7 });
  const sy = useSpring(py, { stiffness: 70, damping: 16, mass: 0.7 });

  const moodRef = useRef(mood);
  moodRef.current = mood;

  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>("[data-pillar]"));
    if (!sections.length) return;
    const observer = new IntersectionObserver(
      (entries) => {
        let best: IntersectionObserverEntry | null = null;
        for (const entry of entries) {
          if (entry.isIntersecting && (!best || entry.intersectionRatio > best.intersectionRatio)) {
            best = entry;
          }
        }
        if (best) setActivePillar((best.target as HTMLElement).dataset.pillar || null);
      },
      { threshold: [0.2, 0.5, 0.8] }
    );
    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const el = activePillar
      ? (document.querySelector(`[data-pillar="${activePillar}"]`) as HTMLElement | null)
      : null;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    let tx = vw - 92;
    let ty = vh - 165;
    if (el) {
      const r = el.getBoundingClientRect();
      tx = Math.min(Math.max(r.left + 30, 8), vw - 92);
      ty = Math.min(Math.max(r.top + 30, 8), vh - 92);
    }
    px.set(tx);
    py.set(ty);
  }, [activePillar, px, py]);

  useEffect(() => {
    const onMood = (e: Event) => setMood(((e as CustomEvent).detail?.mood as Mood) || "idle");
    const onSpeak = (e: Event) => {
      const detail = (e as CustomEvent).detail || {};
      speak(detail.text, detail.lang || "en");
    };
    const onPulse = () => {
      setMood("happy");
      setTimeout(() => setMood(moodRef.current === "happy" ? "idle" : moodRef.current), 1400);
    };
    window.addEventListener("hayat:mood", onMood);
    window.addEventListener("hayat:speak", onSpeak);
    window.addEventListener("hayat:pulse", onPulse);
    return () => {
      window.removeEventListener("hayat:mood", onMood);
      window.removeEventListener("hayat:speak", onSpeak);
      window.removeEventListener("hayat:pulse", onPulse);
    };
  }, []);

  const handleClick = useCallback(() => {
    const isAr = document.documentElement.lang === "ar";
    const pool = isAr ? GREETINGS_AR : GREETINGS_EN;
    const text = pool[Math.floor(Math.random() * pool.length)];
    setGreeting(text);
    window.dispatchEvent(new CustomEvent("hayat:speak", { detail: { text, lang: isAr ? "ar" : "en" } }));
    setMood("happy");
    setTimeout(() => setMood("idle"), 3000);
    setTimeout(() => setGreeting(null), 8000);
  }, []);

  const orbClass =
    "relative grid h-16 w-16 place-items-center rounded-full bg-gradient-to-br from-amber-200 via-rose-300 to-fuchsia-500 text-3xl shadow-xl ring-4 ring-white/40 cursor-pointer";

  return (
    <motion.div
      className="fixed left-0 top-0 z-[9999] pointer-events-none"
      style={{ x: sx, y: sy }}
      aria-label="Hayat — the living companion"
      role="button"
      tabIndex={0}
      onClick={handleClick}
      onKeyDown={(e) => e.key === "Enter" && handleClick()}
    >
      <div className="pointer-events-auto">
        <motion.div
          className="absolute inset-0 rounded-full bg-amber-300/50"
          animate={reduced ? {} : { scale: [1, 1.5, 1], opacity: [0.5, 0.08, 0.5] }}
          transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className={orbClass}
          animate={reduced ? {} : { y: [0, -8, 0], rotate: [0, 3, -2, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        >
          {FACE_BY_MOOD[mood]}
        </motion.div>

        <AnimatePresence>
          {activePillar && PILLAR_BY_SLUG[activePillar] && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              className="absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-black/80 px-3 py-1 text-[11px] text-white shadow"
            >
              {PILLAR_BY_SLUG[activePillar].emoji} {PILLAR_BY_SLUG[activePillar].name}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {greeting && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="pointer-events-auto absolute left-16 top-0 max-w-[260px] rounded-2xl rounded-bl-sm bg-white/95 p-3 text-xs leading-relaxed text-slate-800 shadow-xl"
          >
            {greeting}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
