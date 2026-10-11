"use client";

import { useEffect, useState } from "react";

// Обратный отсчёт до закрытия набора. До монтирования рисует прочерки,
// чтобы серверный и клиентский HTML совпали. Тикает раз в 30 секунд:
// минуты — самая мелкая единица на экране.
export function Countdown({ until }: { until: string }) {
  const [left, setLeft] = useState<number | null>(null);

  useEffect(() => {
    const end = new Date(until).getTime();
    const tick = () => setLeft(Math.max(0, end - Date.now()));
    tick();
    const id = window.setInterval(tick, 30_000);
    return () => window.clearInterval(id);
  }, [until]);

  if (left === 0) return <p className="k-mono !text-[#15161a]">Набор закрыт, следующий старт через месяц</p>;

  const d = left === null ? "--" : String(Math.floor(left / 86_400_000));
  const h = left === null ? "--" : String(Math.floor((left / 3_600_000) % 24)).padStart(2, "0");
  const m = left === null ? "--" : String(Math.floor((left / 60_000) % 60)).padStart(2, "0");

  return (
    <div className="flex items-end gap-5" role="timer" aria-label="До закрытия набора">
      {[
        [d, "дней"],
        [h, "часов"],
        [m, "минут"],
      ].map(([v, unit]) => (
        <div key={unit}>
          <p className="font-heading text-5xl font-extrabold tabular-nums tracking-[-0.04em] md:text-6xl">{v}</p>
          <p className="k-mono mt-2">{unit}</p>
        </div>
      ))}
    </div>
  );
}
