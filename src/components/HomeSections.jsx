"use client";
import React, { useContext, useState } from "react";
import Link from "next/link";
import {
  FiArrowRight,
  FiCalendar,
  FiCheckCircle,
  FiHeadphones,
  FiLock,
  FiRefreshCw,
  FiRepeat,
  FiSearch,
  FiShield,
  FiStar,
  FiUserCheck,
  FiMessageSquare,
} from "react-icons/fi";
import { Button } from "./ui/button";
import { AppContext } from "@/context/AppContext";
import { CATEGORIES } from "@/data/marketplaceData";
import MarketplaceProductCard from "./MarketplaceProductCard";
import ProductDetailModal from "./ProductDetailModal";
import SafeImage from "./ui/SafeImage";

const RENT_BUY_STEPS = [
  {
    step: "01",
    icon: FiSearch,
    title: "Browse & Book",
    description:
      "Filter items nearby by dates, condition, and rate. Reserve dates with a secure, fully refundable deposit held in escrow.",
  },
  {
    step: "02",
    icon: FiUserCheck,
    title: "Safe Handover",
    description:
      "Verify condition during in-person pickup or owner delivery. Exact pickup addresses unlock only after booking confirmation.",
  },
  {
    step: "03",
    icon: FiStar,
    title: "Return & Review",
    description:
      "Drop off on time, get your deposit refunded automatically within 24 hours, and rate your experience to build community trust.",
  },
];

const EXCHANGE_STEPS = [
  {
    step: "01",
    icon: FiRepeat,
    title: "Post Your Swap",
    description:
      "List gear you no longer use and specify what category or item you are looking for in return.",
  },
  {
    step: "02",
    icon: FiMessageSquare,
    title: "Offer & Counter-Offer",
    description:
      "Send trade proposals directly from your listings, add optional INR cash top-ups for value balance, and negotiate in chat.",
  },
  {
    step: "03",
    icon: FiShield,
    title: "Meet & Exchange",
    description:
      "Meet at a public Safe Swap Zone, follow our inspection checklist, confirm cash escrow if applicable, and complete the swap.",
  },
];

const TRUST_CARDS = [
  {
    icon: FiLock,
    color: "bg-primary/10 text-primary",
    title: "Escrow Payment Protection",
    description:
      "Funds are held securely in Rent App Escrow until you verify item condition at handover—zero blind transfers.",
  },
  {
    icon: FiRefreshCw,
    color: "bg-warning/15 text-amber-700 dark:text-amber-300",
    title: "Refundable Security Deposits",
    description:
      "Owners stay protected against damage or late returns, while renters receive automatic deposit refunds on safe return.",
  },
  {
    icon: FiCheckCircle,
    color: "bg-success/15 text-success",
    title: "KYC Identity Verification",
    description:
      "Emerald Verified badges highlight members who passed ID and contact checks before high-value bookings or swaps.",
  },
  {
    icon: FiHeadphones,
    color: "bg-exchange/15 text-exchange",
    title: "Mutual Dispute Resolution & 24/7 Support",
    description:
      "Evidence-based mediation with timestamped handover photos and round-the-clock support for every active order.",
  },
];

const HomeSections = () => {
  const { listings, selectedLocation } = useContext(AppContext);
  const [flowTab, setFlowTab] = useState("rent-buy");
  const [selectedItem, setSelectedItem] = useState(null);

  const recentListings = listings.slice(0, 8);
  const steps = flowTab === "rent-buy" ? RENT_BUY_STEPS : EXCHANGE_STEPS;

  return (
    <div>
      {/* HERO SECTION */}
      <section className="relative overflow-hidden border-b border-border/70 bg-gradient-to-br from-indigo-50 via-background to-teal-50/50 dark:from-slate-950 dark:via-slate-900 dark:to-indigo-950/40">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 rounded-full bg-primary/10 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-exchange/10 blur-3xl"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 lg:py-28">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-card border border-primary/25 shadow-sm text-xs sm:text-sm font-semibold text-primary mb-6">
              <FiShield className="w-4 h-4 text-success" aria-hidden="true" />
              <span>Verified Peer-to-Peer Marketplace • {selectedLocation?.city || "India"}</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-foreground leading-[1.1]">
              The Local Rental Marketplace to{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-royal to-exchange">
                Rent, Buy &amp; Exchange
              </span>
            </h1>

            <p className="mt-6 text-base sm:text-lg lg:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              Rent equipment, tools, or outfits nearby. Buy used products, sell
              what you don&apos;t need, and exchange goods safely peer-to-peer.
            </p>

            {/* Dual-Path Primary CTAs */}
            <div className="mt-9 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3.5">
              <Link href="/rent" className="w-full sm:w-auto">
                <Button
                  size="lg"
                  className="w-full sm:w-auto h-12 px-7 rounded-xl text-base font-semibold bg-primary hover:bg-indigo-700 text-white shadow-lg shadow-primary/25 gap-2"
                >
                  Browse Rentals &amp; Deals
                  <FiArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <Link href="/sell" className="w-full sm:w-auto">
                <Button
                  size="lg"
                  variant="outline"
                  className="w-full sm:w-auto h-12 px-7 rounded-xl text-base font-semibold border-2 border-primary/30 hover:border-primary hover:bg-accent text-foreground gap-2"
                >
                  List Your Item &amp; Earn
                </Button>
              </Link>
            </div>

            {/* Compact Trust Strip */}
            <div className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-xs sm:text-sm font-medium text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <FiCheckCircle className="w-4 h-4 text-success" />
                Escrow-Protected Payments
              </span>
              <span className="inline-flex items-center gap-1.5">
                <FiCalendar className="w-4 h-4 text-primary" />
                Refundable Deposits
              </span>
              <span className="inline-flex items-center gap-1.5">
                <FiRepeat className="w-4 h-4 text-exchange" />
                Zero-Cash Swaps
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURED & NEARBY CATEGORIES (8 CARDS) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-9">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-primary mb-1">
              Explore Nearby
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Featured Categories
            </h2>
          </div>
          <Link
            href="/rent"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
          >
            Browse full catalog
            <FiArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-5">
          {CATEGORIES.map((cat, idx) => (
            <Link
              key={cat.id}
              href={`/rent?category=${encodeURIComponent(cat.id)}`}
              className="group relative h-44 sm:h-52 rounded-2xl overflow-hidden border border-border/60 shadow-sm hover:shadow-xl transition-all duration-300"
            >
              <SafeImage
                src={cat.image}
                alt={cat.name}
                category={cat.id}
                loading={idx < 2 ? "eager" : "lazy"}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div
                className={`absolute inset-0 bg-gradient-to-t ${cat.accent} opacity-90 group-hover:opacity-95 transition-opacity`}
              />
              <div className="absolute inset-0 p-4 flex flex-col justify-between text-white">
                <div className="flex justify-end">
                  <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-white/15 backdrop-blur-sm border border-white/20">
                    {cat.count} items
                  </span>
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-bold leading-snug group-hover:translate-x-0.5 transition-transform">
                    {cat.name}
                  </h3>
                  <p className="mt-1 text-[11px] sm:text-xs text-white/80 line-clamp-2 hidden sm:block">
                    {cat.description}
                  </p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* RECENT LISTINGS NEAR YOU */}
      <section className="border-y border-border/60 bg-muted/35 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-9">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-exchange mb-1">
                Verified &amp; Ready
              </p>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                Recent Listings Near You
              </h2>
              <p className="text-sm text-muted-foreground mt-1">
                Showing active rentals, deals, and swap-ready items near{" "}
                <strong className="text-foreground">
                  {selectedLocation?.neighborhood || "Indiranagar"}
                </strong>
                .
              </p>
            </div>
            <div className="flex items-center gap-2.5">
              <Link href="/exchange">
                <Button
                  variant="outline"
                  size="sm"
                  className="rounded-xl border-exchange/40 text-exchange hover:bg-exchange/10 font-semibold gap-1.5"
                >
                  <FiRepeat className="w-4 h-4" />
                  Exchange Hub
                </Button>
              </Link>
              <Link href="/rent">
                <Button size="sm" className="rounded-xl font-semibold gap-1.5">
                  View All
                  <FiArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {recentListings.map((item) => (
              <MarketplaceProductCard
                key={item.id}
                item={item}
                onSelect={setSelectedItem}
              />
            ))}
          </div>
        </div>
      </section>

      {/* HOW TRANSACTIONS WORK — INTERACTIVE */}
      <section
        id="how-it-works"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 scroll-mt-20"
      >
        <div className="text-center max-w-2xl mx-auto mb-10">
          <p className="text-xs font-bold uppercase tracking-wider text-primary mb-1">
            Simple &amp; Transparent
          </p>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight">
            How Transactions Work
          </h2>
          <p className="mt-2.5 text-sm sm:text-base text-muted-foreground">
            Whether you&apos;re renting for the weekend, buying outright, or
            swapping cash-free, every step is guided and protected.
          </p>

          {/* Toggleable Tabs */}
          <div
            role="tablist"
            aria-label="Transaction workflows"
            className="mt-7 inline-flex p-1.5 rounded-2xl border border-border bg-muted/70"
          >
            <button
              type="button"
              role="tab"
              aria-selected={flowTab === "rent-buy"}
              onClick={() => setFlowTab("rent-buy")}
              className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                flowTab === "rent-buy"
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Rent &amp; Buy
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={flowTab === "exchange"}
              onClick={() => setFlowTab("exchange")}
              className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                flowTab === "exchange"
                  ? "bg-exchange text-white shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Exchange (Swap)
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {steps.map((s) => {
            const Icon = s.icon;
            const isExchange = flowTab === "exchange";
            return (
              <div
                key={s.step}
                className="relative rounded-2xl border border-border bg-card p-6 sm:p-7 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="flex items-center justify-between mb-5">
                  <div
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                      isExchange
                        ? "bg-exchange/15 text-exchange"
                        : "bg-primary/10 text-primary"
                    }`}
                  >
                    <Icon className="w-6 h-6" aria-hidden="true" />
                  </div>
                  <span className="text-3xl font-black text-muted-foreground/25 select-none">
                    {s.step}
                  </span>
                </div>
                <h3 className="text-lg font-bold">{s.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                  {s.description}
                </p>
              </div>
            );
          })}
        </div>

        <div className="mt-8 text-center">
          <Link href={flowTab === "exchange" ? "/exchange" : "/rent"}>
            <Button
              variant="outline"
              className={`rounded-xl font-semibold gap-2 ${
                flowTab === "exchange"
                  ? "border-exchange text-exchange hover:bg-exchange/10"
                  : "border-primary text-primary hover:bg-accent"
              }`}
            >
              {flowTab === "exchange" ? "Explore Exchange Hub" : "Start Browsing Rent & Buy"}
              <FiArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      </section>

      {/* TRUST & SAFETY / BUYER & SELLER PROTECTION */}
      <section className="border-t border-border/60 bg-gradient-to-b from-slate-100/70 to-background dark:from-slate-900/60 dark:to-background py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-xs font-bold uppercase tracking-wider text-success mb-1">
              Trust &amp; Safety
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Buyer &amp; Seller Protection Built In
            </h2>
            <p className="mt-2 text-sm sm:text-base text-muted-foreground">
              Every rupee, deposit, and handover is safeguarded so peers can
              transact with confidence.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {TRUST_CARDS.map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.title}
                  className="rounded-2xl border border-border bg-card p-6 shadow-sm"
                >
                  <div
                    className={`w-11 h-11 rounded-xl flex items-center justify-center mb-4 ${card.color}`}
                  >
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <h3 className="text-base font-bold leading-snug">{card.title}</h3>
                  <p className="mt-2 text-xs sm:text-sm text-muted-foreground leading-relaxed">
                    {card.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Product Detail Modal */}
      {selectedItem && (
        <ProductDetailModal
          item={selectedItem}
          onClose={() => setSelectedItem(null)}
        />
      )}
    </div>
  );
};

export default HomeSections;
