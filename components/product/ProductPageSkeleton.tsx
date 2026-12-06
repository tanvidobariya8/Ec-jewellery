import { Container } from "@/components/ui/Container";

/** Loading screen for a product page: gallery + title / price / options placeholders. */
export function ProductPageSkeleton() {
  return (
    <Container className="py-10 lg:py-14" aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading…</span>
      <div className="mb-8 h-3 w-40 animate-pulse bg-surface" />
      <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
        <div className="space-y-3">
          <div className="aspect-square animate-pulse bg-surface" />
          <div className="grid grid-cols-4 gap-3">
            {Array.from({ length: 4 }, (_, i) => (
              <div key={i} className="aspect-square animate-pulse bg-surface" />
            ))}
          </div>
        </div>
        <div className="space-y-5">
          <div className="h-3 w-24 animate-pulse bg-surface" />
          <div className="h-9 w-3/4 animate-pulse bg-surface" />
          <div className="h-7 w-32 animate-pulse bg-surface" />
          <div className="h-80 animate-pulse bg-surface/60" />
        </div>
      </div>
    </Container>
  );
}
