"use client";

import { useShopSettings } from "@/hooks/useShopSettings";
import { formatPrice } from "@/lib/currency";
import { displayPrice } from "@/lib/pricing";
import { cn } from "@/lib/utils";

type PriceProps = {
  /** BE base price in INR (before tax) */
  baseInr: number;
  /** Crossed-out "was" price in INR (before tax) */
  compareAtInr?: number | null;
  className?: string;
  compareClassName?: string;
};

/** All-inclusive price for the visitor's country and currency, with the "was" price. */
export function Price({ baseInr, compareAtInr, className, compareClassName }: PriceProps) {
  const { context, displayCurrency: currency } = useShopSettings();
  if (!context) {
    return <span className={cn("inline-block h-4 w-16 animate-pulse bg-surface", className)} />;
  }
  const price = displayPrice(baseInr, context, currency);
  const was = compareAtInr ? displayPrice(compareAtInr, context, currency) : null;
  if (price === null) return null;
  return (
    <span className="inline-flex flex-wrap items-baseline gap-x-2">
      <span className={className}>{formatPrice(price, currency)}</span>
      {was !== null && was > price && (
        <s className={cn("text-xs text-muted", compareClassName)}>
          <span className="sr-only">was </span>
          {formatPrice(was, currency)}
        </s>
      )}
    </span>
  );
}
