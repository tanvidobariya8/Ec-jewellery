import { BadgeCheck } from "lucide-react";
import Image from "next/image";

import { Stars } from "@/components/ui/Stars";
import type { ProductDetail } from "@/lib/api/schemas";
import { formatDate } from "@/lib/utils";

type ProductReviewsProps = Pick<ProductDetail, "name" | "rating" | "reviews">;

/** Approved customer reviews with photos. Hidden while a product has none. */
export function ProductReviews({ name, rating, reviews }: ProductReviewsProps) {
  if (!reviews.length || rating.average === null) return null;
  return (
    <section aria-labelledby="reviews-heading" className="mt-16 border-t border-border pt-12">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <h2 id="reviews-heading" className="text-2xl sm:text-3xl">
          Customer reviews
        </h2>
        <div className="flex items-center gap-3 text-sm">
          <Stars rating={Math.round(rating.average)} />
          <span>
            {rating.average.toFixed(1)} out of 5 · {rating.count}{" "}
            {rating.count === 1 ? "review" : "reviews"}
          </span>
        </div>
      </div>
      <ul className="grid gap-8 md:grid-cols-2">
        {reviews.map((review) => (
          <li key={review.id} className="border border-border p-6">
            <Stars rating={review.rating} />
            {review.title && <h3 className="mt-3 font-serif text-lg">{review.title}</h3>}
            <p className="mt-2 text-sm leading-relaxed whitespace-pre-line text-muted">
              {review.body}
            </p>
            {review.photos.length > 0 && (
              <ul className="mt-4 flex flex-wrap gap-2">
                {review.photos.map((url, i) => (
                  <li key={url}>
                    <a href={url} target="_blank" rel="noopener noreferrer" className="block">
                      <span className="relative block size-20 overflow-hidden bg-surface">
                        <Image
                          src={url}
                          alt={`Customer photo ${i + 1} of ${name}`}
                          fill
                          sizes="80px"
                          className="object-cover"
                        />
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
              <span className="text-foreground">{review.author}</span>
              {review.verified && (
                <span className="inline-flex items-center gap-1 text-gold-dark">
                  <BadgeCheck aria-hidden="true" className="size-3.5" /> Verified purchase
                </span>
              )}
              <span>{formatDate(review.createdAt)}</span>
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
