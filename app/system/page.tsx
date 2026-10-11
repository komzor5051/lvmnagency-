import type { Metadata } from "next";
import Link from "next/link";
import { Unbounded } from "next/font/google";
import { TELEGRAM_URL } from "@/lib/products";
import { Accordion } from "@/components/kalka/Interactive";
import { AssembleHero } from "@/components/system/AssembleHero";
import { Countdown } from "@/components/system/Countdown";
import { BlocksDiagram, type Block } from "@/components/system/BlocksDiagram";
import "./system.css";

export const metadata: Metadata = {
  title: "СИСТЕМА — клуб специалистов и предпринимателей, которые собирают свою работу с нейросетями",
  description:
    "Каждый месяц собираем один блок твоей работы: внимание, заявки, время, деньги, голова. Одна цель с цифрой, задание каждую неделю, созвон по воскресеньям, тройки поддержки. Первый блок — Внимание: твоя следующая тысяча подписчиков. Старт 26 октября, 2000 ₽ в месяц для первых десяти участников.",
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
const ENROLL_UNTIL = "25 октября";
const START = "26 октября";
const ENROLL_DEADLINE = "2026-10-25T23:59:00+03:00";

// Челлендж «Следующая тысяча»: большая цель — ближайшая круглая тысяча у
// каждого, цель месяца — MONTH_GOAL к своей цифре (на ней держится гарантия).
const MONTH_GOAL = "+10%";

// Пять блоков системы. Каждый месяц клуб собирает один, current — идёт сейчас.
const blocks: Block[] = [
  {
    n: "01",
    name: "Внимание",
    what: "Соцсети, охват, подписчики.",
    goal: "Следующая тысяча подписчиков, +10% за месяц",
    link: "Кормит Заявки: без людей, которые тебя видят, продавать некому.",
    current: true,
  },
  {
    n: "02",
    name: "Заявки",
    what: "Как подписчики становятся клиентами.",
    goal: "Первые заявки из блога",
    link: "Превращает Внимание в Деньги. Держится на оффере и быстром ответе в директ.",
  },
  {
    n: "03",
    name: "Время",
    what: "Рутина уходит в нейросети.",
    goal: "Минус часы рутины каждую неделю",
    link: "Освобождает часы под Внимание и Заявки. Без него остальные блоки не на что строить.",
  },
  {
    n: "04",
    name: "Деньги",
    what: "Продукт, чек, оффер.",
    goal: "Упаковать продукт или поднять чек",
    link: "Результат первых трёх блоков. Здесь решаешь, сколько стоит твоя работа.",
  },
  {
    n: "05",
    name: "Голова",
    what: "Второй мозг, фокус, планы.",
    goal: "Вся работа в одной системе",
    link: "Держит всю систему: решения, планы и знания лежат в одном месте, а не в голове.",
  },
];

// Пример полос в блоке «Следующая тысяча». Иллюстрация механики, не участники.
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

// Цена (решение Влада 11.10): первые 10 мест по 2000 ₽/мес, цена остаётся за
// ними; с 11-го места 3500 ₽. Цены в lava у оффера «Вход в лабораторию»:
// 2000 ₽ / €21 / $23.4. Когда 10 мест закончатся — поменять цену в lava и тут.
const PRICE = "2000 ₽";
const PRICE_FOREIGN = "€21";
const PRICE_NEXT = "3500 ₽";

// По мере оплат увеличивай SEATS_TAKEN и выкладывай.
const SEATS_TOTAL = 10;
const SEATS_TAKEN = 0;

const month = [
  {
    n: "01",
    title: "День первый",
    body: "Каждый пишет в чат свою цифру старта. В общей таблице у тебя появляется полоса до твоей следующей тысячи, у меня тоже.",
    note: "цифра старта",
  },
  {
    n: "02",
    title: "Задание недели",
    body: "Раз в неделю в канале выходит одно задание и материал под него: что делать, какой промпт, какой файл.",
    note: "четыре задания",
  },
  {
    n: "03",
    title: "Созвон по воскресеньям",
    body: "Разбираем, что у кого вышло, и настраиваем следующий шаг на твоих постах. Запись остаётся в канале.",
    dim: "12:00 МСК · 1,5–2 часа",
  },
  {
    n: "04",
    title: "Чек-ин в пятницу",
    body: "Каждый отмечается в чате: цифра и что сделал за неделю. Плохую неделю видно так же, как хорошую.",
    chart: true,
  },
  {
    n: "05",
    title: "Тройки",
    body: "Ты попадаешь в тройку. Три человека читают черновики друг друга и пишут тому, кто пропал.",
    note: "не дают бросить",
  },
  {
    n: "06",
    title: "Итоги",
    body: "Созвон итогов. Трое, кто вырос сильнее всех в процентах, получают следующий месяц бесплатно. Кто перешёл свою тысячу, попадает в «Клуб тысячи».",
    note: "приз тройке лидеров",
  },
];

// Что остаётся у участника за месяц 1 — для чек-листа в финале.
const weeks = [
  { name: "Файл голоса" },
  { name: "Банк тем на 30 дней" },
  { name: "Очередь из 12 публикаций" },
  { name: "Карта эксперимента" },
];

const stack = [
  { item: "Четыре созвона с разбором твоих задач", value: "15 400 ₽", why: "4 × час консультации" },
  { item: "ContentOS — гайд по контент-конвейеру", value: "2490 ₽", why: "цена отдельно" },
  { item: "Гайд по Claude", value: "590 ₽", why: "цена отдельно" },
  { item: "Разбор 1:1, 30 минут — первым десяти", value: "1925 ₽", why: "полчаса консультации" },
  { item: "Месяц бесплатно тройке лидеров", value: "3500 ₽", why: "обычная цена месяца" },
  { item: "План по неделям, таблица, тройки, чат", value: "входит", why: "" },
];

const faq = [
  {
    title: "Тысячу нужно набрать за месяц?",
    body: "За месяц не нужно. К тысяче идёшь столько месяцев, сколько понадобится. Цель месяца: +10% к своей цифре, её реально сделать за 30 дней.",
  },
  {
    title: "У меня уже больше тысячи",
    body: "Тогда идёшь к следующей тысяче: у кого 2400, тот идёт к 3000. Полоса в таблице считается от твоей цифры.",
  },
  {
    title: "У меня нет Instagram, только Threads или Telegram",
    body: "Цель та же, на твоей площадке. Задания одинаковые.",
  },
  {
    title: "Нейросеть будет писать посты за меня?",
    body: "Писать будешь ты. Нейросеть помогает найти тему, собрать черновик и проверить, что текст звучит как ты.",
  },
  {
    title: "Когда можно зайти?",
    body: `Только к старту месяца, все начинают в один день. Набор в первый челлендж идёт до ${ENROLL_UNTIL}. Кто опоздал, заходит в следующий.`,
  },
  {
    title: "Это клуб про соцсети?",
    body: "Нет. Соцсети — первый блок из пяти. Дальше заявки, время, деньги и голова: каждый месяц один блок твоей работы.",
  },
  {
    title: "Почему начинаем с Внимания?",
    body: "Без внимания нечего превращать в заявки и деньги. К тому же это блок, где результат видно по цифре уже через месяц.",
  },
  {
    title: "Мне сейчас важнее заявки или время",
    body: "Заходи сейчас: в каждом блоке задания делаешь на своей работе, а к твоему блоку клуб дойдёт в ближайшие месяцы. Тысяча при этом продолжает копиться.",
  },
  { title: "Я пропущу созвон, что тогда?", body: "Запись появится в канале, а вопросы можно задать в чате." },
  {
    title: "Нужен ли опыт с нейросетями?",
    body: "Опыт не нужен. В канале есть чек-лист, как настроить доступ из России и начать.",
  },
  {
    title: "А если я не вырасту на десять процентов?",
    body: "Если ты сделал все четыре задания и отметился четыре пятницы подряд, следующий месяц бесплатно.",
  },
  {
    title: "Как оплатить?",
    body: "Картой через lava.top. Кнопка «Картой РФ» — оплата в рублях, «Зарубежной картой» — в евро, там же Apple Pay и PayPal. После оплаты напиши мне в Telegram, и я пришлю доступ в канал и чат.",
  },
];

const H2 =
  "font-heading mt-5 max-w-3xl text-balance text-3xl font-extrabold leading-[1.05] tracking-[-0.03em] md:text-5xl";

// Оплата подписки на lava.top. domainName держит атрибуцию платежа за сайтом, как у гайда.
// Две валюты — две ссылки: ?currency= сразу открывает lava в нужной валюте
// (рубли — карты РФ, евро — зарубежные карты, Apple Pay, PayPal, SEPA).
const PAY_URL =
  "https://app.lava.top/products/9f03530c-8cb3-4304-91bc-ce29f75a0280/1e32c571-d7db-46aa-a331-243d771eb66d?currency=RUB&domainId=2b8044d9-fd3c-47ce-ad84-1cb65c1e0fc8&domainName=vladlyamin.ru";
const PAY_URL_EUR = PAY_URL.replace("currency=RUB", "currency=EUR");

function Cta({ label, href = PAY_URL, ghost = false }: { label: string; href?: string; ghost?: boolean }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={ghost ? "k-btn" : "rz-btn rz-btn--solid"}>
      {label}
      <span aria-hidden="true">&rarr;</span>
    </a>
  );
}

// Пара кнопок оплаты: рубли основной, евро второй.
function PayButtons({ center = false }: { center?: boolean }) {
  return (
    <div className={`flex flex-wrap gap-3 ${center ? "justify-center" : ""}`}>
      <Cta label={`Картой РФ · ${PRICE}`} />
      <Cta label={`Зарубежной картой · ${PRICE_FOREIGN}`} href={PAY_URL_EUR} ghost />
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
              <span className="k-mono">клуб · блок 1 «Внимание» · старт {START}</span>
            </div>
          }
        >
          <p className="font-heading text-[22px] font-bold leading-[1.2] tracking-[-0.02em] text-[#15161a] md:text-[30px]">
            Собираем твою работу в систему. Один блок в месяц
          </p>
          <p className="mt-4 text-[17px] leading-[1.6] text-[#6b6e78] md:text-[19px]">
            Клуб специалистов и предпринимателей, которые выстраивают свою работу с нейросетями. Внимание, заявки,
            время, деньги, голова: каждый месяц один блок и одна цель с цифрой.{" "}
            <strong className="text-[#15161a]">
              Сейчас блок «Внимание»: твоя следующая тысяча подписчиков, цель месяца {MONTH_GOAL}.
            </strong>
          </p>
          <div className="mt-8">
            <PayButtons center />
          </div>
          <p className="k-mono mt-5 !text-[#15161a]">
            {PRICE} / месяц для первых {SEATS_TOTAL} · дальше {PRICE_NEXT} · набор до {ENROLL_UNTIL}
          </p>
          <p className="k-mono mt-4">Не вырос на 10%, хотя сделал всё — следующий месяц бесплатно</p>
        </AssembleHero>

        {/* VSL: ролик на 3 минуты сразу после первого экрана */}
        <section className="border-b border-[#15161a]">
          <div className="mx-auto max-w-7xl px-5 py-20 md:px-14 md:py-28">
            <div className="grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:items-center lg:gap-16">
              <div>
                <p className="k-mono inline-block bg-white pr-2">Ролик · 3 минуты</p>
                <h2 data-m="lines" className={H2}>
                  Как устроен месяц в СИСТЕМЕ
                </h2>
                <p data-m="reveal" className="mt-6 max-w-md text-[16px] leading-relaxed text-[#6b6e78]">
                  За три минуты рассказываю, как идёт месяц, что делаешь каждую неделю и почему в этот раз
                  дойдёшь до конца.
                </p>
                <div data-m="reveal" className="mt-8">
                  <PayButtons />
                </div>
              </div>

              <div
                data-m="reveal"
                className={`k-sheet overflow-hidden ${VSL_RATIO === "9/16" ? "mx-auto w-full max-w-[360px]" : ""}`}
                style={{ aspectRatio: VSL_RATIO }}
              >
                {VSL_SRC ? (
                  <video
                    className="h-full w-full bg-[#15161a] object-cover"
                    src={VSL_SRC}
                    poster={VSL_POSTER || undefined}
                    controls
                    playsInline
                    preload="metadata"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-5 bg-[#f6f7f2]">
                    <span
                      className="flex h-16 w-16 items-center justify-center rounded-[var(--k-r-md)] border border-[#15161a] bg-[#c8f04c]"
                      aria-hidden="true"
                    >
                      <svg width="18" height="20" viewBox="0 0 18 20">
                        <path d="M0 0 L18 10 L0 20 Z" fill="#15161a" />
                      </svg>
                    </span>
                    <p className="k-mono">ролик появится здесь</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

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

        {/* Блок «Внимание»: челлендж «Следующая тысяча» */}
        <section className="border-b border-[#15161a]">
          <div className="mx-auto max-w-7xl px-5 py-20 md:px-14 md:py-28">
            <div className="grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
              <div>
                <p className="k-mono inline-block bg-white pr-2">Блок 1 «Внимание» · челлендж «Следующая тысяча»</p>
                <h2 data-m="lines" className={H2}>
                  Тысяча человек — это полный концертный зал, который слушает тебя
                </h2>
                <div data-m="reveal" className="mt-8 space-y-4 text-[16px] leading-relaxed text-[#6b6e78]">
                  <p>
                    <strong className="text-[#15161a]">Большая цель:</strong> твоя ближайшая круглая тысяча. Для
                    новичка это первая, а у кого 2400, тот идёт к трёхтысячной.
                  </p>
                  <p>
                    <strong className="text-[#15161a]">Цель месяца:</strong> {MONTH_GOAL} к своей цифре. Её реально
                    сделать за 30 дней, и по ней честно сравниваются все в таблице.
                  </p>
                  <p>
                    Кто не дошёл за месяц, идёт дальше в следующем: полоса не обнуляется. Кто перешёл свою тысячу,
                    попадает в «Клуб тысячи». Поздравляем на созвоне, отметка остаётся в таблице.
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
              Цифра старта, четыре задания, четыре пятницы и итоги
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
              Отдельно это стоило бы 23 905 ₽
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

        {/* Цена и гарантия */}
        <section className="border-b border-[#15161a]">
          <div className="mx-auto max-w-7xl px-5 py-20 md:px-14 md:py-28">
            <div data-m="reveal" className="k-sheet grid gap-10 p-8 md:grid-cols-[1fr_1fr] md:gap-16 md:p-14">
              <span className="k-sheet-index">цена</span>
              <div>
                <p className="font-heading text-7xl font-extrabold tracking-[-0.04em] md:text-8xl">{PRICE}</p>
                <p className="k-dim mt-5 max-w-xs">в месяц · первые {SEATS_TOTAL} мест</p>
                <div className="mt-10">
                  <PayButtons />
                </div>
              </div>
              <div className="space-y-4 text-[16px] leading-relaxed text-[#6b6e78] md:pt-4">
                <p>
                  Час консультации со мной стоит 3850 ₽. Месяц в СИСТЕМЕ почти вдвое дешевле одного часа, а внутри четыре созвона.
                </p>
                <p>
                  Первые {SEATS_TOTAL} участников платят {PRICE}, и цена остаётся за ними. С одиннадцатого места — {PRICE_NEXT}.
                </p>
                <p>Первые 10 получают разбор своей системы со мной один на один, 30 минут.</p>
                <p className="text-[#15161a]">
                  Гарантия: сделал все четыре задания, отметился четыре пятницы подряд и не вырос на десять процентов —
                  следующий месяц бесплатно.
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
              сервисов, их здесь нет. Здесь задание каждую неделю и цифра каждую пятницу.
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
                  23 905 ₽ внутри. Месяц стоит <span className="rz-mark">{PRICE}</span>
                </h2>
                <p className="mt-6 max-w-lg text-[16px] leading-relaxed text-[#6b6e78]">
                  Оплачиваешь картой, пишешь мне в Telegram и получаешь доступ в канал и чат. {START} пишешь в чат свою
                  цифру старта, и в таблице появляется твоя полоса до следующей тысячи. Сделал всё и не вырос на 10% —
                  следующий месяц бесплатно.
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
                <p className="k-mono !text-[#15161a]">
                  Свободно мест по {PRICE}: {SEATS_TOTAL - SEATS_TAKEN} из {SEATS_TOTAL}
                </p>
                <div className="sb-seats mt-5" role="img" aria-label={`Свободно ${SEATS_TOTAL - SEATS_TAKEN} мест из ${SEATS_TOTAL}`}>
                  {Array.from({ length: SEATS_TOTAL }, (_, i) => (
                    <span key={i} className={`sb-seat${i < SEATS_TAKEN ? " is-taken" : ""}`} />
                  ))}
                </div>
                <p className="mt-5 max-w-xs text-[15px] leading-relaxed text-[#6b6e78]">
                  Цена остаётся за тобой, пока ты в клубе. С одиннадцатого места — {PRICE_NEXT}.
                </p>
                <ul className="mt-10 space-y-3 border-t border-[#15161a] pt-6">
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
                  <li className="flex items-center gap-3 text-[15px]">
                    <span className="inline-block h-2 w-2 shrink-0 bg-[#c8f04c] ring-1 ring-[#15161a]" aria-hidden="true" />
                    Разбор 1:1 первым десяти
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
