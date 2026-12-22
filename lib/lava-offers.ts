/**
 * id продукта на сайте -> offerId (ценник) в lava.top.
 *
 * Отдельный файл, потому что карту читают обе стороны: сервер — чтобы создать
 * счёт, кнопка оплаты — чтобы понять, вести человека через API или по прямой
 * ссылке. Тянуть ради этого в браузер весь lib/lava.ts с ключом не нужно.
 *
 * Список берётся из GET /api/v2/products; обновлять после создания продукта.
 */
export const LAVA_OFFERS: Record<string, string> = {
  guide: "a4309e6f-119a-47d9-ad3a-a82efc9ff94c",
  neiroseti: "21fa09fd-9a4f-411a-85ac-f40f4804edc2",
  "codex-content-os": "f61bc451-6344-493a-92d6-439eb1980a6a",
  consultation: "b7a24461-9367-4dc1-9da5-88bb791d36b1",
};
