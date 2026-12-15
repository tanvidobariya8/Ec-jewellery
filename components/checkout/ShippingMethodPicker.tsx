import type { Cart, ShopCurrency } from "@/lib/api/shop";
import { formatPrice } from "@/lib/currency";
import { fromMinor } from "@/lib/pricing";

type ShippingMethodPickerProps = {
  options: Cart["shipping"];
  currency: ShopCurrency;
};

/** Paid shipping (one method): price and delivery days after the piece is made. */
export function ShippingMethodPicker({ options, currency }: ShippingMethodPickerProps) {
  const option = options[0];
  if (!option) return null;
  return (
    <section className="space-y-3">
      <h2 className="mb-3 text-xs tracking-label uppercase">Shipping</h2>
      <div className="flex items-center justify-between gap-4 border border-border p-4 text-sm">
        <span>
          Insured shipping
          <span className="block text-xs text-muted">
            Delivered in {option.minDays}–{option.maxDays} days after making (10–12 days)
          </span>
        </span>
        <span className="font-medium">{formatPrice(fromMinor(option.price), currency)}</span>
      </div>
    </section>
  );
}
