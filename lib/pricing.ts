import type { PricingContext } from "@/lib/api/shop";
import type { CurrencyCode } from "@/types/catalog";

/**
 * Display price from a BE base price (INR, before tax), mirroring the BE: × taxes, rounded
 * up to a whole rupee, × exchange rate, rounded to whole units. The cart and checkout
 * always use the BE's own figures; this is only for product pages and cards.
 */
export function displayPrice(
  baseInr: number,
  context: PricingContext,
  currency: CurrencyCode,
): number | null {
  const rate =
    currency === "INR" ? 1 : context.currencies.find((c) => c.code === currency)?.rateFromInr;
  if (!rate) return null;
  const withTaxesInr = Math.ceil(baseInr * context.taxMultiplier);
  return Math.round(withTaxesInr * rate);
}

/** Minor units (cents) → whole units for `formatPrice`. */
export const fromMinor = (minor: number) => minor / 100;

const COUNTRY_NAMES = new Intl.DisplayNames(["en"], { type: "region" });
export const countryName = (code: string) => COUNTRY_NAMES.of(code) ?? code;
