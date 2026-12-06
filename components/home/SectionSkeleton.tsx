import { Container } from "@/components/ui/Container";

type SectionSkeletonProps = {
  /** Number of tiles in the placeholder row. */
  tiles?: number;
};

/** Placeholder for a home section that is still loading, so the page above it shows first. */
export function SectionSkeleton({ tiles = 4 }: SectionSkeletonProps) {
  return (
    <section aria-hidden="true" className="py-16">
      <Container>
        <div className="mx-auto mb-10 h-8 w-64 max-w-full animate-pulse bg-surface" />
        <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
          {Array.from({ length: tiles }, (_, i) => (
            <div key={i} className="aspect-square animate-pulse bg-surface" />
          ))}
        </div>
      </Container>
    </section>
  );
}
