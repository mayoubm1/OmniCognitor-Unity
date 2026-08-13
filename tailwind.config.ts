import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eef7ff",
          100: "#d9ecff",
          500: "#0ea5e9",
          600: "#0284c7",
          900: "#0c4a6e"
        },
        heartbeat: "#ef4444",
        wisdom: "#f59e0b",
        life: "#14b8a6"
      },
      fontFamily: {
        arabic: ["Cairo", "Segoe UI", "Tahoma", "sans-serif"]
      },
      animation: {
        floaty: "floaty 6s ease-in-out infinite",
        breathe: "breathe 3.2s ease-in-out infinite",
        pulseglow: "pulseglow 2.4s ease-in-out infinite",
        fadeup: "fadeup .35s ease-out both"
      },
      keyframes: {
        floaty: {
          "0%,100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" }
        },
        breathe: {
          "0%,100%": { transform: "scale(1)", opacity: "0.55" },
          "50%": { transform: "scale(1.45)", opacity: "0.12" }
        },
        pulseglow: {
          "0%,100%": { boxShadow: "0 0 0 0 rgba(234,179,8,.45)" },
          "50%": { boxShadow: "0 0 0 14px rgba(234,179,8,0)" }
        },
        fadeup: {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" }
        }
      }
    }
  },
  plugins: []
};

export default config;
