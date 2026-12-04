"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";

import type { ShopCurrency } from "@/lib/api/shop";
import type { PayPalButtonsOptions } from "@/types/paypal";

const CLIENT_ID = process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID;
const SCRIPT_ID = "paypal-sdk";

/** Loads PayPal's JS SDK for a currency (reloading it when the currency changes). */
function loadSdk(currency: ShopCurrency): Promise<void> {
  const src = `https://www.paypal.com/sdk/js?client-id=${encodeURIComponent(
    CLIENT_ID ?? "",
  )}&currency=${currency}&intent=capture&components=buttons&enable-funding=card`;
  const existing = document.getElementById(SCRIPT_ID) as HTMLScriptElement | null;
  if (existing?.src === src && window.paypal) return Promise.resolve();
  existing?.remove();
  delete window.paypal;
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.id = SCRIPT_ID;
    script.src = src;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("PayPal could not be loaded"));
    document.head.appendChild(script);
  });
}

type PayPalButtonsProps = Omit<PayPalButtonsOptions, "style"> & {
  currency: ShopCurrency;
};

/**
 * PayPal Smart Buttons: PayPal account, or debit/credit card without an account. Card
 * details are entered in PayPal's own fields and never reach our servers.
 */
export function PayPalButtons({ currency, ...handlers }: PayPalButtonsProps) {
  const container = useRef<HTMLDivElement>(null);
  const handlersRef = useRef(handlers);
  // Latest handlers for PayPal's callbacks, without re-rendering the buttons.
  useLayoutEffect(() => {
    handlersRef.current = handlers;
  });
  // Result per currency: switching currency shows "loading" until the new SDK renders.
  const [result, setResult] = useState<{ currency: ShopCurrency; ok: boolean } | null>(null);
  const state = result?.currency !== currency ? "loading" : result.ok ? "ready" : "error";

  useEffect(() => {
    if (!CLIENT_ID) return;
    let cancelled = false;
    let close: (() => Promise<void>) | undefined;
    loadSdk(currency)
      .then(async () => {
        if (cancelled || !container.current || !window.paypal) return;
        container.current.innerHTML = "";
        const buttons = window.paypal.Buttons({
          style: { layout: "vertical", shape: "rect", color: "gold", label: "pay", height: 48 },
          createOrder: () => handlersRef.current.createOrder(),
          onApprove: (data) => handlersRef.current.onApprove(data),
          onCancel: () => handlersRef.current.onCancel?.(),
          onError: (error) => handlersRef.current.onError?.(error),
        });
        close = buttons.close;
        await buttons.render(container.current);
        if (!cancelled) setResult({ currency, ok: true });
      })
      .catch(() => {
        if (!cancelled) setResult({ currency, ok: false });
      });
    return () => {
      cancelled = true;
      void close?.().catch(() => undefined);
    };
  }, [currency]);

  if (!CLIENT_ID) {
    return (
      <p className="border border-border p-4 text-sm text-muted">
        Online payment is being set up. Please message us on WhatsApp to place your order.
      </p>
    );
  }
  return (
    <div>
      {state === "loading" && <div className="h-28 animate-pulse bg-surface" aria-busy="true" />}
      {state === "error" && (
        <p role="alert" className="text-sm text-danger">
          PayPal could not be loaded. Please disable ad blockers or try again later.
        </p>
      )}
      <div ref={container} />
    </div>
  );
}
