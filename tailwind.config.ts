import type { Config } from "tailwindcss";
import tailwindcssAnimate from "tailwindcss-animate";

const config: Config = {
  darkMode: ["class"],
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    container: {
      center: true,
      padding: "1rem",
      screens: { "2xl": "1312px" },
    },
    extend: {
      // Add one pixel to type only; keep root rem sizing and layout dimensions unchanged.
      fontSize: {
        xs: ["calc(0.75rem + 1px)", { lineHeight: "1rem" }],
        sm: ["calc(0.875rem + 1px)", { lineHeight: "1.25rem" }],
        base: ["calc(1rem + 1px)", { lineHeight: "1.5rem" }],
        lg: ["calc(1.125rem + 1px)", { lineHeight: "1.75rem" }],
        xl: ["calc(1.25rem + 1px)", { lineHeight: "1.75rem" }],
        "2xl": ["calc(1.5rem + 1px)", { lineHeight: "2rem" }],
        "3xl": ["calc(1.875rem + 1px)", { lineHeight: "2.25rem" }],
        "4xl": ["calc(2.25rem + 1px)", { lineHeight: "2.5rem" }],
        "5xl": ["calc(3rem + 1px)", { lineHeight: "1" }],
        "6xl": ["calc(3.75rem + 1px)", { lineHeight: "1" }],
        "7xl": ["calc(4.5rem + 1px)", { lineHeight: "1" }],
        "8xl": ["calc(6rem + 1px)", { lineHeight: "1" }],
        "9xl": ["calc(8rem + 1px)", { lineHeight: "1" }],
      },
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      boxShadow: {
        soft: "0 24px 80px -36px hsl(222 47% 11% / 0.35)",
      },
      keyframes: {
        "fade-up": {
          from: { opacity: "0", transform: "translateY(12px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "fade-up": "fade-up 500ms ease-out both",
      },
    },
  },
  plugins: [tailwindcssAnimate],
};

export default config;
