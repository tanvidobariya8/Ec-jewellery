import type { Metadata } from "next";

import { AccountView } from "@/components/account/AccountView";
import { Container } from "@/components/ui/Container";

export const metadata: Metadata = {
  title: "My Account",
  robots: { index: false },
};

export default function AccountPage() {
  return (
    <Container className="max-w-3xl py-16 sm:py-24">
      <AccountView />
    </Container>
  );
}
