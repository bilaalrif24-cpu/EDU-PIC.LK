import type { Config } from "tailwindcss";

const withAlpha = (variable: string) => `rgb(var(${variable}) / <alpha-value>)`;

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Brand palette
        royal: {
          DEFAULT: "#2563EB",
          50: "#EFF4FF",
          100: "#DBE7FE",
          200: "#BFD4FE",
          300: "#93B4FD",
          400: "#6090FA",
          500: "#3B73F5",
          600: "#2563EB",
          700: "#1D4ED8",
          800: "#1E40AF",
          900: "#1E3A8A",
        },
        navy: {
          DEFAULT: "#101B3D",
          700: "#1A2756",
          800: "#141F47",
          900: "#101B3D",
          950: "#0A1229",
        },
        violet: {
          DEFAULT: "#8B5CF6",
          400: "#A78BFA",
          500: "#8B5CF6",
          600: "#7C3AED",
        },
        // Semantic tokens - switch automatically in light / dark mode
        canvas: withAlpha("--canvas"),
        surface: withAlpha("--surface"),
        ink: withAlpha("--ink"),
        subtle: withAlpha("--subtle"),
        line: withAlpha("--line"),
      },
      fontFamily: {
        sans: ["var(--font-inter)", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["var(--font-jakarta)", "var(--font-inter)", "ui-sans-serif", "sans-serif"],
      },
      borderRadius: {
        "2xl": "1rem",
        "3xl": "1.5rem",
        "4xl": "2rem",
      },
      boxShadow: {
        glass: "0 8px 32px -8px rgb(16 27 61 / 0.18)",
        glow: "0 10px 40px -10px rgb(37 99 235 / 0.55)",
      },
      backgroundImage: {
        "brand-gradient": "linear-gradient(135deg, #2563EB 0%, #8B5CF6 100%)",
      },
      keyframes: {
        shimmer: {
          "0%": { backgroundPosition: "200% 0" },
          "100%": { backgroundPosition: "-200% 0" },
        },
      },
      animation: {
        shimmer: "shimmer 8s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;
