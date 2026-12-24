import React, { Suspense } from "react";
import CatalogBrowser from "@/components/CatalogBrowser";

export const metadata = {
  title: "Buy Pre-Owned & New Items",
  description:
    "Shop verified peer-to-peer items for sale with 48-hour escrow inspection on Rent App.",
};

export default function BuyPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 py-12 text-center text-sm text-muted-foreground">
          Loading marketplace...
        </div>
      }
    >
      <CatalogBrowser defaultTransactionType="sell" />
    </Suspense>
  );
}
