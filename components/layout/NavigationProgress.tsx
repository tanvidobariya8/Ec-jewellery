"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

import { cn } from "@/lib/utils";

/** How long the full bar stays before fading out, so even a fast page shows the bar finish. */
const FINISH_MS = 500;
/** Hide the bar anyway if a click never leads to a new page (e.g. a link that cancels itself). */
const MAX_MS = 15_000;

/** True when a click on this link will load another page of this site in the same tab. */
function isPageNavigation(event: MouseEvent): boolean {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
    return false;
  }
  const link = event.target instanceof Element ? event.target.closest("a") : null;
  if (!link?.href || link.hasAttribute("download")) return false;
  if (link.target && link.target !== "_self") return false;
  const next = new URL(link.href, window.location.href);
  if (next.origin !== window.location.origin) return false;
  // Same page (or only a #hash change): nothing to load.
  return next.pathname !== window.location.pathname || next.search !== window.location.search;
}

/**
 * Thin bar at the top of the window that starts the moment any internal link is clicked and
 * finishes when the new page is shown, so a slow page never looks like a click that did
 * nothing (and is not clicked again and again).
 */
type NavigationProgressProps = {
  /** Where the bar sits; defaults to the top edge of the window. */
  className?: string;
};

export function NavigationProgress({
  className = "fixed inset-x-0 top-0",
}: NavigationProgressProps) {
  const url = `${usePathname()}?${useSearchParams().toString()}`;
  const [state, setState] = useState<"idle" | "loading" | "done">("idle");
  const [shownUrl, setShownUrl] = useState(url);

  // The new page has rendered: fill the bar (state adjusted during render, no extra effect pass).
  if (url !== shownUrl) {
    setShownUrl(url);
    if (state === "loading") setState("done");
  }

  useEffect(() => {
    // Capture phase: next/link cancels the native click, so listen before it does.
    const onClick = (event: MouseEvent) => {
      if (isPageNavigation(event)) setState("loading");
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => {
      document.removeEventListener("click", onClick, { capture: true });
    };
  }, []);

  useEffect(() => {
    if (state === "idle") return;
    const timer = window.setTimeout(
      () => setState(state === "loading" ? "done" : "idle"),
      state === "loading" ? MAX_MS : FINISH_MS,
    );
    return () => window.clearTimeout(timer);
  }, [state]);

  if (state === "idle") return null;
  return (
    <div
      role="progressbar"
      aria-label="Loading page"
      aria-busy={state === "loading"}
      className={cn(
        "pointer-events-none z-[60] h-1 transition-opacity duration-300",
        className,
        state === "done" && "opacity-0 delay-150",
      )}
    >
      <div
        className={cn(
          "h-full origin-left shadow-[0_0_10px_var(--color-gold)]",
          state === "loading" ? "animate-nav-progress" : "scale-x-100",
        )}
      >
        {/* Metallic gold: dark → light → dark gradient with a light sweep moving along it. */}
        <div className="size-full animate-nav-shine bg-[linear-gradient(90deg,var(--color-gold-dark),var(--color-gold),var(--color-gold-light),var(--color-gold-shine),var(--color-gold-light),var(--color-gold),var(--color-gold-dark))] bg-[length:200%_100%]" />
      </div>
    </div>
  );
}
