import type { Metadata } from "next";
import Link from "next/link";
import { SITE_URL } from "@/lib/site";
import { jsonLd } from "@/lib/json-ld";
import { TELEGRAM_URL } from "@/lib/products";

const siteUrl = SITE_URL;

export const metadata: Metadata = {
  title: "Обо мне: личная система работы на Claude/Codex",
  description:
    "Влад Лямин. Четвёртый год работаю с нейросетями каждый день: гайды, консультации и аудит для тех, кто собирает личную систему работы на нейросетях.",
  alternates: { canonical: `${siteUrl}/about` },
  openGraph: {
    title: "Обо мне — Влад Лямин",
    description:
      "Влад Лямин. Четвёртый год работаю с нейросетями каждый день: гайды, консультации и аудит для тех, кто собирает личную систему работы на нейросетях.",
    type: "profile",
    url: `${siteUrl}/about`,
    locale: "ru_RU",
    images: [{ url: `${siteUrl}/portrait.jpg`, width: 880, height: 1100, alt: "Влад Лямин" }],
  },
};

const facts = [
  { n: "2022", text: "с этого года AI стал основной рабочей средой" },
  { n: "40+", text: "систем собрал руками на своих и чужих данных" },
  { n: "500+", text: "человек научил работать с Claude/Codex" },
];

const timeline = [
  {
    year: "2022",
    title: "Первые системы",
    text: "Бот на Claude/Codex API, контентные процессы, личные помощники. AI стал рабочей средой, а не игрушкой.",
    now: false,
  },
  {
    year: "2023–24",
    title: "От промптов к процессам",
    text: "Разрозненные инструменты превратились в связки: база знаний, автоматизации по расписанию, голос бренда.",
    now: false,
  },
  {
    year: "2025",
    title: "40+ систем, 500+ учеников",
    text: "Продажи, маркетинг, поддержка, контент. Стало видно, что держится без меня, а что нет.",
    now: false,
  },
  {
    year: "Сейчас",
    title: "Личная система на Claude/Codex",
    text: "Гайды, консультации и аудит для тех, кто хочет закрывать одному задачи, под которые обычно нанимают людей.",
    now: true,
  },
] as const;

const principles = [
  {
    title: "Сначала замер, потом инструмент",
    text: "Пока не названа цифра, которую меняем, обсуждать нечего. Часы, заявки, рубли.",
  },
  {
    title: "Первый результат за день",
    text: "Рабочий сценарий на твоих данных за 1–3 дня, а не курс на три месяца.",
  },
  {
    title: "Всё остаётся у тебя",
    text: "Подписки, доступы и знания твои. Система должна работать, когда меня рядом нет.",
  },
  {
    title: "Проверяю на себе",
    text: "Не советую то, чем не пользуюсь сам. Каждый приём из гайдов стоит в моей ежедневной работе.",
  },
];

const faq = [
  {
    q: "С кем ты работаешь?",
    a: "С фаундерами, соло-предпринимателями и экспертами, которые сами принимают решения и отвечают за деньги. Не с теми, кто «просто изучает AI».",
  },
  {
    q: "Ты агентство?",
    a: "Нет. Гайды, консультации и аудит веду сам: ты разговариваешь с тем же человеком, который это всё собрал.",
  },
  {
    q: "Ты разработчик?",
    a: "Пишу код, когда он нужен: Node.js, Supabase, Claude/Codex API. Но продаю не код, а понимание, как выстроить работу с Claude. Если задаче нужна отдельная разработка, скажу до старта.",
  },
  {
    q: "Можно задать вопрос, ничего не покупая?",
    a: "Да. Бесплатный аудит на сайте: 7 вопросов, 5 минут, карта точек, где Claude/Codex окупится. Если нужен разбор конкретной задачи, есть час один на один за 3850 ₽.",
  },
  {
    q: "Работаешь с теми, кто не в России?",
    a: "Да, всё онлайн. Гайды и консультации на русском и английском, отдельное приложение в гайде разбирает доступ и оплату Claude/Codex из России.",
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
  sameAs: ["https://telegram.me/lyaminvl"],
  mainEntityOfPage: {
    "@type": "WebPage",
    "@id": `${siteUrl}/about`,
  },
};

const W = { maxWidth: 1200, margin: "0 auto" } as const;
const grid = (min: number) =>
  ({ display: "grid", gap: 10, gridTemplateColumns: `repeat(auto-fit, minmax(min(100%, ${min}px), 1fr))` }) as const;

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
      <main>
        {/* Герой: фото в арке на зелёном круге */}
        <section className="s-sec" style={{ paddingTop: 32 }}>
          <div style={{ ...W, display: "grid", gap: 32, alignItems: "center", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 340px), 1fr))" }}>
            <div>
              <p className="s-small" style={{ margin: "0 0 16px" }}>Обо мне</p>
              <h1 className="s-h2">Четвёртый год работаю с нейросетями каждый день</h1>
              <p className="s-sub" style={{ maxWidth: "36ch" }}>
                Я Влад Лямин. Внедряю AI в бизнесы, обучаю команды, а также показываю, как одному
                человеку собрать систему, которая работает как команда.
              </p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 28 }}>
                <Link href="/products" className="s-btn">Смотреть продукты</Link>
                <a href={TELEGRAM_URL} target="_blank" rel="noreferrer" className="s-btn s-btn--ghost">
                  Написать в Telegram
                </a>
              </div>
            </div>
            <div style={{ position: "relative", width: "min(80vw, 400px)", aspectRatio: "1 / 0.9", margin: "0 auto", overflow: "hidden" }}>
              <div style={{ position: "absolute", inset: "0 0 auto 0", aspectRatio: "1", borderRadius: "50%", background: "var(--s-green)" }} />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/portrait-editorial.jpg"
                alt="Влад Лямин"
                width="1012"
                height="1350"
                style={{ position: "absolute", left: "19%", bottom: 0, width: "62%", height: "72%", objectFit: "cover", objectPosition: "50% 18%", borderRadius: "999px 999px 0 0" }}
              />
            </div>
          </div>
        </section>

        {/* Факты */}
        <section className="s-sec">
          <div style={{ ...W, ...grid(240) }}>
            {facts.map((f) => (
              <div key={f.n} className="s-card">
                <p className="s-price" style={{ margin: 0, fontSize: "clamp(48px, 6vw, 80px)" }}>{f.n}</p>
                <p className="s-body" style={{ margin: "12px 0 0" }}>{f.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* История */}
        <section className="s-sec">
          <div style={W}>
            <p className="s-small" style={{ margin: "0 0 16px" }}>Как я к этому пришёл</p>
            <div style={{ ...grid(340), gap: 32 }}>
              <div>
                <p className="s-lead" style={{ color: "var(--s-ink)" }}>
                  Начинал с ботов и автоматизаций для чужого бизнеса. Через три года понял,
                  что продаю не код, а способ думать.
                </p>
                <p className="s-body" style={{ margin: "20px 0 0" }}>
                  В 2022 году собрал первого бота на Claude/Codex API и подключил его к Telegram.
                  Потом были воронки, парсеры, поддержка на трёх языках, контент-фабрика из
                  созвона в четыре артефакта.
                </p>
              </div>
              <div>
                <p className="s-body" style={{ margin: 0 }}>
                  Каждый раз повторялось одно. Система работала, а человек рядом с ней не
                  понимал, как её менять. Через месяц она стояла.
                </p>
                <p className="s-body" style={{ margin: "20px 0 0" }}>
                  Поэтому сменил формат. Теперь не собираю системы за людей, а показываю, как
                  собрать свою: гайды с готовым кодом, час один на один, аудит того, что уже
                  есть. Всё, что советую, сначала проверяю на себе: этот сайт, блог и контент
                  к нему собирает система, о которой я рассказываю.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Траектория */}
        <section className="s-sec">
          <div style={W}>
            <h2 className="s-h2" style={{ maxWidth: "14ch" }}>Как менялся фокус</h2>
            <p className="s-sub">От инструментов к личной системе</p>
            <div style={{ ...grid(260), marginTop: 32 }}>
              {timeline.map((row) => (
                <div key={row.year} className={row.now ? "s-card s-card--green" : "s-card"}>
                  <p className="s-small" style={{ margin: 0, color: row.now ? "#fff" : undefined }}>{row.year}</p>
                  <h3 className="s-h3" style={{ marginTop: 10 }}>{row.title}</h3>
                  <p className="s-body" style={{ margin: "10px 0 0", color: row.now ? "#fff" : undefined }}>{row.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Принципы */}
        <section className="s-sec">
          <div style={W}>
            <h2 className="s-h2" style={{ maxWidth: "14ch" }}>По каким правилам работаю</h2>
            <div style={{ ...grid(320), marginTop: 32 }}>
              {principles.map((p) => (
                <article key={p.title} className="s-card">
                  <h3 className="s-h3">{p.title}</h3>
                  <p className="s-body" style={{ margin: "12px 0 0" }}>{p.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Вопросы */}
        <section className="s-sec">
          <div style={W}>
            <h2 className="s-h2" style={{ maxWidth: "14ch" }}>Вопросы</h2>
            <p className="s-sub">Кому подхожу и как со мной устроена работа</p>
            <div style={{ ...grid(320), marginTop: 32 }}>
              {faq.map((item) => (
                <div key={item.q} className="s-card">
                  <h3 className="s-h3">{item.q}</h3>
                  <p className="s-body" style={{ margin: "12px 0 0" }}>{item.a}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Первый шаг */}
        <section className="s-sec">
          <div style={W}>
            <div className="s-card s-card--green">
              <h2 className="s-h2">Начни с азов</h2>
              <p className="s-lead" style={{ margin: "16px 0 0", color: "#fff", maxWidth: "36ch" }}>
                Самый дешёвый способ проверить, встроится ли Claude/Codex в твою работу.
              </p>
              <div style={{ marginTop: 28 }}>
                <Link href="/products/guide" className="s-btn s-btn--dark">Получить материал</Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(aboutSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(faqSchema) }} />
    </>
  );
}
