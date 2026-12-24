import React, { Suspense } from "react";
import ExchangeHub from "@/components/ExchangeHub";

export const metadata = {
  title: "Exchange Hub — Peer-to-Peer Swaps",
  description:
    "Trade and swap items directly with verified neighbors on Rent App, with optional escrow-backed cash adjustments.",
};

export default function ExchangePage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 py-12 text-center text-sm text-muted-foreground">
          Loading Exchange Hub...
        </div>
      }
    >
      <ExchangeHub />
    </Suspense>
  );
}
