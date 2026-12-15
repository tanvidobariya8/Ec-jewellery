"use client";

import { MessageCircle } from "lucide-react";
import Link from "next/link";
import { useId, useRef, useState } from "react";

import { AddToBag } from "@/components/product/AddToBag";
import { MetalPicker } from "@/components/product/MetalPicker";
import { StonePicker } from "@/components/product/StonePicker";
import { FilterSelect } from "@/components/shop/FilterSelect";
import { Price } from "@/components/shop/Price";
import { Button } from "@/components/ui/Button";
import type { ProductDetail, StoneOption } from "@/lib/api/schemas";
import { PRICE_NOTES, RING_SIZES, STONE_LABELS, whatsappLink } from "@/lib/constants";
import { useShopSettings } from "@/hooks/useShopSettings";
import { countryName } from "@/lib/pricing";

export type ProductConfiguratorProduct = Pick<
  ProductDetail,
  "id" | "name" | "metals" | "stoneOptions" | "hasRingSize" | "prices"
>;

const SIZE_OPTIONS = RING_SIZES.map((size) => ({ value: String(size), label: `US ${size}` }));

const stoneLabel = (option: StoneOption) =>
  option.isCenter
    ? `${STONE_LABELS[option.stoneType.code]} · ${option.carat} ct`
    : `${STONE_LABELS[option.stoneType.code]} · ${option.stoneCount} × ${option.carat} ct`;

export type ConfiguratorSelection = {
  metal: string | null;
  stone: string | null;
  size: number | null;
};

type ConfiguratorPanelProps = {
  product: ProductConfiguratorProduct;
  selection: ConfiguratorSelection;
  setSelection: (change: Partial<ConfiguratorSelection>) => void;
  /** Called after the configuration is added to the bag (e.g. to close a dialog). */
  onAdded?: () => void;
};

/**
 * Price, metal (family tabs + karat swatches), stone (type tabs + carat sizes) and ring size.
 * The caller owns the selection (URL on the product page, local state in quick add); the
 * price is looked up in the BE price table (`product.prices`).
 */
export function ConfiguratorPanel({
  product,
  selection,
  setSelection,
  onAdded,
}: ConfiguratorPanelProps) {
  const defaultStone =
    product.stoneOptions.find((option) => option.isDefault) ?? product.stoneOptions[0];
  const metal = product.metals.find((m) => m.code === selection.metal) ?? product.metals[0] ?? null;
  const stone =
    product.stoneOptions.find((option) => option.id === selection.stone) ?? defaultStone ?? null;
  const size = product.hasRingSize ? selection.size : null;

  const summary = [
    metal?.name,
    stone && stoneLabel(stone),
    size !== null && `ring size US ${size}`,
  ].filter(Boolean);

  // Prices come from the BE per metal × centre stone; side stones are always included.
  const centreId = stone?.isCenter ? stone.id : null;
  const entry = product.prices.find((p) => p.metal === metal?.code && p.stone === centreId) ?? null;
  const price = entry?.priceInr ?? null;
  const { country } = useShopSettings();

  // Ring size is required: the error shows under the field (not as a toast) until one is picked.
  const sizeRef = useRef<HTMLDivElement>(null);
  const sizeErrorId = useId();
  const [sizeMissing, setSizeMissing] = useState(false);
  const showSizeError = sizeMissing && size === null;
  const onMissingRingSize = () => {
    setSizeMissing(true);
    sizeRef.current?.scrollIntoView({ block: "center", behavior: "smooth" });
    sizeRef.current?.querySelector("button")?.focus({ preventScroll: true });
  };

  const enquiry = `Hello, I'm interested in the ${product.name}${
    summary.length ? ` (${summary.join(", ")})` : ""
  }${price !== null ? ". Could you help me order it?" : ". Could you share the price?"}`;

  return (
    <div className="space-y-7">
      <div aria-live="polite">
        {price !== null ? (
          <>
            <p className="text-2xl font-medium text-primary">
              <Price
                baseInr={price}
                compareAtInr={entry?.compareAtInr}
                compareClassName="text-base"
              />
            </p>
            <p className="mt-1 text-xs text-muted">
              {PRICE_NOTES.product} Delivery to {countryName(country)}: import duties and taxes may
              be charged on delivery.
            </p>
          </>
        ) : (
          <>
            <p className="font-serif text-2xl text-primary">Price on request</p>
            <p className="mt-1 text-xs text-muted">Message us for a quote on this design.</p>
          </>
        )}
      </div>

      {metal && (
        <MetalPicker
          metals={product.metals}
          selected={metal}
          onChange={(code) => setSelection({ metal: code })}
        />
      )}

      {stone && (
        <StonePicker
          options={product.stoneOptions}
          selected={stone}
          onChange={(id) => setSelection({ stone: id })}
        />
      )}

      {product.hasRingSize && (
        <div ref={sizeRef}>
          <div className="mb-3 flex items-center justify-between gap-4">
            <p className="text-sm font-medium">Select Ring Size (US):</p>
            <Link
              href="/ring-size"
              className="text-xs font-medium tracking-wide text-primary uppercase underline underline-offset-4"
            >
              Find ring size
            </Link>
          </div>
          <FilterSelect
            label="Size"
            value={size !== null ? String(size) : null}
            options={SIZE_OPTIONS}
            allLabel="Select"
            invalid={showSizeError}
            describedBy={showSizeError ? sizeErrorId : undefined}
            onChange={(value) => setSelection({ size: value ? Number(value) : null })}
          />
          {showSizeError && (
            <p id={sizeErrorId} role="alert" className="mt-2 text-xs text-danger">
              Please select your ring size.
            </p>
          )}
        </div>
      )}

      {price !== null && metal && (
        <AddToBag
          needsRingSize={product.hasRingSize}
          onAdded={onAdded}
          onMissingRingSize={onMissingRingSize}
          input={{
            productId: product.id,
            metal: metal.code,
            stoneId: centreId,
            ringSize: size,
          }}
        />
      )}

      <Button asChild size="lg" variant={price !== null ? "outline" : "primary"} className="w-full">
        <a href={whatsappLink(enquiry)} target="_blank" rel="noopener noreferrer">
          <MessageCircle aria-hidden="true" className="size-4" />
          {price !== null ? "Questions? Ask on WhatsApp" : "Ask for a quote on WhatsApp"}
        </a>
      </Button>
    </div>
  );
}
