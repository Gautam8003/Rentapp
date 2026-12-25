import React, { Suspense } from "react";
import ExchangeHub from "@/components/ExchangeHub";
import JsonLdScript from "@/components/JsonLdScript";
import { buildBreadcrumbSchema, buildMetadata } from "@/config/seo";

export const metadata = buildMetadata({
  title: "Exchange Goods – Peer-to-Peer Barter & Swap Hub",
  description:
    "Exchange goods directly with verified neighbors on RentApp. Propose cash-free swaps or escrow-protected top-ups inside our Safe Swap Zones.",
  path: "/exchange",
  keywords: ["exchange goods", "barter marketplace", "peer-to-peer swap"],
});

const breadcrumb = buildBreadcrumbSchema([
  { name: "Home", path: "/" },
  { name: "Exchange Hub", path: "/exchange" },
]);

export default function ExchangePage() {
  return (
    <>
      <JsonLdScript id="schema-breadcrumb-exchange" data={breadcrumb} />
      <Suspense
        fallback={
          <div className="max-w-7xl mx-auto px-4 py-12 text-center text-sm text-muted-foreground">
            Loading Exchange Hub...
          </div>
        }
      >
        <ExchangeHub />
      </Suspense>
    </>
  );
}
