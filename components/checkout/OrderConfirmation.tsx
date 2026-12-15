"use client";

import { CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { useSyncExternalStore } from "react";

import { Button } from "@/components/ui/Button";
import { orderSummarySchema, type OrderSummary } from "@/lib/api/shop";
import { formatPrice } from "@/lib/currency";
import { fromMinor } from "@/lib/pricing";

const KEY = "efj-last-order";

function readSummary(): OrderSummary | null {
  try {
    const parsed = orderSummarySchema.safeParse(JSON.parse(sessionStorage.getItem(KEY) ?? "null"));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

const subscribe = () => () => undefined;

/** Thank-you page, from the summary saved after the payment was captured. */
export function OrderConfirmation() {
  const raw = useSyncExternalStore(
    subscribe,
    () => sessionStorage.getItem(KEY),
    () => null,
  );
  const order = raw ? readSummary() : null;

  return (
    <div className="mx-auto max-w-xl py-10 text-center">
      <CheckCircle2 aria-hidden="true" className="mx-auto size-12 text-primary" strokeWidth={1.2} />
      <h1 className="mt-6 text-3xl sm:text-4xl">Thank you for your order</h1>
      {order ? (
        <>
          <p className="mt-4 text-sm text-muted">
            Order <strong className="text-foreground">{order.number}</strong> is paid. A
            confirmation is on its way to {order.email}.
          </p>
          <ul className="mt-8 space-y-2 border-y border-border py-6 text-left text-sm">
            {order.items.map((item) => (
              <li key={item.name} className="flex justify-between gap-4">
                <span>
                  {item.name} × {item.qty}
                </span>
                <span>{formatPrice(fromMinor(item.unitPrice * item.qty), order.currency)}</span>
              </li>
            ))}
            {order.shipping !== undefined && (
              <li className="flex justify-between gap-4 text-muted">
                <span>Shipping{order.shippingMethod && ` (${order.shippingMethod})`}</span>
                <span>
                  {order.shipping > 0
                    ? formatPrice(fromMinor(order.shipping), order.currency)
                    : "Free"}
                </span>
              </li>
            )}
            <li className="flex justify-between gap-4 pt-2 font-medium">
              <span>Total paid</span>
              <span>{formatPrice(fromMinor(order.total), order.currency)}</span>
            </li>
          </ul>
          <p className="mt-6 text-sm text-muted">
            Your piece is made to order in 10–12 days, then shipped to you.
          </p>
        </>
      ) : (
        <p className="mt-4 text-sm text-muted">
          Your payment was received. A confirmation email is on its way.
        </p>
      )}
      <Button asChild className="mt-8">
        <Link href="/shop">Continue shopping</Link>
      </Button>
    </div>
  );
}
