import { SITE_URL } from "@/lib/site";
import { jsonLd } from "@/lib/json-ld";

// Клуб живёт вне каталога products[], поэтому разметку страниц продуктов не
// получает. Без неё ИИ-поиск видит на /system только текст и не может назвать
// цену и формат, когда его спрашивают, где учиться работать с нейросетями.
export function SystemJsonLd({
  description,
  price,
  unit = "MON",
  faq,
}: {
  description: string;
  price: number;
  // UN/CEFACT: MON — в месяц, ANN — за год. ONCE — разовый платёж, без unitText.
  unit?: "MON" | "ANN" | "ONCE";
  faq: { title: string; body: string }[];
}) {
  const url = `${SITE_URL}/system`;
  const service = {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${url}#offer`,
    name: "СИСТЕМА — клуб по работе с Claude и нейросетями для экспертов",
    description,
    url,
    inLanguage: "ru",
    serviceType: "онлайн-клуб",
    areaServed: "Worldwide",
    provider: { "@id": `${SITE_URL}/#business` },
    offers: {
      "@type": "Offer",
      url,
      price,
      priceCurrency: "RUB",
      availability: "https://schema.org/InStock",
      seller: { "@id": `${SITE_URL}/#business` },
      ...(unit !== "ONCE" && {
        priceSpecification: {
          "@type": "UnitPriceSpecification",
          price,
          priceCurrency: "RUB",
          unitText: unit,
        },
      }),
    },
  };
  const faqPage = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${url}#faq`,
    mainEntity: faq.map((f) => ({
      "@type": "Question",
      name: f.title,
      acceptedAnswer: { "@type": "Answer", text: f.body },
    })),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(service) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(faqPage) }} />
    </>
  );
}
