import { getPublishedPosts } from "@/lib/posts";
import { visibleProducts } from "@/lib/products";
import { SITE_URL } from "@/lib/site";
import type { MetadataRoute } from "next";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = SITE_URL;

  const posts = await getPublishedPosts();

  const postEntries = posts.map((post) => ({
    url: `${siteUrl}/blog/${post.slug}`,
    lastModified: post.published_at,
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  // Product detail pages are rendered by generateStaticParams from this same
  // array — deriving them here keeps the sitemap from drifting out of sync.
  const productEntries = visibleProducts.map((product) => ({
    url: `${siteUrl}/products/${product.id}`,
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));

  return [
    { url: siteUrl, changeFrequency: "weekly", priority: 1 },
    { url: `${siteUrl}/products`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${siteUrl}/system`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${siteUrl}/neiroseti`, changeFrequency: "weekly", priority: 0.9 },
    ...productEntries,
    { url: `${siteUrl}/about`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${siteUrl}/audit`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${siteUrl}/vibecoding`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${siteUrl}/guide/vtoroy-mozg`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${siteUrl}/blog`, changeFrequency: "daily", priority: 0.9 },
    ...postEntries,
  ];
}
