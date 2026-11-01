import { notFound } from "next/navigation";

// Placeholder. Category pages are generated from the registry in Prompt 3.
export function generateStaticParams() {
  return [{ category: "loans" }];
}

export default function CategoryPage() {
  notFound();
}
