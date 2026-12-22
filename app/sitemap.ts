import type { MetadataRoute } from "next";
import { getProducts, getServices } from "@/lib/cms";
import { siteUrl } from "@/lib/site-url";

// Built per request from the CMS (the database is not available at build time).
export const dynamic = "force-dynamic";

const staticPages = ["", "/about", "/services", "/products", "/projects", "/tenders", "/hse", "/partners", "/news", "/contact"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, services] = await Promise.all([getProducts(), getServices()]);

  return [
    ...staticPages.map((path) => ({
      url: `${siteUrl}${path}`,
      changeFrequency: "monthly" as const,
      priority: path === "" ? 1 : 0.7
    })),
    ...services.map((service) => ({ url: `${siteUrl}/services/${service.slug}`, changeFrequency: "monthly" as const, priority: 0.6 })),
    ...products.map((product) => ({ url: `${siteUrl}/products/${product.slug}`, changeFrequency: "monthly" as const, priority: 0.6 }))
  ];
}
