import type { Metadata } from "next";
import "./blog.css";
import "./claude-access.css";

export const metadata: Metadata = {
  title: "Блог Влада Лямина — AI для фаундеров",
  description:
    "Практичные разборы систем с AI для фаундеров и предпринимателей. Кейсы из 40+ внедрений, тренды нейросетей, рабочие инструменты.",
};

// Шапка и подвал общие (components/site), здесь только обёртка.
export default function BlogLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className="min-h-screen">{children}</div>;
}
