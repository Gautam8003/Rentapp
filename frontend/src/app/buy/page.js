import React, { Suspense } from "react";
import CatalogBrowser from "@/components/CatalogBrowser";
import JsonLdScript from "@/components/JsonLdScript";
import { buildBreadcrumbSchema, buildMetadata } from "@/config/seo";

export const metadata = buildMetadata({
  title: "Buy Used Products & Quality Pre-Owned Gear",
  description:
    "Shop verified pre-owned electronics, tools, bikes, and apparel. Buy used products safely on RentApp with a 48-hour escrow inspection window.",
  path: "/buy",
  keywords: ["buy used products", "pre-owned marketplace", "verified sellers"],
});

const breadcrumb = buildBreadcrumbSchema([
  { name: "Home", path: "/" },
  { name: "Buy Used Products", path: "/buy" },
]);

export default function BuyPage() {
  return (
    <>
      <JsonLdScript id="schema-breadcrumb-buy" data={breadcrumb} />
      <Suspense
        fallback={
          <div className="max-w-7xl mx-auto px-4 py-12 text-center text-sm text-muted-foreground">
            Loading marketplace...
          </div>
        }
      >
        <CatalogBrowser defaultTransactionType="sell" />
      </Suspense>
    </>
  );
}
