"use client";

import { useQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { OrderItems } from "@/components/admin/OrderItems";
import { OrderShipmentForm } from "@/components/admin/OrderShipmentForm";
import { OrderStatusBadge } from "@/components/admin/OrderStatusBadge";
import { OrderStatusForm } from "@/components/admin/OrderStatusForm";
import { QueryState } from "@/components/admin/QueryState";
import { getAdminOrder, statusLabel } from "@/lib/api/admin-orders";

const dateFormat = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" });
const SHIPPABLE = ["QUALITY_CHECK", "SHIPPED"];

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border border-border p-5">
      <h2 className="mb-4 text-xs font-medium tracking-label uppercase">{title}</h2>
      {children}
    </section>
  );
}

/** Admin → Order: items, customer, payment, status changes, tracking and history. */
export function OrderDetail({ orderId }: { orderId: string }) {
  const query = useQuery({
    queryKey: ["admin", "order", orderId],
    queryFn: () => getAdminOrder(orderId),
  });
  const order = query.data;
  const a = order?.shippingAddress;

  return (
    <>
      <Link
        href="/admin/orders"
        className="mb-4 inline-flex items-center gap-1 text-xs text-muted hover:text-primary"
      >
        <ArrowLeft aria-hidden="true" className="size-3" /> All orders
      </Link>
      <AdminPageHeader
        title={order ? `Order ${order.number}` : "Order"}
        description={order ? `Placed ${dateFormat.format(new Date(order.placedAt))}` : undefined}
        actions={order && <OrderStatusBadge status={order.status} />}
      />
      <QueryState isPending={query.isPending} error={query.error} onRetry={query.refetch} />
      {order && a && (
        <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
          <div className="space-y-6">
            <Card title="Items">
              <OrderItems order={order} />
            </Card>
            <Card title="History">
              <ol className="space-y-3 text-sm">
                {order.statusHistory.map((h) => (
                  <li key={h.id} className="flex flex-wrap gap-x-3">
                    <span className="text-muted">{dateFormat.format(new Date(h.createdAt))}</span>
                    <span className="font-medium">{statusLabel(h.to)}</span>
                    {h.note && <span className="text-muted">— {h.note}</span>}
                    {h.byUser && (
                      <span className="text-muted">by {h.byUser.name ?? h.byUser.email}</span>
                    )}
                  </li>
                ))}
              </ol>
            </Card>
          </div>
          <div className="space-y-6">
            <Card title="Update status">
              <OrderStatusForm order={order} />
            </Card>
            {SHIPPABLE.includes(order.status) && (
              <Card title="Shipping & tracking">
                <OrderShipmentForm order={order} />
              </Card>
            )}
            <Card title="Customer">
              <address className="text-sm leading-relaxed not-italic">
                {a.name}
                <br />
                {a.line1}
                {a.line2 && (
                  <>
                    <br />
                    {a.line2}
                  </>
                )}
                <br />
                {a.postalCode} {a.city}
                {a.state && `, ${a.state}`}
                <br />
                {a.country}
              </address>
              <p className="mt-3 text-sm">
                <a href={`mailto:${order.email}`} className="underline">
                  {order.email}
                </a>
                {order.phone && <span className="block">{order.phone}</span>}
              </p>
            </Card>
            <Card title="Payment">
              {order.payments.map((p) => (
                <p key={p.id} className="text-sm">
                  {p.provider} · {p.status}
                  <span className="block text-xs break-all text-muted">
                    Order {p.providerRef}
                    {p.captureId && ` · capture ${p.captureId}`}
                    {p.payerEmail && ` · ${p.payerEmail}`}
                  </span>
                </p>
              ))}
              {!order.payments.length && <p className="text-sm text-muted">No payment yet.</p>}
              <p className="mt-3 text-xs text-muted">
                Exchange rate locked at checkout: 1 INR = {order.fxRate} {order.currency}
              </p>
            </Card>
            {order.shipments.length > 0 && (
              <Card title="Shipments">
                {order.shipments.map((s) => (
                  <p key={s.id} className="text-sm">
                    {s.carrier} · {s.trackingNo}
                    {s.trackingUrl && (
                      <a
                        href={s.trackingUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ml-2 underline"
                      >
                        Track
                      </a>
                    )}
                  </p>
                ))}
              </Card>
            )}
          </div>
        </div>
      )}
    </>
  );
}
