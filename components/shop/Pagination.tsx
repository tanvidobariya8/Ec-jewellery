import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { createSerializer } from "nuqs/server";

import { shopSearchParams, type ShopFilters } from "@/lib/search-params/shop";
import { cn } from "@/lib/utils";

const serialize = createSerializer(shopSearchParams);

/**
 * Page numbers to show: first, last, and one either side of the current page, with
 * `null` marking a gap (…). Keeps the bar short however many pages there are,
 * e.g. 1 … 41 42 43 … 90.
 */
function pageItems(page: number, totalPages: number): (number | null)[] {
  const shown = new Set([1, totalPages, page - 1, page, page + 1]);
  // Near either end, show enough neighbours that a gap never hides a single page.
  if (page <= 3) [2, 3, 4].forEach((n) => shown.add(n));
  if (page >= totalPages - 2)
    [totalPages - 3, totalPages - 2, totalPages - 1].forEach((n) => shown.add(n));
  const pages = [...shown].filter((n) => n >= 1 && n <= totalPages).sort((a, b) => a - b);

  const items: (number | null)[] = [];
  pages.forEach((n, i) => {
    const prev = pages[i - 1];
    if (prev !== undefined && n - prev === 2) items.push(prev + 1);
    else if (prev !== undefined && n - prev > 2) items.push(null);
    items.push(n);
  });
  return items;
}

type PaginationProps = {
  basePath: string;
  filters: ShopFilters;
  page: number;
  totalPages: number;
};

export function Pagination({ basePath, filters, page, totalPages }: PaginationProps) {
  if (totalPages <= 1) return null;

  const href = (target: number) => serialize(basePath, { ...filters, page: target });
  const linkClass =
    "inline-flex size-10 items-center justify-center border border-border text-xs transition-colors hover:border-primary hover:text-primary";

  return (
    <nav
      aria-label="Pagination"
      className="mt-14 flex flex-wrap items-center justify-center gap-1.5 sm:gap-2"
    >
      {page > 1 && (
        <Link href={href(page - 1)} className={linkClass} aria-label="Previous page">
          <ChevronLeft aria-hidden="true" className="size-4" />
        </Link>
      )}
      {pageItems(page, totalPages).map((target, i) =>
        target === null ? (
          <span
            key={`gap-${i}`}
            aria-hidden="true"
            className="inline-flex size-10 items-center justify-center text-xs text-muted"
          >
            …
          </span>
        ) : (
          <Link
            key={target}
            href={href(target)}
            aria-current={target === page ? "page" : undefined}
            className={cn(
              linkClass,
              target === page && "border-primary bg-primary text-primary-foreground",
            )}
          >
            {target}
          </Link>
        ),
      )}
      {page < totalPages && (
        <Link href={href(page + 1)} className={linkClass} aria-label="Next page">
          <ChevronRight aria-hidden="true" className="size-4" />
        </Link>
      )}
    </nav>
  );
}
