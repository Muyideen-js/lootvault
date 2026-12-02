"use client";

/**
 * A heading that types itself in when it scrolls into view: letters land
 * one by one, the newest few lit in white and orange blocks behind an
 * orange cursor, then the cursor blinks twice and goes. The full text is
 * in the DOM from the first paint (screen readers and crawlers read it
 * whole); only its paint is staged. Reduced motion skips the show.
 */

import { createElement, useEffect, useRef, useState, type CSSProperties } from "react";

type Tag = "h1" | "h2" | "h3" | "span";

export function TypeHeading({
  text,
  as = "h2",
  className = "",
  style,
  speed = 42,
  delay = 0,
}: {
  text: string;
  as?: Tag;
  className?: string;
  style?: CSSProperties;
  /** Milliseconds per letter. */
  speed?: number;
  delay?: number;
}) {
  const ref = useRef<HTMLElement>(null);
  const [n, setN] = useState(-1); // -1: not started (text hidden)
  const [done, setDone] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setN(text.length);
      setDone(true);
      return;
    }
    let timer: ReturnType<typeof setTimeout> | undefined;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        let i = 0;
        const tick = () => {
          i += 1;
          setN(i);
          if (i < text.length) timer = setTimeout(tick, speed);
          else timer = setTimeout(() => setDone(true), 900);
        };
        timer = setTimeout(tick, delay);
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      if (timer) clearTimeout(timer);
    };
  }, [text, speed, delay]);

  const chars = [...text];
  return createElement(
    as,
    { ref, className, style, "aria-label": text },
    <span aria-hidden className="type-heading">
      {chars.map((c, i) => {
        const age = n - 1 - i; // 0 = the newest letter
        const shown = i < n;
        const cls = !shown ? "th-off" : done || age > 3 ? "" : age === 0 ? "th-new" : age === 1 ? "th-lit" : "th-warm";
        return (
          <span key={i} className={cls}>
            {c}
          </span>
        );
      })}
      {!done && n >= 0 && <span className={n >= chars.length ? "th-caret th-caret--blink" : "th-caret"} />}
    </span>,
  );
}
