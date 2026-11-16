import { test } from "node:test";
import assert from "node:assert/strict";
import { extractFaq } from "./faq";

test("legacy heading with strong questions", () => {
  const html = `<h2 id="x">Часто задаваемые вопросы</h2><p><strong>Q1?</strong></p><p>Ответ: A1</p>`;
  assert.deepEqual(extractFaq(html), [{ question: "Q1?", answer: "A1" }]);
});

test("«Частые вопросы» with h3 questions and p answers", () => {
  const html = `<h2 id="chastye-voprosy">Частые вопросы</h2><h3 id="a">Сколько?</h3><p>Раз.</p><p>Два <a href="/x">ссылка</a>.</p><h3>Как?</h3><p>Так.</p>`;
  assert.deepEqual(extractFaq(html), [
    { question: "Сколько?", answer: "Раз. Два ссылка." },
    { question: "Как?", answer: "Так." },
  ]);
});

test("«Вопросы и ответы» and FAQ headings, stops at next h2", () => {
  assert.equal(extractFaq(`<h3>faq</h3><h3>Q</h3><p>A</p>`).length, 1);
  assert.equal(extractFaq(`<h2>Вопросы и ответы</h2><h3>Q</h3><p>A</p><h2>Другое</h2><h3>Z</h3><p>Y</p>`).length, 1);
});

test("no FAQ section", () => {
  assert.deepEqual(extractFaq(`<h2>Итог</h2><p>x</p>`), []);
});
