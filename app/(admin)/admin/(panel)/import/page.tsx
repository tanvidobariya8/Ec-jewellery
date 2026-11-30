import type { Metadata } from "next";

import { ProductImporter } from "@/components/admin/ProductImporter";

export const metadata: Metadata = { title: "Import products" };

export default function AdminImportPage() {
  return <ProductImporter />;
}
