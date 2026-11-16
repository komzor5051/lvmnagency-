import type { Metadata } from "next";
import Link from "next/link";
import { TELEGRAM_URL } from "@/lib/products";
import { AssembleHero } from "@/components/system/AssembleHero";
import { Countdown } from "@/components/system/Countdown";
import { SystemJsonLd } from "@/components/seo/SystemJsonLd";
import "./system.css";

export const metadata: Metadata = {
  title: "СИСТЕМА — клуб по нейросетям, 9 990 ₽ за год",
  alternates: { canonical: "https://vladlyamin.ru/system" },
  description:
    "Каждый месяц собираем один блок твоей работы, следующий выбираем голосованием участников. Месяц 1 — настройка Claude Code под твою работу: четыре урока, онлайн-эфир по воскресеньям, записи в канале. Следующий поток стартует 23 ноября с месяца 2, челленджа «Следующая тысяча»; уроки месяца 1 в записях. Вход на год — 9 990 ₽ одним платежом.",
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

// Блоки в программе: только то, что точно есть. Дальше — без месяцев:
// следующий блок участники выбирают голосованием в конце месяца (решение Влада 03.11).
type Block = { n: string; name: string; what: string; goal: string; status: string; current?: boolean };
const blocks: Block[] = [
  {
    n: "01",
    name: "Время",
    what: "Рутина уходит в нейросети.",
    goal: "Claude Code настроен под твою работу",
    status: "в записях",
  },
  {
    n: "02",
    name: "Внимание",
    what: "Соцсети, охват, подписчики.",
    goal: "Следующая тысяча подписчиков, +10% за месяц",
    status: `с ${START}`,
    current: true,
  },
];

// Темы, из которых участники выбирают следующий блок. Порядка и дат нет.
const nextTopics = [
  { name: "Заявки", what: "как подписчики становятся клиентами" },
  { name: "Деньги", what: "продукт, чек, оффер" },
  { name: "Голова", what: "второй мозг, фокус, планы" },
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

// Неделя в клубе: три дня с событиями, остальные — работа над уроком.
const WEEKDAYS = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];
const week = [
  {
    day: "Пн",
    title: "Урок",
    body: "В канале выходит один урок и материал под него: что делать, какой промпт, какой файл.",
  },
  {
    day: "Пт",
    title: "Отчёт",
    body: "Пишешь в чат, что сделал, что сработало, где застрял. Плохую неделю видно так же, как хорошую.",
  },
  {
    day: "Вс",
    title: "Эфир",
    body: "Разбираем, что у кого вышло, и настраиваем следующий шаг на твоей работе.",
    note: "12:00 МСК · 1,5–2 часа",
  },
];

// Короткая сводка сразу под первым экраном.
const facts = [
  { k: "Старт", v: START, sub: "месяц «Внимание»" },
  { k: "Формат", v: "Блок в месяц", sub: "следующий выбираем вместе" },
  { k: "Ритм", v: "Пн · Пт · Вс", sub: "урок, отчёт, эфир" },
  { k: "Цена", v: PRICE, sub: `за ${MONTHS} месяцев` },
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
  "Голос за следующий блок программы в конце каждого месяца",
  "Гайд «Claude как рабочий инструмент» входит",
];

// Вопросы делятся на две группы: первые FAQ_SPLIT — про Claude Code и старт,
// остальные — про вход и оплату. Порядок в массиве держит группировку.
const FAQ_SPLIT = 8;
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
    title: "Это клуб про Claude Code?",
    body: "Месяц 1 — да, он в записях: настраиваешь Claude Code под свою работу. Месяц 2 — блок «Внимание». Дальше каждый месяц один блок работы, какой — выбираем голосованием.",
  },
  { title: "Я пропущу эфир, что тогда?", body: "Запись появится в канале, а вопросы можно задать в чате." },
  {
    title: "Когда можно зайти?",
    body: `Только к старту месяца, все начинают в один день. Набор в следующий поток идёт до ${ENROLL_UNTIL}, старт ${START}. Кто опоздал, заходит в следующий.`,
  },
  {
    title: "Почему один платёж за год?",
    body: `Чтобы не продлевать доступ каждый месяц и пройти блок за блоком вместе с клубом. Платишь ${PRICE} один раз, доступ открыт ${MONTHS} месяцев.`,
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

        {/* Коротко: четыре факта, чтобы не искать их по странице */}
        <section className="s-sec sys-facts-sec">
          <dl data-m="stagger" className="sys-facts">
            {facts.map((f) => (
              <div key={f.k} data-m-item>
                <dt>{f.k}</dt>
                <dd>
                  <b>{f.v}</b>
                  <span>{f.sub}</span>
                </dd>
              </div>
            ))}
          </dl>
        </section>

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
              Блоки твоей работы
            </h2>
            <p data-m="reveal" className="s-sub">
              Месяц — один блок. Два уже в программе, следующий выбираем вместе в конце месяца.
            </p>
          </div>
          <ol data-m="stagger" className="sys-track">
            {blocks.map((b) => (
              <li key={b.n} data-m-item className={b.current ? "is-now" : ""}>
                <p className="sys-track-st">{b.current ? `Сейчас · ${b.status}` : b.status}</p>
                <div className="sys-track-card">
                  <span className="sys-track-n">{b.n}</span>
                  <h3>{b.name}</h3>
                  <p className="sys-track-what">{b.what}</p>
                  <p className="sys-track-goal">{b.goal}</p>
                </div>
              </li>
            ))}
            <li data-m-item className="is-vote">
              <p className="sys-track-st">дальше · голосование</p>
              <div className="sys-track-card">
                <span className="sys-track-n">03</span>
                <h3>Выбирает клуб</h3>
                <p className="sys-track-what">
                  В конце месяца участники голосуют за следующий блок. Можно предложить свою тему.
                </p>
                <ul className="sys-vote">
                  {nextTopics.map((t) => (
                    <li key={t.name}>
                      <b>{t.name}</b>
                      <span>{t.what}</span>
                    </li>
                  ))}
                  <li className="is-own">
                    <b>Твоя тема</b>
                    <span>предложи в чате</span>
                  </li>
                </ul>
              </div>
            </li>
          </ol>
        </section>

        {/* Твой путь: месяц 1 в записях, месяц 2 с потоком */}
        <section className="s-sec">
          <div className="sys-head">
            <h2 data-m="reveal" className="s-h2">
              Твой путь в клубе
            </h2>
            <p data-m="reveal" className="s-sub">
              Заходишь сейчас — получаешь записи месяца 1 и {MONTH2_START} стартуешь вместе со всеми в месяце 2.
            </p>
          </div>

          <ol className="sys-path">
            <li data-m="reveal">
              <p className="sys-when">Сразу после оплаты</p>
              <div className="s-card">
                <p className="sys-tag">Месяц 1 · Время · в записях</p>
                <h3 className="s-h3">Claude Code под твою работу</h3>
                <p className="s-body sys-path-sum">
                  Ставим Claude Code на твой компьютер, собираем под него твои проекты и учим работать так, как работаешь
                  ты. Проходишь в своём темпе, вопросы задаёшь в чате.
                </p>
                <ul className="sys-lessons">
                  {lessons.map((l) => (
                    <li key={l.n}>
                      <span className="sys-lesson-n">{l.n}</span>
                      <div>
                        <b>{l.title}</b>
                        <p>{l.body}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </li>

            <li data-m="reveal" className="is-now">
              <p className="sys-when">С {MONTH2_START} · ты заходишь здесь</p>
              <div className="s-card s-card--green">
                <p className="sys-tag">Месяц 2 · Внимание · челлендж</p>
                <h3 className="s-h3">Следующая тысяча подписчиков</h3>
                <div className="sys-goals">
                  <div>
                    <span>Большая цель</span>
                    <b>Ближайшая круглая тысяча</b>
                    <p>У новичка первая, у кого 2400 — трёхтысячная.</p>
                  </div>
                  <div>
                    <span>Цель месяца</span>
                    <b>{MONTH_GOAL} к своей цифре</b>
                    <p>По ней сравниваются все в таблице. Полоса не обнуляется.</p>
                  </div>
                </div>
                <p className="sys-path-foot">Перешёл свою тысячу — попадаешь в «Клуб тысячи».</p>
              </div>
            </li>
          </ol>
        </section>

        {/* Неделя в клубе */}
        <section className="s-sec">
          <div className="sys-head">
            <h2 data-m="reveal" className="s-h2">
              Неделя в клубе
            </h2>
            <p data-m="reveal" className="s-sub">
              Три точки в неделю. Между ними делаешь задание урока на своей работе.
            </p>
          </div>
          <div data-m="reveal" className="sys-weekbar" aria-hidden="true">
            {WEEKDAYS.map((d) => (
              <span key={d} className={week.some((w) => w.day === d) ? "is-on" : ""}>
                {d}
              </span>
            ))}
          </div>
          <div data-m="stagger" className="sys-week">
            {week.map((w) => (
              <article key={w.day} data-m-item className="s-card">
                <span className="sys-day">{w.day}</span>
                <h3 className="s-h3">{w.title}</h3>
                <p className="s-body" style={{ margin: 0 }}>
                  {w.body}
                </p>
                {w.note && <p className="sys-note">{w.note}</p>}
              </article>
            ))}
          </div>
          <div data-m="reveal" className="sys-week-extra">
            <p>
              <b>Записи.</b> Каждый эфир остаётся в канале. Пропустил — смотришь вечером.
            </p>
            <p>
              <b>Итоги месяца.</b> Последний эфир: смотрим таблицу, кто сколько прибавил к своей цифре.
            </p>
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
          <div data-m="reveal" className="sys-fit">
            <div className="s-card">
              <p className="sys-tag">Здесь нет</p>
              <ul className="sys-x">
                <li>Настройки под ключ — для этого есть консультация</li>
                <li>Новостей про нейросети и обзоров сервисов</li>
              </ul>
            </div>
            <div className="s-card">
              <p className="sys-tag">Здесь есть</p>
              <ul className="s-list">
                <li>Урок каждую неделю</li>
                <li>Отметка каждую пятницу</li>
              </ul>
            </div>
          </div>
        </section>

        {/* Вопросы: две группы */}
        <section className="s-sec">
          <div className="sys-two">
            <h2 data-m="reveal" className="s-h2">
              Что обычно спрашивают
            </h2>
            <div className="sys-faq-groups">
              {[
                { name: "Про Claude Code и уроки", items: faq.slice(0, FAQ_SPLIT) },
                { name: "Про вход и оплату", items: faq.slice(FAQ_SPLIT) },
              ].map((g) => (
                <div key={g.name}>
                  <p className="sys-tag">{g.name}</p>
                  <div className="sys-faq">
                    {g.items.map((q) => (
                      <details key={q.title}>
                        <summary>{q.title}</summary>
                        <p>{q.body}</p>
                      </details>
                    ))}
                  </div>
                </div>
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
