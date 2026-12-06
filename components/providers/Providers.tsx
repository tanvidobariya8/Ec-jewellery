"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { NuqsAdapter } from "nuqs/adapters/next/app";
import { useEffect, useState } from "react";
import { Toaster } from "sonner";

import { useCountryStore } from "@/store/country-store";
import { useCurrencyStore } from "@/store/currency-store";

/** App-wide client providers: React Query, nuqs (URL state) and toasts. */
export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: { staleTime: 60 * 1000, refetchOnWindowFocus: false },
        },
      }),
  );

  // Read the saved country / currency once for the whole app (not in every component).
  useEffect(() => {
    void useCountryStore.persist.rehydrate();
    void useCurrencyStore.persist.rehydrate();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <NuqsAdapter>{children}</NuqsAdapter>
      <Toaster position="top-center" toastOptions={{ className: "font-sans text-sm" }} />
    </QueryClientProvider>
  );
}
