import type { ReactNode } from "react";
import { Icon } from "@/components/ui/Icon";
import { STATIC_PAGES, type StaticPagePath } from "@/lib/site";
import { formatDate } from "@/lib/utils/format";
import { PageHero } from "./PageHero";

/** Shell for text pages (About, Privacy, Terms...): hero band, then a readable prose column. */
export function ContentPage({
  title,
  path,
  description,
  showUpdated = false,
  children,
}: {
  title: string;
  path: StaticPagePath;
  description?: string;
  /** Show "Last updated", using the page's date in STATIC_PAGES (also its sitemap lastmod). */
  showUpdated?: boolean;
  children: ReactNode;
}) {
  const updated = STATIC_PAGES[path];
  return (
    <main className="flex-1">
      <PageHero crumbs={[{ name: title, href: path }]} title={title} description={description}>
        {showUpdated && (
          <p className="mt-4 flex items-center gap-1.5 text-sm text-zinc-500">
            <Icon name="calendar" className="size-4" />
            Last updated <time dateTime={updated}>{formatDate(updated)}</time>
          </p>
        )}
      </PageHero>
      <div className="container-page py-12">
        <div className="prose-content max-w-3xl">{children}</div>
      </div>
    </main>
  );
}
