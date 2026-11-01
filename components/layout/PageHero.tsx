import type { ReactNode } from "react";
import { Breadcrumb, type BreadcrumbItem } from "./Breadcrumb";

/** Tinted heading band used at the top of category, tool and info pages. */
export function PageHero({
  crumbs,
  title,
  description,
  children,
}: {
  crumbs: BreadcrumbItem[];
  title: string;
  description?: string;
  /** Extra line under the description (meta info, badges). */
  children?: ReactNode;
}) {
  return (
    <div className="border-b border-zinc-200 bg-gradient-to-b from-accent-soft/70 to-white">
      <div className="container-page pt-6 pb-10 sm:pt-8 sm:pb-12">
        <Breadcrumb items={crumbs} />
        <h1 className="mt-5 max-w-3xl text-3xl font-extrabold tracking-tight text-balance text-zinc-900 sm:text-4xl">
          {title}
        </h1>
        {description && (
          <p className="mt-3 max-w-3xl text-lg leading-8 text-pretty text-zinc-600">
            {description}
          </p>
        )}
        {children}
      </div>
    </div>
  );
}
