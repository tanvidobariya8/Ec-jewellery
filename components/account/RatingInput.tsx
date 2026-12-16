"use client";

import { Star } from "lucide-react";
import { RadioGroup } from "radix-ui";

import { cn } from "@/lib/utils";

type RatingInputProps = {
  id: string;
  value: number;
  onChange: (rating: number) => void;
  invalid?: boolean;
};

const LABELS = ["Poor", "Fair", "Good", "Very good", "Excellent"];

/** 1–5 star picker (arrow keys move between stars). */
export function RatingInput({ id, value, onChange, invalid }: RatingInputProps) {
  return (
    <RadioGroup.Root
      id={id}
      aria-label="Your rating"
      aria-invalid={invalid}
      orientation="horizontal"
      value={value ? String(value) : ""}
      onValueChange={(v) => onChange(Number(v))}
      className="flex gap-1"
    >
      {LABELS.map((label, i) => (
        <RadioGroup.Item
          key={label}
          value={String(i + 1)}
          aria-label={`${i + 1} star${i ? "s" : ""}: ${label}`}
          className="rounded-sm p-1 focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
        >
          <Star
            aria-hidden="true"
            className={cn("size-7", i < value ? "fill-gold text-gold" : "text-border")}
          />
        </RadioGroup.Item>
      ))}
    </RadioGroup.Root>
  );
}
