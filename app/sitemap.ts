import type { MetadataRoute } from "next";
import { articlePath, getArticles, GUIDES_PATH } from "@/lib/articles";
import { absoluteUrl, STATIC_PAGES } from "@/lib/site";
import { categoryPath, getActiveCategories, allStatePages, toolPath, tools } from "@/lib/tools";

function latest(dates: string[]): Date {
  return new Date(Math.max(...dates.map((d) => Date.parse(d))));
}

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: absoluteUrl("/") },
    ...getActiveCategories().map((c) => ({ url: absoluteUrl(categoryPath(c.slug)) })),
    ...tools.map((t) => ({
      url: absoluteUrl(toolPath(t)),
      lastModified: new Date(t.updated),
    })),
    ...allStatePages().map((s) => ({
      url: absoluteUrl(s.path),
      lastModified: new Date(s.updated),
    })),
    {
      url: absoluteUrl(GUIDES_PATH),
      lastModified: latest(getArticles().map((a) => a.updated)),
    },
    ...getArticles().map((a) => ({
      url: absoluteUrl(articlePath(a.slug)),
      lastModified: new Date(a.updated),
    })),
    ...Object.entries(STATIC_PAGES).map(([path, updated]) => ({
      url: absoluteUrl(path),
      lastModified: new Date(updated),
    })),
  ];
}
