"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

// Живая часть страницы: выбираешь, кого из отдела заменить, и терминал
// печатает задачу и ход работы. Без клика роли сменяются сами; клик
// останавливает автосмену. При reduced-motion всё видно сразу.
export type Role = { role: string; tool: "claude" | "codex"; task: string; steps: string[]; teach: string };

const TYPE_MS = 22;
const STEP_MS = 520;
const HOLD_MS = 2600;

const RM = "(prefers-reduced-motion: reduce)";
const subscribe = (cb: () => void) => {
  const m = matchMedia(RM);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};

export function Terminal({ roles }: { roles: Role[] }) {
  const [active, setActive] = useState(0);
  const [typed, setTyped] = useState(0);
  const [shown, setShown] = useState(0);
  const auto = useRef(true);
  const r = roles[active];
  const reduce = useSyncExternalStore(subscribe, () => matchMedia(RM).matches, () => false);
  const typedNow = reduce ? r.task.length : typed;
  const shownNow = reduce ? r.steps.length : shown;

  useEffect(() => {
    if (reduce) return;
    const timers: ReturnType<typeof setTimeout>[] = [
      setTimeout(() => {
        setTyped(0);
        setShown(0);
      }, 0),
    ];
    for (let i = 1; i <= r.task.length; i++) timers.push(setTimeout(() => setTyped(i), i * TYPE_MS));
    const done = r.task.length * TYPE_MS + 300;
    r.steps.forEach((_, i) => timers.push(setTimeout(() => setShown(i + 1), done + (i + 1) * STEP_MS)));
    const end = done + r.steps.length * STEP_MS + HOLD_MS;
    timers.push(
      setTimeout(() => {
        if (!auto.current || document.hidden) return;
        setTyped(0);
        setShown(0);
        setActive((n) => (n + 1) % roles.length);
      }, end),
    );
    return () => timers.forEach(clearTimeout);
  }, [active, r, roles.length, reduce]);

  const pick = (n: number) => {
    auto.current = false;
    setTyped(0);
    setShown(0);
    setActive(n);
  };

  return (
    <div className="ob-live">
      <div className="ob-roles" role="tablist" aria-label="Кого взять в команду">
        {roles.map((x, n) => (
          <button
            key={x.role}
            type="button"
            role="tab"
            aria-selected={n === active}
            className="ob-role"
            onClick={() => pick(n)}
          >
            {x.role}
          </button>
        ))}
      </div>
      <div className="ob-term" data-ui role="tabpanel" aria-label={`Задача: ${r.role}`}>
        <div className="ob-term-bar" aria-hidden="true">
          <span />
          <span />
          <span />
          <em>~/работа</em>
        </div>
        <pre className="ob-term-body">
          <span className="ob-term-line">
            <b>$</b> {r.tool} &quot;{r.task.slice(0, typedNow)}
            {typedNow >= r.task.length ? '"' : <i className="ob-caret" />}
          </span>
          {r.steps.slice(0, shownNow).map((s, i) => (
            <span key={s} className={`ob-term-line ob-step ${i === r.steps.length - 1 ? "is-last" : ""}`}>
              {i === r.steps.length - 1 ? "✓" : "·"} {s}
            </span>
          ))}
        </pre>
      </div>
      <p className="ob-teach" aria-live="polite">
        {r.teach}
      </p>
    </div>
  );
}
