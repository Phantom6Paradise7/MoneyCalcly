import { notFound } from "next/navigation";

// Placeholder. Tool page template is built in Prompt 4.
export function generateStaticParams() {
  return [{ category: "loans", tool: "loan-calculator" }];
}

export default function ToolPage() {
  notFound();
}
