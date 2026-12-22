// Мини-курс «Нейросети в работе»: цена и срок. Факты — из карточки на lava.top.
// Саму сумму списывает lava: 1 января цену оффера надо поменять и в кабинете.
export const LAVA_URL = "https://app.lava.top/products/f61e34f9-d2d0-4481-8958-5019af55a7f9";

// Предзапись до 31 декабря включительно по Москве.
const PRESALE_ENDS = new Date("2027-01-01T00:00:00+03:00");

const COURSE_STARTS = new Date("2027-01-18T00:00:00+03:00");

export function offerAt(now: Date): { presale: boolean; started: boolean; price: string } {
  const presale = now < PRESALE_ENDS;
  return { presale, started: now >= COURSE_STARTS, price: presale ? "5 000 ₽" : "12 000 ₽" };
}
