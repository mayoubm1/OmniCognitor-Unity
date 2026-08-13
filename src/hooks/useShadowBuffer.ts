"use client";

import { useCallback, useState } from "react";

export type ShadowToken = { text: string; final: boolean; lang: string };

export function useShadowBuffer() {
  const [tokens, setTokens] = useState<ShadowToken[]>([]);

  const push = useCallback((text: string, opts?: { final?: boolean; lang?: string }) => {
    if (!text) return;
    setTokens((prev) => {
      const next = [
        ...prev,
        { text, final: opts?.final ?? false, lang: opts?.lang ?? "en" }
      ];
      return next.slice(-40);
    });
  }, []);

  const clear = useCallback(() => setTokens([]), []);

  return { tokens, push, clear };
}
