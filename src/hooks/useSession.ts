"use client";

import { useCallback, useEffect, useState } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { supabaseClient } from "@/lib/supabase/client";

export function useSession() {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    let sub: { unsubscribe: () => void } | undefined;
    try {
      const client = supabaseClient();
      client.auth.getSession().then(({ data }) => {
        if (!mounted) return;
        setSession(data.session);
        setUser(data.session?.user ?? null);
        setLoading(false);
      });
      sub = client.auth.onAuthStateChange((_event, s) => {
        setSession(s);
        setUser(s?.user ?? null);
        setLoading(false);
      }).data.subscription;
    } catch {
      setLoading(false);
    }
    return () => {
      mounted = false;
      sub?.unsubscribe();
    };
  }, []);

  const signOut = useCallback(async () => {
    try {
      await supabaseClient().auth.signOut();
    } catch {
      // no-op
    }
    setUser(null);
    setSession(null);
  }, []);

  return { user, session, loading, signOut };
}
