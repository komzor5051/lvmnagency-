import Link from "next/link";

export default function NotFound() {
  return <main className="ed-missing ed-wrap">
    <p>Ошибка 404</p>
    <h1>Страница <em>не найдена</em></h1>
    <Link href="/" className="s-btn">На главную</Link>
  </main>;
}
