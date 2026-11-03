import type { Metadata } from "next";
import Link from "next/link";
import { SITE_URL } from "@/lib/site";

const siteUrl = SITE_URL;
const guideBase = "/guides/codex-content-os";

export const metadata: Metadata = {
  title: "ContentOS — читать, скачать, содержание",
  description:
    "Гайд «ContentOS: конвейер Reels на Codex или Claude Code» — читать онлайн, скачать PDF или стартовый код, полное содержание по разделам.",
  alternates: { canonical: `${siteUrl}${guideBase}` },
  robots: { index: false, follow: true },
  openGraph: {
    title: "ContentOS — читать, скачать, содержание",
    description:
      "Гайд «ContentOS: конвейер Reels на Codex или Claude Code» — читать онлайн, скачать PDF или стартовый код, полное содержание по разделам.",
    type: "website",
    url: `${siteUrl}${guideBase}`,
    locale: "ru_RU",
  },
};

type Section = { n: string; title: string };

const contents: { group: string; sections: Section[] }[] = [
  {
    group: "Стратегия и архитектура",
    sections: [
      { n: "01", title: "Ваша цель и итоговая система" },
      { n: "02", title: "Исходная точка и задачи" },
      { n: "03", title: "Аккаунты и направления" },
      { n: "04", title: "Результат первой недели" },
      { n: "05", title: "Архитектура системы" },
      { n: "06", title: "Технологическая основа" },
      { n: "07", title: "Структура вашего рабочего пространства" },
      { n: "08", title: "Источники материалов: Apple Notes и Apple Photos" },
    ],
  },
  {
    group: "Конвейер и инструменты",
    sections: [
      { n: "09", title: "Монтажный конвейер" },
      { n: "10", title: "Разговорные ролики и аватар" },
      { n: "11", title: "Какие skills подключить" },
      { n: "12", title: "Как вы будете пользоваться системой" },
      { n: "13", title: "Сервисы и роли" },
      { n: "14", title: "ChatGPT Desktop и Codex CLI: два интерфейса" },
      { n: "15", title: "ChatPlace: что именно настраивать" },
      { n: "16", title: "ChatPlace в Codex и Claude Code: подключение MCP" },
      { n: "17", title: "Автопубликация" },
      { n: "18", title: "Контентная логика по направлениям" },
      { n: "19", title: "Качественные посты" },
      { n: "20", title: "Качественные карусели" },
    ],
  },
  {
    group: "Внедрение и результат",
    sections: [
      { n: "21", title: "Ваш семидневный план внедрения" },
      { n: "22", title: "Как будет устроено сопровождение" },
      { n: "23", title: "Критерии готовности" },
      { n: "24", title: "Метрики" },
      { n: "25", title: "Безопасность и приватность" },
      { n: "26", title: "Ответы на ваши вопросы" },
      { n: "27", title: "Что нужно согласовать до старта" },
      { n: "28", title: "Актуальные официальные источники" },
      { n: "29", title: "Итоговая модель работы" },
      { n: "30", title: "С чего начинается работа" },
      { n: "31", title: "Технический стартовый пакет" },
    ],
  },
  {
    group: "Техническая часть",
    sections: [
      { n: "32", title: "Установка агента: Codex или Claude Code" },
      { n: "33", title: "Установка монтажных зависимостей" },
      { n: "34", title: "Готовый каркас AGENTS.md" },
      { n: "35", title: "Готовый каркас $reel-skill" },
      { n: "36", title: "Остальные skills: минимальные спецификации" },
      { n: "37", title: "Техническое ТЗ на развитие стартового reels-pipeline" },
      { n: "38", title: "Первая тестовая задача для нового pipeline" },
      { n: "39", title: "Практические команды по дням" },
      { n: "40", title: "Итог семи рабочих дней" },
    ],
  },
];

const downloads = [
  {
    n: "01",
    label: "Читать онлайн",
    meta: "HTML · оглавление, поиск по разделам",
    href: `${guideBase}/index.html`,
    cta: "Открыть гайд",
  },
  {
    n: "02",
    label: "Скачать PDF",
    meta: "Для офлайн-чтения и печати",
    href: `${guideBase}/ContentOS.pdf`,
    cta: "Скачать PDF",
  },
  {
    n: "03",
    label: "Стартовый код",
    meta: "ContentOS-starter.zip — рабочий ingest/render/qa",
    href: `${guideBase}/ContentOS-starter.zip`,
    cta: "Скачать код",
  },
];

export default function GuideNavigationPage() {
  return (
    <main>
      <section className="s-sec" style={{ paddingTop: 64 }}>
        <nav aria-label="Хлебные крошки">
          <Link href="/products/guide" className="s-link s-small">
            &larr; О продукте
          </Link>
        </nav>
        <p className="s-small" style={{ margin: "40px 0 0" }}>ContentOS · материалы гайда</p>
        <h1 className="s-h2" style={{ marginTop: 16, maxWidth: "16ch" }}>
          Читай, скачивай, смотри содержание
        </h1>
        <p className="s-sub">
          Один и тот же гайд в трёх форматах — выбирай удобный. Ниже полное содержание по разделам, чтобы сразу найти
          нужную тему.
        </p>
      </section>

      <section className="s-sec">
        <div className="grid gap-3 md:grid-cols-3">
          {downloads.map((d) => (
            <a key={d.label} href={d.href} className="s-card" style={{ display: "block", color: "#fff", textDecoration: "none" }}>
              <p className="s-small" style={{ margin: 0 }}>{d.meta}</p>
              <h3 className="s-h3" style={{ marginTop: 12 }}>{d.label}</h3>
              <span className="s-link" style={{ display: "inline-block", marginTop: 24, fontWeight: 700 }}>
                {d.cta}
              </span>
            </a>
          ))}
        </div>
      </section>

      <section className="s-sec">
        <p className="s-small" style={{ margin: 0 }}>40 разделов</p>
        <h2 className="s-h2" style={{ marginTop: 16 }}>Что где смотреть</h2>

        <div className="grid gap-3 md:grid-cols-2" style={{ marginTop: 40 }}>
          {contents.map((block) => (
            <div key={block.group} className="s-card">
              <h3 className="s-h3">{block.group}</h3>
              <ul className="s-list" style={{ marginTop: 20 }}>
                {block.sections.map((s) => (
                  <li key={s.n}>
                    <span className="s-small">{s.n}</span> {s.title}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="s-card s-card--green" style={{ marginTop: 12 }}>
          <h3 className="s-h3">Гайд обновляется</h3>
          <p className="s-body" style={{ margin: "12px 0 0", maxWidth: "60ch", color: "#fff" }}>
            Ссылка на онлайн-версию остаётся той же — при выходе апдейта просто заходи заново. Форма подписки на
            уведомления есть прямо в начале гайда.
          </p>
        </div>
      </section>
    </main>
  );
}
