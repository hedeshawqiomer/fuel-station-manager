// tailwind.config.js
import tailwindAnimate from "tailwindcss-animate";

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        background: "hsl(var(--background))",
        surface: {
          DEFAULT: "hsl(var(--surface))",
          hover: "hsl(var(--surface-hover))",
          active: "hsl(var(--surface-active))",
        },
        primary: {
          DEFAULT: "hsl(var(--primary))",
          hover: "hsl(var(--primary-hover))",
          dim: "hsla(var(--primary), 0.1)", // Using hsla for opacity with variable
        },
        border: {
          DEFAULT: "var(--border)",
          light: "var(--border-light)",
        },
        text: {
          main: "hsl(var(--text-main))",
          muted: "hsl(var(--text-muted))",
          inverse: "hsl(var(--text-inverse))",
        },
      },
      fontFamily: {
        sans: [
          "var(--font-nrt)",
          "system-ui",
          "-apple-system",
          "sans-serif",
        ],
        mono: ["Consolas", "Monaco", "Courier New", "monospace"],
      },
      boxShadow: {
        neon: "0 1px 3px rgba(0, 0, 0, 0.12)",
        "neon-hover": "0 4px 12px rgba(0, 0, 0, 0.18)",
      },
    },
  },
  plugins: [tailwindAnimate],
};
