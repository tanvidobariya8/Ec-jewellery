import Image from "next/image";

import type { AdminOrder } from "@/lib/api/admin-orders";
import { formatInrPaise, formatPrice } from "@/lib/currency";
import type { CurrencyCode } from "@/types/catalog";

/** What was bought, exactly as configured and priced at checkout (order snapshot). */
export function OrderItems({ order }: { order: AdminOrder }) {
  const paid = (minor: number) => formatPrice(minor / 100, order.currency as CurrencyCode);
  return (
    <div className="space-y-4">
      <ul className="divide-y divide-border border border-border">
        {order.items.map((item) => {
          const s = item.productSnapshot;
          const details = [
            s.metal?.name,
            s.stone && `${s.stone.carat} ct ${s.stone.type}`,
            s.ringSize != null && `Ring size US ${s.ringSize}`,
          ].filter(Boolean);
          return (
            <li key={item.id} className="flex gap-4 p-4 text-sm">
              <div className="relative size-16 shrink-0 overflow-hidden bg-surface">
                {s.image && (
                  <Image
                    src={s.image}
                    alt=""
                    fill
                    unoptimized
                    sizes="64px"
                    className="object-cover"
                  />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-medium">{s.name}</p>
                <p className="text-xs text-muted">
                  {s.sku} · {details.join(" · ")}
                </p>
              </div>
              <div className="text-right whitespace-nowrap">
                <p>
                  {item.qty} × {formatInrPaise(item.unitPricePaise)}
                </p>
                {s.unitPrice !== undefined && (
                  <p className="text-xs text-muted">{paid(s.unitPrice)} each</p>
                )}
              </div>
            </li>
          );
        })}
      </ul>
      <dl className="ml-auto max-w-xs space-y-1 text-sm">
        <div className="flex justify-between">
          <dt>Items (incl. GST)</dt>
          <dd>{formatInrPaise(order.subtotalPaise)}</dd>
        </div>
        <div className="flex justify-between text-muted">
          <dt>of which GST</dt>
          <dd>{formatInrPaise(order.taxPaise)}</dd>
        </div>
        <div className="flex justify-between">
          <dt>Shipping ({order.shippingMethod ?? "—"})</dt>
          <dd>{formatInrPaise(order.shippingPaise)}</dd>
        </div>
        <div className="flex justify-between border-t border-border pt-2 font-medium">
          <dt>Total</dt>
          <dd>{formatInrPaise(order.totalPaise)}</dd>
        </div>
        <div className="flex justify-between text-muted">
          <dt>Customer paid</dt>
          <dd>{paid(order.totalDisplay)}</dd>
        </div>
      </dl>
    </div>
  );
}
