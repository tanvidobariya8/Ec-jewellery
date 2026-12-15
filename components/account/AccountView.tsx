"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";

import { OrderList } from "@/components/account/OrderList";
import { SignInForm } from "@/components/account/SignInForm";
import { QueryState } from "@/components/ui/QueryState";
import { Button } from "@/components/ui/Button";
import { SESSION_KEY, useSession } from "@/hooks/useSession";
import { signOut } from "@/lib/api/account";
import { userMessage } from "@/lib/api/client";

/** /account: sign-in form when signed out, otherwise the customer's orders. */
export function AccountView() {
  const session = useSession();
  const queryClient = useQueryClient();
  const [signingOut, setSigningOut] = useState(false);

  if (session.signedOut) {
    return (
      <div className="mx-auto max-w-sm">
        <h1 className="mb-6 text-3xl sm:text-4xl">Sign in</h1>
        <SignInForm />
      </div>
    );
  }
  if (!session.data) {
    return (
      <QueryState isPending={session.isPending} error={session.error} onRetry={session.refetch} />
    );
  }

  const onSignOut = async () => {
    setSigningOut(true);
    try {
      await signOut();
      queryClient.removeQueries({ queryKey: ["account"] });
      await queryClient.invalidateQueries({ queryKey: SESSION_KEY });
    } catch (error) {
      toast.error(userMessage(error, "Sign-out failed. Please try again."));
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <div>
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4 border-b border-border pb-6">
        <div>
          <h1 className="text-3xl sm:text-4xl">My orders</h1>
          <p className="mt-2 text-sm text-muted">Signed in as {session.data.email}</p>
        </div>
        <Button variant="outline" size="sm" loading={signingOut} onClick={onSignOut}>
          Sign out
        </Button>
      </div>
      <OrderList />
    </div>
  );
}
