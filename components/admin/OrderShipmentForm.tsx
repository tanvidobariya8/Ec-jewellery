"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/FormField";
import { adminMessage } from "@/lib/api/admin";
import { addShipment, type AdminOrder } from "@/lib/api/admin-orders";
import { shipmentSchema, type ShipmentValues } from "@/lib/validations/orders";

/** Tracking number → order SHIPPED + "your order has shipped" email to the customer. */
export function OrderShipmentForm({ order }: { order: AdminOrder }) {
  const queryClient = useQueryClient();
  const form = useForm<ShipmentValues>({
    resolver: zodResolver(shipmentSchema),
    defaultValues: { carrier: "DHL Express", trackingNo: "", trackingUrl: "" },
  });
  const errors = form.formState.errors;

  const save = form.handleSubmit(async (values) => {
    try {
      const updated = await addShipment(order.id, {
        carrier: values.carrier,
        trackingNo: values.trackingNo,
        trackingUrl: values.trackingUrl || undefined,
      });
      queryClient.setQueryData(["admin", "order", order.id], updated);
      await queryClient.invalidateQueries({ queryKey: ["admin", "orders"] });
      form.reset({ carrier: values.carrier, trackingNo: "", trackingUrl: "" });
      toast.success("Tracking saved — the customer has been emailed");
    } catch (error) {
      toast.error(adminMessage(error));
    }
  });

  return (
    <form onSubmit={save} noValidate className="space-y-3">
      <Input
        aria-label="Carrier"
        placeholder="Carrier"
        className="h-11 py-2"
        {...form.register("carrier")}
      />
      <Input
        aria-label="Tracking number"
        placeholder="Tracking number"
        aria-invalid={!!errors.trackingNo}
        className="h-11 py-2"
        {...form.register("trackingNo")}
      />
      <Input
        aria-label="Tracking link (optional)"
        placeholder="https://… tracking link (optional)"
        aria-invalid={!!errors.trackingUrl}
        className="h-11 py-2"
        {...form.register("trackingUrl")}
      />
      {(errors.carrier || errors.trackingNo || errors.trackingUrl) && (
        <p className="text-xs text-danger">
          {errors.carrier?.message ?? errors.trackingNo?.message ?? errors.trackingUrl?.message}
        </p>
      )}
      <Button type="submit" size="sm" disabled={form.formState.isSubmitting}>
        Save tracking &amp; email customer
      </Button>
    </form>
  );
}
