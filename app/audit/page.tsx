"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "@/components/motion/gsap";
import { EASE } from "@/components/motion/tokens";
import { useReducedMotion } from "@/components/motion/useReducedMotion";
import "./audit-kalka.css";

/* ------------------------------------------------------------------ */
/*  Data                                                               */
/* ------------------------------------------------------------------ */

const NICHES = [
  "Юридическая компания",
  "Клиника / медцентр",
  "E-commerce / интернет-магазин",
  "Ресторан / HoReCa",
  "Онлайн-образование",
  "Логистика / доставка",
  "Салон красоты / студия",
  "Строительство / инженерные системы",
  "IT-компания / стартап",
  "Другое",
];

const TEAM_SIZES = [
  "1–3 человека",
  "4–10 человек",
  "11–30 человек",
  "30+ человек",
];

const ROUTINES = [
  "Ответы на однотипные вопросы клиентов",
  "Ручной ввод данных в CRM / таблицы",
  "Обработка заявок и заказов",
  "Составление отчётов",
  "Запись клиентов / бронирование",
  "Рассылки и уведомления",
  "Согласование документов",
  "Мониторинг цен / конкурентов",
  "Обработка входящих звонков / сообщений",
  "Управление закупками / складом",
];

const TOOLS = [
  "Excel / Google Таблицы",
  "WhatsApp",
  "Telegram",
  "1C",
  "AmoCRM / Bitrix24",
  "iiko / R-Keeper",
  "Tilda / сайт",
  "Почта (email)",
  "Телефония (Мегафон, Mango и т.д.)",
  "Ничего из перечисленного",
];

const TRIED_AI = [
  "Нет, не пробовали",
  "Потыкали ChatGPT, но не внедрили",
  "Есть какие-то автоматизации",
  "Активно используем AI",
];

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface Automation {
  title: string;
  description: string;
  timeSaved: string;
  complexity: "simple" | "medium" | "complex";
  priority: number;
}

interface AuditResult {
  summary: string;
  automations: Automation[];
  totalTimeSaved: string;
  totalMoneySaved: string;
  firstStep: string;
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function AuditPage() {
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AuditResult | null>(null);
  const [error, setError] = useState("");

  const reduced = useReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);

  // Смена шага: вертикальная шторка clip-path. Reduced motion — мгновенная смена.
  useEffect(() => {
    const el = stageRef.current;
    if (!el || reduced) return;
    const tween = gsap.fromTo(el,
      { clipPath: "inset(0 0 100% 0)", autoAlpha: 0 },
      { clipPath: "inset(0 0 0% 0)", autoAlpha: 1, duration: 0.5, ease: EASE.inOut });
    return () => { tween.kill(); };
  }, [step, reduced]);

  // Form state
  const [niche, setNiche] = useState("");
  const [customNiche, setCustomNiche] = useState("");
  const [teamSize, setTeamSize] = useState("");
  const [routines, setRoutines] = useState<string[]>([]);
  const [tools, setTools] = useState<string[]>([]);
  const [biggestPain, setBiggestPain] = useState("");
  const [triedAI, setTriedAI] = useState("");
  const [telegram, setTelegram] = useState("");

  const toggleItem = (
    list: string[],
    setList: (v: string[]) => void,
    item: string
  ) => {
    setList(
      list.includes(item) ? list.filter((i) => i !== item) : [...list, item]
    );
  };

  const canProceed = () => {
    switch (step) {
      case 0:
        return niche !== "" && (niche !== "Другое" || customNiche.trim() !== "");
      case 1:
        return teamSize !== "";
      case 2:
        return routines.length > 0;
      case 3:
        return tools.length > 0;
      case 4:
        return biggestPain.trim().length > 10;
      case 5:
        return triedAI !== "";
      case 6:
        return telegram.trim().length >= 2;
      default:
        return false;
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          niche: niche === "Другое" ? customNiche : niche,
          teamSize,
          routines,
          tools,
          biggestPain,
          triedAI,
          telegram: telegram.trim(),
        }),
      });

      if (!res.ok) throw new Error("Server error");
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setResult(data);
    } catch {
      setError("Что-то пошло не так. Попробуй ещё раз.");
    } finally {
      setLoading(false);
    }
  };

  const handleNext = () => {
    if (step < 6) {
      setStep(step + 1);
    } else {
      handleSubmit();
    }
  };

  const complexityLabel = (c: string) => {
    switch (c) {
      case "simple":
        return "3–5 дней";
      case "medium":
        return "1–2 недели";
      case "complex":
        return "2–4 недели";
      default:
        return c;
    }
  };

  const complexityColor = (c: string) => {
    switch (c) {
      case "simple":
      case "medium":
      case "complex":
      default:
        return "var(--s-muted)";
    }
  };

  const TOTAL_STEPS = 7;
  const progress = ((step + 1) / TOTAL_STEPS) * 100;

  /* ---------------------------------------------------------------- */
  /*  Results view                                                     */
  /* ---------------------------------------------------------------- */

  if (result) {
    return (
      <div className="aq-page">
        <div className="aq-container">
          <div className="aq-result">
            <div className="aq-result-header">
              <span className="aq-label">Твой AI-аудит готов</span>
              <h1>Что можно автоматизировать в твоём бизнесе</h1>
              <p className="aq-summary">{result.summary}</p>
            </div>

            <div className="aq-stats-row">
              <div className="aq-stat">
                <span className="aq-stat-value">
                  {result.totalTimeSaved}
                </span>
                <span className="aq-stat-label">экономия времени</span>
              </div>
              <div className="aq-stat">
                <span className="aq-stat-value">
                  {result.totalMoneySaved}
                </span>
                <span className="aq-stat-label">экономия в месяц</span>
              </div>
              <div className="aq-stat">
                <span className="aq-stat-value">
                  {result.automations.length}
                </span>
                <span className="aq-stat-label">автоматизаций</span>
              </div>
            </div>

            <div className="aq-automations">
              {result.automations
                .sort((a, b) => a.priority - b.priority)
                .map((auto, i) => (
                  <div key={i} className="aq-auto-card">
                    <div className="aq-auto-head">
                      <span className="aq-auto-priority">#{i + 1}</span>
                      <h3>{auto.title}</h3>
                    </div>
                    <p>{auto.description}</p>
                    <div className="aq-auto-meta">
                      <span className="aq-auto-time">
                        {auto.timeSaved} экономии
                      </span>
                      <span
                        className="aq-auto-complexity"
                        style={{ color: complexityColor(auto.complexity) }}
                      >
                        {complexityLabel(auto.complexity)}
                      </span>
                    </div>
                  </div>
                ))}
            </div>

            <div className="aq-first-step">
              <h3>С чего начать</h3>
              <p>{result.firstStep}</p>
            </div>

            <div className="aq-cta-block">
              <h3>Хочешь разобраться детально?</h3>
              <p>
                Это автоматический анализ — он показывает направления. Полный AI-аудит занимает две недели и включает встречи, карту процессов и план внедрения с оценкой окупаемости по каждому шагу. Напиши в Telegram — обсудим, подходит ли формат для твоей ситуации. 30 минут, без обязательств.
              </p>
              <a
                href="https://telegram.me/lyaminvl?text=%D0%9F%D1%80%D0%BE%D1%88%D1%91%D0%BB+AI-%D0%B0%D1%83%D0%B4%D0%B8%D1%82%2C+%D1%85%D0%BE%D1%87%D1%83+%D0%BE%D0%B1%D1%81%D1%83%D0%B4%D0%B8%D1%82%D1%8C+%D0%BF%D0%BE%D0%BB%D0%BD%D1%8B%D0%B9+%D0%B0%D1%83%D0%B4%D0%B8%D1%82"
                target="_blank"
                rel="noopener noreferrer"
                className="aq-cta-btn"
              >
                Обсудить полный аудит
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </a>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* ---------------------------------------------------------------- */
  /*  Loading view                                                     */
  /* ---------------------------------------------------------------- */

  if (loading) {
    return (
      <div className="aq-page">
        <div className="aq-container">
          <div className="aq-loading">
            <div className="aq-spinner" />
            <h2>Разбираю твои ответы</h2>
            <p>AI ищет в твоих процессах места, где автоматизация окупится. Обычно это занимает 10–15 секунд.</p>
          </div>
        </div>
      </div>
    );
  }

  /* ---------------------------------------------------------------- */
  /*  Form steps                                                       */
  /* ---------------------------------------------------------------- */

  return (
    <div className="aq-page">
      <div className="aq-container aq-container--stage">
        {/* The quiz UI is all step-level H2s, so the crawled page had no H1 at
            all. Visually hidden keeps the stage design untouched. */}
        <h1 className="sr-only">
          AI-аудит бизнеса: где AI даст реальный ROI
        </h1>
        <div
          className="aq-progress"
          role="progressbar"
          aria-label="Шаг анкеты"
          aria-valuemin={1}
          aria-valuemax={7}
          aria-valuenow={Math.min(step + 1, 7)}
        >
          <div
            className="aq-progress-fill"
            style={{ transform: `scaleX(${progress / 100})` }}
          />
        </div>

        <div className="aq-step" ref={stageRef}>
          {step === 0 && (
            <>
              <span className="aq-step-num">1 из 7</span>
              <h2>В какой нише работает твой бизнес?</h2>
              <div className="aq-options">
                {NICHES.map((n) => (
                  <button
                    key={n}
                    className={`aq-option ${niche === n ? "selected" : ""}`}
                    aria-pressed={niche === n}
                    onClick={() => setNiche(n)}
                  >
                    {n}
                  </button>
                ))}
              </div>
              {niche === "Другое" && (
                <input
                  type="text"
                  className="aq-input"
                  placeholder="Опиши свою нишу"
                  value={customNiche}
                  onChange={(e) => setCustomNiche(e.target.value)}
                  autoFocus
                />
              )}
            </>
          )}

          {step === 1 && (
            <>
              <span className="aq-step-num">2 из 7</span>
              <h2>Сколько человек в команде?</h2>
              <div className="aq-options">
                {TEAM_SIZES.map((s) => (
                  <button
                    key={s}
                    className={`aq-option ${teamSize === s ? "selected" : ""}`}
                    aria-pressed={teamSize === s}
                    onClick={() => setTeamSize(s)}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <span className="aq-step-num">3 из 7</span>
              <h2>Какие задачи отнимают больше всего времени?</h2>
              <p className="aq-hint">Выбери все подходящие</p>
              <div className="aq-options multi">
                {ROUTINES.map((r) => (
                  <button
                    key={r}
                    className={`aq-option ${routines.includes(r) ? "selected" : ""}`}
                    aria-pressed={routines.includes(r)}
                    onClick={() => toggleItem(routines, setRoutines, r)}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <span className="aq-step-num">4 из 7</span>
              <h2>Какие инструменты используешь?</h2>
              <p className="aq-hint">Выбери все подходящие</p>
              <div className="aq-options multi">
                {TOOLS.map((t) => (
                  <button
                    key={t}
                    className={`aq-option ${tools.includes(t) ? "selected" : ""}`}
                    aria-pressed={tools.includes(t)}
                    onClick={() => toggleItem(tools, setTools, t)}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </>
          )}

          {step === 4 && (
            <>
              <span className="aq-step-num">5 из 7</span>
              <h2>Что болит больше всего?</h2>
              <p className="aq-hint">
                Опиши главную проблему, которую хочешь решить
              </p>
              <textarea
                className="aq-textarea"
                placeholder="Например: менеджеры тратят полдня на ответы в WhatsApp, а новые заявки теряются…"
                value={biggestPain}
                onChange={(e) => setBiggestPain(e.target.value)}
                rows={4}
                autoFocus
              />
            </>
          )}

          {step === 5 && (
            <>
              <span className="aq-step-num">6 из 7</span>
              <h2>Ты или команда пробовали использовать AI?</h2>
              <div className="aq-options">
                {TRIED_AI.map((t) => (
                  <button
                    key={t}
                    className={`aq-option ${triedAI === t ? "selected" : ""}`}
                    aria-pressed={triedAI === t}
                    onClick={() => setTriedAI(t)}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </>
          )}

          {step === 6 && (
            <>
              <span className="aq-step-num">7 из 7</span>
              <h2>Куда прислать результат?</h2>
              <p className="aq-hint">
                Укажи свой Telegram — пришлю подробный разбор и свяжусь, если будут вопросы
              </p>
              <input
                type="text"
                className="aq-input"
                placeholder="@username или номер телефона"
                value={telegram}
                onChange={(e) => setTelegram(e.target.value)}
                autoFocus
              />
            </>
          )}

          {error && <p className="aq-error">{error}</p>}

          <div className="aq-nav-buttons">
            {step > 0 && (
              <button
                className="aq-btn-back"
                onClick={() => setStep(step - 1)}
              >
                Назад
              </button>
            )}
            <button
              className="aq-btn-next"
              onClick={handleNext}
              disabled={!canProceed()}
            >
              {step === 6 ? "Получить аудит" : "Далее"}
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
              >
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
