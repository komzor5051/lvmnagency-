import type { Metadata } from "next";
import Link from "next/link";
import { CheckoutButton } from "@/components/checkout/CheckoutButton";
import "@/components/commerce/commerce.css";
import { LAVA_URL, offerAt } from "@/lib/neiroseti";
import { TELEGRAM_URL } from "@/lib/products";
import { SITE_URL } from "@/lib/site";
import "./neiroseti.css";

// Цена меняется по дате: считаем на каждый запрос, чтобы после полуночи
// первый посетитель не увидел старую.
export const dynamic = "force-dynamic";

const title = "Нейросети в работе — освой нейросети за новогодние праздники";
const description =
  "Мини-группа с 3 по 9 января: 7 живых встреч о нейросетях в работе. Регистрация, настройка, контент, монтаж, автоматизация и своя система.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${SITE_URL}/neiroseti` },
  openGraph: { title, description, type: "website", url: `${SITE_URL}/neiroseti`, locale: "ru_RU" },
};

// VSL-ролик. Файл кладём в public/video/ (отдаёт сам VPS). Пока VSL_SRC пустой,
// блока на странице нет.
const VSL_SRC: string = "";
const VSL_POSTER: string = "";

const audience = [
  ["Предприниматель или эксперт", "Хочешь отдать рутину нейросетям и оставить себе решения."],
  ["Маркетолог, SMM, автор контента", "Делаешь посты, карусели и сценарии каждую неделю."],
  ["Уже пробовал и не зашло", "Спросил, получил средний ответ, закрыл вкладку."],
];

const lessons = [
  ["3 января", "Регистрация в Claude и ChatGPT из России и защита от блокировок."],
  ["4 января", "Настройка под себя: инструкции, память, свой ассистент и постановка задач."],
  ["5 января", "Скрытые приёмы работы, которыми я пользуюсь сам."],
  ["6 января", "Контент за час: посты, сценарии, карусели."],
  ["7 января", "Монтаж видео с помощью ИИ."],
  ["8 января", "Автоматизация рабочих задач: переписка, документы, таблицы."],
  ["9 января", "Создание системы: собираем ассистента и задачи в одно целое."],
];

const outcomes = [
  "Настроенный под твою работу ассистент",
  "Умение ставить задачу так, чтобы ответ можно было сразу использовать",
  "Свой способ делать контент",
  "Своя система для рабочих задач",
  "Записи всех 7 встреч",
];

const bonuses = [
  ["2 недели", "в СИСТЕМЕ, моём закрытом клубе, после старта"],
  ["Группа", "участников в Telegram, открывается сразу"],
];

function faq(presale: boolean) {
  return [
    ["Нужно уметь программировать?", "Нет, курс для предпринимателей, экспертов и маркетологов. Задачи нейросети ставишь обычными словами."],
    ["Нейросети из курса работают в России?", "Да, с этого начинается первая встреча."],
    ["Сколько времени занимает?", "7 встреч, по одной в день с 3 по 9 января. Между встречами пробуешь на своих задачах."],
    ["Если пропущу встречу?", "Посмотришь запись, она остаётся навсегда."],
    ["Когда начало?", "Первая встреча 3 января."],
    [
      "Что придёт после оплаты?",
      presale
        ? "Чек и доступ придут на почту. Внутри ссылка на Telegram-группу участников."
        : "Чек и доступ придут на почту.",
    ],
  ];
}

export default function NeirosetiPage() {
  const { presale, started, price } = offerAt(new Date());
  const start = started ? "курс уже идёт" : "старт 3 января";
  // Евро — для зарубежных карт: lava принимает одну валюту на счёт.
  // Сумма в евро взята из карточки lava на время предзаписи.
  const foreignLabel = presale ? "Зарубежной картой · €56.50" : "Зарубежной картой · в евро";
  const terms = presale
    ? "Предзапись до 31 декабря включительно. С\u00a01\u00a0января — 12\u00a0000\u00a0₽."
    : `Один платёж, ${start}.`;

  const pay = (section: string) => (
    <div className="nr-pay">
      <CheckoutButton
        productId="neiroseti"
        fallbackUrl={`${LAVA_URL}?currency=RUB`}
        section={section}
        label={`Картой РФ · ${price}`}
        className="s-btn s-btn--green"
        currency="RUB"
      />
      <CheckoutButton
        productId="neiroseti"
        fallbackUrl={`${LAVA_URL}?currency=EUR`}
        section={section}
        label={foreignLabel}
        className="s-btn s-btn--ghost"
        currency="EUR"
      />
    </div>
  );

  return (
    <main className="commerce ed-wrap nr">
      <section className="nr-hero">
        <div>
          <p className="cm-caption">Нейросети в работе · 3–9 января</p>
          <h1 className="s-h1">
            Стань лучше, чем <span className="s-kw">95%</span> пользователей нейросетей, за эти новогодние праздники
          </h1>
          <p className="s-lead">
            С 3 по 9 января 7 живых встреч. Каждый день разбираем одну тему, и ты сразу задаёшь вопросы.
          </p>
        </div>
        <div className="s-card nr-buy">
          <p className="nr-price">
            <strong>{price}</strong>
            {presale && <s>12 000 ₽</s>}
          </p>
          <p className="s-body">{terms}</p>
          {pay("neiroseti_hero")}
          {presale && <p className="nr-note">Плюс 2 недели в клубе СИСТЕМА после старта.</p>}
        </div>
      </section>

      {VSL_SRC && (
        <section className="s-sec">
          <video className="nr-video" src={VSL_SRC} poster={VSL_POSTER || undefined} controls playsInline preload="metadata" />
        </section>
      )}

      <section className="s-sec nr-split">
        <h2 className="s-h2">Кому подойдёт</h2>
        <ul className="nr-rows">
          {audience.map(([who, what]) => (
            <li key={who}>
              <b>{who}</b>
              <p>{what}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="s-sec nr-split">
        <div>
          <h2 className="s-h2">Программа</h2>
          <a href="#price" className="s-link nr-jump">
            К цене
          </a>
        </div>
        <ol className="nr-rows nr-lessons">
          {lessons.map(([name, what], i) => (
            <li key={name}>
              <span>{i + 1}</span>
              <div>
                <b>{name}</b>
                <p>{what}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="s-sec nr-split">
        <h2 className="s-h2">Что останется у тебя</h2>
        <ul className="s-list nr-out">
          {outcomes.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>

      {presale && (
        <section className="s-sec">
          <h2 className="s-h2">Только в предзаписи</h2>
          <div className="nr-bonus">
            {bonuses.map(([name, what]) => (
              <div key={name} className="s-card">
                <p className="s-h3">{name}</p>
                <p className="s-body">{what}</p>
              </div>
            ))}
          </div>
          <p className="nr-after">
            <Link href="/system" className="s-link">
              Что такое СИСТЕМА
            </Link>
          </p>
        </section>
      )}

      <section className="s-sec nr-split">
        <h2 className="s-h2">Кто ведёт</h2>
        <div>
          <p className="s-lead">
            Я Влад Лямин. С 2022 года собрал 40+ систем для себя и клиентов. Научил 500+ человек работать с Claude и
            Codex.
          </p>
          <p className="nr-after">
            <Link href="/about" className="s-link">
              Подробнее обо мне
            </Link>
          </p>
        </div>
      </section>

      <section className="s-sec nr-split">
        <h2 className="s-h2">Вопросы до оплаты</h2>
        <div className="sys-faq">
          {faq(presale).map(([q, a]) => (
            <details key={q}>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="s-sec" id="price">
        <div className="s-card nr-final">
          <div>
            <h2 className="s-h2">
              Новогодний поток за {price}
            </h2>
            <p className="s-body">{terms}</p>
          </div>
          <div>
            {pay("neiroseti_final")}
            <p className="nr-note">
              <a href={TELEGRAM_URL} target="_blank" rel="noopener noreferrer" className="s-link">
                Сначала спросить в Telegram
              </a>
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
