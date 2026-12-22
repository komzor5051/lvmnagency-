"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { TrackedLink } from "@/components/bento/TrackedLink";
import { inner, outer } from "@/components/orbit/tools";
import { track } from "@/lib/analytics";
import { useNewYear } from "@/components/site/useNewYear";
import { Arrow } from "./Arrow";
import { Snowfall, WinterScene } from "./WinterScene";
import type { Offers } from "./offers";

const tools = [
  ["Claude", "Из заметок со встречи собрать список задач со сроками.", "guide"],
  ["Codex", "Вырезать паузы из ролика и добавить субтитры.", "kontent-za-vecher"],
  ["Gemini", "Сравнить два варианта обложки для ролика.", "consultation"],
  ["Perplexity", "Найти первоисточники для статьи и сверить цифры.", "consultation"],
  ["Obsidian", "Собрать из заметок темы для постов на 4 недели.", "kontent-za-vecher"],
  ["Telegram", "Найти заявки, где клиент спросил цену и ждёт ответа.", "consultation"],
] as const;
const icons = [...inner, ...outer];

export function Hero({ offers }: { offers: Offers }) {
  const newYear = useNewYear();
  const [paused, setPaused] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);
  const sample = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const tool = selected === null ? null : tools[selected];
  const product = offers.find((o) => o.id === tool?.[2]);

  function close() {
    opener.current?.focus({ preventScroll: true });
    setSelected(null);
  }

  useEffect(() => {
    if (selected === null) return;
    sample.current?.scrollIntoView({ block: "nearest" });
    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") close();
    }
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [selected]);

  return (
    <>
      <div className="hero">
        {newYear && <Snowfall />}
        <div className="intro">
          <div className="tag">Влад Лямин{newYear && <WinterScene />}</div>
          <h1>Учу работать <em>с нейросетями</em></h1>
          <p>Покажу, как поручить Claude и Codex часть твоей работы. От плана постов на 4 недели до разбора заявок в Telegram.</p>
          <div className="actions">
            <TrackedLink href="#formats" event="hero_cta_click" className="pill">
              Подобрать формат <Arrow down />
            </TrackedLink>
            <Link className="link" href="/products/consultation">Консультация <Arrow /></Link>
          </div>
          <div className="stats">
            <span><b>500+</b> учеников</span>
            <span><b>40+</b> систем собрал</span>
          </div>
        </div>
        <figure>
          <Image src="/portrait-editorial.jpg" alt="Влад Лямин" fill priority sizes="(max-width:720px) 90vw, 41vw" />
          {newYear && <Snowfall portrait />}
          <figcaption>
            Влад Лямин
            <svg viewBox="0 0 190 28" aria-hidden="true">
              <path pathLength="1" d="M4 13Q94 -2 185 11Q113 10 46 23" />
            </svg>
          </figcaption>
          <button
            className="motion-toggle"
            aria-label={paused ? "Возобновить анимацию" : "Приостановить анимацию"}
            aria-pressed={paused}
            onClick={() => setPaused(!paused)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d={paused ? "M6 4L19 12 6 20Z" : "M8 5v14M16 5v14"} />
            </svg>
          </button>
        </figure>
        <div className="tools" role="group" aria-label="Выбери инструмент, чтобы увидеть пример задачи">
          {tools.map(([name], i) => (
            <button
              key={name}
              className="tool"
              aria-label={name}
              aria-controls="sample"
              aria-expanded={selected === i}
              onClick={(event) => {
                opener.current = event.currentTarget;
                setSelected(i === selected ? null : i);
                if (selected !== i) track("home_tool_click", { tool: name });
              }}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                {name === "Gemini" && (
                  <defs>
                    <linearGradient id="eh-gem" x1="0" y1="1" x2="0.8" y2="0">
                      <stop stopColor="#ef5444" />
                      <stop offset=".46" stopColor="#9563d8" />
                      <stop offset=".82" stopColor="#4186ef" />
                    </linearGradient>
                  </defs>
                )}
                <path d={icons.find((icon) => icon.name === name)?.d} />
              </svg>
              <span>{name}</span>
            </button>
          ))}
        </div>
      </div>
      <div ref={sample} hidden={!tool} id="sample" aria-live="polite">
        {tool && product && (
          <>
            <p><strong>{tool[0]} · </strong>{tool[1]}</p>
            <Link href={product.href}>{product.title} · {product.price} <Arrow /></Link>
            <button aria-label="Закрыть пример" onClick={close}>×</button>
          </>
        )}
      </div>
    </>
  );
}

const choices = {
  "kontent-za-vecher": <><svg aria-hidden="true" viewBox="0 0 32 32"><rect x="4" y="5" width="24" height="22" rx="4"/><path d="M4 12h24M11 5l-4 7m12-7-4 7m12-7-4 7m-10 4 7 4-7 4z"/></svg><span>Собрать план<br />для контента</span></>,
  "guide": <><svg aria-hidden="true" viewBox="0 0 32 32"><path d="M16 27Q10 23 3 25V6Q11 4 16 8Q21 4 29 6V25Q21 23 16 27V8"/></svg><span>Освоить Claude<br />с нуля</span></>,
  "consultation": <><svg aria-hidden="true" viewBox="0 0 32 32"><path d="M6 22Q3 22 3 19V8Q3 5 6 5H21Q24 5 24 8V18Q24 21 21 21H13L6 27Z M24 11H26Q29 11 29 14V28L23 24H17"/><path d="M9 13h.2m4.3 0h.2m4.3 0h.2" strokeWidth="2.8"/></svg><span>Разобрать задачу<br />со мной</span></>,
  "system": <><svg aria-hidden="true" viewBox="0 0 32 32"><circle cx="16" cy="10" r="5"/><path d="M7 27a9 9 0 0 1 18 0M7 7a4 4 0 0 0 0 8M25 7a4 4 0 0 1 0 8M2 23q0-5 5-5M30 23q0-5-5-5"/></svg><span>Учиться<br />в сообществе</span></>,
};

export function Formats({ offers }: { offers: Offers }) {
  const [index, setIndex] = useState(0);
  const panel = useRef<HTMLDivElement>(null);
  const offer = offers[index];

  return (
    <section id="formats" aria-labelledby="formats-title">
      <div id="start" className="row">
        <h2 id="formats-title">Что хочешь сделать?</h2>
        <a className="link" href="#all">Все продукты <Arrow down /></a>
      </div>
      <div className="choices">
        {offers.map(({ id }, i) => (
          <button
            className="choice"
            key={id}
            data-choice={i}
            aria-pressed={i === index}
            aria-controls="offer"
            onClick={(event) => {
              setIndex(i);
              track("home_format_click", { product: id });
              if (panel.current && panel.current.getBoundingClientRect().top > window.innerHeight * 0.58) {
                event.currentTarget.parentElement?.scrollIntoView({ block: "start" });
              }
            }}
          >
            {choices[id]}
          </button>
        ))}
      </div>
      <div ref={panel} id="offer" aria-live="polite">
        <div className="art" key={offer.id + "-art"} aria-hidden="true">
          {offer.id === "consultation" ? (
            <Image src="/portrait-editorial.jpg" alt="" width={360} height={360} />
          ) : (
            <div className="book">
              <small>ВЛАД ЛЯМИН</small>
              <svg viewBox="0 0 100 100">
                {Array.from({ length: 24 }, (_, i) => (
                  <ellipse key={i} cx="50" cy="50" rx="47" ry={index === 0 ? 20 : index === 1 ? 9 : 32} transform={`rotate(${i * 7.5} 50 50)`} />
                ))}
              </svg>
              {offer.title}
            </div>
          )}
        </div>
        <div className="detail" key={offer.id}>
          <div className="tag">{offer.meta}</div>
          <h3>{offer.title}</h3>
          <p>{offer.desc}</p>
          <details>
            <summary>{offer.exampleLabel}</summary>
            <p>{offer.example}</p>
          </details>
          <div className="actions">
            <TrackedLink href={offer.href} className="pill" event="home_offer_click" eventProps={{ product: offer.id }}>
              {offer.cta} <Arrow />
            </TrackedLink>
            <span className="price">{offer.price}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
