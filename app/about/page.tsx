import type { Metadata } from "next";
import Link from "next/link";
import { SITE_URL, SAME_AS } from "@/lib/site";
import { jsonLd } from "@/lib/json-ld";
import { ArrowUpRight, Plus } from "lucide-react";
import { inner, outer } from "@/components/orbit/tools";
import "./about.css";
import { getProduct, TELEGRAM_URL } from "@/lib/products";

const siteUrl = SITE_URL;

export const metadata: Metadata = {
  title: "Обо мне: личная система работы на Claude/Codex",
  description:
    "Влад Лямин. Четвёртый год с нейросетями: гайды, консультации и аудит для тех, кто собирает личную систему работы на нейросетях.",
  alternates: { canonical: `${siteUrl}/about` },
  openGraph: {
    title: "Обо мне — Влад Лямин",
    description:
      "Влад Лямин. Четвёртый год с нейросетями: гайды, консультации и аудит для тех, кто собирает личную систему работы на нейросетях.",
    type: "profile",
    url: `${siteUrl}/about`,
    locale: "ru_RU",
    images: [{ url: `${siteUrl}/portrait.jpg`, width: 880, height: 1100, alt: "Влад Лямин" }],
  },
};

const facts = [
  ["2022", "начал работать с нейросетями"],
  ["40+", "систем собрал для себя и клиентов"],
  ["500+", "человек научил работать с Claude и Codex"],
];

const timeline = [
  ["2022", "Первые боты", "Начал с Telegram. Собирал ботов и подключал их к заявкам клиентов."],
  ["2023–24", "Базы знаний и контент", "Связал заметки, голосовые и публикации. Настроил запуск по расписанию."],
  ["2025", "Продажи и поддержка", "Собирал системы для отделов продаж и поддержки на трёх языках."],
  ["Сейчас", "Гайды и консультации", "Показываю, как собрать свою систему и менять её, когда меняется задача."],
];
const principles = [
  ["Сначала замер", "Сколько часов уходит на отчёт? Сколько заявок осталось без ответа? Выбираем одну цифру и замеряем её до старта."],
  ["Пример из твоей работы", "Приноси таблицу, текст или запись встречи. На них разберём задачу и проверим результат."],
  ["Доступы остаются у тебя", "Работаем в твоих аккаунтах. Ты сможешь сам поправить инструкцию или заменить файл."],
  ["Проверяю на себе", "Для примера открой блог. Статьи для него готовит система, которую я собрал и использую сам."],
];
const faq = [
  {
    q: "С кем ты работаешь?",
    a: "С основателями компаний, предпринимателями и экспертами. Обычно приходят с задачей, которую приходится повторять каждую неделю.",
  },
  {
    q: "Кто проведёт консультацию?",
    a: "Созвонишься со мной. Гайды тоже написал я.",
  },
  {
    q: "Ты пишешь код?",
    a: "Да, использую Node.js и Supabase. Если твоя задача требует отдельной разработки, скажу до старта.",
  },
  {
    q: "Можно задать вопрос до покупки?",
    a: "Напиши мне в Telegram. Если пока выбираешь, с чего начать, на сайте есть бесплатный аудит.",
  },
  {
    q: "Работаешь с теми, кто живёт за пределами России?",
    a: "Работаю онлайн. Консультацию можно провести на русском или английском.",
  },
];

const aboutSchema = {
  "@context": "https://schema.org",
  "@type": "Person",
  "@id": `${siteUrl}/#person`,
  name: "Влад Лямин",
  alternateName: "Vladislav Lyamin",
  url: siteUrl,
  image: {
    "@type": "ImageObject",
    url: `${siteUrl}/portrait.jpg`,
    width: 880,
    height: 1100,
  },
  description:
    "Помогаю собрать личную систему работы на Claude/Codex: гайды, консультации, аудит. 500+ человек обучил, 40+ систем собрал с 2022 года.",
  knowsAbout: [
    "Claude/Codex",
    "Claude Code",
    "Личная AI-система",
    "Обучение работе с AI",
    "AI-автоматизация для одного человека",
  ],
  sameAs: SAME_AS,
  mainEntityOfPage: {
    "@type": "WebPage",
    "@id": `${siteUrl}/about`,
  },
};

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "@id": `${siteUrl}/about#faq`,
  inLanguage: "ru",
  mainEntity: faq.map((item) => ({
    "@type": "Question",
    name: item.q,
    acceptedAnswer: { "@type": "Answer", text: item.a },
  })),
};

export default function AboutPage() {
  return (
    <>
      <main className="ed-wrap bio">
        <section className="bio-hero">
          <div>
            <p className="bio-label">Обо мне</p>
            <h1>Влад <em>Лямин</em></h1>
            <p>С 2022 года собираю системы для бизнеса. Сейчас учу работать с Claude и Codex на твоих задачах — от монтажа рилсов до разбора заявок в Telegram.</p>
            <div className="bio-links">
              <Link href="/products" className="bio-btn">Смотреть продукты <ArrowUpRight size={19} /></Link>
              <a href={TELEGRAM_URL} target="_blank" rel="noreferrer">Написать в Telegram <ArrowUpRight size={18} /></a>
            </div>
          </div>
          <figure>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/portrait-editorial.jpg" width={1012} height={1350} alt="Влад Лямин" fetchPriority="high" />
            <figcaption aria-hidden>Влад Лямин</figcaption>
          </figure>
        </section>
        <dl className="bio-facts">
          {facts.map(([n, text]) => <div key={n}><dt>{n}</dt><dd>{text}</dd></div>)}
        </dl>
        <section className="bio-section">
          <div>
            <h2>С чего <em>начинал</em></h2>
            <p>Я собирал ботов и автоматизировал продажи. Через месяц клиенту нужно было поменять пару условий, и он снова шёл ко мне.</p>
            <p>Теперь на консультации ты сам открываешь свои файлы и запускаешь задачу. Я рядом.</p>
            <ul className="bio-tools" aria-label="Мои инструменты">
              {[...inner, ...outer].filter(({name}) => ["Claude", "Codex", "Telegram", "Supabase", "Obsidian"].includes(name)).map(({name, color, d}) => (
                <li key={name}>
                  <svg viewBox="0 0 24 24" width="31" height="31" fill={color} role="img" aria-label={name}><title>{name}</title><path d={d} /></svg>
                </li>
              ))}
            </ul>
          </div>
          <ol className="bio-list">
            {timeline.map(([year, title, text]) => (
              <li key={year}><span>{year}</span><div><h3>{title}</h3><p>{text}</p></div></li>
            ))}
          </ol>
        </section>
        <section className="bio-section">
          <h2>Как я <em>работаю</em></h2>
          <ol className="bio-list">
            {principles.map(([title, text], i) => (
              <li key={title}><span>0{i + 1}</span><div><h3>{title}</h3><p>{text}</p>{i === 3 && <Link href="/blog">Открыть блог <ArrowUpRight size={18} /></Link>}</div></li>
            ))}
          </ol>
        </section>
        <section className="bio-section" id="faq">
          <div>
            <h2>Частые <em>вопросы</em></h2>
            <Link href="/audit">Пройти бесплатный аудит <ArrowUpRight size={18} /></Link>
          </div>
          <div>
            {faq.map(({q,a}) => (
              <details key={q}>
                <summary>{q}<Plus size={21} /></summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>
        <section className="bio-final">
          <h2>С чего <em>начать?</em></h2>
          <div className="bio-links">
            <Link href="/products/guide" className="bio-btn">Гайд по Claude · {getProduct("guide")?.priceLabel} <ArrowUpRight size={18} /></Link>
            <Link href="/products/consultation">Записаться на разбор <ArrowUpRight size={18} /></Link>
          </div>
        </section>
      </main>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(aboutSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(faqSchema) }} />
    </>
  );
}
