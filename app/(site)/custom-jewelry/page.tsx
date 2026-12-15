import type { Metadata } from "next";
import { Suspense } from "react";

import { PortfolioGallery } from "@/components/content/PortfolioGallery";
import { CustomInquiryForm } from "@/components/forms/CustomInquiryForm";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getPortfolio } from "@/lib/api/content";
import { CUSTOM_JEWELLERY, whatsappLink } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Custom Jewellery",
  description:
    "Turn your sketches or reference photos into handcrafted fine jewellery with a free CAD consultation.",
};

/** Hidden when there is no portfolio yet or the API is down. */
async function Portfolio() {
  return <PortfolioGallery items={await getPortfolio().catch(() => [])} />;
}

export default function CustomJewelryPage() {
  return (
    <Container className="py-16 sm:py-24">
      <SectionHeading
        as="h1"
        eyebrow="Bespoke"
        title="Your Dream Ring, Custom Made."
        description="Share your idea, sketch or reference photos. We design it in CAD for free, and craft it only once you approve."
      />

      <ol className="mx-auto mb-16 grid max-w-5xl gap-8 sm:grid-cols-3">
        {CUSTOM_JEWELLERY.steps.map((step, index) => (
          <li key={step.title} className="text-center">
            <p className="font-serif text-3xl text-gold-dark">{index + 1}</p>
            <h2 className="mt-2 text-xs tracking-label uppercase">{step.title}</h2>
            <p className="mt-2 text-sm text-muted">{step.body}</p>
          </li>
        ))}
      </ol>

      <Suspense>
        <Portfolio />
      </Suspense>

      <section aria-labelledby="request-heading" className="mx-auto max-w-2xl">
        <h2 id="request-heading" className="mb-8 text-center text-2xl sm:text-3xl">
          Request your design
        </h2>
        <CustomInquiryForm />
        <p className="mt-8 text-center text-sm text-muted">
          Prefer to chat?{" "}
          <a
            href={whatsappLink("Hello, I would like a custom jewellery design.")}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary underline underline-offset-4"
          >
            Send your idea on WhatsApp
          </a>
        </p>
      </section>
    </Container>
  );
}
