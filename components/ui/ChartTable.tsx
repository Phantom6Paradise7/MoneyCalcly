import { DataTable } from "./DataTable";

/** "View as table" companion so no value is only reachable through the tooltip. */
export function ChartTable({
  caption,
  columns,
  rows,
}: {
  caption: string;
  columns: { header: string; values: string[] }[];
  rows: string[];
}) {
  return (
    <details className="group mt-3">
      <summary className="cursor-pointer text-sm font-medium text-accent hover:text-accent-strong">
        View as table
      </summary>
      <div className="mt-3">
        <DataTable
          caption={caption}
          maxHeight="20rem"
          rowKey={(_, i) => i}
          rows={rows.map((label, i) => ({ label, i }))}
          columns={[
            { key: "label", header: "Year", render: (r) => r.label },
            ...columns.map((c, ci) => ({
              key: `c${ci}`,
              header: c.header,
              align: "right" as const,
              render: (r: { i: number }) => c.values[r.i],
            })),
          ]}
        />
      </div>
    </details>
  );
}
