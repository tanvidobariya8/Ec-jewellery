"use client";

import { useQuery } from "@tanstack/react-query";
import { ShoppingBag, X } from "lucide-react";
import Link from "next/link";
import { Dialog } from "radix-ui";
import { useState } from "react";

import {
  ConfiguratorPanel,
  type ConfiguratorSelection,
} from "@/components/product/ConfiguratorPanel";
import { Button } from "@/components/ui/Button";
import { apiGetOrNull, userMessage } from "@/lib/api/client";
import { productDetailSchema } from "@/lib/api/schemas";

type QuickAddProps = {
  slug: string;
  name: string;
};

const EMPTY: ConfiguratorSelection = { metal: null, stone: null, size: null };

/**
 * "Add to bag" on a product card: opens a dialog with the product's metal, stone and ring
 * size choices (they decide the price), then adds that configuration to the bag.
 */
export function QuickAdd({ slug, name }: QuickAddProps) {
  const [open, setOpen] = useState(false);
  const [selection, setSelection] = useState<ConfiguratorSelection>(EMPTY);

  const product = useQuery({
    queryKey: ["product", slug],
    queryFn: () => apiGetOrNull(`/products/${encodeURIComponent(slug)}`, productDetailSchema),
    enabled: open,
    staleTime: 10 * 60 * 1000,
  });

  const onOpenChange = (next: boolean) => {
    setOpen(next);
    if (!next) setSelection(EMPTY);
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Trigger asChild>
        <Button variant="outline" size="sm" className="mt-3 w-full">
          <ShoppingBag aria-hidden="true" className="size-4" />
          Add to bag
        </Button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-foreground/40" />
        <Dialog.Content className="fixed top-1/2 left-1/2 z-50 max-h-[90dvh] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 overflow-y-auto border border-border bg-background p-6 shadow-sm">
          <div className="mb-6 flex items-start justify-between gap-4">
            <div>
              <Dialog.Title className="font-serif text-2xl leading-snug text-primary">
                {name}
              </Dialog.Title>
              <Dialog.Description className="mt-1 text-sm text-muted">
                Choose your metal, stone and size.
              </Dialog.Description>
            </div>
            <Dialog.Close aria-label="Close" className="p-1 text-muted hover:text-primary">
              <X aria-hidden="true" className="size-5" />
            </Dialog.Close>
          </div>

          {product.isPending ? (
            <div className="h-80 animate-pulse bg-surface/60" />
          ) : product.isError || !product.data ? (
            <p className="text-sm text-muted">
              {product.isError
                ? userMessage(product.error, "Could not load this product.")
                : "This product is no longer available."}
            </p>
          ) : (
            <ConfiguratorPanel
              product={product.data}
              selection={selection}
              setSelection={(change) => setSelection((s) => ({ ...s, ...change }))}
              onAdded={() => onOpenChange(false)}
            />
          )}

          <Link
            href={`/product/${slug}`}
            className="mt-5 block text-center text-xs font-medium tracking-wide text-primary uppercase underline underline-offset-4"
          >
            View full details
          </Link>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
