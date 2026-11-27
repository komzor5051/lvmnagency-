(() => {
  const scenarios = {
    call: {
      name: "После созвона",
      context: "Расшифровка встречи, шаблон КП и запись о том, что согласовано с клиентом.",
      builderTitle: "Подготовить предложение",
      builder: "Claude Code собирает черновик КП. Для суммы, объёма и срока показывает подтверждение в записи или отметку «нужно уточнить».",
      observerTitle: "Напомнить о следующем шаге",
      observer: "Grok Bot или настроенное расписание возвращает задачу в согласованную дату. Если свежая переписка недоступна, это видно в отчёте.",
      review: "Ты сверяешь сумму, объём и срок. Решение об отправке предложения и следующей дате принимаешь сам."
    },
    request: {
      name: "Входящий запрос",
      context: "Сообщение клиента, история переписки, описание услуги и ограничения по срокам.",
      builderTitle: "Подготовить ответ",
      builder: "Claude Code собирает черновик ответа и список уточнений. Отделяет факты из переписки от предположений.",
      observerTitle: "Заметить изменение",
      observer: "Grok Bot отмечает новые вводные: другой бюджет, срок или участник. Сверяет их с исходным запросом.",
      review: "Ты проверяешь цену, объём работы и обязательства. Подтверждаешь ответ перед отправкой клиенту."
    },
    content: {
      name: "Контент",
      context: "Исходные заметки, ссылки на источники, примеры своего текста и требования к публикации.",
      builderTitle: "Собрать черновик",
      builder: "Claude Code готовит структуру, текст и страницу. Помечает утверждения, которым нужен источник или проверка.",
      observerTitle: "Сверить актуальность",
      observer: "Grok Bot ищет изменения в доступных источниках и вопросы аудитории, которые стоит учесть в тексте.",
      review: "Ты проверяешь факты, ссылки и формулировки. Просматриваешь страницу на телефоне и разрешаешь публикацию."
    }
  };

  const workflow = document.querySelector(".workflow");
  if (workflow) {
    const buttons = [...workflow.querySelectorAll("[data-scenario]")];
    const status = workflow.querySelector(".workflow__state");
    const activate = (key) => {
      const scenario = scenarios[key];
      if (!scenario) return;
      buttons.forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.scenario === key)));
      Object.entries(scenario).forEach(([field, value]) => {
        const element = workflow.querySelector(`[data-field="${field}"]`);
        if (element) element.textContent = value;
      });
      status.textContent = `Показан сценарий: ${scenario.name.toLowerCase()}.`;
    };
    buttons.forEach((button) => {
      button.addEventListener("click", () => activate(button.dataset.scenario));
    });
  }

  const contents = document.querySelector(".contents");
  const desktop = window.matchMedia("(min-width: 1050px)");
  const setContentsState = () => { if (contents) contents.open = desktop.matches; };
  setContentsState();
  desktop.addEventListener("change", setContentsState);
  if (contents) {
    contents.addEventListener("toggle", () => {
      if (desktop.matches && !contents.open) contents.open = true;
    });
    contents.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        if (!desktop.matches) contents.open = false;
      });
    });
  }

  const sectionLinks = [...document.querySelectorAll(".contents a")];
  if ("IntersectionObserver" in window) {
    const headings = sectionLinks.map((link) => document.getElementById(decodeURIComponent(link.hash.slice(1)))).filter(Boolean);
    const observer = new IntersectionObserver((entries) => {
      const entry = entries.find((candidate) => candidate.isIntersecting);
      if (!entry) return;
      sectionLinks.forEach((link) => {
        if (decodeURIComponent(link.hash.slice(1)) === entry.target.id) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
    }, { rootMargin: "-10% 0px -65% 0px", threshold: 0 });
    headings.forEach((heading) => observer.observe(heading));
  }

  const announce = document.getElementById("copy-status");
  document.querySelectorAll(".article-body pre").forEach((pre, index) => {
    const code = pre.querySelector("code");
    if (!code) return;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "copy-button";
    button.textContent = "Скопировать промпт";
    button.setAttribute("aria-label", `Скопировать промпт ${index + 1}`);
    pre.prepend(button);
    let reset;
    button.addEventListener("click", async () => {
      clearTimeout(reset);
      const existingHelp = pre.nextElementSibling;
      if (existingHelp?.classList.contains("copy-help")) existingHelp.remove();
      try {
        if (!navigator.clipboard?.writeText) throw new Error("Clipboard is unavailable");
        await navigator.clipboard.writeText(code.textContent);
        button.textContent = "Промпт скопирован";
        button.dataset.copied = "true";
        announce.textContent = `Промпт ${index + 1} скопирован в буфер обмена.`;
        reset = setTimeout(() => {
          button.textContent = "Скопировать промпт";
          delete button.dataset.copied;
        }, 3000);
      } catch {
        const selection = window.getSelection();
        const range = document.createRange();
        range.selectNodeContents(code);
        selection?.removeAllRanges();
        selection?.addRange(range);
        button.textContent = "Текст выделен";
        delete button.dataset.copied;
        const help = document.createElement("p");
        help.className = "copy-help";
        help.textContent = "Копирование недоступно. Текст выделен: нажми Ctrl+C или Cmd+C, либо выбери «Копировать» в меню выделения.";
        pre.after(help);
        announce.textContent = help.textContent;
      }
    });
  });
})();
