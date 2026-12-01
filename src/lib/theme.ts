import { CONFIG } from "../config";

const toRgb = (hex: string) => {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  const n = parseInt(full, 16);
  return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}`;
};

/** Push config colours into CSS variables consumed by Tailwind. */
export function applyTheme() {
  const root = document.documentElement;
  Object.entries(CONFIG.colors).forEach(([k, v]) => root.style.setProperty(`--c-${k}`, toRgb(v)));
}
