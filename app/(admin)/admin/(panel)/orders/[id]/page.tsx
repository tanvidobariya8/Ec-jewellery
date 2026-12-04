import type { Metadata } from "next";
import { Suspense } from "react";

import { OrderDetail } from "@/components/admin/OrderDetail";

export const metadata: Metadata = { title: "Order" };

async function Detail({ params }: Pick<PageProps<"/admin/orders/[id]">, "params">) {
  const { id } = await params;
  return <OrderDetail orderId={id} />;
}

export default function AdminOrderPage({ params }: PageProps<"/admin/orders/[id]">) {
  return (
    <Suspense>
      <Detail params={params} />
    </Suspense>
  );
}
