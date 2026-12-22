import Link from "next/link";
import { TELEGRAM_URL } from "@/lib/products";
import { Arrow } from "@/components/editorial-home/Arrow";

export default function SiteFooter() {
  return (
    <footer className="ed-wrap ed-foot">
      <div>
        <Link className="ed-brand" href="/">Влад Лямин</Link>
        <a href={TELEGRAM_URL} target="_blank" rel="noreferrer">Написать в Telegram <Arrow /></a>
      </div>
      <nav aria-label="Продукты">
        <Link href="/products/guide">Гайд по Claude</Link>
        <Link href="/products/kontent-za-vecher">Контент с ИИ за вечер</Link>
        <Link href="/products/consultation">Консультация</Link>
        <Link href="/system">Клуб «СИСТЕМА»</Link>
      </nav>
      <nav aria-label="Материалы">
        <Link href="/blog">Блог</Link>
        <Link href="/about">Обо мне</Link>
        <Link href="/audit">Аудит бизнеса</Link>
      </nav>
    </footer>
  );
}
