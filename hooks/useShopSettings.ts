"use client";

import { useQuery } from "@tanstack/react-query";

import { useStoresHydrated } from "@/hooks/useStoresHydrated";
import {
  type CartCurrency,
  getPricingContext,
  SHOP_CURRENCIES,
  type ShopCurrency,
} from "@/lib/api/shop";
import { useCountryStore } from "@/store/country-store";
import { useCurrencyStore } from "@/store/currency-store";

const COUNTRY_CURRENCY: Record<string, ShopCurrency> = { GB: "GBP", US: "USD" };
export const currencyForCountry = (country: string): ShopCurrency =>
  COUNTRY_CURRENCY[country] ?? "EUR";

const isShopCurrency = (c: string): c is ShopCurrency =>
  (SHOP_CURRENCIES as readonly string[]).includes(c);

/**
 * Delivery country + display currency (both persisted) and the BE price context for that
 * country (taxes, exchange rates, shipping). `displayCurrency` may be INR (product prices);
 * `currency` is what PayPal charges, so an INR choice falls back to EUR there.
 */
export function useShopSettings() {
  const country = useCountryStore((s) => s.country);
  const storeCountry = useCountryStore((s) => s.setCountry);
  const stored = useCurrencyStore((s) => s.currency);
  const setCurrency = useCurrencyStore((s) => s.setCurrency);
  const currency: ShopCurrency = isShopCurrency(stored) ? stored : "EUR";
  const displayCurrency: CartCurrency = stored;

  const hydrated = useStoresHydrated();

  const context = useQuery({
    queryKey: ["pricing-context", country],
    queryFn: () => getPricingContext(country),
    staleTime: 10 * 60 * 1000,
    enabled: hydrated,
  });

  /** Changing the delivery country also switches to that country's currency. */
  const setCountry = (next: string) => {
    storeCountry(next);
    setCurrency(currencyForCountry(next));
  };

  return {
    hydrated,
    country,
    setCountry,
    currency,
    displayCurrency,
    setCurrency,
    context: context.data ?? null,
  };
}
