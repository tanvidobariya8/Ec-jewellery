"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { Save, Wand2 } from "lucide-react";
import { useMemo } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { PriceTableCell } from "@/components/admin/PriceTableCell";
import { Button } from "@/components/ui/Button";
import { adminMessage, replaceProductVariants } from "@/lib/api/admin";
import type { AdminProduct, Lookups } from "@/lib/api/admin-schemas";
import {
  autoWasPrice,
  priceTableDefaults,
  priceTableLayout,
  priceTableSchema,
  toVariantsPayload,
  type PriceTableValues,
} from "@/lib/validations/admin";

type PriceTableEditorProps = { product: AdminProduct; metals: Lookups["metals"] };

/**
 * Fixed price per metal family × centre-stone carat (prices in INR before GST / import
 * tax). A filled table overrides the weight × rate formula; leave a cell empty to not sell
 * that combination. Saving an empty table switches the product back to the formula.
 */
export function PriceTableEditor({ product, metals }: PriceTableEditorProps) {
  const queryClient = useQueryClient();
  const layout = useMemo(() => priceTableLayout(product, metals), [product, metals]);
  const form = useForm<PriceTableValues>({
    resolver: zodResolver(priceTableSchema),
    defaultValues: priceTableDefaults(product, layout),
  });
  const { handleSubmit, getValues, setValue, formState } = form;

  const fillWas = () => {
    let filled = 0;
    getValues("cells").forEach((cell, i) => {
      if (cell.price !== "" && cell.was === "") {
        setValue(`cells.${i}.was`, String(autoWasPrice(Number(cell.price))), { shouldDirty: true });
        filled++;
      }
    });
    toast.info(filled ? `Filled ${filled} "was" price(s) at 35% off` : "Nothing to fill");
  };

  const save = handleSubmit(async (values) => {
    const variants = toVariantsPayload(values);
    if (
      variants.length === 0 &&
      product.variants.length > 0 &&
      !window.confirm("Remove the whole price table? The product will use the formula price.")
    ) {
      return;
    }
    try {
      await replaceProductVariants(product.id, variants);
      toast.success(`Price table saved (${variants.length} prices)`);
      await queryClient.invalidateQueries({ queryKey: ["admin", "product", product.id] });
    } catch (error) {
      toast.error(adminMessage(error));
    }
  });

  if (layout.groups.length === 0) {
    return <p className="text-sm text-muted">Choose the product&apos;s metals and save first.</p>;
  }

  return (
    <form onSubmit={save} noValidate>
      <p className="mb-4 max-w-3xl text-sm text-muted">
        INR before GST and import tax. Empty price = not sold. &ldquo;Was&rdquo; is the crossed-out
        price. With no prices at all, the shop uses the formula (metal rate × weight + stone price +
        margin).
      </p>
      <div className="overflow-x-auto border border-border">
        <table className="w-full min-w-3xl text-left text-sm">
          <thead className="bg-surface text-xs tracking-label uppercase">
            <tr>
              <th className="px-3 py-3 font-medium">Carat</th>
              {layout.groups.map((g) => (
                <th key={g} className="px-3 py-3 font-medium">
                  {g === "AG925" ? "Silver" : g === "PT950" ? "Platinum" : g}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {layout.carats.map((carat, row) => (
              <tr key={carat ?? "none"} className="border-t border-border align-top">
                <th scope="row" className="px-3 py-3 font-medium whitespace-nowrap">
                  {carat === null ? "—" : `${carat} ct`}
                  {carat !== null && !layout.stoneCarats.has(carat) && (
                    <span className="mt-1 block max-w-32 text-xs font-normal text-danger">
                      Not in stone options, so customers can&apos;t pick it
                    </span>
                  )}
                </th>
                {layout.groups.map((group, col) => (
                  <td key={group} className="px-3 py-3">
                    <PriceTableCell
                      form={form}
                      index={row * layout.groups.length + col}
                      label={`${group}${carat === null ? "" : ` ${carat} ct`}`}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-4 flex flex-wrap gap-3">
        <Button type="submit" disabled={formState.isSubmitting}>
          <Save aria-hidden="true" className="size-4" /> Save price table
        </Button>
        <Button type="button" variant="outline" onClick={fillWas}>
          <Wand2 aria-hidden="true" className="size-4" /> Fill empty &ldquo;was&rdquo; prices (35%
          off)
        </Button>
      </div>
    </form>
  );
}
