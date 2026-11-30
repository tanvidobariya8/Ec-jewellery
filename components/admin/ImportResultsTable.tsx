import type { ImportResult } from "@/lib/api/admin-schemas";
import { cn } from "@/lib/utils";

/** What the import page needs from each file entry; the BE validates the full product. */
export type FileProduct = {
  raw: unknown;
  handle: string;
  title: string;
  sku: string;
  variants: number;
  images: number;
};

export type RowState =
  | { status: "waiting" }
  | { status: "working" }
  | { status: "done"; result: ImportResult }
  | { status: "failed"; message: string };

type ImportResultsTableProps = {
  products: FileProduct[];
  rows: Record<string, RowState>;
};

/** Products in the chosen file with the import result of each one. */
export function ImportResultsTable({ products, rows }: ImportResultsTableProps) {
  return (
    <div className="overflow-x-auto border border-border">
      <table className="w-full min-w-3xl text-left text-sm">
        <thead className="bg-surface text-xs tracking-label uppercase">
          <tr>
            <th className="px-4 py-3 font-medium">Product</th>
            <th className="px-4 py-3 font-medium">SKU</th>
            <th className="px-4 py-3 font-medium">Prices</th>
            <th className="px-4 py-3 font-medium">Photos</th>
            <th className="px-4 py-3 font-medium">Result</th>
          </tr>
        </thead>
        <tbody>
          {products.map((p) => {
            const row = rows[p.handle];
            return (
              <tr key={p.handle} className="border-t border-border align-top">
                <td className="px-4 py-3">{p.title}</td>
                <td className="px-4 py-3 font-mono text-xs">
                  {row?.status === "done" ? row.result.sku : p.sku}
                </td>
                <td className="px-4 py-3">{p.variants}</td>
                <td className="px-4 py-3">
                  {row?.status === "done" && row.result.uploaded > 0
                    ? `${row.result.uploaded} uploaded`
                    : p.images}
                </td>
                <td className="px-4 py-3">
                  <ResultCell row={row} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function ResultCell({ row }: { row: RowState | undefined }) {
  if (!row) return <span className="text-muted">—</span>;
  if (row.status === "waiting") return <span className="text-muted">Waiting</span>;
  if (row.status === "working") return <span>Working… (photos can take a minute)</span>;
  if (row.status === "failed") return <span className="text-danger">{row.message}</span>;
  const { action, metals, carats, kind, stone } = row.result;
  const label = { created: "Created", updated: "Updated", "dry-run": "OK" }[action];
  return (
    <span className={cn(action !== "dry-run" && "font-medium text-primary")}>
      {label} · {kind ?? ""}
      {stone === "MOISSANITE" ? " · moissanite" : ""} · {metals.join("/")} · {carats.length || 1}{" "}
      carat option(s)
    </span>
  );
}
