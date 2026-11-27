import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { marked } from 'marked';

const directory = dirname(fileURLToPath(import.meta.url));
const escapeHtml = (text = '') => String(text).replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
const plainText = (html = '') => html.replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');

let markdown = await readFile(join(directory, 'article.md'), 'utf8');
const metadata = {};
const frontmatter = markdown.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
if (frontmatter) {
  for (const line of frontmatter[1].split(/\r?\n/)) {
    const match = line.match(/^([a-zA-Z_][\w-]*):\s*(.*?)\s*$/);
    if (!match) continue;
    let value = match[2];
    if (value.startsWith('"') && value.endsWith('"')) {
      try { value = JSON.parse(value); } catch { value = value.slice(1, -1); }
    } else if (value.startsWith("'") && value.endsWith("'")) value = value.slice(1, -1).replace(/''/g, "'");
    metadata[match[1]] = value;
  }
  markdown = markdown.slice(frontmatter[0].length);
}

const titleMatch = markdown.match(/^#\s+(.+)\r?$/m);
if (!titleMatch) throw new Error('article.md must include one H1 title.');
const title = plainText(marked.parseInline(titleMatch[1].trim()));
markdown = markdown.replace(titleMatch[0], '').trim();
const description = metadata.description || metadata.meta_description || 'Как разделить сборку результата и наблюдение за контекстом в работе с Claude Code и Grok Bot.';
const currentUrl = metadata.current_url;
if (!currentUrl || !/^https:\/\/vladlyamin\.ru\/blog\/.+/.test(currentUrl)) {
  throw new Error('Add current_url: https://vladlyamin.ru/blog/<existing-slug> to article.md frontmatter.');
}

const headings = [];
const usedIds = new Set();
let content = marked.parse(markdown, { gfm: true }).replace(/<h([23])>([\s\S]*?)<\/h\1>/g, (_, depth, label) => {
  const text = plainText(label);
  const base = text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'section';
  let id = base;
  let number = 2;
  while (usedIds.has(id)) id = `${base}-${number++}`;
  usedIds.add(id);
  if (depth === '2') headings.push({ id, text });
  return `<h${depth} id="${escapeHtml(id)}">${label}</h${depth}>`;
});

const workflow = `
<section class="workflow" aria-label="Примеры распределения задач между ролями">
  <div class="workflow__intro">
    <span class="small-label">От события к результату</span>
    <p>Выбери рабочую ситуацию</p>
  </div>
  <div class="workflow__choices" role="group" aria-label="Рабочая ситуация">
    <button type="button" class="workflow__choice" data-scenario="call" aria-pressed="true" aria-controls="workflow-example">После созвона</button>
    <button type="button" class="workflow__choice" data-scenario="request" aria-pressed="false" aria-controls="workflow-example">Входящий запрос</button>
    <button type="button" class="workflow__choice" data-scenario="content" aria-pressed="false" aria-controls="workflow-example">Контент</button>
  </div>
  <div id="workflow-example">
    <div class="workflow__source">
      <div class="workflow__label"><span>01</span> Контекст для обеих ролей</div>
      <p data-field="context">Расшифровка встречи, шаблон КП и запись о том, что согласовано с клиентом.</p>
      <p class="workflow__source-note">Обе роли получают этот материал. Черновик передаётся на сверку.</p>
    </div>
    <div class="workflow__connector" aria-hidden="true"></div>
    <div class="workflow__roles">
      <div class="workflow__role">
        <div class="workflow__label"><span>02</span><span class="workflow__tool">Claude Code · сборка</span></div>
        <h3 data-field="builderTitle">Подготовить предложение</h3>
        <p data-field="builder">Claude Code собирает черновик КП. Для суммы, объёма и срока показывает подтверждение в записи или отметку «нужно уточнить».</p>
      </div>
      <div class="workflow__role">
        <div class="workflow__label"><span>03</span><span class="workflow__tool">Grok Bot · наблюдение</span></div>
        <h3 data-field="observerTitle">Напомнить о следующем шаге</h3>
        <p data-field="observer">Grok Bot или настроенное расписание возвращает задачу в согласованную дату. Если свежая переписка недоступна, это видно в отчёте.</p>
      </div>
    </div>
    <div class="workflow__connector" aria-hidden="true"></div>
    <div class="workflow__review">
      <div class="workflow__label"><span>04</span> Проверка человеком</div>
      <p data-field="review">Ты сверяешь сумму, объём и срок. Решение об отправке предложения и следующей дате принимаешь сам.</p>
    </div>
  </div>
  <p class="workflow__disclaimer">Пример возможной схемы. Автоматизация здесь не подключена. Доступ к источникам, расписание и передачу контекста нужно настроить отдельно.</p>
  <p class="workflow__state" role="status" aria-live="polite">Показан сценарий: после созвона.</p>
</section>`;

const workflowCount = (content.match(/<!--\s*WORKFLOW\s*-->/g) || []).length;
if (workflowCount !== 1) throw new Error(`Expected one <!-- WORKFLOW --> marker, found ${workflowCount}.`);
content = content.replace(/<!--\s*WORKFLOW\s*-->/, workflow).replace(/<!--\s*PROMPT\s*-->/g, '');
const wordCount = plainText(content).split(/\s+/).filter(Boolean).length;
const variables = {
  TITLE: escapeHtml(title),
  DESCRIPTION: escapeHtml(description),
  CATEGORY: escapeHtml(metadata.category || 'Практика работы с AI'),
  READING_TIME: String(Math.max(1, Math.ceil(wordCount / 190))),
  CURRENT_URL: escapeHtml(currentUrl),
  TOC: headings.map(({ id, text }) => `<li><a href="#${escapeHtml(id)}">${escapeHtml(text)}</a></li>`).join('\n'),
  CONTENT: content,
};
const template = await readFile(join(directory, 'preview-template.html'), 'utf8');
const html = template.replace(/\{\{([A-Z_]+)\}\}/g, (_, key) => {
  if (!(key in variables)) throw new Error(`Unknown template placeholder: ${key}`);
  return variables[key];
});
await writeFile(join(directory, 'preview.html'), html, 'utf8');
console.log(`Rendered preview.html: ${headings.length} sections, ~${wordCount} words, ${variables.READING_TIME} min.`);
