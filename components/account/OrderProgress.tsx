import { Check, ExternalLink } from "lucide-react";

import { type AccountOrder, CUSTOMER_STATUS, type OrderStatus } from "@/lib/api/account";
import { cn, formatDate } from "@/lib/utils";

const STEPS: { label: string; statuses: OrderStatus[] }[] = [
  { label: "Confirmed", statuses: ["PAID", "CAD_PENDING", "CAD_APPROVED"] },
  { label: "Being crafted", statuses: ["IN_PRODUCTION", "QUALITY_CHECK"] },
  { label: "Shipped", statuses: ["SHIPPED", "OUT_FOR_DELIVERY"] },
  { label: "Delivered", statuses: ["DELIVERED"] },
];

type OrderProgressProps = Pick<AccountOrder, "status" | "history" | "shipments">;

/** Where the order is (4 steps) and the parcel tracking links. */
export function OrderProgress({ status, history, shipments }: OrderProgressProps) {
  const current = STEPS.findIndex((step) => step.statuses.includes(status));
  const reachedAt = (index: number) =>
    history.find((h) => STEPS[index].statuses.includes(h.status))?.at;

  return (
    <section aria-labelledby="progress-heading" className="space-y-6">
      <h2 id="progress-heading" className="text-xs tracking-label text-muted uppercase">
        Status
      </h2>
      {current === -1 ? (
        <p className="text-lg">{CUSTOMER_STATUS[status]}</p>
      ) : (
        <ol className="grid grid-cols-4 gap-2">
          {STEPS.map((step, index) => {
            const done = index <= current;
            const at = done ? reachedAt(index) : undefined;
            return (
              <li key={step.label} className="space-y-2">
                <div className={cn("h-1", done ? "bg-primary" : "bg-border")} />
                <p
                  className={cn("flex items-center gap-1 text-xs", !done && "text-muted")}
                  aria-current={index === current ? "step" : undefined}
                >
                  {done && <Check aria-hidden="true" className="size-3 shrink-0" />}
                  {step.label}
                </p>
                {at && <p className="hidden text-xs text-muted sm:block">{formatDate(at)}</p>}
              </li>
            );
          })}
        </ol>
      )}

      {shipments.map((s) => (
        <div key={s.trackingNo} className="border border-border bg-surface p-4 text-sm">
          <p>
            Shipped with <strong>{s.carrier}</strong>
            {s.shippedAt && ` on ${formatDate(s.shippedAt)}`}
          </p>
          <p className="mt-1 text-muted">Tracking number: {s.trackingNo}</p>
          {s.trackingUrl && (
            <a
              href={s.trackingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-center gap-1 text-primary underline underline-offset-4"
            >
              Track your parcel
              <ExternalLink aria-hidden="true" className="size-3" />
            </a>
          )}
        </div>
      ))}
    </section>
  );
}
