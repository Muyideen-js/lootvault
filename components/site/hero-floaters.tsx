"use client";

/**
 * The hero's floating cards and packs. Three layers of motion: each one
 * flies in from off its edge on load, leans toward the pointer with its own
 * depth (near ones move more), and keeps a slow float. Reduced motion keeps
 * them still.
 */

import { useEffect, useRef, type ReactNode } from "react";

export interface Floater {
  el: ReactNode;
  cls: string;
  /** Resting tilt, degrees. */
  r: number;
  /** Float phase, seconds. */
  d: number;
  /** Parallax depth, 0 (far) to 1 (near). */
  z: number;
}

export function HeroFloaters({ items }: { items: Floater[] }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const host = root.parentElement!;
    let raf = 0;
    let tx = 0, ty = 0, x = 0, y = 0;
    const onMove = (e: PointerEvent) => {
      const b = host.getBoundingClientRect();
      tx = (e.clientX - b.left) / b.width - 0.5;
      ty = (e.clientY - b.top) / b.height - 0.5;
    };
    const onLeave = () => {
      tx = 0;
      ty = 0;
    };
    const loop = () => {
      x += (tx - x) * 0.06;
      y += (ty - y) * 0.06;
      root.style.setProperty("--px", x.toFixed(4));
      root.style.setProperty("--py", y.toFixed(4));
      raf = requestAnimationFrame(loop);
    };
    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerleave", onLeave);
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div ref={ref} className="pointer-events-none absolute inset-0 hidden md:block" aria-hidden>
      {items.map((f, i) => {
        const left = f.cls.includes("left-");
        return (
          <div
            key={i}
            className={`floater-in absolute ${f.cls}`}
            style={{ ["--from" as string]: left ? "-140px" : "140px", ["--rot" as string]: `${f.r}deg`, animationDelay: `${120 + i * 90}ms` }}
          >
            <div
              style={{
                transform: `translate3d(calc(var(--px, 0) * ${-46 * f.z}px), calc(var(--py, 0) * ${-34 * f.z}px), 0) rotate(calc(var(--px, 0) * ${8 * f.z}deg))`,
              }}
            >
              <div
                style={{
                  animation: `hover-float ${6 + (i % 3) * 1.4}s ease-in-out ${-f.d}s infinite`,
                  filter: `drop-shadow(0 ${14 + f.z * 14}px ${22 + f.z * 18}px rgba(0,0,0,.65))`,
                }}
              >
                {f.el}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
