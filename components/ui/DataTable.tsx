import type { ReactNode } from "react";

export interface Column<Row> {
  key: string;
  header: string;
  align?: "left" | "right";
  render: (row: Row) => ReactNode;
}

interface DataTableProps<Row> {
  columns: readonly Column<Row>[];
  rows: readonly Row[];
  rowKey: (row: Row, index: number) => string | number;
  /** Visible caption; also names the table for screen readers. */
  caption?: string;
  /** Limit height and scroll vertically (sticky header). */
  maxHeight?: string;
}

export function DataTable<Row>({ columns, rows, rowKey, caption, maxHeight }: DataTableProps<Row>) {
  return (
    <div
      className="overflow-auto rounded-xl border border-zinc-200"
      style={maxHeight ? { maxHeight } : undefined}
      tabIndex={0}
      role="region"
      aria-label={caption ?? "Data table"}
    >
      <table className="w-full border-collapse text-sm tabular-nums">
        {caption && <caption className="sr-only">{caption}</caption>}
        <thead className="sticky top-0 bg-zinc-50 text-zinc-600">
          <tr>
            {columns.map((c) => (
              <th
                key={c.key}
                scope="col"
                className={`border-b border-zinc-200 px-3 py-2 font-medium whitespace-nowrap ${
                  c.align === "right" ? "text-right" : "text-left"
                }`}
              >
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={rowKey(row, i)} className="border-b border-zinc-100 last:border-0">
              {columns.map((c) => (
                <td
                  key={c.key}
                  className={`px-3 py-2 whitespace-nowrap text-zinc-800 ${
                    c.align === "right" ? "text-right" : "text-left"
                  }`}
                >
                  {c.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
