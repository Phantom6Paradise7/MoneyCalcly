import Link from "next/link";

export interface BreadcrumbItem {
  name: string;
  href: string;
}

/** The last item is rendered as the current page. Home is always prepended. */
export function Breadcrumb({ items }: { items: BreadcrumbItem[] }) {
  const all = [{ name: "Home", href: "/" }, ...items];
  return (
    <nav aria-label="Breadcrumb" className="text-sm text-zinc-500">
      <ol className="flex flex-wrap items-center gap-1">
        {all.map((item, i) => {
          const isLast = i === all.length - 1;
          return (
            <li key={item.href} className="flex items-center gap-1">
              {isLast ? (
                <span aria-current="page" className="text-zinc-700">
                  {item.name}
                </span>
              ) : (
                <>
                  <Link href={item.href} className="hover:text-accent">
                    {item.name}
                  </Link>
                  <span aria-hidden="true" className="text-zinc-400">
                    /
                  </span>
                </>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
