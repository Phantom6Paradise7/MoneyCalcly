import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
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
      className="group flex h-full flex-col rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:border-accent/40 hover:shadow-md"
    >
      <div className="flex items-start justify-between gap-3">
        <span className="grid size-10 place-items-center rounded-xl bg-accent-soft text-accent ring-1 ring-accent/10">
          <Icon name={tool.category} />
        </span>
        {tool.country && (
          <span className="rounded-md bg-zinc-100 px-1.5 py-0.5 text-xs font-medium text-zinc-600">
            {tool.country}
          </span>
        )}
      </div>
      <Heading className="mt-4 font-semibold text-zinc-900 group-hover:text-accent-strong">
        {tool.name}
      </Heading>
      <p className="mt-1.5 flex-1 text-sm leading-6 text-zinc-600">{tool.description}</p>
      <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-accent">
        Open calculator
        <Icon
          name="arrowRight"
          className="size-4 transition-transform group-hover:translate-x-0.5"
        />
      </span>
    </Link>
  );
}
