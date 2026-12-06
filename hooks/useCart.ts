"use client";

import { useQuery } from "@tanstack/react-query";

import { useShopSettings } from "@/hooks/useShopSettings";
import { type CartCurrency, getCart } from "@/lib/api/shop";

/**
 * The visitor's bag, priced for their country (BE-calculated). By default it is shown in
 * the visitor's chosen currency, INR included; checkout passes `forPayment` to price it in
 * the currency PayPal will charge (INR falls back to EUR).
 */
export function useCart({ forPayment = false }: { forPayment?: boolean } = {}) {
  const settings = useShopSettings();
  const { country } = settings;
  const cartCurrency: CartCurrency = forPayment ? settings.currency : settings.displayCurrency;
  const cart = useQuery({
    queryKey: ["cart", country, cartCurrency],
    queryFn: () => getCart(country, cartCurrency),
    staleTime: 30 * 1000,
    enabled: settings.hydrated,
  });
  /** `cartCurrency` is the currency the bag is priced in; `currency` is the payment one. */
  return { ...settings, cartCurrency, cart };
}
