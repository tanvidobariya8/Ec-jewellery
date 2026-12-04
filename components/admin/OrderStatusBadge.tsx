import { type OrderStatus, statusLabel } from "@/lib/api/admin-orders";
import { cn } from "@/lib/utils";

const STYLE: Partial<Record<OrderStatus, string>> = {
  PENDING_PAYMENT: "bg-surface-muted text-muted",
  PAID: "bg-primary text-primary-foreground",
  SHIPPED: "bg-gold text-foreground",
  DELIVERED: "bg-primary-dark text-primary-foreground",
  CANCELLED: "bg-border text-muted line-through",
  REFUNDED: "bg-border text-muted",
  RETURN_REQUESTED: "bg-danger text-primary-foreground",
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span
      className={cn(
        "inline-block px-2 py-1 text-[10px] tracking-label whitespace-nowrap uppercase",
        STYLE[status] ?? "bg-surface text-foreground",
      )}
    >
      {statusLabel(status)}
    </span>
  );
}
