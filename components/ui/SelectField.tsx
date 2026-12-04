"use client";

import { ChevronDown } from "lucide-react";
import { Select } from "radix-ui";

import { cn } from "@/lib/utils";

export type SelectFieldOption = { value: string; label: string };

type SelectFieldProps = {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  options: readonly SelectFieldOption[];
  "aria-label"?: string;
  invalid?: boolean;
  className?: string;
};

/** Form-style select (same look as Input) built on Radix Select. */
export function SelectField({
  id,
  value,
  onChange,
  options,
  invalid,
  className,
  ...aria
}: SelectFieldProps) {
  return (
    <Select.Root value={value} onValueChange={onChange}>
      <Select.Trigger
        id={id}
        aria-label={aria["aria-label"]}
        aria-invalid={invalid || undefined}
        className={cn(
          "inline-flex w-full items-center justify-between gap-2 border border-border bg-white/60 px-4 py-3 text-left text-sm hover:border-primary focus:border-primary focus:outline-none aria-invalid:border-danger data-[state=open]:border-primary",
          className,
        )}
      >
        <span className="truncate">
          <Select.Value />
        </span>
        <Select.Icon>
          <ChevronDown aria-hidden="true" className="size-4 shrink-0" />
        </Select.Icon>
      </Select.Trigger>
      <Select.Portal>
        <Select.Content
          position="popper"
          sideOffset={4}
          className="z-50 max-h-80 min-w-(--radix-select-trigger-width) border border-border bg-background py-1 shadow-sm"
        >
          <Select.Viewport>
            {options.map((option) => (
              <Select.Item
                key={option.value}
                value={option.value}
                className="cursor-pointer px-4 py-2 text-sm outline-none data-highlighted:bg-surface data-[state=checked]:text-primary"
              >
                <Select.ItemText>{option.label}</Select.ItemText>
              </Select.Item>
            ))}
          </Select.Viewport>
        </Select.Content>
      </Select.Portal>
    </Select.Root>
  );
}
