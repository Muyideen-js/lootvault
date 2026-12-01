import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { CONFIG } from "./src/config";

// Brand values from src/config.ts are injected into index.html (title, OG tags).
const vercelUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
const siteUrl = (CONFIG.siteUrl || (vercelUrl ? `https://${vercelUrl}` : "")).replace(/\/$/, "");

export default defineConfig({
  plugins: [
    react(),
    {
      name: "brand-html",
      transformIndexHtml(html) {
        return html
          .replace(/%BRAND%/g, CONFIG.brandName)
          .replace(/%TICKER%/g, CONFIG.ticker)
          .replace(/%TAGLINE%/g, CONFIG.tagline)
          .replace(/%DESCRIPTION%/g, CONFIG.description)
          .replace(/%BG%/g, CONFIG.colors.bg)
          .replace(/%SITE_URL%/g, siteUrl);
      },
    },
  ],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          react: ["react", "react-dom", "react-router-dom"],
          motion: ["framer-motion"],
          charts: ["recharts"],
        },
      },
    },
  },
});
