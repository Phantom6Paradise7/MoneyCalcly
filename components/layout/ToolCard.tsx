import Link from "next/link";
import { type Tool, toolPath } from "@/lib/tools";

export function ToolCard({
  tool,
  headingLevel = "h3",
}: {
  tool: Tool;
  headingLevel?: "h2" | "h3";
}) {
  const Heading = headingLevel;
  return (
    <Link
      href={toolPath(tool)}
      className="group block h-full rounded-xl border border-zinc-200 bg-white p-5 transition-colors hover:border-accent hover:bg-accent-soft"
    >
      <Heading className="font-semibold text-zinc-900 group-hover:text-accent-strong">
        {tool.name}
        {tool.country && (
          <span className="ml-2 rounded bg-zinc-100 px-1.5 py-0.5 align-middle text-xs font-medium text-zinc-600">
            {tool.country}
          </span>
        )}
      </Heading>
      <p className="mt-1 text-sm text-zinc-600">{tool.description}</p>
    </Link>
  );
}
