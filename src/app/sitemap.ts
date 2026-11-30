import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["/", "/pricing", "/providers", "/register", "/privacy", "/terms", "/refund-policy", "/cookie-policy"];
  return paths.map((p) => ({ url: `${siteConfig.url}${p === "/" ? "" : p}`, changeFrequency: "weekly", priority: p === "/" ? 1 : 0.6 }));
}
