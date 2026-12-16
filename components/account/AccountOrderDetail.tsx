"use client";

import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Download } from "lucide-react";
import Link from "next/link";

import { CadDesignPanel } from "@/components/account/CadDesignPanel";
import { ItemReview } from "@/components/account/ItemReview";
import { OrderProgress } from "@/components/account/OrderProgress";
import { QueryState } from "@/components/ui/QueryState";
import { Button } from "@/components/ui/Button";
import { CUSTOMER_STATUS, getAccountOrder, receiptUrl } from "@/lib/api/account";
import { ApiError } from "@/lib/api/client";
import { formatPrice } from "@/lib/currency";
import { fromMinor } from "@/lib/pricing";
import { formatDate } from "@/lib/utils";

const countryName = (code: string) =>
  new Intl.DisplayNames(["en"], { type: "region" }).of(code) ?? code;

/** One order of the signed-in customer: status, tracking, items, address, receipt. */
export function AccountOrderDetail({ number }: { number: string }) {
  const query = useQuery({
    queryKey: ["account", "order", number],
    queryFn: () => getAccountOrder(number),
    retry: (count, error) =>
      !(error instanceof ApiError && error.status && error.status < 500) && count < 2,
  });
  const back = (
    <Link
      href="/account"
      className="inline-flex items-center gap-2 text-sm text-muted hover:text-primary"
    >
      <ArrowLeft aria-hidden="true" className="size-4" /> My orders
    </Link>
  );

  if (query.error instanceof ApiError && ["not-found", "unauthorized"].includes(query.error.kind)) {
    return (
      <div className="space-y-6">
        {back}
        <p className="text-sm text-muted">
          {query.error.kind === "unauthorized"
            ? "Please sign in to see this order."
            : "We couldn't find this order on your account."}
        </p>
      </div>
    );
  }
  if (!query.data) {
    return <QueryState isPending={query.isPending} error={query.error} onRetry={query.refetch} />;
  }

  const order = query.data;
  const money = (minor: number) => formatPrice(fromMinor(minor), order.currency);
  const a = order.shippingAddress;

  return (
    <div className="space-y-10">
      {back}
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-6">
        <div>
          <p className="text-xs tracking-label text-gold-dark uppercase">
            {CUSTOMER_STATUS[order.status]}
          </p>
          <h1 className="mt-1 text-3xl sm:text-4xl">Order {order.number}</h1>
          <p className="mt-2 text-sm text-muted">Placed on {formatDate(order.placedAt)}</p>
        </div>
        <Button asChild variant="outline" size="sm">
          <a href={receiptUrl(order.number)} download>
            <Download aria-hidden="true" className="size-4" /> Receipt (PDF)
          </a>
        </Button>
      </header>

      {order.status === "CAD_PENDING" &&
        order.items.some((item) => item.cad.at(-1)?.status === "PENDING") && (
          <p role="status" className="border border-gold bg-surface p-4 text-sm">
            Your design is ready. Please look at it below and approve it, or tell us what to change.
            We start crafting once you approve.
          </p>
        )}

      <OrderProgress status={order.status} history={order.history} shipments={order.shipments} />

      <section aria-labelledby="items-heading">
        <h2 id="items-heading" className="mb-4 text-xs tracking-label text-muted uppercase">
          Items
        </h2>
        <ul className="divide-y divide-border border-y border-border text-sm">
          {order.items.map((item) => (
            <li key={item.id} className="py-4">
              <div className="flex justify-between gap-4">
                <div>
                  {item.slug ? (
                    <Link
                      href={`/product/${item.slug}`}
                      className="font-serif text-lg hover:text-primary"
                    >
                      {item.name}
                    </Link>
                  ) : (
                    <p className="font-serif text-lg">{item.name}</p>
                  )}
                  <p className="mt-1 text-xs text-muted">
                    {[item.details, `Qty ${item.qty}`].filter(Boolean).join(" · ")}
                  </p>
                </div>
                <p className="whitespace-nowrap">{money(item.unitPrice * item.qty)}</p>
              </div>
              <CadDesignPanel orderNumber={order.number} orderStatus={order.status} item={item} />
              <ItemReview orderNumber={order.number} item={item} />
            </li>
          ))}
        </ul>
        <dl className="mt-4 ml-auto max-w-xs space-y-2 text-sm">
          <div className="flex justify-between">
            <dt>Subtotal</dt>
            <dd>{money(order.subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt>Shipping{order.shippingMethod && ` (${order.shippingMethod})`}</dt>
            <dd>{order.shipping > 0 ? money(order.shipping) : "Free"}</dd>
          </div>
          <div className="flex justify-between border-t border-border pt-2 font-medium">
            <dt>Total paid</dt>
            <dd>{money(order.total)}</dd>
          </div>
        </dl>
      </section>

      <section aria-labelledby="address-heading" className="text-sm">
        <h2 id="address-heading" className="mb-3 text-xs tracking-label text-muted uppercase">
          Delivery address
        </h2>
        <address className="leading-relaxed not-italic">
          {[
            a.name,
            a.line1,
            a.line2,
            `${a.postalCode} ${a.city}`,
            a.state,
            countryName(a.country),
            a.phone,
          ]
            .filter(Boolean)
            .map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
        </address>
      </section>
    </div>
  );
}
