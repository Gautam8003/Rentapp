import SellForm from "@/components/SellForm";
import JsonLdScript from "@/components/JsonLdScript";
import { buildBreadcrumbSchema, buildMetadata } from "@/config/seo";

export const metadata = buildMetadata({
  title: "List an Item – Rent Out, Sell or Exchange Goods",
  description:
    "Use RentApp's guided 5-step listing wizard to rent equipment, sell unused items, or exchange goods safely with neighbors nearby.",
  path: "/sell",
  keywords: ["list item for rent", "sell used goods", "exchange goods"],
});

const breadcrumb = buildBreadcrumbSchema([
  { name: "Home", path: "/" },
  { name: "List an Item", path: "/sell" },
]);

export default function SellPage() {
  return (
    <>
      <JsonLdScript id="schema-breadcrumb-sell" data={breadcrumb} />
      <SellForm />
    </>
  );
}
