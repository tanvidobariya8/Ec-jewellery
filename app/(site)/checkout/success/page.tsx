import type { Metadata } from "next";

import { OrderConfirmation } from "@/components/checkout/OrderConfirmation";
import { Container } from "@/components/ui/Container";

export const metadata: Metadata = {
  title: "Thank you",
  robots: { index: false },
};

export default function CheckoutSuccessPage() {
  return (
    <Container>
      <OrderConfirmation />
    </Container>
  );
}
