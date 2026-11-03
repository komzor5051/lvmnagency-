import type { Metadata } from "next";
import Link from "next/link";
import { Unbounded } from "next/font/google";
import { TELEGRAM_URL } from "@/lib/products";
import { Accordion } from "@/components/kalka/Interactive";
import { AssembleHero } from "@/components/system/AssembleHero";
import { Countdown } from "@/components/system/Countdown";
import { BlocksDiagram, type Block } from "@/components/system/BlocksDiagram";
import { SystemJsonLd } from "@/components/seo/SystemJsonLd";
import "./system.css";

export const metadata: Metadata = {
  title: "СИСТЕМА — клуб специалистов и предпринимателей, которые собирают свою работу с нейросетями",
  description:
    "Каждый месяц собираем один блок твоей работы: время, внимание, заявки, деньги, голова. Месяц 1 — настройка Claude Code под твою работу: четыре урока, онлайн-эфир по воскресеньям, записи в канале. Следующий поток стартует 23 ноября с месяца 2, челленджа «Следующая тысяча»; уроки месяца 1 в записях. 3500 ₽ в месяц.",
};

// Landing for the paid club «СИСТЕМА» (renamed from «Лаборатория» 2026-10-11,
// moved from /lab — redirect lives in next.config.ts). Sold as a monthly
// challenge, not a subscription to content. Offer source of truth: Obsidian
// «03 Бизнес/Продукты/СИСТЕМА — упаковка единого продукта (2026-10).md».
// Visual: white engineering tracing paper (kalka.css). Copy passed
// ~/.tov/tovlint.mjs — keep edits in Влад's voice (ты, no «!», AI helps,
// never «пишет за тебя»).

// Шрифт СИСТЕМЫ: широкий жирный гротеск с кириллицей, референс — Black&Wood.
const sys = Unbounded({ subsets: ["cyrillic", "latin"], weight: ["700", "900"], variable: "--font-sys" });

// Даты текущего набора. Меняются раз в месяц вместе с челленджем.
// Второй поток (решение Влада 24.10): новые участники заходят 23 ноября сразу
// в месяц 2 «Внимание» вместе с первым потоком, месяц 1 проходят по записям.
const ENROLL_UNTIL = "22 ноября";
const START = "23 ноября";
const MONTH2_START = START;
const ENROLL_DEADLINE = "2026-11-22T23:59:00+03:00";

// Сколько человек в клубе. Первый поток (с 19 октября) — 5 оплат.
const MEMBERS = 5;

// Месяц 2, челлендж «Следующая тысяча» (с 23 ноября): большая цель — ближайшая
// круглая тысяча у каждого, цель месяца — MONTH_GOAL к своей цифре.
const MONTH_GOAL = "+10%";

// Пять блоков системы. Каждый месяц клуб собирает один, current — идёт сейчас.
const blocks: Block[] = [
  {
    n: "01",
    name: "Время",
    what: "Рутина уходит в нейросети. Новым участникам — в записях.",
    goal: "Claude Code настроен под твою работу, рутина уходит к нему",
    link: "Освобождает часы под Внимание и Заявки. Четыре урока и записи эфиров открываются сразу после оплаты.",
  },
  {
    n: "02",
    name: "Внимание",
    what: "Соцсети, охват, подписчики.",
    goal: "Следующая тысяча подписчиков, +10% за месяц",
    link: "Кормит Заявки: без людей, которые тебя видят, продавать некому. С этого блока заходит следующий поток.",
    current: true,
  },
  {
    n: "03",
    name: "Заявки",
    what: "Как подписчики становятся клиентами.",
    goal: "Первые заявки из блога",
    link: "Превращает Внимание в Деньги. Держится на оффере и быстром ответе в директ.",
  },
  {
    n: "04",
    name: "Деньги",
    what: "Продукт, чек, оффер.",
    goal: "Упаковать продукт или поднять чек",
    link: "Результат блоков до него. Здесь решаешь, сколько стоит твоя работа.",
  },
  {
    n: "05",
    name: "Голова",
    what: "Второй мозг, фокус, планы.",
    goal: "Вся работа в одной системе",
    link: "Держит всю систему: решения, планы и знания лежат в одном месте, а не в голове.",
  },
];

// Пример полос в месяце 2 «Следующая тысяча». Иллюстрация механики, не участники.
const paths = [
  { from: 340, to: 1000, label: "первая тысяча" },
  { from: 870, to: 1000, label: "первая тысяча" },
  { from: 2400, to: 3000, label: "третья тысяча" },
];

// VSL-ролик. Файл кладём в public/video/ (видео отдаёт сам VPS, без YouTube:
// в России он тормозит). Пока VSL_SRC пустой, вместо плеера стоит заглушка.
// VSL_RATIO: "16/9" для горизонтального ролика, "9/16" для вертикального.
const VSL_SRC = "";
const VSL_POSTER = "";
const VSL_RATIO: "16/9" | "9/16" = "16/9";

// Цена (решение Влада 24.10): следующий поток платит 3500 ₽/мес, ранняя цена
// 2200 ₽ была только для первого набора. Оплата идёт только через бота, цену
// в боте держит PRICE_RUB в ~/system-bot/src/config.mjs, в lava — оффер
// «Вход в лабораторию». Менять в трёх местах сразу.
const PRICE = "3500 ₽";

const month = [
  {
    n: "01",
    title: "Старт",
    body: `${START} выходит первый урок месяца «Внимание». Уроки месяца 1 по Claude Code уже лежат в канале, проходишь их в своём темпе.`,
    note: "записи месяца 1 сразу",
  },
  {
    n: "02",
    title: "Урок в понедельник",
    body: "Раз в неделю в канале выходит один урок и материал под него: что делать, какой промпт, какой файл.",
    note: "четыре урока",
  },
  {
    n: "03",
    title: "Отчёт в пятницу",
    body: "Каждый пишет в чат, как прошла неделя: что сделал, что сработало, где застрял. Читаем друг друга и отвечаем. Плохую неделю видно так же, как хорошую.",
    chart: true,
  },
  {
    n: "04",
    title: "Эфир по воскресеньям",
    body: "Разбираем, что у кого вышло, и настраиваем следующий шаг на твоей работе.",
    dim: "12:00 МСК · 1,5–2 часа",
  },
  {
    n: "05",
    title: "Записи в канале",
    body: "Каждый эфир записывается и остаётся в канале. Пропустил — смотришь вечером, вопросы задаёшь в чате.",
    note: "запись каждого эфира",
  },
  {
    n: "06",
    title: "Итоги",
    body: "Эфир итогов в конце месяца. Смотрим таблицу: кто сколько прибавил к своей цифре.",
    note: "результат месяца 2",
  },
];

// Подробности четырёх уроков месяца 1.
const lessons = [
  { n: "1", title: "Claude Code на компьютере", body: "Ставим Claude Code на Mac или Windows, по шагам. Первая команда в тот же день." },
  { n: "2", title: "Проекты и CLAUDE.md", body: "Раскладываем работу по папкам и пишем файл CLAUDE.md «Обо мне», чтобы Claude Code знал твой контекст." },
  { n: "3", title: "Скиллы и автоматизация", body: "Повторяющиеся задачи уходят в одну команду. Одна задача запускается по расписанию." },
  { n: "4", title: "Голос и база знаний", body: "Claude пишет как ты. Собираем банк из 30 тем к месяцу 2." },
];

// Четыре урока месяца 1 — для списка в финале.
const weeks = [
  { name: "Запись урока 1. Claude Code на компьютере" },
  { name: "Запись урока 2. Проекты и CLAUDE.md" },
  { name: "Запись урока 3. Скиллы и автоматизация" },
  { name: "Запись урока 4. Голос и база знаний" },
];

const stack = [
  { item: "Четыре эфира с разбором твоих задач", value: "15 400 ₽", why: "4 × час консультации" },
  { item: "ContentOS — гайд по контент-конвейеру", value: "2490 ₽", why: "цена отдельно" },
  { item: "Гайд по Claude", value: "590 ₽", why: "цена отдельно" },
  { item: "Четыре урока месяца 1 по Claude Code в записях", value: "входит", why: "" },
  { item: "Уроки по неделям, канал с записями, чат", value: "входит", why: "" },
];

const faq = [
  {
    title: "Мне нужен мощный компьютер?",
    body: "Нет. Claude Code работает на обычном Mac или Windows. Тяжёлую работу делает сервер Anthropic.",
  },
  {
    title: "Я никогда не открывал терминал",
    body: "Урок 1 из записей начинается с установки, по шагам. Кто застрял, разбираем в чате и на эфире.",
  },
  {
    title: "Нужна платная подписка Claude?",
    body: "Для Claude Code нужен тариф Pro, 20 долларов в месяц. Как оплатить из России, есть в чек-листе в канале и в гайде по Claude.",
  },
  {
    title: "Нужен ли опыт с нейросетями?",
    body: "Опыт не нужен. В канале есть чек-лист, как настроить доступ из России и начать.",
  },
  {
    title: "Я захожу сразу в месяц 2. Как же Claude Code?",
    body: `Четыре урока месяца 1 и записи эфиров открываются сразу после оплаты. Проходишь их в своём темпе, вопросы задаёшь в чате. С ${MONTH2_START} идёт челлендж «Следующая тысяча»: цель месяца — ${MONTH_GOAL} к своей цифре подписчиков.`,
  },
  {
    title: "У меня нет Instagram, только Threads или Telegram",
    body: `Цель та же, ${MONTH_GOAL} к своей цифре, только на твоей площадке.`,
  },
  {
    title: "Когда можно зайти?",
    body: `Только к старту месяца, все начинают в один день. Набор в следующий поток идёт до ${ENROLL_UNTIL}, старт ${START}. Кто опоздал, заходит в следующий.`,
  },
  {
    title: "Это клуб про Claude Code?",
    body: "Месяц 1 — да, он в записях: настраиваешь Claude Code под свою работу. Дальше каждый месяц один блок: внимание, заявки, деньги, голова.",
  },
  { title: "Я пропущу эфир, что тогда?", body: "Запись появится в канале, а вопросы можно задать в чате." },
  {
    title: "Как оплатить?",
    body: "Через бота @Systemaiclubbot. Он пришлёт ссылку на оплату картой РФ в рублях или зарубежной картой в евро, там же Apple Pay и PayPal. После оплаты бот выдаст личные ссылки в канал и чат.",
  },
];

const H2 =
  "font-heading mt-5 max-w-3xl text-balance text-3xl font-extrabold leading-[1.05] tracking-[-0.03em] md:text-5xl";

// Все кнопки ведут в бота: он выставляет счёт lava, привязывает оплату к
// Telegram-аккаунту и выдаёт ссылки в канал и чат. start=site — метка источника.
const PAY_URL = "https://t.me/Systemaiclubbot?start=site";

function Cta({ label, href = PAY_URL, ghost = false }: { label: string; href?: string; ghost?: boolean }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={ghost ? "k-btn" : "rz-btn rz-btn--solid"}>
      {label}
      <span aria-hidden="true">&rarr;</span>
    </a>
  );
}

// Одна кнопка: оплата в рублях и в евро — внутри бота.
function PayButtons({ center = false }: { center?: boolean }) {
  return (
    <div className={`flex flex-wrap gap-3 ${center ? "justify-center" : ""}`}>
      <Cta label={`Вступить через бота · ${PRICE}`} />
    </div>
  );
}

function MiniChart() {
  return (
    <svg viewBox="0 0 200 60" preserveAspectRatio="none" className="k-diagonal k-chart mt-6 h-16 w-full" aria-hidden="true">
      <path d="M0 52 L40 46 L80 49 L120 34 L160 30 L200 12" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

export default function SystemPage() {
  return (
    <div className={`k-page sys ${sys.variable}`}>
      <main>
        {/* Первый экран: буквы собираются в СИСТЕМА */}
        <AssembleHero
          eyebrow={
            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
              <Link href="/products" className="k-mono hover:text-[#15161a]">
                &larr; Все продукты
              </Link>
              <span className="k-mono">клуб · месяц 2 «Внимание» · старт {START}</span>
            </div>
          }
        >
          <p className="text-[17px] leading-[1.6] text-[#6b6e78] md:text-[19px]">
            Клуб специалистов и предпринимателей, которые выстраивают свою работу с нейросетями.
          </p>
          <div className="mt-8">
            <PayButtons center />
          </div>
          <p className="k-mono mt-5 !text-[#15161a]">
            {PRICE} / месяц · набор до {ENROLL_UNTIL} · в клубе {MEMBERS} участников
          </p>
          <p className="k-mono mt-4">Месяц 2: следующая тысяча подписчиков · месяц 1 в записях</p>
        </AssembleHero>

        {/* VSL: ролик на 3 минуты сразу после первого экрана. Пока ролика нет, секции нет. */}
        {VSL_SRC && (
        <section className="border-b border-[#15161a]">
          <div className="mx-auto max-w-7xl px-5 py-20 md:px-14 md:py-28">
            <div className="grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:items-center lg:gap-16">
              <div>
                <p className="k-mono inline-block bg-white pr-2">Ролик · 3 минуты</p>
                <h2 data-m="lines" className={H2}>
                  Как устроен месяц в СИСТЕМЕ
                </h2>
                <div data-m="reveal" className="mt-8">
                  <PayButtons />
                </div>
              </div>

              <div
                data-m="reveal"
                className={`k-sheet overflow-hidden ${VSL_RATIO === "9/16" ? "mx-auto w-full max-w-[360px]" : ""}`}
                style={{ aspectRatio: VSL_RATIO }}
              >
                <video
                  className="h-full w-full bg-[#15161a] object-cover"
                  src={VSL_SRC}
                  poster={VSL_POSTER || undefined}
                  controls
                  playsInline
                  preload="metadata"
                />
              </div>
            </div>
          </div>
        </section>
        )}

        {/* Главная идея — негатив кальки */}
        <section
          className="relative text-white"
          style={{
            backgroundColor: "#15161a",
            backgroundImage:
              "linear-gradient(rgba(255,255,255,.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.08) 1px, transparent 1px)",
            backgroundSize: "200px 200px",
          }}
        >
          <div className="mx-auto max-w-7xl px-5 py-24 md:px-14 md:py-32">
            <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-white/50">Главная идея</p>
            <h2
              data-m="lines"
              className="font-heading mt-6 max-w-4xl text-balance text-3xl font-extrabold leading-[1.08] tracking-[-0.03em] md:text-6xl"
            >
              Работа держится на силе воли, пока у тебя нет системы.
            </h2>
            <p data-m="reveal" className="mt-10 max-w-2xl text-[17px] leading-[1.65] text-white/65">
              Ты один отвечаешь за контент, заявки, клиентов и деньги. Неделю держишь всё, потом что-то проседает,
              и через месяц начинаешь заново. СИСТЕМА собирает твою работу по блокам: месяц — один блок, рядом люди
              с той же задачей. Нейросети забирают рутину в каждом блоке, решения остаются за тобой.
            </p>
          </div>
        </section>

        {/* Карта системы: интерактивная схема из пяти блоков вокруг «ТЫ» */}
        <section className="border-b border-[#15161a]">
          <div className="mx-auto max-w-7xl px-5 py-16 md:px-14 md:py-28">
            <p className="k-mono inline-block bg-white pr-2">Карта системы</p>
            <h2 data-m="lines" className={H2}>
              Пять блоков твоей работы. Каждый месяц улучшаем один
            </h2>
            <p data-m="reveal" className="mt-5 max-w-2xl text-[16px] leading-relaxed text-[#6b6e78]">
              Блоки связаны: внимание кормит заявки, заявки дают деньги, время и голова держат всё вместе. Нажми на
              блок, чтобы увидеть его цель.
            </p>

            <div data-m="reveal" className="mt-10 md:mt-14">
              <BlocksDiagram blocks={blocks} start={START} />
            </div>
          </div>
        </section>

        {/* Месяц 1: настройка Claude Code */}
        <section className="border-b border-[#15161a]">
          <div className="mx-auto max-w-7xl px-5 py-20 md:px-14 md:py-28">
            <div className="grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
              <div>
                <p className="k-mono inline-block bg-white pr-2">Месяц 1 · блок «Время» · в записях</p>
                <h2 data-m="lines" className={H2}>
                  Месяц 1 в записях: Claude Code под твою работу
                </h2>
                <div data-m="reveal" className="mt-8 space-y-4 text-[16px] leading-relaxed text-[#6b6e78]">
                  <p>
                    <strong className="text-[#15161a]">Что делаем:</strong> ставим Claude Code на твой компьютер,
                    собираем под него твои проекты и учим работать так, как работаешь ты.
                  </p>
                  <p>
                    <strong className="text-[#15161a]">Как проходишь:</strong> первый поток идёт по месяцу 1 с 19
                    октября по 22 ноября. Тебе уроки и записи эфиров открываются сразу после оплаты, проходишь их в
                    своём темпе. Вопросы задаёшь в чате.
                  </p>
                  <p>
                    <strong className="text-[#15161a]">Результат:</strong> Claude Code настроен под твою работу и
                    делает часть твоих задач.
                  </p>
                </div>
              </div>

              <div data-m="reveal" className="k-sheet self-start p-7 pt-9 md:p-10">
                <span className="k-sheet-index">четыре урока · записи</span>
                <ul className="space-y-7">
                  {lessons.map((l) => (
                    <li key={l.n}>
                      <div className="flex items-baseline justify-between gap-4">
                        <p className="font-heading text-xl font-bold tracking-[-0.02em]">{l.title}</p>
                        <p className="k-mono">урок {l.n}</p>
                      </div>
                      <p className="mt-2 text-[15px] leading-relaxed text-[#6b6e78]">{l.body}</p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Месяц 2: челлендж «Следующая тысяча» */}
        <section className="border-b border-[#15161a]">
          <div className="mx-auto max-w-7xl px-5 py-20 md:px-14 md:py-28">
            <div className="grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
              <div>
                <p className="k-mono inline-block bg-white pr-2">Месяц 2 · блок «Внимание» · с {MONTH2_START}</p>
                <h2 data-m="lines" className={H2}>
                  Месяц 2: следующая тысяча подписчиков
                </h2>
                <div data-m="reveal" className="mt-8 space-y-4 text-[16px] leading-relaxed text-[#6b6e78]">
                  <p>
                    С {MONTH2_START} все участники, первый поток и новый, работают на свой Instagram.
                  </p>
                  <p>
                    <strong className="text-[#15161a]">Большая цель:</strong> твоя ближайшая круглая тысяча. Для
                    новичка это первая, а у кого 2400, тот идёт к трёхтысячной.
                  </p>
                  <p>
                    <strong className="text-[#15161a]">Цель месяца:</strong> {MONTH_GOAL} к своей цифре. По ней
                    сравниваются все в таблице. Кто не дошёл, идёт дальше в следующем месяце: полоса не обнуляется.
                  </p>
                  <p>
                    Кто перешёл свою тысячу, попадает в «Клуб тысячи».
                  </p>
                </div>
              </div>

              <div data-m="reveal" className="k-sheet self-start p-7 pt-9 md:p-10">
                <span className="k-sheet-index">таблица · пример</span>
                <ul className="space-y-7">
                  {paths.map((p) => {
                    const pct = Math.round((p.from / p.to) * 100);
                    return (
                      <li key={`${p.from}-${p.to}`}>
                        <div className="flex items-baseline justify-between gap-4">
                          <p className="font-heading text-xl font-bold tracking-[-0.02em]">
                            {p.from.toLocaleString("ru-RU")} → {p.to.toLocaleString("ru-RU")}
                          </p>
                          <p className="k-mono">{p.label}</p>
                        </div>
                        <div className="mt-3 h-3 overflow-hidden rounded-[var(--k-r-sm)] border border-[#15161a] bg-white">
                          <div className="h-full bg-[#c8f04c]" style={{ width: `${pct}%` }} />
                        </div>
                        <p className="k-mono mt-2">загружено {pct}%</p>
                      </li>
                    );
                  })}
                </ul>
                <p className="mt-8 border-t border-[#15161a] pt-5 text-[15px] leading-relaxed text-[#6b6e78]">
                  В настоящей таблице стоят участники клуба и я. Моя строка первая.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Как устроен месяц — шесть листов */}
        <section className="border-b border-[#15161a]">
          <div className="mx-auto max-w-7xl px-5 py-20 md:px-14 md:py-28">
            <p className="k-mono inline-block bg-white pr-2">Как устроен месяц</p>
            <h2 data-m="lines" className={H2}>
              Четыре урока, четыре пятницы и итоги
            </h2>

            <div data-m="stagger" className="mt-14 grid gap-6 md:grid-cols-2 md:gap-8 lg:grid-cols-3">
              {month.map((it) => (
                <article key={it.n} data-m-item className="k-sheet p-7 pt-9 md:p-10">
                  <span className="k-sheet-index">{it.n}</span>
                  <h3 className="font-heading text-2xl font-bold tracking-[-0.02em]">{it.title}</h3>
                  <p className="mt-3 max-w-md text-[16px] leading-relaxed text-[#6b6e78]">{it.body}</p>
                  {it.note && (
                    <p className="k-mono mt-7 flex items-center gap-2 !text-[#15161a]">
                      <span className="inline-block h-2 w-2 bg-[#c8f04c] ring-1 ring-[#15161a]" aria-hidden="true" />
                      {it.note}
                    </p>
                  )}
                  {it.dim && <p className="k-dim mt-8">{it.dim}</p>}
                  {it.chart && <MiniChart />}
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Что внутри — стек */}
        <section className="border-b border-[#15161a]">
          <div className="mx-auto max-w-7xl px-5 py-20 md:px-14 md:py-28">
            <p className="k-mono inline-block bg-white pr-2">Что внутри</p>
            <h2 data-m="lines" className={H2}>
              Отдельно это стоило бы 18 480 ₽
            </h2>

            <div data-m="reveal" className="mt-14 overflow-hidden rounded-[var(--k-r-lg)] border border-[#15161a] bg-white">
              {stack.map((s, i) => (
                <div
                  key={s.item}
                  className={`grid gap-1 px-6 py-5 sm:grid-cols-[1fr_auto] sm:items-baseline sm:gap-8 md:px-10 ${
                    i > 0 ? "border-t border-[#15161a]" : ""
                  }`}
                >
                  <p className="text-[16px] leading-relaxed text-[#15161a]">{s.item}</p>
                  <p className="k-mono !text-[#15161a]">
                    {s.value}
                    {s.why && <span className="text-[#6b6e78]"> · {s.why}</span>}
                  </p>
                </div>
              ))}
              <div className="grid gap-1 border-t border-[#15161a] bg-[#c8f04c] px-6 py-5 sm:grid-cols-[1fr_auto] sm:items-baseline sm:gap-8 md:px-10">
                <p className="font-heading text-xl font-bold">Месяц в СИСТЕМЕ</p>
                <p className="font-heading text-xl font-bold">{PRICE}</p>
              </div>
            </div>
          </div>
        </section>

        {/* Цена */}
        <section className="border-b border-[#15161a]">
          <div className="mx-auto max-w-7xl px-5 py-20 md:px-14 md:py-28">
            <div data-m="reveal" className="k-sheet grid gap-10 p-8 md:grid-cols-[1fr_1fr] md:gap-16 md:p-14">
              <span className="k-sheet-index">цена</span>
              <div>
                <p className="font-heading text-7xl font-extrabold tracking-[-0.04em] md:text-8xl">{PRICE}</p>
                <p className="k-dim mt-5 max-w-xs">в месяц · старт {START}</p>
                <div className="mt-10">
                  <PayButtons />
                </div>
              </div>
              <div className="space-y-4 text-[16px] leading-relaxed text-[#6b6e78] md:pt-4">
                <p>
                  Час консультации со мной стоит 3850 ₽. Месяц в СИСТЕМЕ дешевле одного часа, а внутри четыре эфира.
                </p>
                <p>
                  В первом потоке {MEMBERS} участников, они настраивают Claude Code с 19 октября. С {START} ты идёшь
                  с ними в месяц 2.
                </p>
                <p>Отменить можно перед любым следующим месяцем.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Кому не подойдёт */}
        <section className="border-b border-[#15161a]">
          <div className="mx-auto max-w-7xl px-5 py-20 md:px-14 md:py-28">
            <p className="k-mono inline-block bg-white pr-2">Кому не подойдёт</p>
            <h2 data-m="lines" className={H2}>
              Делать за тебя здесь никто не будет
            </h2>
            <p data-m="reveal" className="mt-6 max-w-2xl bg-white/85 text-[16px] leading-relaxed text-[#6b6e78]">
              Если нужно, чтобы всё настроили за тебя, бери консультацию. Если ищешь новости про нейросети и обзоры
              сервисов, их здесь нет. Здесь урок каждую неделю и отметка каждую пятницу.
            </p>
          </div>
        </section>

        {/* Вопросы */}
        <section className="border-b border-[#15161a]">
          <div className="mx-auto max-w-7xl px-5 py-20 md:px-14 md:py-28">
            <div className="grid gap-10 lg:grid-cols-[1fr_1.5fr] lg:gap-16">
              <div>
                <p className="k-mono inline-block bg-white pr-2">Вопросы</p>
                <h2 data-m="lines" className={H2}>
                  Что обычно спрашивают
                </h2>
              </div>
              <div data-m="stagger">
                <Accordion items={faq} />
              </div>
            </div>
          </div>
        </section>

        {/* Финал: дедлайн, места, итог стека */}
        <section>
          <div className="mx-auto max-w-7xl px-5 py-24 md:px-14 md:py-32">
            <div data-m="reveal" className="k-sheet grid gap-12 p-8 md:grid-cols-[1.2fr_1fr] md:gap-16 md:p-14">
              <span className="k-sheet-index">старт {START}</span>
              <div>
                <p className="k-mono">Набор закрывается {ENROLL_UNTIL}</p>
                <div className="mt-5">
                  <Countdown until={ENROLL_DEADLINE} />
                </div>
                <h2 className="font-heading mt-10 max-w-xl text-balance text-3xl font-extrabold leading-[1.05] tracking-[-0.03em] md:text-5xl">
                  18 480 ₽ внутри. Месяц стоит <span className="rz-mark">{PRICE}</span>
                </h2>
                <p className="mt-6 max-w-lg text-[16px] leading-relaxed text-[#6b6e78]">
                  Жмёшь кнопку, бот @Systemaiclubbot присылает ссылку на оплату, а после неё — личные ссылки в канал и чат.
                  Записи месяца 1 открываются сразу. {START} стартует челлендж «Следующая тысяча».
                </p>
                <div className="mt-10">
                  <PayButtons />
                </div>
                <p className="mt-4">
                  <a href={TELEGRAM_URL} target="_blank" rel="noopener noreferrer" className="k-mono !text-[#15161a] underline underline-offset-4">
                    Сначала спросить в Telegram &rarr;
                  </a>
                </p>
              </div>

              <div className="md:border-l md:border-[#15161a] md:pl-12">
                <p className="k-mono !text-[#15161a]">В клубе {MEMBERS} участников первого потока</p>
                <div className="sb-seats mt-5" role="img" aria-label={`В клубе ${MEMBERS} участников`}>
                  {Array.from({ length: MEMBERS }, (_, i) => (
                    <span key={i} className="sb-seat is-taken" />
                  ))}
                </div>
                <p className="mt-5 max-w-xs text-[15px] leading-relaxed text-[#6b6e78]">
                  Отменить можно перед любым следующим месяцем.
                </p>
                <ul className="mt-10 space-y-3 border-t border-[#15161a] pt-6">
                  <li className="flex items-center gap-3 text-[15px]">
                    <span className="inline-block h-2 w-2 shrink-0 bg-[#c8f04c] ring-1 ring-[#15161a]" aria-hidden="true" />
                    Челлендж «Следующая тысяча»
                  </li>
                  {weeks.map((w) => (
                    <li key={w.name} className="flex items-center gap-3 text-[15px]">
                      <span className="inline-block h-2 w-2 shrink-0 bg-[#c8f04c] ring-1 ring-[#15161a]" aria-hidden="true" />
                      {w.name}
                    </li>
                  ))}
                  <li className="flex items-center gap-3 text-[15px]">
                    <span className="inline-block h-2 w-2 shrink-0 bg-[#c8f04c] ring-1 ring-[#15161a]" aria-hidden="true" />
                    Гайд по Claude и ContentOS
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>
        <SystemJsonLd
          description={String(metadata.description)}
          price={Number(PRICE.replace(/\D/g, ""))}
          unit="ANN"
          faq={faq}
        />
      </main>
    </div>
  );
}
