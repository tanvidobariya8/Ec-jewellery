"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { Button } from "@/components/ui/Button";
import { FormField, Input } from "@/components/ui/FormField";
import { SESSION_KEY } from "@/hooks/useSession";
import { requestLoginCode, verifyLoginCode } from "@/lib/api/account";
import { userMessage } from "@/lib/api/client";
import {
  type LoginCodeInput,
  loginCodeSchema,
  type LoginCodeValues,
} from "@/lib/validations/account";

/** Sign-in step 2: the 6-digit code from the email. */
export function LoginCodeStep({ email, onBack }: { email: string; onBack: () => void }) {
  const queryClient = useQueryClient();
  const [resending, setResending] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginCodeInput, unknown, LoginCodeValues>({
    resolver: zodResolver(loginCodeSchema),
    defaultValues: { code: "" },
  });

  const onSubmit = async ({ code }: LoginCodeValues) => {
    try {
      const user = await verifyLoginCode(email, code);
      queryClient.setQueryData(SESSION_KEY, user);
      await queryClient.invalidateQueries({ queryKey: ["account"] });
    } catch (error) {
      toast.error(userMessage(error, "Sign-in failed. Please try again."));
    }
  };

  const resend = async () => {
    setResending(true);
    try {
      await requestLoginCode(email);
      toast.success("A new code is on its way.");
    } catch (error) {
      toast.error(userMessage(error, "We couldn't send the code. Please try again."));
    } finally {
      setResending(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
      <p className="text-sm text-muted">
        We sent a 6-digit code to <strong className="text-foreground">{email}</strong>. It is valid
        for 10 minutes. Check your spam folder if you cannot find it.
      </p>
      <FormField id="code" label="Code" error={errors.code?.message}>
        <Input
          id="code"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={7}
          autoFocus
          className="text-center text-xl tracking-[0.5em]"
          aria-invalid={Boolean(errors.code)}
          aria-describedby={errors.code ? "code-error" : undefined}
          {...register("code")}
        />
      </FormField>
      <Button type="submit" loading={isSubmitting} className="w-full">
        Sign in
      </Button>
      <div className="flex justify-between gap-4 text-xs">
        <Button type="button" variant="link" size="sm" className="px-0" onClick={onBack}>
          Use another email
        </Button>
        <Button
          type="button"
          variant="link"
          size="sm"
          className="px-0"
          loading={resending}
          onClick={resend}
        >
          Send a new code
        </Button>
      </div>
    </form>
  );
}
