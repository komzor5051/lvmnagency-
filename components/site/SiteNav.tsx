"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { TELEGRAM_URL } from "@/lib/products";
import { useNewYear } from "./useNewYear";

const links = [
  ["/products", "Продукты"],
  ["/products/consultation", "Консультация"],
  ["/system", "Клуб"],
  ["/blog", "Блог"],
  ["/about", "Обо мне"],
];

export default function SiteNav() {
  const pathname = usePathname();
  const newYear = useNewYear();
  const [open, setOpen] = useState(false);
  const shell = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const outside = (e: Event) => {
      if (!shell.current?.contains(e.target as Node)) setOpen(false);
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);
  return (
    <header className="ed-wrap ed-head" ref={shell}>
      <Link href="/" className="ed-brand" data-winter={newYear || undefined} onClick={() => setOpen(false)}>
        <svg width="36" height="36" viewBox="0 0 40 40" aria-hidden="true">
          <path stroke="currentColor" strokeWidth="4" strokeLinecap="round" d="M20 2v36M2 20h36M11 4.41l18 31.18M4.41 11l31.18 18M4.41 29l31.18-18M11 35.59l18-31.18"/>
        </svg>Влад Лямин
      </Link>
      <a className="ed-tg" href={TELEGRAM_URL} target="_blank" rel="noreferrer">
        <svg width="17" height="17" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 11 21 3q2-.8 1.5 2L19 20q-.4 2-2.4.7L10 16q-1-.8 0-1.8L18 7 7 13.6q-.8.6-2 .1L2 12.6Q0 12 2 11"/></svg>
        Telegram
      </a>
      <button ref={toggle} type="button" aria-expanded={open} aria-label={open?"Закрыть меню":"Открыть меню"}
        aria-controls="ed-nav" onClick={() => setOpen(v => !v)}><span/><span/></button>
      <nav className={open?"expanded":""} id="ed-nav" aria-label="Основная навигация">
        {links.map(([href,label]) => <Link href={href} key={href} onClick={() => setOpen(false)}
          aria-current={pathname===href?"page":undefined}>{label}</Link>)}
      </nav>
    </header>
  );
}
