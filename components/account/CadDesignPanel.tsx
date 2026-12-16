"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";

import { CadChangesForm } from "@/components/account/CadChangesForm";
import { CadFiles } from "@/components/account/CadFiles";
import { Button } from "@/components/ui/Button";
import { useGuardedMutation } from "@/hooks/useGuardedMutation";
import { type AccountOrderItem, approveCad, type OrderStatus } from "@/lib/api/account";
import { userMessage } from "@/lib/api/client";
import { formatDate } from "@/lib/utils";

const STATUS = {
  PENDING: "Waiting for your approval",
  APPROVED: "Approved — we are crafting your piece",
  CHANGES_REQUESTED: "Changes requested — our designers are updating it",
} as const;

type CadDesignPanelProps = {
  orderNumber: string;
  orderStatus: OrderStatus;
  item: AccountOrderItem;
};

/** The newest CAD design of one item: view it, approve it or ask for changes. */
export function CadDesignPanel({ orderNumber, orderStatus, item }: CadDesignPanelProps) {
  const queryClient = useQueryClient();
  const [changing, setChanging] = useState(false);
  const refresh = () =>
    queryClient.invalidateQueries({ queryKey: ["account", "order", orderNumber] });
  const approve = useGuardedMutation({
    mutationFn: (cadId: string) => approveCad(orderNumber, cadId),
    onSuccess: () => {
      toast.success("Thank you! Your design is approved and goes into production.");
      void refresh();
    },
    onError: (error) => toast.error(userMessage(error, "We couldn't approve the design.")),
  });

  const latest = item.cad.at(-1);
  if (!latest) return null;
  const earlier = item.cad.slice(0, -1).reverse();
  const canAnswer = latest.status === "PENDING" && orderStatus === "CAD_PENDING";

  return (
    <div className="mt-4 border border-border p-4 sm:p-5">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-xs tracking-label uppercase">Your design · version {latest.version}</p>
        <p className="text-xs text-gold-dark">{STATUS[latest.status]}</p>
      </div>
      <CadFiles files={latest.files} version={latest.version} />
      <p className="mt-3 text-xs text-muted">
        Sent on {formatDate(latest.createdAt)}. Tap a file to see it full size.
      </p>
      {latest.customerComment && (
        <p className="mt-3 text-sm whitespace-pre-line">
          <span className="text-muted">Your request: </span>
          {latest.customerComment}
        </p>
      )}

      {canAnswer && !changing && (
        <div className="mt-5 flex flex-wrap gap-3">
          <Button
            size="sm"
            aria-busy={approve.isPending}
            disabled={approve.isPending}
            onClick={() => approve.mutate(latest.id)}
          >
            {approve.isPending ? "Approving…" : "Approve design"}
          </Button>
          <Button variant="outline" size="sm" onClick={() => setChanging(true)}>
            Request changes
          </Button>
        </div>
      )}
      {canAnswer && changing && (
        <CadChangesForm
          orderNumber={orderNumber}
          cadId={latest.id}
          onCancel={() => setChanging(false)}
          onDone={() => {
            setChanging(false);
            void refresh();
          }}
        />
      )}

      {earlier.length > 0 && (
        <details className="mt-5 text-sm">
          <summary className="cursor-pointer text-xs tracking-label text-muted uppercase">
            Earlier versions ({earlier.length})
          </summary>
          <ul className="mt-4 space-y-5">
            {earlier.map((design) => (
              <li key={design.id} className="space-y-2">
                <p className="text-xs text-muted">
                  Version {design.version} · {formatDate(design.createdAt)}
                  {design.customerComment && ` · You asked: “${design.customerComment}”`}
                </p>
                <CadFiles files={design.files} version={design.version} />
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}
