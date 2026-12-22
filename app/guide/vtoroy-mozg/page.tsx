import ToolPair from "@/components/site/ToolPair";
import Link from "next/link";
import type { Metadata } from "next";
import { Arrow } from "@/components/editorial-home/Arrow";

// Unlisted lead-magnet page: reachable only via the direct URL handed out by
// the ChatPlace "ГАЙД" Instagram automation after a subscription check. Not
// in HudFrame PATH_NAMES, not in HudMenu LINKS, not in app/sitemap.ts, not in
// any on-site nav/footer/product listing — noindex below is defense in depth,
// not the only gate. Do NOT link this route from anywhere on the public site.
export const metadata: Metadata = {
  title: "Второй мозг: Claude + Obsidian",
  description:
    "Гайд из 11 шагов: наведи Claude на хранилище Obsidian и больше не объясняй себя заново.",
  robots: { index: false, follow: false },
};


type Step = {
  n: string;
  title: string;
  body: string[];
  code?: { text: string; wrap?: boolean };
};

const steps: Step[] = [
  {
    n: "01",
    title: "Два инструмента, две роли",
    body: [
      "Obsidian — это хранилище. Бесплатное приложение для заметок, которое держит всё как обычные markdown-файлы прямо на твоём компьютере. Заметки связаны друг с другом через [[double brackets]], и эти связи образуют граф, который можно увидеть.",
      "Claude — это мозг поверх этого. Он читает всё хранилище целиком, раскладывает новый материал туда, где ему место, связывает его с тем, что уже есть, и отвечает на вопросы по всему массиву сразу.",
      "Вся система — это текстовые файлы, поэтому ни одна модель не владеет ею единолично. Наведи на ту же папку другую через год — и всё по-прежнему работает.",
    ],
  },
  {
    n: "02",
    title: "Установи Claude Code",
    body: [
      "Скачай десктоп-приложение Claude с claude.com/download и открой вкладку Code. Эта вкладка и есть Claude Code — версия, которая читает и пишет файлы на твоём компьютере.",
      "Нужен платный план. Claude Pro стоит $20 в месяц или $17 при оплате за год, а на бесплатном тарифе Claude Code не запустится. Это единственная статья расходов во всей сборке. Всё остальное ниже — бесплатно.",
    ],
  },
  {
    n: "03",
    title: "Создай хранилище",
    body: [
      "Скачай Obsidian с obsidian.md. Создай новое хранилище, назови его brain, выбери папку, где оно будет лежать. Эта папка отныне — твой второй мозг.",
      "Создай одну заметку, набери фразу, а затем набери [[goals]]. Слово в скобках превращается в ссылку. Именно эта простая механика — заметки, ссылающиеся на заметки, — и есть то, что Claude будет делать за тебя в большом масштабе.",
    ],
  },
  {
    n: "04",
    title: "Открой дверь в хранилище",
    body: [
      "Claude дотягивается до хранилища через плагин. В Obsidian открой Settings, нажми Community plugins, включи их, затем зайди в Browse и установи Local REST API.",
      "Включи плагин, открой его настройки и скопируй API key. Не закрывай Obsidian. Дверь работает, только пока приложение открыто.",
    ],
  },
  {
    n: "05",
    title: "Подключи Claude через MCP",
    body: ["На вкладке Code вставь это, подставив свой ключ:"],
    code: {
      text: `claude mcp add-json obsidian-vault '{
  "type": "stdio",
  "command": "uvx",
  "args": ["mcp-obsidian"],
  "env": {
    "OBSIDIAN_API_KEY": "PASTE-YOUR-KEY",
    "OBSIDIAN_HOST": "127.0.0.1",
    "OBSIDIAN_PORT": "27124"
  }
}'`,
    },
  },
  {
    n: "05",
    title: "",
    body: [
      "Плагин показывает ключ со словом Bearer перед ним. Это слово выброси. Вставляй только строку из букв и цифр, которая идёт после него.",
      "mcp-obsidian — самый проверенный мост, с тысячами звёзд на GitHub. Проверь его: набери «выведи список всех файлов в моём хранилище». Если Claude зачитает тебе твои заметки в ответ — дверь открыта.",
    ],
  },
  {
    n: "06",
    title: "Загрузи себя в этот мозг",
    body: ["Пустой мозг бесполезен, и не нужно вбивать весь свой профиль руками. Пусть Claude сам возьмёт у тебя интервью. Вставь:"],
    code: {
      wrap: true,
      text: `Ты настраиваешь мой второй мозг. Бери у меня интервью по ОДНОМУ вопросу за раз,
чтобы собрать мой профиль: кто я и чем занимаюсь, мои цели на этот год, как я хочу,
чтобы ты со мной общался, мои сильные и слабые стороны, мои текущие проекты. Жди
каждого ответа. Когда закончишь, запиши всё это в CLAUDE.md в корне хранилища, с
заголовками, чтобы ты подгружал это в каждой сессии.`,
    },
  },
  {
    n: "06",
    title: "",
    body: [
      "Отвечай так, будто вводишь в курс дела нового сооснователя. Чем честнее ответы, тем лучше мозг тебя знает. Когда интервью закончится, в CLAUDE.md будет твой контекст — и тебе больше не придётся объяснять себя заново.",
    ],
  },
  {
    n: "07",
    title: "Своруй структуру Карпати",
    body: [
      "В апреле 2026 года Андрей Карпати опубликовал паттерн, который назвал LLM Wiki. Держится он на двух папках.",
      "raw/ хранит неизменяемые источники — статьи, транскрипты, PDF и скриншоты, которые Claude читает, но никогда не правит. wiki/ хранит страницы, которые Claude пишет на их основе: саммари, страницы-концепции, перекрёстные ссылки.",
      "Вики ты не пишешь никогда. Claude собирает её в тот момент, когда появляется новый источник, а затем прогоняет проход-проверку (lint), который ловит битые ссылки и противоречия. У самого Карпати в одном прогоне тема разрослась примерно до 100 статей и 400 000 слов — и он не написал ни одной страницы вручную.",
      "Скажи Claude: «Настрой raw/ и wiki/. Когда я кладу файл в raw/, прочитай его, напиши или обнови соответствующие страницы wiki/ и свяжи их ссылками».",
    ],
  },
  {
    n: "08",
    title: "Научи Claude диалекту Obsidian",
    body: [
      "Claude пишет на обычном markdown. Он не знает ни [[wikilinks]], ни callout-блоков, ни Bases, ни Canvas — пока ты ему это не покажешь.",
      "Стеф Анго, CEO Obsidian, это исправил. В его репозитории kepano/obsidian-skills лежат 5 официальных Agent Skills под форматы Obsidian: markdown, Bases, Canvas, CLI и извлечение из веба. Просто положи содержимое репозитория в папку .claude в корне хранилища.",
      "Теперь заметки Claude получаются собранными вручную, а не «почти правильными». Скиллы следуют открытой спецификации Agent Skills, поэтому работают и в Codex, и в других агентах — а ты остаёшься ни к чему не привязан.",
    ],
  },
  {
    n: "09",
    title: "Прокачай мост",
    body: [
      "mcp-obsidian из шага 05 — это дверь. Дальше можно добавить то, что видит сквозь неё смысл, а не только файлы.",
      "obsidian-mcp-tools (jacksteamdev, 800+ звёзд на GitHub) ставится поверх того же Local REST API и добавляет Claude поиск по смыслу заметки, а не по точному слову, плюс запуск твоих собственных Templater-шаблонов прямо из чата.",
      "Семантический поиск ему даёт плагин Smart Connections (5000+ звёзд) — он строит локальную векторную базу твоего хранилища на устройстве, без API-ключей и без отправки заметок наружу. Поставь его первым, obsidian-mcp-tools подключится к нему сам.",
      "И один плагин на другом конце: официальный Obsidian Web Clipper сохраняет статьи и транскрипты YouTube в чистый markdown с готовым frontmatter прямо в raw/. Меньше рутины перед тем, как Claude возьмётся за файл.",
    ],
  },
  {
    n: "10",
    title: "Добавь живые данные — и уходи",
    body: ["Статичные заметки — это половина мозга. Подключи то, что меняется. Для Google Calendar выполни:"],
    code: { text: "claude mcp add google-workspace uvx workspace-mcp --tools calendar" },
  },
  {
    n: "10",
    title: "",
    body: [
      "Дай доступ на чтение, а затем скажи: «Прочитай сегодняшний календарь, занеси в мои задачи всё, что я пообещал на каждой встрече, и пометь всё, у кого нет ясного следующего шага».",
      "Когда твои процессы устоятся — поставь их на расписание. Открой вкладку Schedule, добавь ежедневную задачу на 7 утра и вели ей раскладывать всё новое по raw/, проставлять ссылки, помечать заметки, которые устарели, и писать сводку в три строки о том, что изменилось за ночь.",
      "Одно правило, которое ты не нарушаешь: доступом управляют ключи, а не промпты. «Не удаляй это» — это пожелание. Ключ только на чтение, с ограниченной областью — это настройка. Если агент может удалить файл — однажды он это сделает.",
    ],
  },
  {
    n: "11",
    title: "Пропусти всю настройку: четыре бесплатных репозитория",
    body: [
      "Если собирать с нуля не хочется, сообщество уже упаковало всё целиком.",
      "AgriciDaniel/claude-obsidian — это самоорганизующийся мозг по паттерну Карпати: 15 скиллов Claude Code и пресеты под PARA, Zettelkasten и другие методы.",
      "eugeniughelbur/obsidian-second-brain даёт 43 команды вроде /obsidian-save, /obsidian-daily и /obsidian-find и работает сразу в Claude, Codex и Gemini.",
      "coleam00/second-brain-starter проводит с тобой интервью, пишет план сборки, а затем разворачивает всё целиком из markdown и Python.",
      "ballred/obsidian-claude-pkm (1500+ звёзд) — самый укомплектованный вариант: 4 агента с памятью, 10 скиллов, автокоммит изменений в git и готовые еженедельные и ежемесячные обзоры хранилища.",
      "Склонируй любой. И перекрои под себя.",
    ],
  },
];

function CodeBlock({ text, wrap }: { text: string; wrap?: boolean }) {
  return (
    <pre
      className="s-body"
      style={{
        marginTop: 20,
        padding: "16px 20px",
        borderRadius: "var(--s-r-md)",
        background: "var(--s-soft)",
        overflowX: "auto",
        fontSize: 14,
        lineHeight: 1.6,
        whiteSpace: wrap ? "pre-wrap" : "pre",
      }}
    >
      {text}
    </pre>
  );
}

const col = { maxWidth: "68ch", marginLeft: "auto", marginRight: "auto" } as const;

export default function SecondBrainGuidePage() {
  return (
    <main className="ed-read" id="guide-top">
      <section className="s-sec" style={{ paddingTop: 64 }}>
        <div style={col}>
          <ToolPair names={["Claude","Obsidian"]}/>
          <p className="s-small" style={{ margin: 0 }}>Гайд из 11 шагов</p>
          <h1 className="s-h2" style={{ marginTop: 16, fontSize: "clamp(32px, 5vw + 8px, 64px)" }}>
            Второй мозг <em>в Obsidian</em>
          </h1>
          <p className="s-sub" style={{ maxWidth: "none" }}>
            Подключи Claude к заметкам, чтобы каждый раз не объяснять заново, чем ты занимаешься.
          </p>
          <details className="ed-toc">
            <summary>Содержание гайда</summary>
            {steps.filter(step => step.title).map(step =>
              <a key={step.n} href={`#step-${step.n}`}>{step.n} · {step.title}</a>)}
          </details>
        </div>
      </section>

      <section className="s-sec">
        <div style={col} className="s-body">
          <p style={{ margin: 0 }}>
            30-летний фрилансер-разработчик из Лиссабона держал свои лучшие мысли сразу в 5 местах. Приложение для
            заметок, 30 вкладок в браузере, доска в Notion, которую он перестал открывать, и 40 заброшенных чатов с
            Claude, которые он уже никогда не найдёт. Каждый проект начинался одинаково: 20 минут на то, чтобы по
            памяти восстановить контекст, а к пятнице большая часть его всё равно терялась.
          </p>
          <p style={{ margin: "20px 0 0" }}>
            Потом он перестал вываливать свою жизнь в окно чата и начал наводить Claude на папку. Один вечер
            настройки. К концу месяца он открыл свой граф в Obsidian и замер, потому что эта штука знала связи, о
            которых он сам уже забыл.
          </p>
          <p style={{ margin: "20px 0 0" }}>
            Та же сборка, шаг за шагом, написанная для того, кто никогда не открывал ни Claude Code, ни Obsidian. Один
            вечер настройки — и у тебя хранилище, которое раскладывает себя само в 7 утра, и модель, которая
            открывает каждую сессию, уже зная твою работу.
          </p>
        </div>
      </section>

      <section className="s-sec">
        <div style={col}>
          {steps.map((step, i) => (
            <div
              key={i} id={step.title ? `step-${step.n}` : undefined}
              className="grid min-w-0 gap-4 md:grid-cols-[72px_1fr]"
              style={{ padding: "28px 0", borderTop: i > 0 ? "1px solid var(--s-soft-2)" : 0 }}
            >
              <p className={`s-h3 ${step.title ? "" : "hidden md:block"}`} style={{ color: "var(--s-signal)" }}>
                {step.title ? step.n : ""}
              </p>
              <div className="min-w-0">
                {step.title && <h2 className="s-h3">{step.title}</h2>}
                <div className="s-body" style={{ marginTop: step.title ? 16 : 0, display: "grid", gap: 16 }}>
                  {step.body.map((p, j) => (
                    <p key={j} style={{ margin: 0 }}>
                      {p}
                    </p>
                  ))}
                </div>
                {step.code && <CodeBlock text={step.code.text} wrap={step.code.wrap} />}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="s-sec">
        <div style={col}>
          <h2 className="s-h2" style={{ fontSize: "clamp(32px, 4vw + 8px, 56px)" }}>Что у тебя в итоге</h2>
          <div className="s-body" style={{ marginTop: 24, display: "grid", gap: 20 }}>
            <p style={{ margin: 0 }}>
              До этого Claude забывает тебя в ту же секунду, как ты закрываешь вкладку. Весь контекст держишь ты — и
              большую часть его теряешь.
            </p>
            <p style={{ margin: 0 }}>После — хранилище держит всё, а модель подхватывает с того места, где остановилась.</p>
            <p style={{ margin: 0 }}>
              Поработай так неделю — и это приложение для заметок. Поработай месяц — и это справочная система.
              Поработай полгода — и это движок знаний, который не заменит никакой объём гугления, потому что каждая
              новая заметка связывается со всем, что уже накоплено.
            </p>
            <p style={{ margin: 0, fontWeight: 700, color: "var(--green)" }}>Та же подписка. Совершенно другая машина.</p>
          </div>
        </div>
      </section>
      <nav className="ed-end"><a href="#guide-top">К началу ↑</a><Link href="/products/consultation">Разобрать свою задачу <Arrow /></Link></nav>
    </main>
  );
}
