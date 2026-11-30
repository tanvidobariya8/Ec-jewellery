"use client";

import type { UseFormReturn } from "react-hook-form";

import { Input } from "@/components/ui/FormField";
import type { PriceTableValues } from "@/lib/validations/admin";

type PriceTableCellProps = {
  form: UseFormReturn<PriceTableValues>;
  index: number;
  /** e.g. "14K 1.5 ct", for screen readers */
  label: string;
};

/** Price, "was" price and shop visibility for one metal × carat. */
export function PriceTableCell({ form, index, label }: PriceTableCellProps) {
  const { register, formState } = form;
  const errors = formState.errors.cells?.[index];

  return (
    <div className="w-32 space-y-1">
      <Input
        inputMode="numeric"
        placeholder="Price ₹"
        aria-label={`${label} price in rupees`}
        aria-invalid={!!errors?.price}
        className="h-9 px-2 py-1 text-sm"
        {...register(`cells.${index}.price`)}
      />
      <Input
        inputMode="numeric"
        placeholder="Was ₹"
        aria-label={`${label} was price in rupees`}
        aria-invalid={!!errors?.was}
        className="h-8 px-2 py-1 text-xs text-muted"
        {...register(`cells.${index}.was`)}
      />
      {(errors?.price || errors?.was) && (
        <p className="text-xs text-danger">{errors.price?.message ?? errors.was?.message}</p>
      )}
      <label className="flex items-center gap-1 text-xs text-muted">
        <input type="checkbox" {...register(`cells.${index}.available`)} />
        Show in shop
      </label>
    </div>
  );
}
