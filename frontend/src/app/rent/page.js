import React, { Suspense } from "react";
import CatalogBrowser from "@/components/CatalogBrowser";
import JsonLdScript from "@/components/JsonLdScript";
import { buildBreadcrumbSchema, buildMetadata } from "@/config/seo";

export const metadata = buildMetadata({
  title: "Rent Equipment & Buy Pre-Owned Products Nearby",
  description:
    "Browse RentApp's peer-to-peer rental marketplace to rent equipment, tools, electronics, and outfits or buy used products with refundable deposits and escrow protection.",
  path: "/rent",
  keywords: [
    "rental marketplace",
    "rent equipment",
    "buy used products",
    "local rentals",
  ],
});

const breadcrumb = buildBreadcrumbSchema([
  { name: "Home", path: "/" },
  { name: "Rent & Buy Catalog", path: "/rent" },
]);

export default function RentPage() {
  return (
    <>
      <JsonLdScript id="schema-breadcrumb-rent" data={breadcrumb} />
      <Suspense
        fallback={
          <div className="max-w-7xl mx-auto px-4 py-12 text-center text-sm text-muted-foreground">
            Loading catalog...
          </div>
        }
      >
        <CatalogBrowser defaultTransactionType="all" />
      </Suspense>
    </>
  );
}
