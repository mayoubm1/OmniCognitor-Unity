"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseClient } from "@/lib/supabase/client";

export default function SignInPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const run = async (fn: () => Promise<{ error: { message: string } | null }>, success: string) => {
    setBusy(true);
    setMsg(null);
    const { error } = await fn();
    setBusy(false);
    if (error) setMsg(error.message);
    else {
      setMsg(success);
      router.push("/");
    }
  };

  return (
    <div className="mx-auto max-w-md">
      <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="text-center">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-brand-500 to-fuchsia-500 text-2xl text-white">
            ☯
          </div>
          <h1 className="mt-4 text-xl font-bold">One credential. The whole Unity.</h1>
          <p className="mt-1 text-xs text-slate-500">
            Sign in once — access all 5 pillars, 58 hubs, Noura, and Hayat.
          </p>
        </div>

        <div className="mt-6 space-y-3">
          <input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            type="email"
            placeholder="you@example.com"
            className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-brand-400"
          />
          <input
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            type="password"
            placeholder="Password"
            className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-brand-400"
          />
          <button
            type="button"
            disabled={busy}
            onClick={() =>
              run(async () => supabaseClient().auth.signInWithPassword({ email, password }), "Signed in.")
            }
            className="w-full rounded-2xl bg-brand-500 py-2.5 text-sm font-semibold text-white shadow hover:bg-brand-600 disabled:opacity-50"
          >
            Sign in
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() =>
              run(async () => supabaseClient().auth.signUp({ email, password }), "Account created — check your email to confirm.")
            }
            className="w-full rounded-2xl bg-slate-900 py-2.5 text-sm font-semibold text-white hover:bg-slate-700 disabled:opacity-50"
          >
            Create account
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              const { error } = await supabaseClient().auth.signInWithOtp({ email });
              setBusy(false);
              setMsg(error ? error.message : "Magic link sent — check your inbox.");
            }}
            className="w-full text-xs text-slate-500 underline-offset-2 hover:text-brand-500 hover:underline"
          >
            Email me a magic link
          </button>
        </div>

        {msg && <p className="mt-4 rounded-2xl bg-slate-50 px-3 py-2 text-center text-xs text-slate-600">{msg}</p>}
      </div>
    </div>
  );
}
