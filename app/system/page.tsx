import type { Metadata } from "next";
import Link from "next/link";
import { TELEGRAM_URL } from "@/lib/products";
import { AssembleHero } from "@/components/system/AssembleHero";
import { Countdown } from "@/components/system/Countdown";
import { BlocksDiagram, type Block } from "@/components/system/BlocksDiagram";
import { SystemJsonLd } from "@/components/seo/SystemJsonLd";
import "./system.css";

export const metadata: Metadata = {
  title: "СИСТЕМА — клуб специалистов и предпринимателей, которые собирают свою работу с нейросетями",
  description:
    "Каждый месяц собираем один блок твоей работы: время, внимание, заявки, деньги, голова. Месяц 1 — настройка Claude Code под твою работу: четыре урока, онлайн-эфир по воскресеньям, записи в канале. Следующий поток стартует 23 ноября с месяца 2, челленджа «Следующая тысяча»; уроки месяца 1 в записях. Вход на год — 9 990 ₽ одним платежом.",
};

// Landing for the paid club «СИСТЕМА» (renamed from «Лаборатория» 2026-10-11,
// moved from /lab — redirect lives in next.config.ts). Sold as a monthly
// challenge, not a subscription to content. Offer source of truth: Obsidian
// «03 Бизнес/Продукты/СИСТЕМА — упаковка единого продукта (2026-10).md».
// Visual: общий стиль сайта (app/site.css) + app/system/system.css. Copy passed
// ~/.tov/tovlint.mjs — keep edits in Влад's voice (ты, no «!», AI helps,
// never «пишет за тебя»).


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

// VSL-ролик. Файл кладём в public/video/ (видео отдаёт сам VPS, без YouTube:
// в России он тормозит). Пока VSL_SRC пустой, вместо плеера стоит заглушка.
// VSL_RATIO: "16/9" для горизонтального ролика, "9/16" для вертикального.
const VSL_SRC = "";
const VSL_POSTER = "";
const VSL_RATIO: "16/9" | "9/16" = "16/9";

// Цена (решение Влада 03.11): вход на 12 месяцев одним платежом 9 990 ₽ вместо
// подписки 3500 ₽/мес. Помесячная цена осталась только якорем на странице.
// Оплата идёт через бота @Systemaiclubbot: цену и срок доступа держит бот
// (~/system-bot), в lava — отдельный оффер на разовый платёж. Менять вместе.
const PRICE = "9 990 ₽";
const MONTHS = 12;
const MONTHLY = 3500;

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
  "Урок каждый понедельник и материал под него: что делать, какой промпт, какой файл",
  "Эфир по воскресеньям в 12:00 МСК, 1,5–2 часа: разбираем твою работу",
  "Записи всех эфиров в канале, если пропустил",
  "Чат клуба и отчёт по пятницам",
  "Четыре урока месяца 1 по Claude Code в записях",
  "Пять блоков работы: время, внимание, заявки, деньги, голова",
  "Гайд «Claude как рабочий инструмент» входит",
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
    title: "Почему один платёж за год?",
    body: `Чтобы не продлевать доступ каждый месяц и пройти все пять блоков подряд. Платишь ${PRICE} один раз, доступ открыт ${MONTHS} месяцев.`,
  },
  {
    title: "Как оплатить?",
    body: "Через бота @Systemaiclubbot. Он пришлёт ссылку на оплату картой РФ в рублях или зарубежной картой в евро, там же Apple Pay и PayPal. После оплаты бот выдаст личные ссылки в канал и чат.",
  },
];

// Все кнопки ведут в бота: он выставляет счёт lava, привязывает оплату к
// Telegram-аккаунту и выдаёт ссылки в канал и чат. start=site — метка источника.
const PAY_URL = "https://t.me/Systemaiclubbot?start=site";

function PayButton({ label = `Войти на год · ${PRICE}` }: { label?: string }) {
  return (
    <a href={PAY_URL} target="_blank" rel="noopener noreferrer" className="s-btn">
      {label}
    </a>
  );
}

export default function SystemPage() {
  const total = (MONTHLY * MONTHS).toLocaleString("ru-RU");
  const perMonth = Math.round(9990 / MONTHS).toLocaleString("ru-RU");

  return (
    <div className="sys" data-motion-page>
      <main>
        {/* Первый экран: буквы собираются в СИСТЕМА на зелёном поле */}
        <AssembleHero
          eyebrow={
            <span>
              <Link href="/products" className="s-link">
                Все продукты
              </Link>{" "}
              · клуб · следующий старт {START}
            </span>
          }
        >
          <p className="s-lead" style={{ color: "#fff" }}>
            Клуб специалистов и предпринимателей, которые выстраивают свою работу с нейросетями. Один платёж — год в клубе.
          </p>
          <div style={{ marginTop: 28 }}>
            <PayButton />
          </div>
          <p style={{ marginTop: 16, color: "#e7f6ee", fontSize: 15 }}>
            {PRICE} за {MONTHS} месяцев · набор до {ENROLL_UNTIL} · в клубе {MEMBERS} участников
          </p>
        </AssembleHero>

        {/* VSL: ролик сразу после первого экрана. Пока ролика нет, секции нет. */}
        {VSL_SRC && (
          <section className="s-sec">
            <div className="sys-two">
              <div>
                <h2 data-m="reveal" className="s-h2">
                  Как устроен месяц в СИСТЕМЕ
                </h2>
                <div data-m="reveal" style={{ marginTop: 28 }}>
                  <PayButton />
                </div>
              </div>
              <video
                data-m="reveal"
                style={{ width: "100%", aspectRatio: VSL_RATIO, borderRadius: 20, background: "#171717" }}
                src={VSL_SRC}
                poster={VSL_POSTER || undefined}
                controls
                playsInline
                preload="metadata"
              />
            </div>
          </section>
        )}

        {/* Главная идея */}
        <section className="s-sec sys-idea" style={{ paddingBottom: "var(--s-gap)" }}>
          <h2 data-m="reveal" className="s-h2">
            Без системы всё держится на силе воли
          </h2>
          <p data-m="reveal" className="s-lead">
            Ты один отвечаешь за контент, заявки, клиентов и деньги. Неделю держишь всё, потом что-то проседает, и через
            месяц начинаешь заново. СИСТЕМА собирает твою работу по блокам: месяц — один блок, рядом люди с той же задачей.
            Нейросети забирают рутину в каждом блоке, решения остаются за тобой.
          </p>
        </section>

        {/* Карта системы */}
        <section className="s-sec">
          <div className="sys-head">
            <h2 data-m="reveal" className="s-h2">
              Пять блоков твоей работы
            </h2>
            <p data-m="reveal" className="s-sub">
              Каждый месяц улучшаем один. Блоки связаны: внимание кормит заявки, заявки дают деньги, время и голова держат
              всё вместе. Нажми на блок, чтобы увидеть его цель.
            </p>
          </div>
          <div data-m="reveal">
            <BlocksDiagram blocks={blocks} start={START} />
          </div>
        </section>

        {/* Месяц 1: настройка Claude Code */}
        <section className="s-sec">
          <div className="sys-two">
            <div>
              <p className="s-small">Месяц 1 · блок «Время» · в записях</p>
              <h2 data-m="reveal" className="s-h2" style={{ marginTop: 12 }}>
                Claude Code под твою работу
              </h2>
              <div data-m="reveal" className="sys-txt" style={{ marginTop: 28 }}>
                <p>
                  <strong>Что делаем:</strong> ставим Claude Code на твой компьютер, собираем под него твои проекты и учим
                  работать так, как работаешь ты.
                </p>
                <p>
                  <strong>Как проходишь:</strong> первый поток идёт по месяцу 1 с 19 октября по 22 ноября. Тебе уроки и
                  записи эфиров открываются сразу после оплаты, проходишь их в своём темпе. Вопросы задаёшь в чате.
                </p>
                <p>
                  <strong>Результат:</strong> Claude Code настроен под твою работу и делает часть твоих задач.
                </p>
              </div>
            </div>
            <div data-m="reveal" className="s-card">
              <ul className="sys-rows" style={{ margin: 0, padding: 0 }}>
                {lessons.map((l) => (
                  <li key={l.n}>
                    <div className="sys-row-top">
                      <b>{l.title}</b>
                      <span>урок {l.n}</span>
                    </div>
                    <p>{l.body}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Месяц 2: челлендж «Следующая тысяча» */}
        <section className="s-sec">
          <div className="sys-two">
            <div>
              <p className="s-small">Месяц 2 · блок «Внимание» · с {MONTH2_START}</p>
              <h2 data-m="reveal" className="s-h2" style={{ marginTop: 12 }}>
                Следующая тысяча подписчиков
              </h2>
            </div>
            <div data-m="reveal" className="sys-txt">
              <p>С {MONTH2_START} все участники, первый поток и новый, работают на свой Instagram.</p>
              <p>
                <strong>Большая цель:</strong> твоя ближайшая круглая тысяча. Для новичка это первая, а у кого 2400, тот идёт
                к трёхтысячной.
              </p>
              <p>
                <strong>Цель месяца:</strong> {MONTH_GOAL} к своей цифре. По ней сравниваются все в таблице. Кто не дошёл,
                идёт дальше в следующем месяце: полоса не обнуляется.
              </p>
              <p>Кто перешёл свою тысячу, попадает в «Клуб тысячи».</p>
            </div>
          </div>
        </section>

        {/* Как устроен месяц */}
        <section className="s-sec">
          <div className="sys-head">
            <h2 data-m="reveal" className="s-h2">
              Как устроен месяц
            </h2>
            <p data-m="reveal" className="s-sub">
              Четыре урока, четыре пятницы и итоги.
            </p>
          </div>
          <div data-m="stagger" className="sys-month">
            {month.map((it) => (
              <article key={it.n} data-m-item className="s-card">
                <span className="sys-n">{it.n}</span>
                <h3 className="s-h3">{it.title}</h3>
                <p className="s-body" style={{ margin: 0 }}>
                  {it.body}
                </p>
                {(it.note || it.dim) && <p className="sys-note">{it.note ?? it.dim}</p>}
              </article>
            ))}
          </div>
        </section>

        {/* Цена: вход на год */}
        <section className="s-sec" id="price">
          <div className="sys-head">
            <h2 data-m="reveal" className="s-h2">
              Вход на год
            </h2>
            <p data-m="reveal" className="s-sub">
              Платишь один раз и год работаешь в клубе. Без продлений каждый месяц.
            </p>
          </div>
          <div className="sys-price">
            <div data-m="reveal" className="s-card s-card--green">
              <p className="s-logo-sys">СИСТЕМА</p>
              <p className="sys-price-num">{PRICE}</p>
              <p className="sys-price-per">один платёж · {MONTHS} месяцев доступа</p>
              <div className="sys-math">
                <div>
                  <span>
                    Помесячно: {MONTHLY.toLocaleString("ru-RU")} ₽ × {MONTHS}
                  </span>
                  <s>{total} ₽</s>
                </div>
                <div className="is-win">
                  <span>Разом за год</span>
                  <span>{PRICE}</span>
                </div>
                <div>
                  <span>Выходит в месяц</span>
                  <span>{perMonth} ₽</span>
                </div>
              </div>
              <div className="sys-pay">
                <PayButton />
                <a href={TELEGRAM_URL} target="_blank" rel="noopener noreferrer" className="s-link">
                  Сначала спросить в Telegram
                </a>
              </div>
            </div>
            <div data-m="reveal" className="s-card">
              <h3 className="s-h3">Что входит на все {MONTHS} месяцев</h3>
              <ul className="s-list" style={{ marginTop: 20 }}>
                {stack.map((it) => (
                  <li key={it}>{it}</li>
                ))}
              </ul>
              <p className="s-deal" style={{ marginTop: 24 }}>
                Час консультации со мной стоит 3 850 ₽. Год в клубе — как два с половиной таких часа.
              </p>
            </div>
          </div>
        </section>

        {/* Кому не подойдёт */}
        <section className="s-sec">
          <h2 data-m="reveal" className="s-h2">
            Делать за тебя здесь никто не будет
          </h2>
          <p data-m="reveal" className="s-sub">
            Если нужно, чтобы всё настроили за тебя, бери консультацию. Если ищешь новости про нейросети и обзоры сервисов,
            их здесь нет. Здесь урок каждую неделю и отметка каждую пятницу.
          </p>
        </section>

        {/* Вопросы */}
        <section className="s-sec">
          <div className="sys-two">
            <h2 data-m="reveal" className="s-h2">
              Что обычно спрашивают
            </h2>
            <div className="sys-faq">
              {faq.map((q) => (
                <details key={q.title}>
                  <summary>{q.title}</summary>
                  <p>{q.body}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* Финал: дедлайн и участники */}
        <section className="s-sec" style={{ paddingBottom: "var(--s-gap)" }}>
          <div className="sys-final">
            <div data-m="reveal" className="s-card s-card--green">
              <p style={{ margin: 0, fontWeight: 600 }}>Набор закрывается {ENROLL_UNTIL}</p>
              <div style={{ marginTop: 16 }}>
                <Countdown until={ENROLL_DEADLINE} />
              </div>
              <h2 className="s-h2" style={{ marginTop: 32, fontSize: "clamp(32px, 4vw, 56px)" }}>
                Год в клубе за {PRICE}
              </h2>
              <p className="s-body" style={{ margin: "16px 0 0", color: "#fff" }}>
                Жмёшь кнопку, бот @Systemaiclubbot присылает ссылку на оплату, а после неё — личные ссылки в канал и чат.
                Записи месяца 1 открываются сразу. {START} стартует челлендж «Следующая тысяча».
              </p>
              <div className="sys-pay">
                <PayButton />
              </div>
            </div>
            <div data-m="reveal" className="s-card">
              <p style={{ margin: 0, fontWeight: 600 }}>В клубе {MEMBERS} участников первого потока</p>
              <div className="sb-seats" role="img" aria-label={`В клубе ${MEMBERS} участников`}>
                {Array.from({ length: MEMBERS }, (_, i) => (
                  <span key={i} className="sb-seat" />
                ))}
              </div>
              <ul className="s-list" style={{ marginTop: 28 }}>
                <li>Челлендж «Следующая тысяча»</li>
                {weeks.map((w) => (
                  <li key={w.name}>{w.name}</li>
                ))}
                <li>Гайд по Claude</li>
              </ul>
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
