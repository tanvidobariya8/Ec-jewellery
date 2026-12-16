"use client";

import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { useCart } from "@/hooks/useCart";
import { useGuardedMutation } from "@/hooks/useGuardedMutation";
import { userMessage } from "@/lib/api/client";
import { removeBagItem, updateBagItem } from "@/lib/api/shop";

/** Changes a bag line's quantity (`qty: null` removes it); shared by the bag page and panel. */
export function useBagLineChange() {
  const queryClient = useQueryClient();
  const { country, cartCurrency: currency } = useCart();

  return useGuardedMutation({
    mutationFn: ({ id, qty }: { id: string; qty: number | null }) =>
      qty === null
        ? removeBagItem(id, country, currency)
        : updateBagItem(id, qty, country, currency),
    onSuccess: (data) => queryClient.setQueryData(["cart", country, currency], data),
    onError: (error) => toast.error(userMessage(error, "Could not update your bag.")),
  });
}
