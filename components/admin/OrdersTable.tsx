"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { parseAsInteger, parseAsString, parseAsStringLiteral, useQueryStates } from "nuqs";

import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { AdminSelect } from "@/components/admin/AdminSelect";
import { OrderStatusBadge } from "@/components/admin/OrderStatusBadge";
import { QueryState } from "@/components/admin/QueryState";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/FormField";
import { getAdminOrders, ORDER_STATUSES, statusLabel } from "@/lib/api/admin-orders";
import { formatInrPaise, formatPrice } from "@/lib/currency";
import type { CurrencyCode } from "@/types/catalog";

const searchParams = {
  search: parseAsString.withDefault(""),
  status: parseAsStringLiteral(ORDER_STATUSES),
  page: parseAsInteger.withDefault(1),
};

const dateFormat = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" });

/** Admin → Orders: newest first, totals in INR and in the currency the customer paid. */
export function OrdersTable() {
  const [params, setParams] = useQueryStates(searchParams, { history: "replace" });
  const query = useQuery({
    queryKey: ["admin", "orders", params],
    queryFn: () => getAdminOrders(params),
    placeholderData: keepPreviousData,
  });
  const data = query.data;

  return (
    <>
      <AdminPageHeader
        title="Orders"
        description="Paid orders appear here automatically. Open an order to update its status or add the tracking number — the customer is emailed when it ships."
      />
      <div className="mb-6 flex flex-col gap-3 sm:flex-row">
        <Input
          type="search"
          aria-label="Search orders"
          placeholder="Order number, email or name…"
          value={params.search}
          onChange={(e) => setParams({ search: e.target.value, page: 1 })}
          className="h-11 py-2 sm:max-w-xs"
        />
        <AdminSelect
          aria-label="Status"
          className="sm:w-56"
          value={params.status ?? ""}
          onChange={(v) => setParams({ status: (v || null) as typeof params.status, page: 1 })}
          emptyLabel="All statuses"
          options={ORDER_STATUSES.map((s) => ({ value: s, label: statusLabel(s) }))}
        />
      </div>
      <QueryState isPending={query.isPending} error={query.error} onRetry={query.refetch} />
      {data && (
        <>
          <div className="overflow-x-auto border border-border">
            <table className="w-full min-w-3xl text-left text-sm">
              <thead className="bg-surface text-xs tracking-label uppercase">
                <tr>
                  <th className="px-4 py-3 font-medium">Order</th>
                  <th className="px-4 py-3 font-medium">Date</th>
                  <th className="px-4 py-3 font-medium">Customer</th>
                  <th className="px-4 py-3 font-medium">Items</th>
                  <th className="px-4 py-3 font-medium">Total (INR)</th>
                  <th className="px-4 py-3 font-medium">Paid</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((o) => (
                  <tr key={o.id} className="border-t border-border hover:bg-surface">
                    <td className="px-4 py-3 font-medium">
                      <Link
                        href={`/admin/orders/${o.id}`}
                        className="underline-offset-4 hover:underline"
                      >
                        {o.number}
                      </Link>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-muted">
                      {dateFormat.format(new Date(o.placedAt))}
                    </td>
                    <td className="px-4 py-3">
                      {o.customer ?? "—"}
                      <span className="block text-xs text-muted">
                        {o.email}
                        {o.country && ` · ${o.country}`}
                      </span>
                    </td>
                    <td className="px-4 py-3">{o.itemCount}</td>
                    <td className="px-4 py-3 whitespace-nowrap">{formatInrPaise(o.totalPaise)}</td>
                    <td className="px-4 py-3 whitespace-nowrap text-muted">
                      {formatPrice(o.totalDisplay / 100, o.currency as CurrencyCode)}
                    </td>
                    <td className="px-4 py-3">
                      <OrderStatusBadge status={o.status} />
                    </td>
                  </tr>
                ))}
                {!data.items.length && (
                  <tr>
                    <td colSpan={7} className="px-4 py-10 text-center text-muted">
                      No orders yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          {data.totalPages > 1 && (
            <div className="mt-6 flex items-center justify-between text-sm">
              <Button
                variant="outline"
                size="sm"
                disabled={params.page <= 1}
                onClick={() => setParams({ page: params.page - 1 })}
              >
                Previous
              </Button>
              <span className="text-muted">
                Page {data.page} of {data.totalPages} · {data.total} orders
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={params.page >= data.totalPages}
                onClick={() => setParams({ page: params.page + 1 })}
              >
                Next
              </Button>
            </div>
          )}
        </>
      )}
    </>
  );
}
