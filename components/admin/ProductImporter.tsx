"use client";

import { useQueryClient } from "@tanstack/react-query";
import { FileJson, Play, Square } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";

import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { AdminSelect } from "@/components/admin/AdminSelect";
import {
  type FileProduct,
  ImportResultsTable,
  type RowState,
} from "@/components/admin/ImportResultsTable";
import { Button } from "@/components/ui/Button";
import { adminMessage, importProduct, type ImportKind } from "@/lib/api/admin";

const MAX_FILE_MB = 10;

function readProducts(text: string): FileProduct[] {
  const data: unknown = JSON.parse(text);
  const list =
    data && typeof data === "object" && "products" in data
      ? (data as { products: unknown }).products
      : data;
  if (!Array.isArray(list)) throw new Error("No products list found in this file.");
  return list.map((raw, i) => {
    const p = (raw ?? {}) as {
      handle?: unknown;
      title?: unknown;
      variants?: { sku?: unknown }[];
      images?: unknown[];
    };
    return {
      raw,
      handle: typeof p.handle === "string" ? p.handle : `#${i + 1}`,
      title: typeof p.title === "string" ? p.title : "(no title)",
      sku: typeof p.variants?.[0]?.sku === "string" ? p.variants[0].sku : "—",
      variants: Array.isArray(p.variants) ? p.variants.length : 0,
      images: Array.isArray(p.images) ? p.images.length : 0,
    };
  });
}

const KIND_LABELS: Record<ImportKind, string> = {
  auto: "Detect per product (recommended)",
  ring: "Engagement rings",
  band: "Wedding bands",
  eternity: "Eternity rings",
  mens: "Men's rings",
  earring: "Earrings",
  pendant: "Chain & pendants",
  necklace: "Necklaces",
  bracelet: "Bracelets",
};
const KIND_OPTIONS = (Object.keys(KIND_LABELS) as ImportKind[]).map((value) => ({
  value,
  label: KIND_LABELS[value],
}));

/**
 * Admin → Import products: reads a Shopify `products.json` export in the browser and sends
 * the products to the BE one by one (POST /admin/products/import), showing progress.
 * Re-importing a file updates prices and details; photos are only copied once.
 */
export function ProductImporter() {
  const queryClient = useQueryClient();
  const [kind, setKind] = useState<ImportKind>("auto");
  const [fileName, setFileName] = useState<string | null>(null);
  const [products, setProducts] = useState<FileProduct[]>([]);
  const [rows, setRows] = useState<Record<string, RowState>>({});
  const [dryRun, setDryRun] = useState(false);
  const [skipImages, setSkipImages] = useState(false);
  const [draft, setDraft] = useState(false);
  const [running, setRunning] = useState(false);
  const stopRef = useRef(false);

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    if (file.size > MAX_FILE_MB * 1024 * 1024) {
      toast.error(`The file is larger than ${MAX_FILE_MB} MB.`);
      return;
    }
    try {
      const list = readProducts(await file.text());
      setProducts(list);
      setRows({});
      setFileName(file.name);
    } catch (error) {
      setProducts([]);
      setFileName(null);
      toast.error(
        error instanceof SyntaxError ? "This is not a valid JSON file." : adminMessage(error),
      );
    }
  };

  const setRow = (handle: string, state: RowState) =>
    setRows((prev) => ({ ...prev, [handle]: state }));

  const run = async () => {
    setRunning(true);
    stopRef.current = false;
    setRows(Object.fromEntries(products.map((p) => [p.handle, { status: "waiting" } as const])));
    let failed = 0;
    for (const p of products) {
      if (stopRef.current) break;
      setRow(p.handle, { status: "working" });
      try {
        const result = await importProduct(kind, p.raw, { dryRun, skipImages, draft });
        setRow(p.handle, { status: "done", result });
      } catch (error) {
        failed++;
        setRow(p.handle, { status: "failed", message: adminMessage(error) });
      }
    }
    setRunning(false);
    queryClient.invalidateQueries({ queryKey: ["admin", "products"] });
    if (stopRef.current) toast.info("Import stopped.");
    else if (failed)
      toast.error(`${failed} product(s) failed. Fix or retry them by importing again.`);
    else toast.success(dryRun ? "Check finished: no problems found." : "Import finished.");
  };

  const states = Object.values(rows);
  const finished = states.filter((s) => s.status === "done" || s.status === "failed").length;
  const failedCount = states.filter((s) => s.status === "failed").length;

  return (
    <>
      <AdminPageHeader
        title="Import products"
        description="Upload a Shopify products.json file (e.g. a diamondrensu.com collection). Prices, metals, carats, shapes and the first 5 photos of each product are copied. Importing the same file again updates prices and details; photos are only copied once."
      />

      <section className="mb-8 grid gap-6 border border-border p-5 lg:grid-cols-3">
        <div>
          <label
            htmlFor="import-kind"
            className="mb-2 block text-xs font-medium tracking-label uppercase"
          >
            1. Category
          </label>
          <AdminSelect
            id="import-kind"
            value={kind}
            onChange={(value) => setKind(value as ImportKind)}
            options={KIND_OPTIONS}
          />
          <p className="mt-2 text-xs text-muted">
            &ldquo;Detect&rdquo; sorts mixed files (rings, bands, pendants, bracelets…) into the
            right category from each product&apos;s type and title.
          </p>
        </div>

        <div>
          <label
            htmlFor="import-file"
            className="mb-2 block text-xs font-medium tracking-label uppercase"
          >
            2. JSON file
          </label>
          <input
            id="import-file"
            type="file"
            accept="application/json,.json"
            disabled={running}
            onChange={(e) => void onFile(e.target.files?.[0])}
            className="block w-full text-sm file:mr-3 file:border file:border-primary file:bg-background file:px-3 file:py-1.5 file:text-primary"
          />
          {fileName && (
            <p className="mt-2 flex items-center gap-1 text-xs text-muted">
              <FileJson aria-hidden="true" className="size-3.5" /> {fileName}: {products.length}{" "}
              products
            </p>
          )}
        </div>

        <fieldset>
          <legend className="mb-2 text-xs font-medium tracking-label uppercase">3. Options</legend>
          {(
            [
              [dryRun, setDryRun, "Only check the file (save nothing)"],
              [skipImages, setSkipImages, "Skip photos (update prices/details only)"],
              [draft, setDraft, "Create new products as draft (hidden)"],
            ] as const
          ).map(([value, set, label]) => (
            <label key={label} className="mb-1 flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={value}
                disabled={running}
                onChange={(e) => set(e.target.checked)}
              />
              {label}
            </label>
          ))}
        </fieldset>
      </section>

      {products.length > 0 && (
        <div className="mb-6 flex flex-wrap items-center gap-4">
          {running ? (
            <Button variant="outline" onClick={() => (stopRef.current = true)}>
              <Square aria-hidden="true" className="size-4" /> Stop after this product
            </Button>
          ) : (
            <Button onClick={() => void run()}>
              <Play aria-hidden="true" className="size-4" />
              {dryRun ? "Check" : "Import"} {products.length} products
            </Button>
          )}
          {states.length > 0 && (
            <p className="text-sm" role="status" aria-live="polite">
              {finished} / {products.length} done
              {failedCount > 0 && <span className="text-danger"> · {failedCount} failed</span>}
            </p>
          )}
        </div>
      )}

      {products.length > 0 && <ImportResultsTable products={products} rows={rows} />}
    </>
  );
}
