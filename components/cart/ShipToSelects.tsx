"use client";

import { SelectField } from "@/components/ui/SelectField";
import { CART_CURRENCIES, type CartCurrency } from "@/lib/api/shop";
import { countryName } from "@/lib/pricing";

type ShipToSelectsProps = {
  countries: string[];
  country: string;
  currency: CartCurrency;
  onCountry: (country: string) => void;
  onCurrency: (currency: CartCurrency) => void;
};

/** Delivery country (sets the taxes included) and display currency. */
export function ShipToSelects({
  countries,
  country,
  currency,
  onCountry,
  onCurrency,
}: ShipToSelectsProps) {
  return (
    <div className="grid grid-cols-[1fr_auto] gap-3">
      <SelectField
        aria-label="Delivery country"
        value={country}
        onChange={onCountry}
        options={countries
          .map((c) => ({ value: c, label: countryName(c) }))
          .sort((a, b) => a.label.localeCompare(b.label))}
      />
      <SelectField
        aria-label="Currency"
        value={currency}
        onChange={(c) => onCurrency(c as CartCurrency)}
        options={CART_CURRENCIES.map((c) => ({ value: c, label: c }))}
        className="w-28"
      />
    </div>
  );
}
