"use client";

import useEmblaCarousel from "embla-carousel-react";

import { HeroBanner } from "@/components/home/HeroBanner";
import type { HeroBannerContent } from "@/types/content";

/** Home hero: one banner as-is, several as a swipeable slider. */
export function HeroSlider({ slides }: { slides: HeroBannerContent[] }) {
  const [emblaRef] = useEmblaCarousel({ loop: true });

  if (slides.length === 1) return <HeroBanner banner={slides[0]} />;

  return (
    <div aria-roledescription="carousel" aria-label="Featured collections" className="relative">
      <div ref={emblaRef} className="overflow-hidden">
        <div className="flex">
          {slides.map((slide, index) => (
            <div
              key={`${slide.heading}-${index}`}
              role="group"
              aria-roledescription="slide"
              aria-label={`${index + 1} of ${slides.length}`}
              className="min-w-0 shrink-0 grow-0 basis-full"
            >
              <HeroBanner banner={slide} first={index === 0} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
