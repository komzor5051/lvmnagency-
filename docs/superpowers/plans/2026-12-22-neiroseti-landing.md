# Лендинг «Нейросети в работе» Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** страница `/neiroseti`, продающая предзапись мини-курса.

**Architecture:** цена и срок живут в `lib/neiroseti.ts`; страница — серверный компонент с `revalidate = 60`; оплата через существующие `CheckoutButton` и `/api/checkout`.

**Tech Stack:** Next.js (app router), node:test через tsx, `.commerce` стили.

**Spec:** `docs/superpowers/specs/2026-12-22-neiroseti-landing-design.md`

## Global Constraints

- 5 000 ₽ до `2027-01-01T00:00:00+03:00`, с этого момента 12 000 ₽; старт 18 января.
- Оффер lava `21fa09fd-9a4f-411a-85ac-f40f4804edc2`, продукт `f61e34f9-d2d0-4481-8958-5019af55a7f9`.
- Без эмодзи, градиентов, восклицательных знаков и незамеренных обещаний. Обращение на «ты».
- Без деплоя.

## Review Focus

- 31.12 в 23:59 МСК и 01.01 в 00:00 МСК: цена переключается ровно на границе (тест в Task 1).
- Сервер в другом часовом поясе: срок задан со смещением +03:00 (тот же тест).
- Нет `LAVA_API_KEY` или lava недоступна: кнопка уводит на прямую ссылку продукта (Task 3).
- Неудачная оплата: `/products/neiroseti?pay=failed` ведёт на `/neiroseti` (Task 3).
- Телефон 390 px: нет горизонтальной прокрутки, форма почты помещается (Task 3).

---

### Task 1: цена и срок

**Files:** Create `lib/neiroseti.ts`, `lib/neiroseti.test.ts`; Modify `package.json` (добавить тест в `test`).

**Produces:** `offerAt(now: Date): { presale: boolean; price: string }`, `LAVA_URL: string`.

- [ ] Тест: `offerAt(new Date("2026-12-31T23:59:59+03:00"))` → `{presale: true, price: "5 000 ₽"}`; `offerAt(new Date("2027-01-01T00:00:00+03:00"))` → `{presale: false, price: "12 000 ₽"}`.
- [ ] Запустить `npx tsx --test lib/neiroseti.test.ts` — FAIL.
- [ ] Реализовать, запустить — PASS. Commit.

### Task 2: продукт для оплаты

**Files:** Modify `lib/products.ts` (запись `id: "neiroseti"`, `hidden: true`, `buy: {kind: "lava", url: LAVA_URL}`), `lib/lava-offers.ts`, `next.config.ts` (редирект `/products/neiroseti` → `/neiroseti`, `permanent: false`).

- [ ] Внести три правки, `npm test` — PASS. Commit.

### Task 3: страница

**Files:** Create `app/neiroseti/page.tsx`, `app/neiroseti/neiroseti.css`; Modify `app/sitemap.ts`.

**Consumes:** `offerAt`, `LAVA_URL`, `CheckoutButton` (`productId="neiroseti"`, `section="neiroseti_hero" | "neiroseti_final"`).

- [ ] Блоки по спеке, тексты из карточки lava.
- [ ] `node ~/.tov/tovlint.mjs` по текстам — не FAIL.
- [ ] `npm test`, `npm run lint`, `npm run build` — без ошибок.
- [ ] Локальный сервер: скриншоты 390 и 1440 px; `POST /api/checkout` без ключа lava возвращает `fallbackUrl`; `/products/neiroseti` отдаёт 307. Commit.
