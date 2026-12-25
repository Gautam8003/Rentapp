"use client";
import React, { useContext, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  FiCheckCircle,
  FiEdit3,
  FiHeart,
  FiLock,
  FiPackage,
  FiPlus,
  FiRepeat,
  FiShield,
  FiShoppingBag,
  FiTrash2,
} from "react-icons/fi";
import { AppContext } from "@/context/AppContext";
import { useToast } from "./ui/use-toast";
import { Button } from "./ui/button";
import { formatCurrency, maskPhoneNumber } from "@/lib/security";
import SafeImage from "./ui/SafeImage";

const STATUS_BADGE = {
  Active: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200",
  "Pending Verification":
    "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-200",
  Booked: "bg-indigo-100 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-200",
  Draft: "bg-slate-200 text-slate-800 dark:bg-slate-800 dark:text-slate-200",
};

const UserDashboard = () => {
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const {
    username,
    isAuthenticated,
    userListings,
    updateUserListing,
    deleteUserListing,
    orders,
    myProducts,
    exchangeProposals,
    wishlist,
    selectedLocation,
  } = useContext(AppContext);

  const [tab, setTab] = useState("overview");
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [phoneInput, setPhoneInput] = useState("+919876543210");

  useEffect(() => {
    const t = searchParams.get("tab");
    if (["overview", "listings", "orders", "settings"].includes(t)) {
      setTab(t);
    }
  }, [searchParams]);

  const combinedOrders = orders.length > 0 ? orders : myProducts;

  const startEdit = (item) => {
    setEditingId(item.id);
    setEditTitle(item.title);
  };

  const saveEdit = (id) => {
    if (editTitle.trim().length < 3) return;
    updateUserListing(id, { title: editTitle.trim() });
    setEditingId(null);
    toast({ title: "Listing updated" });
  };

  const cycleAvailability = (item) => {
    const nextStatus =
      item.status === "Draft"
        ? "Pending Verification"
        : item.status === "Pending Verification"
        ? "Active"
        : item.status === "Active"
        ? "Booked"
        : "Active";
    updateUserListing(item.id, { status: nextStatus });
    toast({
      title: `Status updated to "${nextStatus}"`,
      description: item.title,
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-border pb-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-primary mb-1">
            Account &amp; Operations
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            {isAuthenticated ? `${username}'s Dashboard` : "My Dashboard"}
          </h1>
          <p className="text-sm text-muted-foreground mt-1 flex items-center gap-1.5">
            <FiShield className="w-4 h-4 text-success" />
            {isAuthenticated
              ? "Verified Google OAuth Session • Escrow Protected"
              : "Guest preview mode — listings & orders saved locally in your browser."}
          </p>
        </div>

        <Link href="/sell">
          <Button className="rounded-xl font-semibold gap-1.5">
            <FiPlus className="w-4 h-4" />
            Create New Listing
          </Button>
        </Link>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto scroll-hide pb-1">
        {[
          { id: "overview", label: "Overview" },
          { id: "listings", label: `Listings (${userListings.length})` },
          { id: "orders", label: `My Orders (${combinedOrders.length})` },
          { id: "settings", label: "Settings & Privacy" },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap border transition-colors ${
              tab === t.id
                ? "bg-primary text-primary-foreground border-primary"
                : "bg-card border-border text-muted-foreground hover:text-foreground"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* OVERVIEW */}
      {tab === "overview" && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: "My Listings", value: userListings.length, icon: FiPackage, color: "text-primary bg-primary/10" },
              { label: "My Orders", value: combinedOrders.length, icon: FiShoppingBag, color: "text-success bg-success/10" },
              { label: "Active Swaps", value: exchangeProposals.length, icon: FiRepeat, color: "text-exchange bg-exchange/10" },
              { label: "Saved Items", value: wishlist.length, icon: FiHeart, color: "text-rose-600 bg-rose-500/10" },
            ].map((stat) => {
              const Icon = stat.icon;
              return (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-border bg-card p-5 shadow-sm"
                >
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${stat.color}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <p className="text-2xl font-extrabold">{stat.value}</p>
                  <p className="text-xs font-medium text-muted-foreground mt-0.5">
                    {stat.label}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="rounded-2xl border border-border bg-card p-6 space-y-3">
              <h2 className="text-base font-bold">Quick Actions</h2>
              <div className="flex flex-wrap gap-2.5">
                <Link href="/sell">
                  <Button size="sm" className="rounded-xl">List an Item</Button>
                </Link>
                <Link href="/rent">
                  <Button size="sm" variant="outline" className="rounded-xl">Browse Rent &amp; Buy</Button>
                </Link>
                <Link href="/exchange?tab=inbox">
                  <Button size="sm" variant="outline" className="rounded-xl border-exchange text-exchange hover:bg-exchange/10">
                    Manage Swaps
                  </Button>
                </Link>
              </div>
            </div>

            <div className="rounded-2xl border border-border bg-card p-6 space-y-2">
              <h2 className="text-base font-bold flex items-center gap-2">
                <FiCheckCircle className="w-4 h-4 text-success" />
                Escrow &amp; Trust Status
              </h2>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                Your approximate area ({selectedLocation?.neighborhood || "Indiranagar"}) is
                shown publicly. Exact addresses and phone numbers stay masked until bookings
                or swap meetups are confirmed.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* LISTINGS */}
      {tab === "listings" && (
        <div className="space-y-4">
          {userListings.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-border bg-card py-16 px-6 text-center">
              <p className="text-lg font-bold">You haven&apos;t created any listings yet</p>
              <p className="text-sm text-muted-foreground mt-1">
                Use the 5-step Listing Wizard to rent out, sell, or swap an item.
              </p>
              <Link href="/sell">
                <Button className="mt-5 rounded-xl gap-1.5">
                  <FiPlus className="w-4 h-4" />
                  Launch Listing Wizard
                </Button>
              </Link>
            </div>
          ) : (
            userListings.map((item) => (
              <div
                key={item.id}
                className="flex flex-col sm:flex-row gap-4 rounded-2xl border border-border bg-card p-4 shadow-sm"
              >
                <SafeImage
                  src={item.images?.[0]}
                  alt={item.title}
                  category={item.category}
                  className="w-full sm:w-32 h-32 sm:h-28 rounded-xl object-cover shrink-0"
                />
                <div className="flex-1 min-w-0 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                        STATUS_BADGE[item.status] || STATUS_BADGE.Draft
                      }`}
                    >
                      {item.status}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {item.neighborhood}, {item.city}
                    </span>
                  </div>

                  {editingId === item.id ? (
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        className="flex-1 h-9 px-3 rounded-lg border border-input bg-background text-sm"
                      />
                      <Button size="sm" onClick={() => saveEdit(item.id)}>
                        Save
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => setEditingId(null)}>
                        Cancel
                      </Button>
                    </div>
                  ) : (
                    <h3 className="text-base font-bold truncate">{item.title}</h3>
                  )}

                  <p className="text-xs text-muted-foreground">
                    {item.ratePerDay ? `${formatCurrency(item.ratePerDay)}/day` : ""}
                    {item.ratePerDay && item.salePrice ? " • " : ""}
                    {item.salePrice ? `Buy: ${formatCurrency(item.salePrice)}` : ""}
                    {item.securityDeposit ? ` • Deposit: ${formatCurrency(item.securityDeposit)}` : ""}
                  </p>

                  <div className="flex flex-wrap gap-2 pt-1">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => cycleAvailability(item)}
                      className="rounded-lg text-xs"
                    >
                      {item.status === "Draft"
                        ? "Publish Draft"
                        : item.status === "Pending Verification"
                        ? "Mark Active"
                        : item.status === "Active"
                        ? "Mark Booked"
                        : "Set Available"}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => startEdit(item)}
                      className="rounded-lg text-xs gap-1"
                    >
                      <FiEdit3 className="w-3.5 h-3.5" />
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        deleteUserListing(item.id);
                        toast({ title: "Listing deleted" });
                      }}
                      className="rounded-lg text-xs text-destructive hover:bg-destructive/10 gap-1"
                    >
                      <FiTrash2 className="w-3.5 h-3.5" />
                      Delete
                    </Button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* ORDERS */}
      {tab === "orders" && (
        <div className="space-y-4">
          {combinedOrders.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-border bg-card py-16 px-6 text-center">
              <p className="text-lg font-bold">No orders or rentals yet</p>
              <p className="text-sm text-muted-foreground mt-1">
                Book a rental or buy an item with escrow protection from the catalog.
              </p>
              <Link href="/rent">
                <Button className="mt-5 rounded-xl">Explore Rent &amp; Buy</Button>
              </Link>
            </div>
          ) : (
            combinedOrders.map((order, idx) => (
              <div
                key={order.id || idx}
                className="flex flex-col sm:flex-row items-start sm:items-center gap-4 rounded-2xl border border-border bg-card p-4 shadow-sm"
              >
                <SafeImage
                  src={order.imageUrl}
                  alt={order.title || order.name}
                  className="w-full sm:w-20 h-32 sm:h-20 rounded-xl object-cover shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-primary/15 text-primary">
                      {order.orderType || order.type}
                    </span>
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-success/15 text-success">
                      {order.status || "Escrow Protected"}
                    </span>
                  </div>
                  <h3 className="text-sm sm:text-base font-bold truncate">
                    {order.title || order.name}
                  </h3>
                  {order.startDate && order.endDate && (
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {order.startDate} → {order.endDate} ({order.days} day{order.days > 1 ? "s" : ""})
                    </p>
                  )}
                </div>
                <div className="text-left sm:text-right shrink-0">
                  <p className="text-base font-extrabold text-primary">
                    {formatCurrency(order.price)}
                  </p>
                  {order.deposit > 0 && (
                    <p className="text-[11px] text-amber-700 dark:text-amber-300">
                      Incl. {formatCurrency(order.deposit)} refundable deposit
                    </p>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* SETTINGS & PRIVACY */}
      {tab === "settings" && (
        <div className="max-w-2xl rounded-3xl border border-border bg-card p-6 sm:p-8 space-y-6">
          <div>
            <h2 className="text-lg font-bold flex items-center gap-2">
              <FiLock className="w-5 h-5 text-primary" />
              Privacy &amp; Contact Masking
            </h2>
            <p className="text-sm text-muted-foreground mt-1">
              Rent App never displays raw phone numbers or exact street addresses on public listings.
            </p>
          </div>
          <div className="space-y-3">
            <label className="text-xs font-bold block">Contact Phone (Private)</label>
            <input
              type="tel"
              value={phoneInput}
              onChange={(e) => setPhoneInput(e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-input bg-background text-sm"
            />
            <p className="text-xs text-muted-foreground">
              Public display preview:{" "}
              <strong className="text-foreground font-mono">
                {maskPhoneNumber(phoneInput)}
              </strong>
            </p>
          </div>
          <div className="rounded-2xl border border-success/30 bg-success/10 p-4 text-xs leading-relaxed">
            <strong>Backend Wiring Notice:</strong> Listings, drafts, wishlist items,
            chat messages, and trade proposals currently persist cleanly in browser{" "}
            <code>localStorage</code> as fallback state when offline or unauthenticated,
            ready to connect to Firestore/REST endpoints without changing UI contracts.
          </div>
        </div>
      )}
    </div>
  );
};

export default UserDashboard;
