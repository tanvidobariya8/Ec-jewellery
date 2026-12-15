"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { Button } from "@/components/ui/Button";
import { FormField, Input } from "@/components/ui/FormField";
import { requestLoginCode } from "@/lib/api/account";
import { userMessage } from "@/lib/api/client";
import { type LoginEmailValues, loginEmailSchema } from "@/lib/validations/account";

/** Sign-in step 1: the customer's email, to which a code is sent. */
export function LoginEmailStep({ onSent }: { onSent: (email: string) => void }) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginEmailValues>({
    resolver: zodResolver(loginEmailSchema),
    defaultValues: { email: "" },
  });

  const onSubmit = async ({ email }: LoginEmailValues) => {
    try {
      await requestLoginCode(email);
      onSent(email);
    } catch (error) {
      toast.error(userMessage(error, "We couldn't send the code. Please try again."));
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
      <p className="text-sm text-muted">
        Enter the email you used for your order. We will send you a 6-digit code, so there is no
        password to remember.
      </p>
      <FormField id="email" label="Email" error={errors.email?.message}>
        <Input
          id="email"
          type="email"
          autoComplete="email"
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? "email-error" : undefined}
          {...register("email")}
        />
      </FormField>
      <Button type="submit" loading={isSubmitting} className="w-full">
        Email me a code
      </Button>
    </form>
  );
}
