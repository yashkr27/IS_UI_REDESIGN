import type { Config } from "tailwindcss";
import tailwindcssAnimate from "tailwindcss-animate";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    container: {
      center: true,
      padding: "1.5rem",
      screens: {
        "2xl": "1280px",
      },
    },
    extend: {
      fontSize: {
        display: ["3.75rem", { lineHeight: "1.12", letterSpacing: "-0.025em" }],
        "display-mobile": ["2.5rem", { lineHeight: "1.18", letterSpacing: "-0.02em" }],
        "headline-lg": ["2.75rem", { lineHeight: "1.2", letterSpacing: "-0.02em" }],
        "headline-lg-mobile": ["2rem", { lineHeight: "1.25", letterSpacing: "-0.015em" }],
        "headline-md": ["2rem", { lineHeight: "1.3", letterSpacing: "-0.015em" }],
        "headline-sm": ["1.125rem", { lineHeight: "1.4", letterSpacing: "-0.01em" }],
        "body-lg": ["1.125rem", { lineHeight: "1.6" }],
        "body-md": ["0.9375rem", { lineHeight: "1.55" }],
        "body-sm": ["0.8125rem", { lineHeight: "1.5" }],
        "label-md": ["0.875rem", { lineHeight: "1.2", letterSpacing: "-0.005em" }],
        "label-caps": ["0.6875rem", { lineHeight: "1.2", letterSpacing: "0.08em" }],
      },
      spacing: {
        "space-xs": "0.25rem",
        "space-sm": "0.5rem",
        "space-md": "1rem",
        "space-lg": "1.5rem",
        "space-xl": "2.5rem",
        "space-2xl": "4rem",
        "space-3xl": "6rem",
        gutter: "1.5rem",
        "gutter-lg": "2rem",
      },
      fontFamily: {
        sans: ["var(--font-plus-jakarta)", '"Plus Jakarta Sans"', "system-ui", "sans-serif"],
        display: [
          "var(--font-inter)",
          "-apple-system",
          "BlinkMacSystemFont",
          "Inter",
          "system-ui",
          "sans-serif",
        ],
        serif: [
          "var(--font-serif)",
          "ui-serif",
          "Georgia",
          "Cambria",
          '"Times New Roman"',
          "serif",
        ],
      },
      colors: {
        surge: {
          bg: "#FAFAFA",
          surface: "#FFFFFF",
          containerLowest: "#FFFFFF",
          containerLow: "#F5F5F5",
          container: "#F0F0F0",
          containerHigh: "#EAEAEA",
          fg: "#0A0A0A",
          muted: "#6E6E73",
          mutedStrong: "#6E6E73",
          border: "#E5E5E7",
          borderStrong: "#D2D2D7",
        },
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
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
        xl: "calc(var(--radius) + 4px)",
        "2xl": "calc(var(--radius) + 8px)",
      },
      boxShadow: {
        soft: "var(--shadow-sm)",
        medium: "var(--shadow-md)",
        large: "var(--shadow-lg)",
        xl: "var(--shadow-xl)",
        glow: "var(--shadow-glow)",
      },
      keyframes: {
        "fade-up": {
          from: { opacity: "0", transform: "translateY(20px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "fade-in": {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.6s ease-out forwards",
        "fade-in": "fade-in 0.35s ease-out forwards",
      },
    },
  },
  plugins: [tailwindcssAnimate],
};

export default config;
