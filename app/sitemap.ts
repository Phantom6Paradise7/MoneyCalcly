import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/site";
import {
  categoryPath,
  getActiveCategories,
  getToolsByCategory,
  toolPath,
  tools,
} from "@/lib/tools";

const STATIC_PAGES = ["/about", "/contact", "/privacy-policy", "/terms"];

function latest(dates: string[]): Date {
  return new Date(Math.max(...dates.map((d) => Date.parse(d))));
}

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: absoluteUrl("/"),
      lastModified: latest(tools.map((t) => t.updated)),
      changeFrequency: "weekly",
      priority: 1,
    },
    ...getActiveCategories().map((c) => ({
      url: absoluteUrl(categoryPath(c.slug)),
      lastModified: latest(getToolsByCategory(c.slug).map((t) => t.updated)),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...tools.map((t) => ({
      url: absoluteUrl(toolPath(t)),
      lastModified: new Date(t.updated),
      changeFrequency: "monthly" as const,
      priority: 0.9,
    })),
    ...STATIC_PAGES.map((p) => ({
      url: absoluteUrl(p),
      changeFrequency: "yearly" as const,
      priority: 0.3,
    })),
  ];
}
