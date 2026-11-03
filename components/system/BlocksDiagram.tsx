"use client";

import { useState } from "react";

// Карта системы на /system: пять блоков работы по кругу вокруг «ТЫ».
// Узлы — HTML-кнопки поверх SVG-линий (подписи читаются, работают с клавиатуры).
// Тап по блоку открывает карточку под схемой (на десктопе — справа).
// По кольцу бежит импульс: система живая. Mobile first: схема во всю ширину,
// карточка под ней; с lg — две колонки.

export type Block = {
  n: string;
  name: string;
  what: string;
  goal: string;
  link: string;
  current?: boolean;
};

// Вершины пятиугольника в процентах квадратного контейнера, старт сверху.
const R = 37;
const points = Array.from({ length: 5 }, (_, i) => {
  const a = ((-90 + i * 72) * Math.PI) / 180;
  return { x: 50 + R * Math.cos(a), y: 50 + R * Math.sin(a) };
});
const ring = `M${points.map((p) => `${p.x.toFixed(2)} ${p.y.toFixed(2)}`).join(" L")} Z`;

export function BlocksDiagram({ blocks, start }: { blocks: Block[]; start: string }) {
  const initial = Math.max(0, blocks.findIndex((b) => b.current));
  const [sel, setSel] = useState(initial);
  const b = blocks[sel];

  return (
    <div className="bd">
      <div className="bd-map">
        <svg className="bd-svg" viewBox="0 0 100 100" aria-hidden="true">
          <path className="bd-ring" d={ring} />
          {points.map((p, i) => (
            <line
              key={i}
              className={`bd-spoke${i === sel ? " is-sel" : ""}`}
              x1="50"
              y1="50"
              x2={p.x}
              y2={p.y}
            />
          ))}
          <rect className="bd-pulse" x="-1.4" y="-1.4" width="2.8" height="2.8">
            <animateMotion dur="9s" repeatCount="indefinite" path={ring} />
          </rect>
        </svg>

        <div className="bd-core" aria-hidden="true">
          ТЫ
        </div>

        {blocks.map((bl, i) => (
          <button
            key={bl.n}
            type="button"
            className={`bd-node${bl.current ? " is-current" : ""}${i === sel ? " is-sel" : ""}`}
            style={{ left: `${points[i].x}%`, top: `${points[i].y}%` }}
            aria-pressed={i === sel}
            onClick={() => setSel(i)}
          >
            <span className="bd-node-n">{bl.n}</span>
            <span className="bd-node-name">{bl.name}</span>
          </button>
        ))}
      </div>

      <div className="bd-card" aria-live="polite">
        <p className="k-mono !text-[#15161a]">
          {b.current ? `сейчас · с ${start}` : `блок ${b.n} · следующие месяцы`}
        </p>
        <h3 className="font-heading mt-4 text-3xl font-extrabold tracking-[-0.03em]">{b.name}</h3>
        <p className="mt-2 text-[16px] leading-relaxed text-[#6b6e78]">{b.what}</p>

        <div className="mt-6 border-t border-[#15161a] pt-5">
          <p className="k-mono">цель месяца</p>
          <p className="font-heading mt-2 text-xl font-bold leading-snug tracking-[-0.02em]">{b.goal}</p>
        </div>

        <div className="mt-6 border-t border-[#15161a] pt-5">
          <p className="k-mono">как связан с остальными</p>
          <p className="mt-2 text-[16px] leading-relaxed text-[#15161a]">{b.link}</p>
        </div>

        <div className="mt-7 flex gap-2" role="group" aria-label="Переключить блок">
          {blocks.map((bl, i) => (
            <button
              key={bl.n}
              type="button"
              aria-label={bl.name}
              className={`bd-dot${i === sel ? " is-sel" : ""}${bl.current ? " is-current" : ""}`}
              onClick={() => setSel(i)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
