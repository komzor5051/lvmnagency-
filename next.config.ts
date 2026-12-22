import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Point Turbopack to THIS project — avoids confusion from /Users/lvmn/package-lock.json
  turbopack: {
    root: __dirname,
  },
  async redirects() {
    return [
      { source: "/products/ai-os", destination: "/products/audit", permanent: true },
      { source: "/ai-audit", destination: "/audit", permanent: true },
      { source: "/employees", destination: "/", permanent: true },
      // «Лаборатория» renamed to «СИСТЕМА» 2026-10-11; old links live in ChatPlace, Threads and bios.
      { source: "/lab", destination: "/system", permanent: true },
      // Сняты с продажи 2026-10-11: в линейке только СИСТЕМА, гайд и консультация.
      // Временный редирект (307), чтобы страницы можно было вернуть без кеша у поисковиков.
      ...["codex-content-os", "support", "audit", "course", "personal-program"].map((id) => ({
        source: `/products/${id}`,
        destination: "/products",
        permanent: false,
      })),
      { source: "/guides/codex-content-os", destination: "/products", permanent: false },
      // Мини-курс продаётся на своей странице; сюда lava возвращает после неудачной оплаты.
      { source: "/products/neiroseti", destination: "/neiroseti", permanent: false },
      // Продажи практикума закрыты; временный, чтобы адрес можно было вернуть под следующий поток.
      { source: "/workshop", destination: "/", permanent: false },
      {
        // www served a full 200 copy of the site — a duplicate of every URL.
        // Collapse it onto the bare domain so link equity lands in one place.
        source: "/:path*",
        has: [{ type: "host", value: "www.vladlyamin.ru" }],
        destination: "https://vladlyamin.ru/:path*",
        permanent: true,
      },
    ];
  },
  async rewrites() {
    // /api/robots holds the actual handler — Next's metadata-file convention
    // reserves the literal "/robots.txt" route path and conflicts with a
    // route handler declared at that exact path.
    return [
      { source: "/robots.txt", destination: "/api/robots" },
      { source: "/llms.txt", destination: "/api/llms" },
    ];
  },
  async headers() {
    return [
      {
        source: "/products/kontent-za-vecher/receive",
        headers: [
          { key: "Content-Security-Policy", value: "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; frame-src 'none'; base-uri 'self'; form-action 'self'" },
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
        ],
      },
      {
        // RFC 8288 Link header: points agents at the llms.txt discovery doc.
        source: "/",
        headers: [
          { key: "Link", value: '</llms.txt>; rel="service-doc"' },
        ],
      },
      {
        // HSTS pins the HTTPS origin, which keeps http:// from competing with
        // https:// as a separate canonical host. The rest are baseline
        // hardening and carry no rendering side effects.
        source: "/:path*",
        headers: [
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
        ],
      },
    ];
  },
};

export default nextConfig;
