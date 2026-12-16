"use client";

import Link from "next/link";
import { toast } from "sonner";

import { Button } from "@/components/ui/Button";
import type { Cart, CartCurrency } from "@/lib/api/shop";
import { PRICE_NOTES } from "@/lib/constants";
import { formatPrice } from "@/lib/currency";
import { fromMinor } from "@/lib/pricing";

type BagDrawerFooterProps = {
  cart: Cart;
  currency: CartCurrency;
  onClose: () => void;
};

/** Subtotal and the ways out of the bag panel: checkout, full bag, keep shopping. */
export function BagDrawerFooter({ cart, currency, onClose }: BagDrawerFooterProps) {
  const hasUnavailable = cart.items.some((l) => !l.available);
  const economy = cart.shipping.find((s) => s.method === "economy");

  return (
    <div className="space-y-4 border-t border-border bg-surface/40 px-6 py-5">
      <dl className="space-y-2 text-sm">
        <div className="flex justify-between">
          <dt>Subtotal</dt>
          <dd className="font-medium">{formatPrice(fromMinor(cart.subtotal), currency)}</dd>
        </div>
        <div className="flex justify-between text-muted">
          <dt>Shipping</dt>
          <dd>{economy ? formatPrice(fromMinor(economy.price), currency) : "At checkout"}</dd>
        </div>
      </dl>
      <p className="text-xs text-muted">Prices include GST. {PRICE_NOTES.importDuties}</p>
      <Button asChild size="lg" className="w-full" aria-disabled={hasUnavailable}>
        <Link
          href={hasUnavailable ? "#" : "/checkout"}
          onClick={(e) => {
            if (hasUnavailable) {
              e.preventDefault();
              toast.error("Please remove the items that are no longer available.");
              return;
            }
            onClose();
          }}
        >
          Checkout
        </Link>
      </Button>
      <div className="flex items-center justify-between text-xs">
        <Link href="/cart" onClick={onClose} className="underline underline-offset-4">
          View full bag
        </Link>
        <button type="button" onClick={onClose} className="underline underline-offset-4">
          Continue shopping
        </button>
      </div>
    </div>
  );
}
