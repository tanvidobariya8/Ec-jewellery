"use client";

import { Controller, type UseFormReturn } from "react-hook-form";

import { FormField, Input } from "@/components/ui/FormField";
import { SelectField } from "@/components/ui/SelectField";
import { countryName } from "@/lib/pricing";
import type { CheckoutValues } from "@/lib/validations/checkout";

type CheckoutAddressFieldsProps = {
  form: UseFormReturn<CheckoutValues>;
  countries: string[];
  onCountry: (country: string) => void;
};

/** Contact and delivery address. */
export function CheckoutAddressFields({ form, countries, onCountry }: CheckoutAddressFieldsProps) {
  const {
    register,
    control,
    formState: { errors },
  } = form;
  const field = (name: keyof CheckoutValues) => ({
    id: `checkout-${name}`,
    "aria-invalid": !!errors[name],
    "aria-describedby": errors[name] ? `checkout-${name}-error` : undefined,
  });

  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <FormField id="checkout-email" label="Email" error={errors.email?.message}>
          <Input type="email" autoComplete="email" {...field("email")} {...register("email")} />
        </FormField>
      </div>
      <FormField id="checkout-name" label="Full name" error={errors.name?.message}>
        <Input autoComplete="name" {...field("name")} {...register("name")} />
      </FormField>
      <FormField id="checkout-phone" label="Phone" optional error={errors.phone?.message}>
        <Input type="tel" autoComplete="tel" {...field("phone")} {...register("phone")} />
      </FormField>
      <div className="sm:col-span-2">
        <FormField
          id="checkout-line1"
          label="Street and house number"
          error={errors.line1?.message}
        >
          <Input autoComplete="address-line1" {...field("line1")} {...register("line1")} />
        </FormField>
      </div>
      <div className="sm:col-span-2">
        <FormField id="checkout-line2" label="Apartment, floor, c/o" optional>
          <Input autoComplete="address-line2" {...field("line2")} {...register("line2")} />
        </FormField>
      </div>
      <FormField id="checkout-postalCode" label="Postal code" error={errors.postalCode?.message}>
        <Input autoComplete="postal-code" {...field("postalCode")} {...register("postalCode")} />
      </FormField>
      <FormField id="checkout-city" label="City" error={errors.city?.message}>
        <Input autoComplete="address-level2" {...field("city")} {...register("city")} />
      </FormField>
      <FormField id="checkout-state" label="State / region" optional>
        <Input autoComplete="address-level1" {...field("state")} {...register("state")} />
      </FormField>
      <FormField id="checkout-country" label="Country">
        <Controller
          control={control}
          name="country"
          render={({ field: f }) => (
            <SelectField
              id="checkout-country"
              value={f.value}
              onChange={(value) => {
                f.onChange(value);
                onCountry(value);
              }}
              options={countries
                .map((c) => ({ value: c, label: countryName(c) }))
                .sort((a, b) => a.label.localeCompare(b.label))}
            />
          )}
        />
      </FormField>
    </div>
  );
}
