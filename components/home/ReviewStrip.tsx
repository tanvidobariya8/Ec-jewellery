import Link from "next/link";

import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Stars } from "@/components/ui/Stars";
import type { PublicReview } from "@/lib/api/schemas";

type ReviewStripProps = {
  reviews: PublicReview[];
};

/** Newest approved customer reviews (Admin → Reviews). Hidden until there are some. */
export function ReviewStrip({ reviews }: ReviewStripProps) {
  if (!reviews.length) return null;
  return (
    <section className="bg-section py-16">
      <Container>
        <SectionHeading eyebrow="Reviews" title="Loved around the world" />
        <ul className="grid gap-6 md:grid-cols-3">
          {reviews.slice(0, 3).map((review) => (
            <li key={review.id}>
              <figure className="flex h-full flex-col border border-border bg-background p-8">
                <Stars rating={review.rating} />
                <blockquote className="mt-5 line-clamp-6 flex-1 font-serif text-lg leading-relaxed text-foreground">
                  “{review.body}”
                </blockquote>
                <figcaption className="mt-6 text-xs tracking-label text-muted uppercase">
                  {review.author}
                  <Link
                    href={`/product/${review.product.slug}`}
                    className="mt-1 block text-gold-dark hover:underline"
                  >
                    {review.product.name}
                  </Link>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
