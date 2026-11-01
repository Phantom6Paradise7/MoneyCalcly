import type { ReactNode } from "react";
import { Icon, type IconName } from "./Icon";

const variants = {
  formula: { icon: "beaker", box: "border-accent/20 bg-accent-soft", title: "text-accent-strong" },
  example: { icon: "book", box: "border-zinc-200 bg-zinc-50", title: "text-zinc-900" },
  tip: { icon: "check", box: "border-emerald-200 bg-emerald-50", title: "text-emerald-900" },
  note: { icon: "info", box: "border-amber-200 bg-amber-50", title: "text-amber-900" },
} satisfies Record<string, { icon: IconName; box: string; title: string }>;

/** Highlighted box for guides. Available in MDX as <Callout type="formula" title="...">. */
export function Callout({
  type = "note",
  title,
  children,
}: {
  type?: keyof typeof variants;
  title?: string;
  children: ReactNode;
}) {
  const v = variants[type];
  return (
    <aside className={`my-7 rounded-2xl border p-5 sm:p-6 ${v.box}`}>
      {title && (
        <p className={`my-0 flex items-center gap-2 text-sm font-semibold ${v.title}`}>
          <Icon name={v.icon} className="size-4" />
          {title}
        </p>
      )}
      <div className="mt-2 text-zinc-700 [&_p]:my-3 [&_ul]:my-3 [&>:first-child]:mt-0 [&>:last-child]:mb-0">
        {children}
      </div>
    </aside>
  );
}
