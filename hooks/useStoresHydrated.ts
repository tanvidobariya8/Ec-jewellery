"use client";

import { useSyncExternalStore } from "react";

import { useCountryStore } from "@/store/country-store";
import { useCurrencyStore } from "@/store/currency-store";

const subscribe = (onChange: () => void) => {
  const offCountry = useCountryStore.persist.onFinishHydration(onChange);
  const offCurrency = useCurrencyStore.persist.onFinishHydration(onChange);
  return () => {
    offCountry();
    offCurrency();
  };
};

const getSnapshot = () =>
  useCountryStore.persist.hasHydrated() && useCurrencyStore.persist.hasHydrated();

/**
 * True once the saved country and currency are read from localStorage (see Providers).
 * Queries keyed on them wait for this, so they are not fetched once for the default
 * country and again for the saved one.
 */
export function useStoresHydrated() {
  return useSyncExternalStore(subscribe, getSnapshot, () => false);
}
