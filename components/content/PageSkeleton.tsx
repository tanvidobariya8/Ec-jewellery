import { Container } from "@/components/ui/Container";

/** Generic storefront loading screen: shown at once on navigation while the page loads. */
export function PageSkeleton() {
  return (
    <div aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading…</span>
      <div className="border-b border-border bg-surface/40 pt-14 pb-8">
        <Container className="flex flex-col items-center gap-4">
          <div className="h-3 w-24 animate-pulse bg-surface" />
          <div className="h-9 w-72 max-w-full animate-pulse bg-surface" />
        </Container>
      </div>
      <Container className="space-y-4 py-16">
        <div className="h-4 w-full animate-pulse bg-surface" />
        <div className="h-4 w-5/6 animate-pulse bg-surface" />
        <div className="h-4 w-2/3 animate-pulse bg-surface" />
        <div className="mt-10 grid gap-6 sm:grid-cols-3">
          {Array.from({ length: 3 }, (_, i) => (
            <div key={i} className="aspect-[4/3] animate-pulse bg-surface" />
          ))}
        </div>
      </Container>
    </div>
  );
}
