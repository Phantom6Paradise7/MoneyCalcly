import { absoluteUrl } from "@/lib/site";

type JsonLdData = Record<string, unknown>;

/** Renders schema.org structured data. `<` is escaped so content can't break out of the tag. */
export function JsonLd({ data }: { data: JsonLdData | JsonLdData[] }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

/** BreadcrumbList for the same items passed to <Breadcrumb> (Home is prepended). */
export function breadcrumbJsonLd(items: { name: string; href: string }[]): JsonLdData {
  const all = [{ name: "Home", href: "/" }, ...items];
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: all.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: absoluteUrl(item.href),
    })),
  };
}
