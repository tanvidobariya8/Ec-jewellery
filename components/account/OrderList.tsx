"use client";

import { useQuery } from "@tanstack/react-query";
import { ChevronRight } from "lucide-react";
import Link from "next/link";

import { QueryState } from "@/components/ui/QueryState";
import { Button } from "@/components/ui/Button";
import { CUSTOMER_STATUS, getAccountOrders } from "@/lib/api/account";
import { formatPrice } from "@/lib/currency";
import { fromMinor } from "@/lib/pricing";
import { formatDate } from "@/lib/utils";

/** The signed-in customer's paid orders, newest first. */
export function OrderList() {
  const orders = useQuery({ queryKey: ["account", "orders"], queryFn: getAccountOrders });

  if (!orders.data) {
    return (
      <QueryState isPending={orders.isPending} error={orders.error} onRetry={orders.refetch} />
    );
  }
  if (orders.data.length === 0) {
    return (
      <div className="py-12 text-center">
        <p className="text-sm text-muted">You have no orders yet.</p>
        <Button asChild className="mt-6">
          <Link href="/shop">Shop jewellery</Link>
        </Button>
      </div>
    );
  }

  return (
    <ul className="divide-y divide-border border-y border-border">
      {orders.data.map((order) => (
        <li key={order.number}>
          <Link
            href={`/account/orders/${order.number}`}
            className="flex items-center gap-4 py-5 transition-colors duration-300 hover:bg-surface sm:px-2"
          >
            <div className="min-w-0 flex-1 space-y-1">
              <p className="text-xs tracking-label text-gold-dark uppercase">
                {CUSTOMER_STATUS[order.status]}
              </p>
              <p className="font-serif text-lg">Order {order.number}</p>
              <p className="truncate text-sm text-muted">
                {formatDate(order.placedAt)} ·{" "}
                {order.items.map((i) => (i.qty > 1 ? `${i.name} × ${i.qty}` : i.name)).join(", ")}
              </p>
            </div>
            <p className="text-sm font-medium whitespace-nowrap">
              {formatPrice(fromMinor(order.total), order.currency)}
            </p>
            <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-muted" />
          </Link>
        </li>
      ))}
    </ul>
  );
}
