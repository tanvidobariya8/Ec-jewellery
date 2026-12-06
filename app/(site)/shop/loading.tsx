import { ProductListingSkeleton } from "@/components/shop/ProductListingSkeleton";
import { Container } from "@/components/ui/Container";

/** /shop and /shop/[category] while the product list loads. */
export default function ShopLoading() {
  return (
    <Container className="pt-5 pb-10">
      <ProductListingSkeleton withTitle />
    </Container>
  );
}
