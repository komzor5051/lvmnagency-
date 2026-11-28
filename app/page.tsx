import Link from "next/link";
import type { Metadata } from "next";
import { getPublishedPosts } from "@/lib/posts";
import { getProduct, systemTile, TELEGRAM_URL } from "@/lib/products";
import { TrackedLink } from "@/components/bento/TrackedLink";
import { Terminal, type Role } from "@/components/orbit/Terminal";
import { inner, outer } from "@/components/orbit/tools";
import { ConsultCover } from "@/components/site/ConsultCover";
import { GuideCover } from "@/components/site/GuideCover";
import "@/components/orbit/orbit.css";

// Главная: чёрный фон, белые заглавные, зелёный круг. Моё фото в арке,
// вокруг по орбите ходят сервисы, с которыми я работаю.
export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: { url: "/" },
};

const roles: Role[] = [
  {
    role: "Маркетолог",
    tool: "claude",
    task: "Собери контент-план на неделю из моих заметок в Obsidian",
    steps: ["Читаю заметки за неделю", "Выбираю темы, где есть цифры", "Пишу сценарии рилсов и посты", "Готово: plan-week.md"],
    teach: "Этому учит гайд: скиллы и база знаний в Claude, чтобы контент собирался из твоих заметок.",
  },
  {
    role: "Менеджер по заявкам",
    tool: "claude",
    task: "Разбери новые заявки в Telegram и ответь тем, кто спросил цену",
    steps: ["Открываю диалоги за сутки", "Отмечаю, кто спросил цену", "Пишу ответы твоим тоном", "Готово: черновики ждут проверки"],
    teach: "Это блок «Заявки» в клубе СИСТЕМА: за месяц собираем путь от подписчика до оплаты.",
  },
  {
    role: "Аналитик",
    tool: "codex",
    task: "Сведи охваты Instagram и оплаты за неделю в одну таблицу",
    steps: ["Забираю статистику Instagram", "Забираю оплаты", "Свожу по дням", "Готово: week.csv и вывод в три строки"],
    teach: "Такую связку собираем на консультации за час, прямо на твоих файлах.",
  },
  {
    role: "Ассистент",
    tool: "claude",
    task: "Разложи мои задачи на завтра по времени и убери лишнее",
    steps: ["Читаю список задач", "Отделяю задачи про деньги", "Ставлю их на утро", "Готово: план дня в календаре"],
    teach: "Это блок «Голова» в клубе: вся работа в одной системе, а не в десяти вкладках.",
  },
];

function day(iso: string) {
  return new Date(iso).toLocaleDateString("ru-RU", { day: "numeric", month: "long" });
}

function Orbit({ photo, small }: { photo: string; small?: boolean }) {
  return (
    <div className={`ob-stage${small ? " ob-stage--small" : ""}`} aria-hidden="true">
      {[inner, outer].map((ring, r) => (
        <div key={r} className={`ob-ring${r ? " ob-ring--outer" : ""}`}>
          {ring.map((t, i) => (
            <span key={t.name} className="ob-tool" style={{ ["--a" as string]: `${i * (360 / ring.length) - 40 + r * 18}deg` }}>
              <span className="ob-tool-in" title={t.name}>
                <svg viewBox="0 0 24 24" style={{ fill: t.color }}>
                  <path d={t.d} />
                </svg>
              </span>
            </span>
          ))}
        </div>
      ))}
      <div className="ob-disc" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="ob-arch" src={photo} alt="" width="1012" height="1350" fetchPriority={small ? undefined : "high"} />
    </div>
  );
}

export default async function HomePage() {
  const posts = await getPublishedPosts();
  const notes = posts.slice(0, 5);
  const guide = getProduct("guide")!;
  const consultation = getProduct("consultation")!;

  return (
    <div className="ob" data-motion-page>

      <main>
        {/* 1. Заголовок, под ним я в арке и инструменты на орбите */}
        <section className="ob-hero" id="top" aria-label="Влад Лямин и сервисы, с которыми он работает">
          <h1 className="ob-h1" data-m="reveal">
            ИИ в твоей <br />
            <span className="s-kw">команде</span>
          </h1>
          <Orbit photo="/portrait-editorial.jpg" />
          <div className="ob-hero-foot">
            <p className="ob-lead">
              Claude и Codex берут контент, заявки и отчёты, как сотрудники. Ты ставишь задачу и проверяешь результат.
            </p>
            <TrackedLink href="#formats" event="hero_cta_click" className="ob-btn">
              Выбрать формат
            </TrackedLink>
          </div>
        </section>

        {/* 2. Цифры полосой */}
        <section className="ob-proof" aria-label="Цифры">
          <p data-m="reveal">
            <b>500+</b> учеников
          </p>
          <p data-m="reveal" data-m-delay="0.05">
            <b>40+</b> систем собрал руками
          </p>
          <p data-m="reveal" data-m-delay="0.1">
            <b>{posts.length}</b> статей в блоге пишет мой конвейер
          </p>
        </section>

        {/* 3. Живая часть на зелёном поле */}
        <section className="ob-demo" aria-labelledby="demo-title">
          <h2 id="demo-title" className="ob-h2" data-m="reveal">
            Кого взять в <span className="s-kw">команду</span>
          </h2>
          <p className="ob-sub" data-m="reveal" data-m-delay="0.1">
            Выбери роль и посмотри, как нейросеть берёт задачу и сдаёт работу.
          </p>
          <Terminal roles={roles} />
        </section>

        {/* 5. Три формата */}
        <section className="ob-sec" id="formats" aria-labelledby="formats-title">
          <h2 id="formats-title" className="ob-h2" data-m="reveal">
            Три способа <span className="s-kw">начать</span>
          </h2>
          <p className="ob-sub" data-m="reveal" data-m-delay="0.1">
            Самостоятельно за 590 ₽, вместе со мной за час или в клубе — один раз и навсегда, где каждый месяц доводим до цифры один
            участок работы.
          </p>
          <p className="ob-sub" data-m="reveal">
            Для работы с контентом — <Link href="/products/kontent-za-vecher" className="ob-link">«Контент с ИИ за вечер» за 790 ₽</Link>.
            {" "}PDF и папка для ChatGPT или Claude, выдача в @lyaminvaibot.
          </p>
          <div className="ob-formats">
            <article className="ob-format" data-m="reveal">
              <GuideCover className="ob-format-pic" />
              <h3 className="ob-h3">Гайд «{guide.title}»</h3>
              <p>Настроишь Claude под свою работу сам: файл гайда ведёт настройку по шагам.</p>
              <ul className="ob-stack">
                <li>11 готовых систем с командами: скиллы, база знаний, автоматизации, голос</li>
                <li>AI-версия файла: Claude читает её и настраивает всё под тебя</li>
                <li>Два трека: База без жаргона и Про</li>
                <li>Приложение «Доступ из России»: оплата и запасной путь через API</li>
                <li>Словарь терминов и каталог скиллов</li>
              </ul>
              <div className="ob-format-foot">
                <div>
                  <span className="ob-price">{guide.priceLabel}</span>
                  <span className="ob-price-note">файл сразу после оплаты</span>
                </div>
                <Link href="/products/guide" className="ob-btn">
                  Открыть гайд
                </Link>
              </div>
            </article>
            <article className="ob-format" data-m="reveal" data-m-delay="0.05">
              <ConsultCover className="ob-format-pic" />
              <h3 className="ob-h3">Консультация: час до работающей вещи</h3>
              <p>Приходишь с одной задачей, уходишь с работающей вещью, а не со списком советов.</p>
              <ul className="ob-stack">
                <li>60 минут один на один, разбираем твою задачу</li>
                <li>Запускаем её в Claude или Codex прямо на твоих файлах</li>
                <li>Нет доступа к Claude — настроим на созвоне</li>
                <li>Запись созвона остаётся у тебя</li>
              </ul>
              <p className="ob-deal">Не подошло — верну деньги без выяснения причин.</p>
              <div className="ob-format-foot">
                <span className="ob-price">{consultation.priceLabel}</span>
                <Link href="/products/consultation" className="ob-btn">
                  Записаться
                </Link>
              </div>
            </article>
            <article className="ob-format ob-format--club" data-m="reveal" data-m-delay="0.1">
              <div className="ob-format-pic ob-blocks" aria-hidden="true">
                <p className="ob-sys-logo">СИСТЕМА</p>
                <div className="ob-blocks-row">
                  {["Внимание", "Заявки", "Время", "Деньги", "Голова"].map((b, i) => (
                    <span key={b} className={i === 0 ? "is-now" : undefined}>
                      {b}
                    </span>
                  ))}
                </div>
              </div>
              <h3 className="ob-h3">Клуб {systemTile.title}: доступ навсегда</h3>
              <p>Каждый месяц доводим до цифры один блок: внимание, заявки, время, деньги или голову.</p>
              <ul className="ob-stack">
                <li>Задание каждую неделю под цель месяца</li>
                <li>Созвон по воскресеньям в 12:00 МСК, 1,5–2 часа</li>
                <li>Чек-ин по пятницам и работа в тройках</li>
                <li>Первым десяти — разбор твоей системы со мной, 30 минут</li>
                <li>Записи всех эфиров и чат клуба</li>
              </ul>
              <p className="ob-deal">Платишь один раз — доступ навсегда, без продлений.</p>
              <div className="ob-format-foot">
                <div>
                  <span className="ob-price">10 000 ₽</span>
                  <span className="ob-price-note">один раз, доступ навсегда</span>
                </div>
                <Link href={systemTile.href} className="ob-btn">
                  В клуб
                </Link>
              </div>
            </article>
          </div>
        </section>

        {/* 6. О себе */}
        <section className="ob-sec ob-about" aria-labelledby="about-title">
          <Orbit photo="/portrait.jpg" small />
          <div className="ob-about-text">
            <h2 id="about-title" className="ob-h2" data-m="reveal">
              Четвёртый год с <span className="s-kw">нейросетями</span>
            </h2>
            <p data-m="reveal">
              Работаю каждый день с 2022 года. Руками собрал больше 40 систем: ботов, контент-конвейеры, отчёты и воронки.
              Учу тому, что сам запускаю каждую неделю.
            </p>
            <Link href="/about" className="ob-link">
              Подробнее обо мне
            </Link>
          </div>
        </section>

        {/* 7. Заметки */}
        <section className="ob-sec" id="notes" aria-labelledby="notes-title">
          <div className="ob-head-row">
            <h2 id="notes-title" className="ob-h2" data-m="reveal">
              Заметки о <span className="s-kw">работе</span> с ИИ
            </h2>
            <Link href="/blog" className="ob-link">
              Все {posts.length} статей
            </Link>
          </div>
          <p className="ob-sub ob-sub--notes" data-m="reveal">
            Разборы и инструкции: как отдать нейросетям контент, заявки и рутину и не потерять качество.
          </p>
          <ul className="ob-notes" data-m="stagger">
            {notes.map((post) => (
              <li key={post.slug} data-m-item>
                <Link href={`/blog/${post.slug}`} className="ob-note">
                  <span className="ob-note-title">{post.title}</span>
                  <span className="ob-note-date">{day(post.published_at)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {/* 8. Связь */}
        <section className="ob-cta" aria-labelledby="cta-title">
          <h2 id="cta-title" className="ob-cta-title" data-m="reveal">
            С чего <br />
            <span className="s-kw">начать</span>?
          </h2>
          <div className="ob-cta-foot">
            <p>Напиши мне задачу в двух строках. Отвечу, какой из трёх форматов её закроет.</p>
            <a className="ob-btn ob-btn--ink" href={TELEGRAM_URL} target="_blank" rel="noreferrer">
              Написать в Telegram
            </a>
          </div>
        </section>
      </main>

    </div>
  );
}
