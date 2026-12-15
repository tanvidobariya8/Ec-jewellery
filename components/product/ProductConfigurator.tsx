"use client";

import { useQueryStates } from "nuqs";

import {
  ConfiguratorPanel,
  type ProductConfiguratorProduct,
} from "@/components/product/ConfiguratorPanel";
import { productSearchParams } from "@/lib/search-params/product";

type ProductConfiguratorProps = {
  product: ProductConfiguratorProduct;
};

/** Product page configurator: selections live in the URL (shareable, back-button safe). */
export function ProductConfigurator({ product }: ProductConfiguratorProps) {
  const [selection, setSelection] = useQueryStates(productSearchParams, {
    history: "replace",
    scroll: false,
  });
  return (
    <ConfiguratorPanel
      product={product}
      selection={selection}
      setSelection={(change) => void setSelection(change)}
    />
  );
}
