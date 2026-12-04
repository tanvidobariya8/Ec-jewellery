"use client";

import type { UseFormRegister } from "react-hook-form";

import type { Cart, ShopCurrency } from "@/lib/api/shop";
import { formatPrice } from "@/lib/currency";
import { fromMinor } from "@/lib/pricing";
import type { CheckoutValues } from "@/lib/validations/checkout";

const LABELS = { economy: "Economy", express: "Express" } as const;

type ShippingMethodPickerProps = {
  options: Cart["shipping"];
  currency: ShopCurrency;
  register: UseFormRegister<CheckoutValues>;
};

/** Paid shipping: economy or express, delivery days after the piece is made. */
export function ShippingMethodPicker({ options, currency, register }: ShippingMethodPickerProps) {
  return (
    <fieldset className="space-y-3">
      <legend className="mb-3 text-xs tracking-label uppercase">Shipping</legend>
      {options.map((option) => (
        <label
          key={option.method}
          className="flex cursor-pointer items-center justify-between gap-4 border border-border p-4 text-sm has-checked:border-primary"
        >
          <span className="flex items-center gap-3">
            <input type="radio" value={option.method} {...register("shippingMethod")} />
            <span>
              {LABELS[option.method]}
              <span className="block text-xs text-muted">
                Delivered in {option.minDays}–{option.maxDays} days after making (10–12 days)
              </span>
            </span>
          </span>
          <span className="font-medium">{formatPrice(fromMinor(option.price), currency)}</span>
        </label>
      ))}
    </fieldset>
  );
}
