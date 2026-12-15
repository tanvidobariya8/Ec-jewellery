import type { Metadata } from "next";
import { Suspense } from "react";

import { AccountOrderDetail } from "@/components/account/AccountOrderDetail";
import { Container } from "@/components/ui/Container";

export const metadata: Metadata = {
  title: "Order details",
  robots: { index: false },
};

async function Detail({ params }: Pick<PageProps<"/account/orders/[number]">, "params">) {
  const { number } = await params;
  return <AccountOrderDetail number={number} />;
}

export default function AccountOrderPage({ params }: PageProps<"/account/orders/[number]">) {
  return (
    <Container className="max-w-3xl py-16 sm:py-24">
      <Suspense>
        <Detail params={params} />
      </Suspense>
    </Container>
  );
}
