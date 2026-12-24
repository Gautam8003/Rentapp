import React, { Suspense } from "react";
import CatalogBrowser from "@/components/CatalogBrowser";

export const metadata = {
  title: "Rent & Buy Catalog",
  description:
    "Discover verified peer-to-peer rentals and pre-owned deals nearby on Rent App.",
};

export default function RentPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 py-12 text-center text-sm text-muted-foreground">
          Loading catalog...
        </div>
      }
    >
      <CatalogBrowser defaultTransactionType="all" />
    </Suspense>
  );
}
