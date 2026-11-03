"use client";

import { useEffect, useRef, type ReactNode } from "react";

// Первый экран /system: буквы СИСТЕМА разбросаны и собираются в слово.
// Десктоп с мышью — сборку ведёт скролл (сцена прилипает, трек 260vh).
// Телефон и планшет — та же сборка сама, за ~2,4 с после открытия.
// reduced motion — слово сразу собрано. Без библиотек: rAF + transform.

const LETTERS = "СИСТЕМА".split("");
const AUTO_MS = 2400;

type Chaos = { x: number; y: number; r: number; s: number };

const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

// Каждая буква собирается в своём окне прогресса: по очереди, а не разом.
function letterProgress(p: number, i: number) {
  return easeOut(clamp01((p - i * 0.07) / 0.55));
}

function transformAt(c: Chaos, t: number) {
  const k = 1 - t;
  return `translate(${c.x * k}px,${c.y * k}px) rotate(${c.r * k}deg) scale(${c.s + (1 - c.s) * t})`;
}

export function AssembleHero({ eyebrow, children }: { eyebrow: ReactNode; children: ReactNode }) {
  const track = useRef<HTMLDivElement>(null);
  const letters = useRef<(HTMLSpanElement | null)[]>([]);
  const bar = useRef<HTMLSpanElement>(null);

  // Режим и «собрано» — классы на треке, а не state: меняются из rAF без ререндеров.
  useEffect(() => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const desk = window.matchMedia("(min-width: 768px) and (pointer: fine)").matches;
    const next = calm ? "still" : desk ? "scroll" : "auto";
    const root = track.current;
    if (!root) return;
    root.classList.remove("sa-pending");
    root.classList.add(`sa-${next}`);
    if (next === "still") {
      root.classList.add("is-done");
      return;
    }

    const amp = desk ? 0.45 : 0.35;
    const chaos: Chaos[] = LETTERS.map(() => ({
      x: (Math.random() - 0.5) * window.innerWidth * amp,
      y: (Math.random() - 0.5) * window.innerHeight * (desk ? 0.35 : 0.25),
      r: (Math.random() - 0.5) * 70,
      s: 0.6 + Math.random() * 0.7,
    }));

    const paint = (p: number) => {
      letters.current.forEach((el, i) => {
        if (el) el.style.transform = transformAt(chaos[i], letterProgress(p, i));
      });
      if (bar.current) bar.current.style.transform = `scaleX(${p})`;
      root.classList.toggle("is-done", p > 0.88);
    };

    let raf = 0;
    if (next === "auto") {
      const t0 = performance.now() + 350;
      const tick = (now: number) => {
        const p = clamp01((now - t0) / AUTO_MS);
        paint(p);
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      paint(0);
      raf = requestAnimationFrame(tick);
      return () => cancelAnimationFrame(raf);
    }

    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const el = track.current;
        if (!el) return;
        const total = el.offsetHeight - window.innerHeight;
        // Сборка занимает первые 75% трека, остаток сцена стоит собранной с текстом и кнопкой.
        paint(clamp01(-el.getBoundingClientRect().top / total / 0.75));
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div ref={track} className="sa-track sa-pending">
      <section className="sa-stage">
        <div className="sa-eyebrow">{eyebrow}</div>
        <h1 className="sa-word" aria-label="СИСТЕМА">
          {LETTERS.map((l, i) => (
            <span
              key={i}
              aria-hidden="true"
              ref={(el) => {
                letters.current[i] = el;
              }}
            >
              {l}
            </span>
          ))}
        </h1>
        <p className="sa-hint" aria-hidden="true">
          крути вниз — собери систему
        </p>
        <div className="sa-copy">{children}</div>
        <span className="sa-bar" aria-hidden="true">
          <span ref={bar} />
        </span>
      </section>
    </div>
  );
}
