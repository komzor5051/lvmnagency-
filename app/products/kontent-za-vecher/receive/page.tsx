import type { Metadata } from "next";
import { ContentReceipt } from "./ContentReceipt";

export const metadata: Metadata = {
  title: "Получить «Контент с ИИ за вечер»",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default function ContentReceivePage() {
  return <main className="ed-service ed-wrap s-sec"><ContentReceipt /></main>;
}
