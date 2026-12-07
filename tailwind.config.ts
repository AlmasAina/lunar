import type { Config } from "tailwindcss";
import typography from "@tailwindcss/typography";

export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    container: { center: true, padding: { DEFAULT: "1rem", md: "2rem" }, screens: { "2xl": "1320px" } },
    extend: {
      colors: {
        brand: {
          50: "#fff4ec", 100: "#ffe4cf", 200: "#ffc59c", 300: "#ff9f5f", 400: "#ff7f2e",
          500: "#f26b1d", 600: "#d65512", 700: "#b04111", 800: "#8c3515", 900: "#712e14",
        },
        ink: {
          50: "#f6f6f7", 100: "#e7e7ea", 200: "#cfd0d5", 300: "#a9abb4", 400: "#7c7f8b",
          500: "#5c5f6b", 600: "#3e414b", 700: "#2a2c33", 800: "#18191d", 900: "#0e0f12", 950: "#08090b",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "var(--font-sans)", "sans-serif"],
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(242,107,29,.25), 0 20px 50px -20px rgba(242,107,29,.45)",
        card: "0 1px 2px rgba(0,0,0,.05), 0 12px 32px -12px rgba(14,15,18,.18)",
      },
      keyframes: {
        "fade-up": { "0%": { opacity: "0", transform: "translateY(16px)" }, "100%": { opacity: "1", transform: "none" } },
        "scale-in": { "0%": { opacity: "0", transform: "scale(.94) translateY(8px)" }, "100%": { opacity: "1", transform: "none" } },
        marquee: { "0%": { transform: "translateX(0)" }, "100%": { transform: "translateX(-50%)" } },
        blink: { "0%,80%,100%": { opacity: ".2" }, "40%": { opacity: "1" } },
        "word-up": { "0%": { transform: "translateY(110%)", opacity: "0" }, "100%": { transform: "none", opacity: "1" } },
        float: { "0%,100%": { transform: "translateY(0)" }, "50%": { transform: "translateY(-14px)" } },
        shine: { "0%": { transform: "translateX(-120%) skewX(-20deg)" }, "100%": { transform: "translateX(220%) skewX(-20deg)" } },
        "spin-slow": { to: { transform: "rotate(360deg)" } },
        "pulse-ring": { "0%": { transform: "scale(.9)", opacity: ".7" }, "100%": { transform: "scale(1.6)", opacity: "0" } },
        "page-in": { "0%": { opacity: "0", transform: "translateY(8px)" }, "100%": { opacity: "1", transform: "none" } },
        "draw": { to: { strokeDashoffset: "0" } },
      },
      animation: {
        "fade-up": "fade-up .7s cubic-bezier(.2,.7,.2,1) both",
        "scale-in": "scale-in .25s cubic-bezier(.2,.7,.2,1) both",
        marquee: "marquee 40s linear infinite",
        blink: "blink 1.2s infinite both",
        "word-up": "word-up .8s cubic-bezier(.2,.7,.2,1) both",
        float: "float 6s ease-in-out infinite",
        "float-slow": "float 9s ease-in-out infinite",
        shine: "shine 2.8s ease-in-out infinite",
        "spin-slow": "spin-slow 30s linear infinite",
        "pulse-ring": "pulse-ring 2s cubic-bezier(.2,.7,.2,1) infinite",
        "page-in": "page-in .5s cubic-bezier(.2,.7,.2,1) both",
        draw: "draw 1.6s ease forwards",
      },
    },
  },
  plugins: [typography],
} satisfies Config;
