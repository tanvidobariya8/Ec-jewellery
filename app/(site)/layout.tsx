import { Suspense } from "react";

import { BagDrawer } from "@/components/cart/BagDrawer";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { CookieNotice } from "@/components/layout/CookieNotice";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { WhatsAppButton } from "@/components/layout/WhatsAppButton";

/** Storefront shell: every customer-facing page. (The admin panel is a separate app in `../admin`.) */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-background focus:px-4 focus:py-2"
      >
        Skip to content
      </a>
      <AnnouncementBar />
      <Header />
      <main id="main" className="flex-1">
        {children}
      </main>
      <Footer />
      <WhatsAppButton />
      <CookieNotice />
      {/* Reads the URL (closes on navigation), so it sits in its own Suspense boundary. */}
      <Suspense fallback={null}>
        <BagDrawer />
      </Suspense>
    </>
  );
}
