import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./hooks/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  // Class-based dark mode (toggled via ThemeToggle + the no-flash script).
  darkMode: "class",
  // No "stuck hover" on touch devices: hover styles only apply where hover is
  // actually supported.
  future: { hoverOnlyWhenSupported: true },
  theme: {
    extend: {
      colors: {
        // Semantic tokens — gebruik deze, niet ruwe Tailwind kleuren.
        // Gedefinieerd in app/globals.css met CSS vars zodat dark-mode mogelijk is.
        surface:        "rgb(var(--surface) / <alpha-value>)",
        "surface-2":    "rgb(var(--surface-2) / <alpha-value>)",
        ink:            "rgb(var(--ink) / <alpha-value>)",
        "ink-muted":    "rgb(var(--ink-muted) / <alpha-value>)",
        accent:         "rgb(var(--accent) / <alpha-value>)",
        "accent-fg":    "rgb(var(--accent-fg) / <alpha-value>)",
        border:         "rgb(var(--border) / <alpha-value>)",
        success:        "rgb(var(--success) / <alpha-value>)",
        warning:        "rgb(var(--warning) / <alpha-value>)",
        danger:         "rgb(var(--danger) / <alpha-value>)",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      borderRadius: {
        sm:  "0.25rem",
        DEFAULT: "0.5rem",
        lg:  "0.75rem",
        xl:  "1rem",
        "2xl": "1.5rem",
      },
      boxShadow: {
        soft: "0 1px 2px rgba(0,0,0,0.04), 0 4px 12px rgba(0,0,0,0.06)",
      },
    },
  },
  plugins: [],
};

export default config;
