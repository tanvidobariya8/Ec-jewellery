"use client";

import { useQueryClient } from "@tanstack/react-query";
import { ShoppingBag } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/Button";
import { useGuardedMutation } from "@/hooks/useGuardedMutation";
import { useShopSettings } from "@/hooks/useShopSettings";
import { userMessage } from "@/lib/api/client";
import { addToBag, type AddToBagInput } from "@/lib/api/shop";
import { useBagDrawer } from "@/store/bag-drawer-store";

type AddToBagProps = {
  input: Omit<AddToBagInput, "qty">;
  /** Rings need a size before they can go in the bag. */
  needsRingSize: boolean;
  /** Called after a successful add (e.g. to close the quick-add dialog). */
  onAdded?: () => void;
  /** Called instead of adding when a ring size is still missing; the form shows the error. */
  onMissingRingSize: () => void;
};

/** Adds the configured product to the bag (the BE validates and prices it), then opens the bag panel. */
export function AddToBag({ input, needsRingSize, onAdded, onMissingRingSize }: AddToBagProps) {
  const showBag = useBagDrawer((s) => s.show);
  const queryClient = useQueryClient();
  const { hydrated, country, displayCurrency: currency } = useShopSettings();

  const add = useGuardedMutation({
    mutationFn: () => addToBag(input, country, currency),
    onSuccess: (cart) => {
      queryClient.setQueryData(["cart", country, currency], cart);
      onAdded?.();
      showBag();
    },
    onError: (error) => toast.error(userMessage(error, "Could not add this to your bag.")),
  });

  const onClick = () => {
    if (needsRingSize && input.ringSize === null) {
      onMissingRingSize();
      return;
    }
    add.mutate();
  };

  return (
    <Button
      size="lg"
      className="w-full"
      onClick={onClick}
      disabled={!hydrated}
      loading={add.isPending}
    >
      {!add.isPending && <ShoppingBag aria-hidden="true" className="size-4" />}
      {add.isPending ? "Adding…" : "Add to bag"}
    </Button>
  );
}
