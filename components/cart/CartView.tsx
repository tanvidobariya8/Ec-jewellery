"use client";

import { useQueryClient } from "@tanstack/react-query";
import { ShoppingBag } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";

import { CartLineRow } from "@/components/cart/CartLineRow";
import { ShipToSelects } from "@/components/cart/ShipToSelects";
import { QueryStateMessage } from "@/components/cart/QueryStateMessage";
import { Button } from "@/components/ui/Button";
import { useCart } from "@/hooks/useCart";
import { useGuardedMutation } from "@/hooks/useGuardedMutation";
import { userMessage } from "@/lib/api/client";
import { removeBagItem, updateBagItem } from "@/lib/api/shop";
import { formatPrice } from "@/lib/currency";
import { PRICE_NOTES } from "@/lib/constants";
import { fromMinor } from "@/lib/pricing";

/** Shopping bag: lines, delivery country / currency, totals and the way to checkout. */
export function CartView() {
  const queryClient = useQueryClient();
  const { cart, context, country, cartCurrency: currency, setCountry, setCurrency } = useCart();
  const key = ["cart", country, currency];

  const change = useGuardedMutation({
    mutationFn: ({ id, qty }: { id: string; qty: number | null }) =>
      qty === null
        ? removeBagItem(id, country, currency)
        : updateBagItem(id, qty, country, currency),
    onSuccess: (data) => queryClient.setQueryData(key, data),
    onError: (error) => toast.error(userMessage(error, "Could not update your bag.")),
  });

  if (cart.isPending || cart.error) {
    return <QueryStateMessage error={cart.error} onRetry={() => void cart.refetch()} />;
  }
  const data = cart.data;
  const lines = data.items;

  if (lines.length === 0) {
    return (
      <div className="flex flex-col items-center py-16 text-center">
        <ShoppingBag aria-hidden="true" className="size-10 text-gold" strokeWidth={1.2} />
        <h1 className="mt-6 text-3xl sm:text-4xl">Your bag is empty</h1>
        <p className="mt-4 text-sm text-muted">
          Discover rings, earrings and more in lab-grown diamond and moissanite.
        </p>
        <Button asChild className="mt-8">
          <Link href="/shop">Continue shopping</Link>
        </Button>
      </div>
    );
  }

  const economy = data.shipping.find((s) => s.method === "economy");
  const hasUnavailable = lines.some((l) => !l.available);

  return (
    <div className="grid gap-12 lg:grid-cols-[1fr_380px]">
      <section aria-labelledby="bag-heading">
        <h1 id="bag-heading" className="text-3xl sm:text-4xl">
          Your bag <span className="text-muted">({data.itemCount})</span>
        </h1>
        <ul className="mt-6 border-t border-border">
          {lines.map((line) => (
            <CartLineRow
              key={line.id}
              line={line}
              currency={currency}
              busy={change.isPending}
              updating={change.isPending && change.variables?.id === line.id}
              onQty={(qty) => change.mutate({ id: line.id, qty })}
              onRemove={() => change.mutate({ id: line.id, qty: null })}
            />
          ))}
        </ul>
      </section>

      <aside className="h-fit space-y-6 border border-border bg-surface/40 p-6">
        <h2 className="text-xl">Order summary</h2>
        {context && (
          <ShipToSelects
            countries={context.countries}
            country={country}
            currency={currency}
            onCountry={setCountry}
            onCurrency={setCurrency}
          />
        )}
        <dl className="space-y-3 text-sm">
          <div className="flex justify-between">
            <dt>Subtotal</dt>
            <dd className="font-medium">{formatPrice(fromMinor(data.subtotal), currency)}</dd>
          </div>
          <div className="flex justify-between text-muted">
            <dt>Shipping</dt>
            <dd>{economy ? `from ${formatPrice(fromMinor(economy.price), currency)}` : "—"}</dd>
          </div>
        </dl>
        <p className="text-xs text-muted">Prices include GST. {PRICE_NOTES.importDuties}</p>
        {currency === "INR" && (
          <p className="text-xs text-muted">
            Prices in INR are for reference. Payment is taken in EUR at checkout.
          </p>
        )}
        <Button asChild size="lg" className="w-full" aria-disabled={hasUnavailable}>
          <Link
            href={hasUnavailable ? "#" : "/checkout"}
            onClick={(e) => {
              if (hasUnavailable) {
                e.preventDefault();
                toast.error("Please remove the items that are no longer available.");
              }
            }}
          >
            Checkout
          </Link>
        </Button>
        <Link href="/shop" className="block text-center text-xs underline underline-offset-4">
          Continue shopping
        </Link>
      </aside>
    </div>
  );
}
