"use client";

import { ShoppingBag, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Dialog } from "radix-ui";
import { useEffect } from "react";

import { BagDrawerFooter } from "@/components/cart/BagDrawerFooter";
import { CartLineRow } from "@/components/cart/CartLineRow";
import { QueryStateMessage } from "@/components/cart/QueryStateMessage";
import { Button } from "@/components/ui/Button";
import { useBagLineChange } from "@/hooks/useBagLineChange";
import { useCart } from "@/hooks/useCart";
import { useBagDrawer } from "@/store/bag-drawer-store";

/**
 * Slide-in bag panel from the right. Opens after "Add to bag" so the customer sees what is in
 * the bag and can check out straight away; closes on navigation.
 */
export function BagDrawer() {
  const { open, setOpen } = useBagDrawer();
  const { cart, cartCurrency: currency } = useCart();
  const change = useBagLineChange();
  const pathname = usePathname();
  const close = () => setOpen(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname, setOpen]);

  const data = cart.data;
  const count = data?.itemCount ?? 0;

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 animate-fade-in bg-foreground/30 motion-reduce:animate-none" />
        <Dialog.Content className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md animate-drawer-in flex-col bg-background shadow-xl focus:outline-none motion-reduce:animate-none">
          <div className="flex items-center justify-between border-b border-border px-6 py-4">
            <Dialog.Title className="font-serif text-2xl">
              Your bag {count > 0 && <span className="text-muted">({count})</span>}
            </Dialog.Title>
            <Dialog.Close
              aria-label="Close bag"
              className="inline-flex size-10 items-center justify-center"
            >
              <X aria-hidden="true" className="size-5" strokeWidth={1.5} />
            </Dialog.Close>
          </div>
          <Dialog.Description className="sr-only">Items in your shopping bag</Dialog.Description>

          {!data ? (
            <div className="flex-1 overflow-y-auto px-6">
              <QueryStateMessage error={cart.error} onRetry={() => void cart.refetch()} />
            </div>
          ) : data.items.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
              <ShoppingBag aria-hidden="true" className="size-10 text-gold" strokeWidth={1.2} />
              <p className="mt-6 font-serif text-2xl">Your bag is empty</p>
              <Button asChild className="mt-8">
                <Link href="/shop" onClick={close}>
                  Continue shopping
                </Link>
              </Button>
            </div>
          ) : (
            <>
              <ul className="flex-1 overflow-y-auto px-6">
                {data.items.map((line) => (
                  <CartLineRow
                    key={line.id}
                    line={line}
                    currency={currency}
                    busy={change.isPending}
                    updating={change.isPending && change.variables?.id === line.id}
                    onQty={(qty) => change.mutate({ id: line.id, qty })}
                    onRemove={() => change.mutate({ id: line.id, qty: null })}
                  />
                ))}
              </ul>
              <BagDrawerFooter cart={data} currency={currency} onClose={close} />
            </>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
