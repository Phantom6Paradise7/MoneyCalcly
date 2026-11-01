import type { ReactNode } from "react";
import { Icon } from "@/components/ui/Icon";
import { PageHero } from "./PageHero";

/** Shell for text pages (About, Privacy, Terms...): hero band, then a readable prose column. */
export function ContentPage({
  title,
  path,
  description,
  updated,
  children,
}: {
  title: string;
  path: string;
  description?: string;
  updated?: string;
  children: ReactNode;
}) {
  return (
    <main className="flex-1">
      <PageHero crumbs={[{ name: title, href: path }]} title={title} description={description}>
        {updated && (
          <p className="mt-4 flex items-center gap-1.5 text-sm text-zinc-500">
            <Icon name="calendar" className="size-4" />
            Last updated {updated}
          </p>
        )}
      </PageHero>
      <div className="container-page py-12">
        <div className="prose-content max-w-3xl">{children}</div>
      </div>
    </main>
  );
}
