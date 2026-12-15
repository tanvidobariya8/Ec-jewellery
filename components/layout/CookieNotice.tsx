"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";

import { Button } from "@/components/ui/Button";
import { COOKIE_NOTICE } from "@/lib/constants";

const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** True once dismissed; storage that throws (blocked) counts as not dismissed. */
function isDismissed() {
  try {
    return localStorage.getItem(COOKIE_NOTICE.storageKey) === "1";
  } catch {
    return false;
  }
}

function dismiss() {
  try {
    localStorage.setItem(COOKIE_NOTICE.storageKey, "1");
  } catch {
    // Storage blocked: the notice shows again on the next visit.
  }
  listeners.forEach((listener) => listener());
}

/** Bottom notice about essential cookies, shown until the visitor dismisses it. */
export function CookieNotice() {
  // Server render: hidden, so the notice never flashes for visitors who dismissed it.
  const dismissed = useSyncExternalStore(subscribe, isDismissed, () => true);
  if (dismissed) return null;

  return (
    <section
      aria-label="Cookie notice"
      className="no-print fixed inset-x-0 bottom-0 z-50 border-t border-border bg-background px-4 py-4 shadow-lg sm:px-6"
    >
      <div className="mx-auto flex max-w-5xl flex-col gap-3 pr-16 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
        <p className="text-sm text-foreground">
          {COOKIE_NOTICE.text}{" "}
          <Link
            href={COOKIE_NOTICE.href}
            className="text-primary underline underline-offset-4 hover:no-underline"
          >
            {COOKIE_NOTICE.linkLabel}
          </Link>
        </p>
        <Button size="sm" onClick={dismiss} className="self-start sm:self-auto">
          OK
        </Button>
      </div>
    </section>
  );
}
