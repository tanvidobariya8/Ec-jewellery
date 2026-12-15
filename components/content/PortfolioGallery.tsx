import Image from "next/image";
import Link from "next/link";

import { SectionHeading } from "@/components/ui/SectionHeading";
import type { PortfolioItem } from "@/lib/api/schemas";
import { isOptimizedImage } from "@/lib/images";
import { cn } from "@/lib/utils";

/** Past custom work: customer sketch → CAD → finished piece (Admin → Portfolio). */
export function PortfolioGallery({ items }: { items: PortfolioItem[] }) {
  if (!items.length) return null;
  return (
    <section aria-label="Our custom work" className="mb-20">
      <SectionHeading
        title="From Idea to Ring"
        eyebrow="Our custom work"
        description="A few pieces we designed and made from our customers' sketches and photos."
      />
      <ul className="grid gap-10 md:grid-cols-2">
        {items.map((item) => {
          const steps = [
            { label: "Inspiration", src: item.sketchUrl },
            { label: "CAD design", src: item.cadUrl },
            { label: "Finished", src: item.finalUrl },
          ].flatMap((s) => (s.src ? [{ label: s.label, src: s.src }] : []));
          return (
            <li key={item.id}>
              <div className={cn("grid gap-1", steps.length === 2 ? "grid-cols-2" : "grid-cols-3")}>
                {steps.map((step) => (
                  <figure
                    key={step.label}
                    className={cn(
                      "relative aspect-square overflow-hidden bg-surface",
                      steps.length === 1 && "col-span-3 aspect-video",
                    )}
                  >
                    <Image
                      src={step.src}
                      alt={`${item.title}: ${step.label.toLowerCase()}`}
                      fill
                      sizes="(min-width: 768px) 17vw, 33vw"
                      unoptimized={!isOptimizedImage(step.src)}
                      className="object-cover"
                    />
                    <figcaption className="absolute inset-x-0 bottom-0 bg-primary/80 py-1 text-center text-[10px] tracking-label text-primary-foreground uppercase">
                      {step.label}
                    </figcaption>
                  </figure>
                ))}
              </div>
              <h3 className="mt-4 font-serif text-xl">{item.title}</h3>
              {item.description && <p className="mt-1 text-sm text-muted">{item.description}</p>}
              {item.product && (
                <Link
                  href={`/product/${item.product.slug}`}
                  className="mt-2 inline-block text-sm text-primary underline underline-offset-4"
                >
                  See {item.product.name}
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
