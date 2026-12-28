import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: "#F7F9FA",
        ink: {
          DEFAULT: "#14213D",
          muted: "#475569",
          subtle: "#64748B",
        },
        accent: {
          green: "#1B7F5B",
          "green-soft": "#EAF5F0",
          "green-border": "#B7DEC9",
          red: "#C0362C",
          "red-soft": "#FBECEB",
          "red-border": "#E9BDB9",
          amber: "#B7791F",
          "amber-soft": "#FDF5E6",
          "amber-border": "#EED29A",
        },
        rule: "#DDE3EA",
        paper: "#FFFFFF",
      },
      fontFamily: {
        sans: ["var(--font-ibm-plex-sans)", "IBM Plex Sans", "system-ui", "sans-serif"],
        mono: ["var(--font-ibm-plex-mono)", "IBM Plex Mono", "ui-monospace", "monospace"],
      },
      boxShadow: {
        panel: "0 1px 2px rgba(20, 33, 61, 0.04)",
      },
    },
  },
  plugins: [],
};

export default config;
