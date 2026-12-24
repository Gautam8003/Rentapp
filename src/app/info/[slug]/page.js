import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FiArrowLeft, FiShield } from "react-icons/fi";
import { INFO_PAGES } from "@/data/marketplaceData";
import { Button } from "@/components/ui/button";
import JsonLdScript from "@/components/JsonLdScript";
import { buildBreadcrumbSchema, buildMetadata } from "@/config/seo";

export function generateStaticParams() {
  return Object.keys(INFO_PAGES).map((slug) => ({ slug }));
}

export function generateMetadata({ params }) {
  const page = INFO_PAGES[params.slug];
  if (!page) return { title: "Information", robots: { index: false, follow: false } };
  return buildMetadata({
    title: page.title,
    description: page.subtitle,
    path: `/info/${params.slug}`,
  });
}

export default function InfoPage({ params }) {
  const page = INFO_PAGES[params.slug];
  if (!page) notFound();

  const breadcrumb = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: page.title, path: `/info/${params.slug}` },
  ]);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <JsonLdScript id={`schema-breadcrumb-info-${params.slug}`} data={breadcrumb} />
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline mb-6"
      >
        <FiArrowLeft className="w-4 h-4" />
        Back to Rent App Home
      </Link>

      <div className="rounded-3xl border border-border bg-card p-6 sm:p-10 shadow-sm space-y-8">
        <div className="border-b border-border pb-6">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary mb-2">
            <FiShield className="w-3.5 h-3.5" />
            {page.group}
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            {page.title}
          </h1>
          <p className="mt-2 text-base text-muted-foreground">{page.subtitle}</p>
        </div>

        <div className="space-y-6">
          {page.sections.map((sec) => (
            <section key={sec.heading} className="space-y-2">
              <h2 className="text-lg font-bold">{sec.heading}</h2>
              <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                {sec.body}
              </p>
            </section>
          ))}
        </div>

        <div className="pt-6 border-t border-border flex flex-wrap gap-3">
          <Link href="/rent">
            <Button className="rounded-xl">Browse Rent &amp; Buy</Button>
          </Link>
          <Link href="/exchange">
            <Button variant="outline" className="rounded-xl border-exchange text-exchange hover:bg-exchange/10">
              Visit Exchange Hub
            </Button>
          </Link>
          <Link href="/sell">
            <Button variant="outline" className="rounded-xl">
              List an Item
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
