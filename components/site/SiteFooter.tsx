import Link from "next/link";
import { TELEGRAM_URL } from "@/lib/products";

// Подвал всего сайта.
export default function SiteFooter() {
  return (
    <footer className="s-foot">
      <span>© {new Date().getFullYear()} Влад Лямин</span>
      <nav aria-label="Подвал">
        <Link href="/products/guide">Гайд</Link>
        <Link href="/products/consultation">Консультация</Link>
        <Link href="/system">Клуб СИСТЕМА</Link>
        <Link href="/blog">Блог</Link>
        <Link href="/about">Обо мне</Link>
        <a href={TELEGRAM_URL} target="_blank" rel="noreferrer">
          Telegram
        </a>
      </nav>
    </footer>
  );
}
