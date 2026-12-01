"use client";

/**
 * The hero's backdrop: a field of dim 0s and 1s that slowly reshuffles,
 * one character at a time. Drawn on a canvas so it costs a few hundred
 * fillText calls per tick, nothing per frame in between.
 */

import { useEffect, useRef } from "react";

export function BinaryRain({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!;
    const ctx = c.getContext("2d")!;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const CW = 16;
    const CH = 20;
    let cols = 0;
    let rows = 0;
    let grid: string[] = [];
    const color = () => getComputedStyle(document.documentElement).getPropertyValue("--text").trim() || "#fff";

    const size = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      c.width = c.clientWidth * dpr;
      c.height = c.clientHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(c.clientWidth / CW);
      rows = Math.ceil(c.clientHeight / CH);
      grid = Array.from({ length: cols * rows }, () => (Math.random() < 0.55 ? " " : Math.random() < 0.5 ? "0" : "1"));
      draw();
    };
    const draw = () => {
      ctx.clearRect(0, 0, c.clientWidth, c.clientHeight);
      ctx.font = "12px var(--font-mono), ui-monospace, monospace";
      ctx.fillStyle = color();
      ctx.globalAlpha = 0.13;
      for (let i = 0; i < grid.length; i++) {
        const ch = grid[i];
        if (ch !== " ") ctx.fillText(ch, (i % cols) * CW + 4, Math.floor(i / cols) * CH + 14);
      }
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(c);
    const id = still
      ? 0
      : window.setInterval(() => {
          for (let k = 0; k < Math.max(8, grid.length / 60); k++) {
            const i = Math.floor(Math.random() * grid.length);
            grid[i] = Math.random() < 0.55 ? " " : Math.random() < 0.5 ? "0" : "1";
          }
          draw();
        }, 140);
    return () => {
      ro.disconnect();
      window.clearInterval(id);
    };
  }, []);
  return <canvas ref={ref} className={`pointer-events-none h-full w-full ${className}`} aria-hidden />;
}
