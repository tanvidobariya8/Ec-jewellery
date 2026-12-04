"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";

import { AdminSelect } from "@/components/admin/AdminSelect";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/FormField";
import { adminMessage } from "@/lib/api/admin";
import { type AdminOrder, statusLabel, updateOrderStatus } from "@/lib/api/admin-orders";
import { orderStatusSchema, type OrderStatusValues } from "@/lib/validations/orders";

/** Move the order to one of its allowed next statuses. */
export function OrderStatusForm({ order }: { order: AdminOrder }) {
  const queryClient = useQueryClient();
  const form = useForm<OrderStatusValues>({
    resolver: zodResolver(orderStatusSchema),
    defaultValues: { note: "" },
  });

  if (order.nextStatuses.length === 0) {
    return <p className="text-sm text-muted">This order is closed.</p>;
  }

  const save = form.handleSubmit(async (values) => {
    if (
      (values.status === "CANCELLED" || values.status === "REFUNDED") &&
      !window.confirm(
        `Mark this order ${statusLabel(values.status)}? Refund the money in PayPal yourself.`,
      )
    ) {
      return;
    }
    try {
      const updated = await updateOrderStatus(order.id, values.status, values.note || undefined);
      queryClient.setQueryData(["admin", "order", order.id], updated);
      await queryClient.invalidateQueries({ queryKey: ["admin", "orders"] });
      form.reset({ note: "" });
      toast.success(`Order is now ${statusLabel(updated.status)}`);
    } catch (error) {
      toast.error(adminMessage(error));
    }
  });

  return (
    <form onSubmit={save} noValidate className="space-y-3">
      <Controller
        control={form.control}
        name="status"
        render={({ field }) => (
          <AdminSelect
            aria-label="Next status"
            value={field.value ?? ""}
            onChange={field.onChange}
            placeholder="Choose next status"
            invalid={!!form.formState.errors.status}
            options={order.nextStatuses.map((s) => ({ value: s, label: statusLabel(s) }))}
          />
        )}
      />
      <Input
        aria-label="Note (optional)"
        placeholder="Note (optional)"
        className="h-11 py-2"
        {...form.register("note")}
      />
      {form.formState.errors.status && (
        <p className="text-xs text-danger">{form.formState.errors.status.message}</p>
      )}
      <Button type="submit" size="sm" disabled={form.formState.isSubmitting}>
        Update status
      </Button>
    </form>
  );
}
