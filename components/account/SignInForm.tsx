"use client";

import { useState } from "react";

import { LoginCodeStep } from "@/components/account/LoginCodeStep";
import { LoginEmailStep } from "@/components/account/LoginEmailStep";

/** Passwordless sign-in: email → 6-digit code from the email → signed in. */
export function SignInForm() {
  const [email, setEmail] = useState<string | null>(null);

  if (!email) return <LoginEmailStep onSent={setEmail} />;
  return <LoginCodeStep email={email} onBack={() => setEmail(null)} />;
}
