import { create } from "zustand";
import { persist } from "zustand/middleware";

import { DEFAULT_COUNTRY } from "@/lib/constants";

type CountryState = {
  /** Delivery country (ISO-2): prices include its import VAT and duty. */
  country: string;
  setCountry: (country: string) => void;
};

export const useCountryStore = create<CountryState>()(
  persist(
    (set) => ({
      country: DEFAULT_COUNTRY,
      setCountry: (country) => set({ country }),
    }),
    // skipHydration avoids server/client mismatch; rehydrated in useShopSettings.
    { name: "efj-country", skipHydration: true },
  ),
);
