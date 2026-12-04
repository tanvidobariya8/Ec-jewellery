"use client";

import { ShoppingBag } from "lucide-react";
import Link from "next/link";

import { useCart } from "@/hooks/useCart";

/** Header bag icon with the number of items in the bag. */
export function BagLink({ className }: { className?: string }) {
  const { cart } = useCart();
  const count = cart.data?.itemCount ?? 0;
  return (
    <Link
      href="/cart"
      aria-label={count ? `Shopping bag, ${count} items` : "Shopping bag"}
      className={className}
    >
      <span className="relative">
        <ShoppingBag aria-hidden="true" className="size-5" strokeWidth={1.5} />
        {count > 0 && (
          <span
            aria-hidden="true"
            className="absolute -top-2 -right-2 flex size-4 items-center justify-center rounded-full bg-primary text-[10px] text-primary-foreground"
          >
            {count > 9 ? "9+" : count}
          </span>
        )}
      </span>
    </Link>
  );
}
