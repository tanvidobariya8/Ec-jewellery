"use client";

import { Loader2, Minus, Plus, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { ImagePlaceholder } from "@/components/ui/ImagePlaceholder";
import type { CartCurrency, CartLine } from "@/lib/api/shop";
import { formatPrice } from "@/lib/currency";
import { isOptimizedImage } from "@/lib/images";
import { fromMinor } from "@/lib/pricing";

type CartLineRowProps = {
  line: CartLine;
  currency: CartCurrency;
  /** Some bag line is being updated: all quantity / remove buttons wait for it. */
  busy: boolean;
  /** This line is the one being updated (shows a spinner). */
  updating?: boolean;
  onQty: (qty: number) => void;
  onRemove: () => void;
};

const MAX_QTY = 10;

/** One bag line: photo, chosen options, quantity stepper and price. */
export function CartLineRow({
  line,
  currency,
  busy,
  updating = false,
  onQty,
  onRemove,
}: CartLineRowProps) {
  if (!line.available) {
    return (
      <li className="flex items-center justify-between gap-4 border-b border-border py-6 text-sm">
        <p className="text-muted">This item is no longer available.</p>
        <button
          type="button"
          onClick={onRemove}
          disabled={busy}
          className="text-xs text-danger underline disabled:opacity-40"
        >
          Remove
        </button>
      </li>
    );
  }
  const details = [
    line.metal.name,
    line.stone && `${line.stone.carat} ct ${line.stone.type}`,
    line.ringSize !== null && `Ring size US ${line.ringSize}`,
  ].filter(Boolean);

  return (
    <li className="flex gap-4 border-b border-border py-6 sm:gap-6">
      <Link
        href={`/product/${line.product.slug}`}
        className="relative aspect-square w-24 shrink-0 overflow-hidden bg-surface sm:w-28"
      >
        {line.product.image ? (
          <Image
            src={line.product.image}
            alt={line.product.name}
            fill
            sizes="112px"
            className="object-cover"
            unoptimized={!isOptimizedImage(line.product.image)}
          />
        ) : (
          <ImagePlaceholder label={line.product.name} className="size-full" />
        )}
      </Link>
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex items-start justify-between gap-4">
          <Link
            href={`/product/${line.product.slug}`}
            className="font-serif text-lg leading-snug hover:text-primary"
          >
            {line.product.name}
          </Link>
          <p className="text-right text-sm font-medium whitespace-nowrap">
            {formatPrice(fromMinor(line.lineTotal), currency)}
          </p>
        </div>
        <p className="text-xs text-muted">{details.join(" · ")}</p>
        <p className="text-xs text-muted">SKU {line.product.sku}</p>
        <div className="mt-auto flex items-center justify-between gap-4 pt-2">
          <div className="inline-flex items-center border border-border">
            <button
              type="button"
              aria-label="Decrease quantity"
              disabled={busy || line.qty <= 1}
              onClick={() => onQty(line.qty - 1)}
              className="inline-flex size-9 items-center justify-center disabled:opacity-40"
            >
              <Minus aria-hidden="true" className="size-3" />
            </button>
            <span
              aria-live="polite"
              aria-busy={updating}
              className="inline-flex w-8 justify-center text-sm"
            >
              {updating ? (
                <Loader2 aria-label="Updating" className="size-4 animate-spin text-muted" />
              ) : (
                line.qty
              )}
            </span>
            <button
              type="button"
              aria-label="Increase quantity"
              disabled={busy || line.qty >= MAX_QTY}
              onClick={() => onQty(line.qty + 1)}
              className="inline-flex size-9 items-center justify-center disabled:opacity-40"
            >
              <Plus aria-hidden="true" className="size-3" />
            </button>
          </div>
          <button
            type="button"
            onClick={onRemove}
            disabled={busy}
            className="inline-flex items-center gap-1 text-xs text-muted hover:text-danger disabled:opacity-40"
          >
            <Trash2 aria-hidden="true" className="size-3.5" /> Remove
          </button>
        </div>
      </div>
    </li>
  );
}
