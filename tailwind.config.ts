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
        canvas: "#F6F7F9",
        ink: {
          DEFAULT: "#182230",
          muted: "#475467",
          subtle: "#667085",
        },
        link: {
          DEFAULT: "#1E5AA8",
          soft: "#EDF4FC",
          border: "#B7D0EE",
        },
        accent: {
          green: "#186F50",
          "green-soft": "#ECF6F2",
          "green-border": "#BCE0D1",
          red: "#B4362C",
          "red-soft": "#FCEFED",
          "red-border": "#ECC2BE",
          amber: "#9A6716",
          "amber-soft": "#FCF6EA",
          "amber-border": "#EBD5A7",
        },
        rule: "#E2E6EC",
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
