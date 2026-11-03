"use client";

import { useEffect, useRef } from "react";

function addCopyButton(el: HTMLElement, getText: () => string) {
  const wrapper = document.createElement("div");
  wrapper.className = "relative group";
  el.parentNode?.insertBefore(wrapper, el);
  wrapper.appendChild(el);

  const btn = document.createElement("button");
  btn.className = "blog-copy";
  btn.textContent = "Скопировать";

  btn.addEventListener("click", async () => {
    await navigator.clipboard.writeText(getText().trim());
    btn.textContent = "Скопировано";
    btn.classList.add("is-done");
    setTimeout(() => {
      btn.textContent = "Скопировать";
      btn.classList.remove("is-done");
    }, 2000);
  });

  wrapper.appendChild(btn);
}

export function CopyableCode({ html }: { html: string }) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // 1. Code blocks (<pre>)
    container.querySelectorAll("pre").forEach((pre) => {
      if (pre.closest(".group")) return;
      addCopyButton(pre, () => pre.querySelector("code")?.textContent ?? pre.textContent ?? "");
    });

    // 2. Long inline <code> inside <p> (prompts, commands — 60+ chars)
    container.querySelectorAll("p > code, li > code").forEach((code) => {
      const text = code.textContent ?? "";
      if (text.length < 60) return;
      if (code.closest(".group")) return;

      // Convert inline code to a block-like element for better UX
      const block = document.createElement("div");
      block.className = "blog-copy-block";
      block.textContent = text;

      const parent = code.parentElement!;
      // If the <p> only contains this <code>, replace the whole <p>
      if (parent.childNodes.length === 1) {
        parent.replaceWith(block);
      } else {
        // Otherwise insert block after the parent paragraph
        code.replaceWith(block);
      }

      addCopyButton(block, () => text);
    });
  }, [html]);

  return (
    <div
      ref={containerRef}
      className="prose prose-neutral blog-prose max-w-none prose-headings:font-bold"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
