"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { ItemReviewForm } from "@/components/account/ItemReviewForm";
import { Stars } from "@/components/ui/Stars";
import { Button } from "@/components/ui/Button";
import type { AccountOrderItem } from "@/lib/api/account";

const REVIEW_STATUS = {
  PENDING: "Thank you! Your review will appear once we have checked it.",
  APPROVED: "Your review is live on our website.",
  REJECTED: "Your review was not published.",
} as const;

/** Review state of one order item, or the "Write a review" button once it is delivered. */
export function ItemReview({ orderNumber, item }: { orderNumber: string; item: AccountOrderItem }) {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);

  if (item.review) {
    return (
      <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-muted">
        <Stars rating={item.review.rating} className="[&_svg]:size-3.5" />
        <span>{REVIEW_STATUS[item.review.status]}</span>
      </div>
    );
  }
  if (!item.canReview) return null;
  if (!open) {
    return (
      <Button variant="outline" size="sm" className="mt-3" onClick={() => setOpen(true)}>
        Write a review
      </Button>
    );
  }
  return (
    <ItemReviewForm
      orderNumber={orderNumber}
      itemId={item.id}
      onCancel={() => setOpen(false)}
      onDone={() => {
        setOpen(false);
        void queryClient.invalidateQueries({ queryKey: ["account", "order", orderNumber] });
      }}
    />
  );
}
