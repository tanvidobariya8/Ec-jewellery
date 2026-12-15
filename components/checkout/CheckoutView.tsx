"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";

import { QueryStateMessage } from "@/components/cart/QueryStateMessage";
import { CheckoutAddressFields } from "@/components/checkout/CheckoutAddressFields";
import { CheckoutSummary } from "@/components/checkout/CheckoutSummary";
import { ShippingMethodPicker } from "@/components/checkout/ShippingMethodPicker";
import { Button } from "@/components/ui/Button";
import { useCart } from "@/hooks/useCart";
import { ApiError, userMessage } from "@/lib/api/client";
import { capturePayPalOrder, createPayPalOrder } from "@/lib/api/shop";
import { checkoutSchema, type CheckoutValues } from "@/lib/validations/checkout";

const LAST_ORDER_KEY = "efj-last-order";

/** PayPal's button code is only needed on this page, once the bag has loaded. */
const PayPalButtons = dynamic(
  () => import("@/components/checkout/PayPalButtons").then((m) => m.PayPalButtons),
  {
    ssr: false,
    loading: () => <div className="h-28 animate-pulse bg-surface" aria-busy="true" />,
  },
);

/** BE messages (declined payment, payments not set up…) are written for customers. */
const message = (error: unknown, fallback: string) =>
  error instanceof ApiError && error.details[0] ? error.details[0] : userMessage(error, fallback);

/**
 * Guest checkout: delivery details → PayPal (account or card). The BE creates the order
 * from the bag when PayPal opens and captures the payment after the buyer approves.
 */
export function CheckoutView() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { cart, context, country, currency, setCountry } = useCart({ forPayment: true });
  const reported = useRef(false);

  const form = useForm<CheckoutValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      email: "",
      name: "",
      phone: "",
      line1: "",
      line2: "",
      city: "",
      state: "",
      postalCode: "",
      country,
      shippingMethod: "economy",
    },
  });
  const shippingMethod = useWatch({ control: form.control, name: "shippingMethod" });
  // The saved delivery country loads after the first render; keep the form in step.
  useEffect(() => {
    form.setValue("country", country);
  }, [country, form]);

  if (cart.isPending || cart.error) {
    return <QueryStateMessage error={cart.error} onRetry={() => void cart.refetch()} />;
  }
  const data = cart.data;
  if (data.itemCount === 0) {
    return (
      <div className="py-16 text-center">
        <h1 className="text-3xl">Your bag is empty</h1>
        <Button asChild className="mt-8">
          <Link href="/shop">Continue shopping</Link>
        </Button>
      </div>
    );
  }

  const createOrder = async () => {
    reported.current = false;
    if (!(await form.trigger())) {
      reported.current = true;
      // Each field shows its own message; take the customer to the first one (no toast).
      const first = Object.keys(form.formState.errors)[0] as keyof CheckoutValues | undefined;
      if (first) {
        form.setFocus(first);
        document.activeElement?.scrollIntoView({ block: "center", behavior: "smooth" });
      }
      throw new Error("Checkout form is incomplete");
    }
    const v = form.getValues();
    try {
      const { paypalOrderId } = await createPayPalOrder({
        email: v.email,
        name: v.name,
        phone: v.phone || undefined,
        address: {
          line1: v.line1,
          line2: v.line2 || undefined,
          city: v.city,
          state: v.state || undefined,
          postalCode: v.postalCode,
          country: v.country,
        },
        shippingMethod: v.shippingMethod,
        currency,
        acceptTerms: true,
      });
      return paypalOrderId;
    } catch (error) {
      reported.current = true;
      toast.error(message(error, "We couldn't start the payment. Please try again."));
      throw error;
    }
  };

  const onApprove = async ({ orderID }: { orderID: string }) => {
    try {
      const summary = await capturePayPalOrder(orderID);
      sessionStorage.setItem(LAST_ORDER_KEY, JSON.stringify(summary));
      await queryClient.invalidateQueries({ queryKey: ["cart"] });
      router.push(`/checkout/success?order=${encodeURIComponent(summary.number)}`);
    } catch (error) {
      reported.current = true;
      toast.error(message(error, "The payment could not be completed. You were not charged."));
    }
  };

  return (
    <div className="grid gap-12 lg:grid-cols-[1fr_380px]">
      <form noValidate onSubmit={(e) => e.preventDefault()} className="space-y-10">
        <h1 className="text-3xl sm:text-4xl">Checkout</h1>
        <section aria-label="Delivery details">
          <CheckoutAddressFields
            form={form}
            countries={context?.countries ?? [country]}
            onCountry={setCountry}
          />
        </section>
        <ShippingMethodPicker
          options={data.shipping}
          currency={currency}
          register={form.register}
        />

        <div className="space-y-2">
          <label className="flex items-start gap-3 text-sm">
            <input type="checkbox" className="mt-1" {...form.register("acceptTerms")} />
            <span>
              I accept the{" "}
              <Link href="/policies/terms" target="_blank" className="underline">
                terms and conditions
              </Link>{" "}
              and have read the{" "}
              <Link href="/policies/returns" target="_blank" className="underline">
                right of withdrawal
              </Link>{" "}
              and{" "}
              <Link href="/policies/privacy" target="_blank" className="underline">
                privacy policy
              </Link>
              .
            </span>
          </label>
          {form.formState.errors.acceptTerms && (
            <p role="alert" className="text-xs text-danger">
              {form.formState.errors.acceptTerms.message}
            </p>
          )}
        </div>

        <section aria-labelledby="pay-heading" className="space-y-3">
          <h2 id="pay-heading" className="text-xl">
            Order with obligation to pay
          </h2>
          <p className="text-xs text-muted">
            Pay with PayPal or a debit/credit card (no PayPal account needed). Card details are
            entered with PayPal and never reach our servers.
          </p>
          <PayPalButtons
            currency={currency}
            createOrder={createOrder}
            onApprove={onApprove}
            onCancel={() => toast.info("Payment cancelled. Your bag is still here.")}
            onError={() => {
              if (!reported.current) toast.error("PayPal reported a problem. Please try again.");
            }}
          />
        </section>
      </form>

      <aside className="h-fit border border-border bg-surface/40 p-6">
        <CheckoutSummary cart={data} currency={currency} shippingMethod={shippingMethod} />
      </aside>
    </div>
  );
}
