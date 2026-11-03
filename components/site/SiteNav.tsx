"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ScrollTrigger, useGSAP, prefersReducedMotion } from "@/components/motion/gsap";
import { navShouldHide } from "@/components/motion/logic";
import { NAV_HIDE_AFTER } from "@/components/motion/tokens";
import { TELEGRAM_URL } from "@/lib/products";

const links = [
  { href: "/products", label: "Продукты" },
  { href: "/system", label: "Клуб" },
  { href: "/blog", label: "Блог" },
  { href: "/about", label: "Обо мне" },
];

// Шапка всего сайта: уходит вверх при скролле вниз, возвращается при скролле вверх.
export default function SiteNav() {
  const [open, setOpen] = useState(false);
  const shell = useRef<HTMLElement>(null);

  useGSAP(() => {
    const el = shell.current;
    if (!el || prefersReducedMotion()) return;
    ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: (self) => {
        el.classList.toggle(
          "is-hidden",
          navShouldHide({
            y: self.scroll(),
            direction: self.direction,
            menuOpen: document.body.classList.contains("s-menu-open"),
            threshold: NAV_HIDE_AFTER,
          }),
        );
      },
    });
  });

  useEffect(() => {
    document.body.classList.toggle("s-menu-open", open);
    return () => document.body.classList.remove("s-menu-open");
  }, [open]);

  const close = () => setOpen(false);

  return (
    <>
      <header className="s-nav-shell" ref={shell}>
        <nav className="s-nav" aria-label="Основная навигация">
          <Link className="s-nav-brand" href="/" aria-label="Влад Лямин — на главную" onClick={close}>
            Влад Лямин
          </Link>
          <div className="s-nav-links">
            {links.map((l) => (
              <Link key={l.href} href={l.href}>
                {l.label}
              </Link>
            ))}
          </div>
          <div className="s-nav-right">
            <a className="s-nav-tg" href={TELEGRAM_URL} target="_blank" rel="noreferrer">
              Telegram
            </a>
            <button
              className={`s-nav-toggle${open ? " is-open" : ""}`}
              type="button"
              aria-label={open ? "Закрыть меню" : "Открыть меню"}
              aria-expanded={open}
              aria-controls="s-menu"
              onClick={() => setOpen((v) => !v)}
            >
              <span />
              <span />
            </button>
          </div>
        </nav>
      </header>
      <div id="s-menu" className={`s-menu${open ? " is-open" : ""}`} aria-hidden={!open}>
        {links.map((l) => (
          <Link key={l.href} href={l.href} onClick={close} tabIndex={open ? 0 : -1}>
            {l.label}
          </Link>
        ))}
      </div>
    </>
  );
}
