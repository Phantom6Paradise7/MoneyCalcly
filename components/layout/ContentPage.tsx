import type { ReactNode } from "react";
import { Breadcrumb } from "./Breadcrumb";

/** Shell for text pages (About, Privacy, Terms...): breadcrumb, title, prose body. */
export function ContentPage({
  title,
  path,
  updated,
  children,
}: {
  title: string;
  path: string;
  updated?: string;
  children: ReactNode;
}) {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8">
      <Breadcrumb items={[{ name: title, href: path }]} />
      <h1 className="mt-4 text-3xl font-bold tracking-tight text-zinc-900">{title}</h1>
      {updated && <p className="mt-2 text-sm text-zinc-500">Last updated: {updated}</p>}
      <div className="prose-content mt-6">{children}</div>
    </main>
  );
}
