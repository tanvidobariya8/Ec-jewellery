import type { Cart, ShopCurrency } from "@/lib/api/shop";
import { PRICE_NOTES } from "@/lib/constants";
import { formatPrice } from "@/lib/currency";
import { countryName, fromMinor } from "@/lib/pricing";

type CheckoutSummaryProps = {
  cart: Cart;
  currency: ShopCurrency;
  shippingMethod: "economy" | "express";
};

/** Items, subtotal, chosen shipping and total — all as calculated by the BE. */
export function CheckoutSummary({ cart, currency, shippingMethod }: CheckoutSummaryProps) {
  const shipping = cart.shipping.find((s) => s.method === shippingMethod);
  const total = cart.subtotal + (shipping?.price ?? 0);
  const totalInr = cart.subtotalInr + (shipping?.priceInr ?? 0);
  const money = (minor: number) => formatPrice(fromMinor(minor), currency);

  return (
    <div className="space-y-5">
      <h2 className="text-xl">Your order</h2>
      <ul className="space-y-3 text-sm">
        {cart.items.flatMap((line) =>
          line.available
            ? [
                <li key={line.id} className="flex justify-between gap-4">
                  <span>
                    {line.product.name}
                    <span className="block text-xs text-muted">
                      {line.metal.name}
                      {line.stone && ` · ${line.stone.carat} ct`}
                      {line.ringSize !== null && ` · US ${line.ringSize}`} · × {line.qty}
                    </span>
                  </span>
                  <span className="whitespace-nowrap">{money(line.lineTotal)}</span>
                </li>,
              ]
            : [],
        )}
      </ul>
      <dl className="space-y-2 border-t border-border pt-4 text-sm">
        <div className="flex justify-between">
          <dt>Subtotal</dt>
          <dd>{money(cart.subtotal)}</dd>
        </div>
        <div className="flex justify-between">
          <dt>Shipping ({shippingMethod})</dt>
          <dd>{shipping ? money(shipping.price) : "—"}</dd>
        </div>
        <div className="flex justify-between border-t border-border pt-3 text-base font-medium">
          <dt>Total</dt>
          <dd>{money(total)}</dd>
        </div>
        <div className="flex justify-between text-xs text-muted">
          <dt>Total in Indian rupees</dt>
          <dd>{formatPrice(totalInr, "INR")}</dd>
        </div>
      </dl>
      <p className="text-xs text-muted">
        Includes GST. You pay in {currency}; the rupee amount is for reference. Delivery to{" "}
        {countryName(cart.country)}: {PRICE_NOTES.importDuties}
      </p>
    </div>
  );
}
