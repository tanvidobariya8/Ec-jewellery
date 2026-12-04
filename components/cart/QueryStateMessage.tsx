"use client";

import { Button } from "@/components/ui/Button";
import { userMessage } from "@/lib/api/client";

/** Loading placeholder, or an error with a retry button, for shop pages. */
export function QueryStateMessage({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  if (!error) {
    return (
      <div className="space-y-4 py-10" aria-busy="true" aria-live="polite">
        <span className="sr-only">Loading…</span>
        <div className="h-8 w-48 animate-pulse bg-surface" />
        <div className="h-28 animate-pulse bg-surface" />
        <div className="h-28 animate-pulse bg-surface" />
      </div>
    );
  }
  return (
    <div role="alert" className="py-16 text-center">
      <p className="text-sm text-muted">
        {userMessage(error, "Something went wrong loading your bag.")}
      </p>
      <Button variant="outline" className="mt-6" onClick={onRetry}>
        Try again
      </Button>
    </div>
  );
}
