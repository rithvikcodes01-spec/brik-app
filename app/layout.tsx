import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AppShell } from "@/components/AppShell";
import { BountyProvider } from "@/components/BountyProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: "Brik — Fixed-fee micro-bounties for Architecture & MEP",
  description:
    "Flat-price, instant-claim micro-bounties for architects, 3D modelers, and MEP/AEC specialists with a simulated escrow flow.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <BountyProvider>
          <AppShell>{children}</AppShell>
        </BountyProvider>
      </body>
    </html>
  );
}
