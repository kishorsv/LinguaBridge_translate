import type { Config } from "tailwindcss";

/**
 * LinguaBridge AI design tokens.
 *
 * All color ROLES map to CSS variables that the ThemeProvider sets per theme
 * (config/theme.ts). Legacy utility names such as text-cyan-400 and bg-white/10
 * are preserved as role aliases so every existing component re-themes instantly:
 *   cyan/sky         -> theme secondary
 *   blue/indigo/violet-600 -> theme primary
 *   violet/purple/pink -> theme accent
 *   emerald/green    -> success
 *   amber/yellow     -> warning
 *   red/rose         -> danger
 *   white            -> main text color
 *   black            -> "on-primary" text color
 */
const config: Config = {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./services/**/*.{js,ts,jsx,tsx,mdx}",
    "./config/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // ---- Semantic app tokens ------------------------------------------
        background: "rgb(var(--c-bg) / <alpha-value>)",
        surface: {
          DEFAULT: "rgb(var(--c-surface) / <alpha-value>)",
          muted: "rgb(var(--c-surface-muted) / <alpha-value>)",
        },
        primary: "rgb(var(--c-primary) / <alpha-value>)",
        secondary: "rgb(var(--c-secondary) / <alpha-value>)",
        accent: "rgb(var(--c-accent) / <alpha-value>)",
        "on-primary": "rgb(var(--c-on-primary) / <alpha-value>)",
        success: "rgb(var(--c-success) / <alpha-value>)",
        warning: "rgb(var(--c-warning) / <alpha-value>)",
        danger: "rgb(var(--c-danger) / <alpha-value>)",

        // ---- Role aliases (legacy palette utilities re-theme) -------------
        white: "rgb(var(--c-text) / <alpha-value>)",
        black: "rgb(var(--c-on-primary) / <alpha-value>)",
        gray: {
          50: "rgb(var(--c-text) / 0.06)",
          100: "rgb(var(--c-text) / 0.92)",
          200: "rgb(var(--c-muted) / 0.55)",
          300: "rgb(var(--c-muted) / 0.9)",
          400: "rgb(var(--c-muted) / <alpha-value>)",
          500: "rgb(var(--c-muted) / 0.92)",
          600: "rgb(var(--c-muted) / 0.8)",
          700: "rgb(var(--c-muted) / 0.65)",
          800: "rgb(var(--c-text) / 0.14)",
          900: "rgb(var(--c-text) / 0.2)",
        },
        cyan: {
          200: "rgb(var(--c-secondary) / 0.7)",
          300: "rgb(var(--c-secondary) / 0.88)",
          400: "rgb(var(--c-secondary) / <alpha-value>)",
          500: "rgb(var(--c-secondary) / <alpha-value>)",
          950: "rgb(var(--c-secondary) / 0.14)",
        },
        blue: {
          300: "rgb(var(--c-primary) / 0.8)",
          400: "rgb(var(--c-primary) / 0.92)",
          500: "rgb(var(--c-primary) / <alpha-value>)",
          600: "rgb(var(--c-primary) / <alpha-value>)",
          950: "rgb(var(--c-primary) / 0.14)",
        },
        violet: {
          200: "rgb(var(--c-accent) / 0.65)",
          300: "rgb(var(--c-accent) / 0.88)",
          400: "rgb(var(--c-accent) / <alpha-value>)",
          500: "rgb(var(--c-accent) / <alpha-value>)",
          600: "rgb(var(--c-primary) / <alpha-value>)",
          950: "rgb(var(--c-primary) / 0.14)",
        },
        purple: {
          400: "rgb(var(--c-accent) / 0.92)",
          500: "rgb(var(--c-accent) / <alpha-value>)",
        },
        pink: {
          400: "rgb(var(--c-accent) / 0.92)",
          500: "rgb(var(--c-accent) / <alpha-value>)",
        },
        indigo: {
          400: "rgb(var(--c-primary) / 0.92)",
          500: "rgb(var(--c-primary) / <alpha-value>)",
        },
        sky: {
          400: "rgb(var(--c-secondary) / 0.92)",
          500: "rgb(var(--c-secondary) / <alpha-value>)",
        },
        emerald: {
          200: "rgb(var(--c-success) / 0.6)",
          300: "rgb(var(--c-success) / 0.85)",
          400: "rgb(var(--c-success) / <alpha-value>)",
          500: "rgb(var(--c-success) / <alpha-value>)",
          950: "rgb(var(--c-success) / 0.14)",
        },
        green: {
          400: "rgb(var(--c-success) / 0.92)",
          500: "rgb(var(--c-success) / <alpha-value>)",
        },
        amber: {
          200: "rgb(var(--c-warning) / 0.65)",
          300: "rgb(var(--c-warning) / 0.85)",
          400: "rgb(var(--c-warning) / <alpha-value>)",
          500: "rgb(var(--c-warning) / <alpha-value>)",
          950: "rgb(var(--c-warning) / 0.14)",
        },
        yellow: {
          400: "rgb(var(--c-warning) / 0.92)",
          500: "rgb(var(--c-warning) / <alpha-value>)",
        },
        red: {
          200: "rgb(var(--c-danger) / 0.6)",
          300: "rgb(var(--c-danger) / 0.85)",
          400: "rgb(var(--c-danger) / <alpha-value>)",
          500: "rgb(var(--c-danger) / <alpha-value>)",
          950: "rgb(var(--c-danger) / 0.14)",
        },
        rose: {
          400: "rgb(var(--c-danger) / 0.92)",
          500: "rgb(var(--c-danger) / <alpha-value>)",
        },
        orange: {
          400: "rgb(var(--c-warning) / 0.92)",
          500: "rgb(var(--c-primary) / <alpha-value>)",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        display: ["var(--font-jakarta)", "var(--font-inter)", "system-ui", "sans-serif"],
        mono: ["ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
      },
      fontSize: {
        "hero": ["clamp(2.5rem, 5.5vw, 4.5rem)", { lineHeight: "1.05", letterSpacing: "-0.03em" }],
        "hero-sm": ["clamp(1.9rem, 3.5vw, 2.75rem)", { lineHeight: "1.15", letterSpacing: "-0.02em" }],
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "brand-gradient": "linear-gradient(135deg, rgb(var(--c-primary)), rgb(var(--c-secondary)))",
        "brand-gradient-soft": "linear-gradient(135deg, rgb(var(--c-primary) / 0.14), rgb(var(--c-secondary) / 0.1))",
      },
      animation: {
        "pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "wave-pulse": "wavePulse 1.5s ease-in-out infinite",
        "beam-slide": "beamSlide 4s linear infinite",
        "float": "float 6s ease-in-out infinite",
        "aurora": "aurora 18s ease-in-out infinite alternate",
        "shimmer": "shimmer 1.8s linear infinite",
        "fade-up": "fadeUp 0.5s cubic-bezier(0.16, 1, 0.3, 1) both",
        "spin-slow": "spin 8s linear infinite",
      },
      keyframes: {
        wavePulse: {
          "0%, 100%": { transform: "scaleY(0.4)" },
          "50%": { transform: "scaleY(1.2)" },
        },
        beamSlide: {
          "0%": { transform: "translateX(-100%)" },
          "100%": { transform: "translateX(200%)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-10px)" },
        },
        aurora: {
          "0%": { transform: "translate(-8%, -4%) rotate(-2deg) scale(1)", opacity: "0.75" },
          "50%": { transform: "translate(6%, 3%) rotate(1.5deg) scale(1.08)", opacity: "1" },
          "100%": { transform: "translate(-4%, 6%) rotate(-1deg) scale(1.02)", opacity: "0.8" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-400px 0" },
          "100%": { backgroundPosition: "400px 0" },
        },
        fadeUp: {
          "0%": { opacity: "0", transform: "translateY(14px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      boxShadow: {
        "glow-cyan": "0 0 30px -5px rgb(var(--c-secondary) / 0.35)",
        "glow-blue": "0 0 35px -5px rgb(var(--c-primary) / 0.4)",
        "glow-violet": "0 0 35px -5px rgb(var(--c-accent) / 0.4)",
        "glass": "0 8px 32px 0 rgb(0 0 0 / 0.30)",
        "soft": "0 4px 24px -8px rgb(var(--c-primary) / 0.18), 0 1px 2px rgb(0 0 0 / 0.18)",
        "soft-lg": "0 12px 48px -12px rgb(var(--c-primary) / 0.25), 0 2px 6px rgb(0 0 0 / 0.2)",
      },
      transitionTimingFunction: {
        "out-expo": "cubic-bezier(0.16, 1, 0.3, 1)",
      },
    },
  },
  plugins: [],
};

export default config;

