"use client";
import React, { useContext, useEffect, useMemo, useState } from "react";
import {
  FiCalendar,
  FiCheckCircle,
  FiChevronLeft,
  FiChevronRight,
  FiHeart,
  FiLock,
  FiMapPin,
  FiMaximize2,
  FiMessageSquare,
  FiRepeat,
  FiSend,
  FiShield,
  FiStar,
  FiTruck,
  FiX,
  FiZap,
} from "react-icons/fi";
import { useRouter } from "next/navigation";
import { AppContext } from "@/context/AppContext";
import { useToast } from "./ui/use-toast";
import { Button } from "./ui/button";
import { CONDITION_OPTIONS } from "@/data/marketplaceData";
import {
  calculateRentalCost,
  daysBetween,
  formatCurrency,
  sanitizeText,
} from "@/lib/security";
import { buildProductSchema } from "@/config/seo";
import SafeImage from "./ui/SafeImage";

function defaultDates(minDays = 1) {
  const start = new Date();
  start.setDate(start.getDate() + 1);
  const end = new Date(start);
  end.setDate(start.getDate() + Math.max(1, minDays));
  const fmt = (d) => d.toISOString().split("T")[0];
  return { start: fmt(start), end: fmt(end) };
}

const ProductDetailModal = ({ item, onClose }) => {
  const router = useRouter();
  const { toast } = useToast();
  const {
    wishlist,
    toggleWishlist,
    addOrder,
    messages,
    sendMessage,
    isAuthenticated,
    username,
    currentUserId,
  } = useContext(AppContext);

  const initial = defaultDates(item?.minRentalDays || 1);
  const [imgIdx, setImgIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [startDate, setStartDate] = useState(initial.start);
  const [endDate, setEndDate] = useState(initial.end);
  const [submitting, setSubmitting] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState("");
  const [dateError, setDateError] = useState("");

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") {
        if (lightboxOpen) setLightboxOpen(false);
        else onClose();
      }
    };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [lightboxOpen, onClose]);

  // Dynamically inject Product JSON-LD and page title, cleaning up on close
  useEffect(() => {
    if (!item) return undefined;
    const prevTitle = document.title;
    const schema = buildProductSchema(item);
    const scriptId = "rentapp-dynamic-product-jsonld";
    document.getElementById(scriptId)?.remove();

    if (schema) {
      const script = document.createElement("script");
      script.id = scriptId;
      script.type = "application/ld+json";
      script.textContent = JSON.stringify(schema).replace(/</g, "\\u003c");
      document.head.appendChild(script);
    }

    const priceSnippet = item.ratePerDay
      ? `${formatCurrency(item.ratePerDay)}/day`
      : item.salePrice
      ? formatCurrency(item.salePrice)
      : "";
    document.title = priceSnippet
      ? `${item.title} (${priceSnippet}) | RentApp`
      : `${item.title} | RentApp`;

    return () => {
      document.getElementById(scriptId)?.remove();
      document.title = prevTitle;
    };
  }, [item]);

  const images =
    item && Array.isArray(item.images) && item.images.length > 0
      ? item.images
      : [""];
  const isSaved = item ? wishlist.includes(item.id) : false;
  const conditionMeta =
    CONDITION_OPTIONS.find((c) => c.value === item?.condition) ||
    CONDITION_OPTIONS[2];

  const rentalDays = useMemo(() => {
    const diff = daysBetween(startDate, endDate);
    return diff;
  }, [startDate, endDate]);

  const costBreakdown = useMemo(() => {
    if (!item?.ratePerDay) return null;
    return calculateRentalCost({
      ratePerDay: item.ratePerDay,
      days: Math.max(1, rentalDays || item.minRentalDays || 1),
      deposit: item.securityDeposit || 0,
      serviceFeeRate: 0.05,
    });
  }, [item, rentalDays]);

  const threadKey = item ? `item-${item.id}` : "";
  const threadMessages = messages[threadKey] || [
    {
      id: "welcome",
      sender: item?.owner?.name || "Owner",
      text: `Hi! Feel free to ask about availability, accessories, or pickup timing for my ${item?.title || "item"}.`,
      time: "Active now",
    },
  ];

  if (!item) return null;

  const validateDates = () => {
    const diff = daysBetween(startDate, endDate);
    if (!startDate || !endDate || diff < 1) {
      setDateError("End date must be at least 1 day after start date.");
      return false;
    }
    if (diff < (item.minRentalDays || 1)) {
      setDateError(`Minimum rental duration is ${item.minRentalDays} day(s).`);
      return false;
    }
    const blocked = (item.blockedDates || []).find(
      (b) => b >= startDate && b <= endDate
    );
    if (blocked) {
      setDateError(`Owner marked ${blocked} unavailable. Pick different dates.`);
      return false;
    }
    setDateError("");
    return true;
  };

  const handleRequestRental = async () => {
    if (!validateDates() || submitting) return;
    setSubmitting(true);
    try {
      addOrder({
        title: item.title,
        name: item.title,
        imageUrl: images[0],
        price: costBreakdown.total,
        subtotal: costBreakdown.subtotal,
        deposit: costBreakdown.deposit,
        serviceFee: costBreakdown.serviceFee,
        days: costBreakdown.days,
        startDate,
        endDate,
        orderType: "Rent",
        type: "Rented",
        status: item.instantBooking ? "Confirmed (Escrow Held)" : "Pending Owner Approval",
        ownerName: item.owner?.name,
        userId: currentUserId || "guest",
        buyerName: username || "Guest",
      });
      toast({
        title: item.instantBooking ? "Booking Confirmed!" : "Rental Request Sent!",
        description: `${costBreakdown.days} day(s) • Total ${formatCurrency(
          costBreakdown.total
        )} held safely in Rent App Escrow.`,
      });
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  const handleBuyNow = async () => {
    if (submitting || !item.salePrice) return;
    setSubmitting(true);
    try {
      const fee = Math.round(item.salePrice * 0.02);
      addOrder({
        title: item.title,
        name: item.title,
        imageUrl: images[0],
        price: item.salePrice + fee,
        subtotal: item.salePrice,
        serviceFee: fee,
        deposit: 0,
        orderType: "Buy",
        type: "Purchased",
        status: "Escrow Active (48h Inspection)",
        ownerName: item.owner?.name,
        userId: currentUserId || "guest",
        buyerName: username || "Guest",
      });
      toast({
        title: "Purchase Order Placed!",
        description: `${formatCurrency(
          item.salePrice + fee
        )} protected with 48-hour escrow inspection.`,
      });
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  const handleSendChat = (e) => {
    e.preventDefault();
    const cleaned = sanitizeText(chatInput);
    if (!cleaned) return;
    sendMessage(threadKey, cleaned, isAuthenticated ? username || "You" : "You");
    setChatInput("");
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-2 sm:p-4 bg-slate-950/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-5xl max-h-[94vh] overflow-y-auto rounded-3xl bg-card text-card-foreground border border-border shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky Modal Header */}
        <div className="sticky top-0 z-20 flex items-center justify-between px-4 sm:px-6 py-3.5 bg-card/95 backdrop-blur border-b border-border">
          <div className="flex items-center gap-2 min-w-0">
            <span
              className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border shrink-0 ${conditionMeta.color}`}
            >
              {item.condition}
            </span>
            <span className="text-xs text-muted-foreground truncate">
              {item.subcategory || item.category}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => toggleWishlist(item.id)}
              aria-label={isSaved ? "Remove from saved" : "Save item"}
              className={`h-9 w-9 rounded-full flex items-center justify-center border transition-colors ${
                isSaved
                  ? "bg-rose-600 text-white border-rose-600"
                  : "border-border hover:bg-muted"
              }`}
            >
              <FiHeart className={`w-4 h-4 ${isSaved ? "fill-current" : ""}`} />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close item details"
              className="h-9 w-9 rounded-full flex items-center justify-center border border-border hover:bg-muted"
            >
              <FiX className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 p-4 sm:p-6">
          {/* LEFT: Gallery + Description + Specs */}
          <div className="lg:col-span-7 space-y-6">
            {/* High-Res Image Gallery with Click-to-Zoom */}
            <div className="space-y-3">
              <div className="relative h-64 sm:h-80 md:h-96 rounded-2xl overflow-hidden bg-muted border border-border group">
                <SafeImage
                  src={images[imgIdx]}
                  alt={`${item.title} photo ${imgIdx + 1}`}
                  category={item.category}
                  loading="eager"
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  aria-label="Zoom image fullscreen"
                  className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full bg-black/65 text-white hover:bg-black/80 backdrop-blur-sm"
                >
                  <FiMaximize2 className="w-3.5 h-3.5" />
                  Zoom
                </button>
                {images.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setImgIdx((p) => (p - 1 + images.length) % images.length)
                      }
                      aria-label="Previous gallery image"
                      className="absolute left-3 top-1/2 -translate-y-1/2 h-9 w-9 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-black/80"
                    >
                      <FiChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setImgIdx((p) => (p + 1) % images.length)}
                      aria-label="Next gallery image"
                      className="absolute right-3 top-1/2 -translate-y-1/2 h-9 w-9 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-black/80"
                    >
                      <FiChevronRight className="w-5 h-5" />
                    </button>
                  </>
                )}
              </div>

              {images.length > 1 && (
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {images.map((src, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setImgIdx(i)}
                      aria-label={`Select photo ${i + 1}`}
                      className={`relative w-16 h-16 rounded-xl overflow-hidden shrink-0 border-2 transition-all ${
                        i === imgIdx
                          ? "border-primary ring-2 ring-primary/25"
                          : "border-transparent opacity-70 hover:opacity-100"
                      }`}
                    >
                      <SafeImage
                        src={src}
                        alt={`Thumbnail ${i + 1}`}
                        category={item.category}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Title & Location */}
            <div>
              <h2 id="product-modal-title" className="text-xl sm:text-2xl font-extrabold leading-tight">
                {item.title}
              </h2>
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-muted-foreground">
                <span className="inline-flex items-center gap-1">
                  <FiMapPin className="w-4 h-4 text-primary" />
                  {item.distanceKm} km away • {item.neighborhood}, {item.city}
                </span>
                <span className="inline-flex items-center gap-1 font-medium text-foreground">
                  <FiStar className="w-4 h-4 text-amber-500 fill-amber-500" />
                  {item.owner?.rating?.toFixed(1) || "4.8"} ({item.owner?.reviewCount || 0} reviews)
                </span>
              </div>
              <p className="mt-1.5 inline-flex items-center gap-1 text-xs text-muted-foreground">
                <FiLock className="w-3.5 h-3.5" />
                Exact pickup address &amp; owner phone stay hidden until booking is confirmed.
              </p>
            </div>

            {/* Description */}
            <section>
              <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-2">
                Description
              </h3>
              <p className="text-sm leading-relaxed text-foreground/90">
                {item.description}
              </p>
            </section>

            {/* Specifications */}
            {item.specs && Object.keys(item.specs).length > 0 && (
              <section>
                <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-2.5">
                  Item Specifications
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {Object.entries(item.specs).map(([k, v]) => (
                    <div
                      key={k}
                      className="rounded-xl border border-border bg-muted/40 px-3.5 py-2.5"
                    >
                      <p className="text-[11px] font-medium text-muted-foreground">{k}</p>
                      <p className="text-sm font-semibold mt-0.5">{v}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Owner Rules & Handover */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-2xl border border-border p-4 bg-muted/25">
                <h3 className="text-sm font-bold mb-2">Owner Rules</h3>
                <ul className="space-y-1.5 text-xs text-muted-foreground">
                  {(item.rules || ["Return clean and in original condition"]).map((r, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <FiCheckCircle className="w-3.5 h-3.5 text-success shrink-0 mt-0.5" />
                      <span>{r}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-2xl border border-border p-4 bg-muted/25">
                <h3 className="text-sm font-bold mb-2 flex items-center gap-1.5">
                  <FiTruck className="w-4 h-4 text-primary" />
                  Handover Options
                </h3>
                <div className="flex flex-wrap gap-2">
                  {(item.handoverOptions || ["In-person pickup"]).map((opt) => (
                    <span
                      key={opt}
                      className="text-xs font-medium px-2.5 py-1 rounded-lg bg-background border border-border"
                    >
                      {opt}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT: Sticky Calculator + Actions + Owner Profile */}
          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-2xl border border-border bg-muted/30 p-5 space-y-4 shadow-sm">
              {/* Pricing Headline */}
              <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-border">
                {item.ratePerDay ? (
                  <div>
                    <span className="text-2xl font-extrabold">
                      {formatCurrency(item.ratePerDay)}
                    </span>
                    <span className="text-sm text-muted-foreground"> / day</span>
                    {item.ratePerWeek && (
                      <p className="text-xs text-muted-foreground">
                        Weekly rate: {formatCurrency(item.ratePerWeek)}/week
                      </p>
                    )}
                  </div>
                ) : (
                  <div>
                    <span className="text-2xl font-extrabold">
                      {formatCurrency(item.salePrice)}
                    </span>
                    <span className="text-sm text-muted-foreground"> outright buy</span>
                  </div>
                )}

                {item.instantBooking && item.listingType !== "sell" && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-success/15 text-success">
                    <FiZap className="w-3.5 h-3.5" />
                    Instant Book
                  </span>
                )}
              </div>

              {/* Rental Date Picker + Live Cost Calculator */}
              {item.ratePerDay && costBreakdown && (
                <div className="space-y-3">
                  <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    <FiCalendar className="w-3.5 h-3.5 text-primary" />
                    Select Rental Dates (min {item.minRentalDays || 1} day)
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <label className="block">
                      <span className="text-[11px] font-medium text-muted-foreground">
                        Start Date
                      </span>
                      <input
                        type="date"
                        value={startDate}
                        onChange={(e) => {
                          setStartDate(e.target.value);
                          setDateError("");
                        }}
                        className="mt-1 w-full h-10 px-2.5 rounded-xl border border-input bg-background text-xs font-medium"
                      />
                    </label>
                    <label className="block">
                      <span className="text-[11px] font-medium text-muted-foreground">
                        End Date
                      </span>
                      <input
                        type="date"
                        value={endDate}
                        min={startDate}
                        onChange={(e) => {
                          setEndDate(e.target.value);
                          setDateError("");
                        }}
                        className="mt-1 w-full h-10 px-2.5 rounded-xl border border-input bg-background text-xs font-medium"
                      />
                    </label>
                  </div>

                  {dateError && (
                    <p className="text-xs font-medium text-destructive" role="alert">
                      {dateError}
                    </p>
                  )}

                  {/* Live Breakdown */}
                  <div className="rounded-xl bg-background border border-border p-3.5 space-y-2 text-sm">
                    <div className="flex justify-between text-muted-foreground">
                      <span>
                        {costBreakdown.days} day{costBreakdown.days > 1 ? "s" : ""} ×{" "}
                        {formatCurrency(item.ratePerDay)}
                      </span>
                      <span className="text-foreground font-medium">
                        {formatCurrency(costBreakdown.subtotal)}
                      </span>
                    </div>
                    <div className="flex justify-between text-amber-700 dark:text-amber-300">
                      <span>Refundable Security Deposit</span>
                      <span className="font-medium">
                        {formatCurrency(costBreakdown.deposit)}
                      </span>
                    </div>
                    <div className="flex justify-between text-muted-foreground">
                      <span>Escrow Service Fee (5%)</span>
                      <span className="text-foreground font-medium">
                        {formatCurrency(costBreakdown.serviceFee)}
                      </span>
                    </div>
                    <div className="pt-2 border-t border-border flex justify-between font-extrabold text-base">
                      <span>Total Cost</span>
                      <span className="text-primary">
                        {formatCurrency(costBreakdown.total)}
                      </span>
                    </div>
                  </div>

                  <Button
                    onClick={handleRequestRental}
                    disabled={submitting}
                    className="w-full h-11 rounded-xl font-bold text-sm bg-primary hover:bg-indigo-700"
                  >
                    {submitting
                      ? "Processing..."
                      : item.instantBooking
                      ? "Request Rental (Instant)"
                      : "Request Rental"}
                  </Button>
                </div>
              )}

              {/* Buy Now Button */}
              {item.salePrice && (
                <Button
                  onClick={handleBuyNow}
                  disabled={submitting}
                  variant={item.ratePerDay ? "outline" : "default"}
                  className={`w-full h-11 rounded-xl font-bold text-sm ${
                    item.ratePerDay
                      ? "border-royal text-royal hover:bg-royal/10"
                      : "bg-primary hover:bg-indigo-700"
                  }`}
                >
                  Buy Now — {formatCurrency(item.salePrice)}
                </Button>
              )}

              {/* Swap CTA */}
              {item.exchangeAvailable && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    onClose();
                    router.push(`/exchange?propose=${encodeURIComponent(item.id)}`);
                  }}
                  className="w-full h-10 rounded-xl font-semibold text-sm border-exchange text-exchange hover:bg-exchange/10 gap-2"
                >
                  <FiRepeat className="w-4 h-4" />
                  Propose Exchange
                </Button>
              )}

              {/* Message Owner */}
              <Button
                type="button"
                variant="ghost"
                onClick={() => setChatOpen((p) => !p)}
                className="w-full h-10 rounded-xl font-semibold text-sm gap-2 hover:bg-muted"
              >
                <FiMessageSquare className="w-4 h-4" />
                {chatOpen ? "Hide Message Thread" : "Message Owner"}
              </Button>

              {chatOpen && (
                <div className="rounded-xl border border-border bg-background p-3 space-y-2.5">
                  <div className="max-h-40 overflow-y-auto space-y-2 pr-1">
                    {threadMessages.map((m, i) => (
                      <div
                        key={m.id || i}
                        className={`text-xs rounded-xl px-3 py-2 ${
                          m.sender === "You" || m.sender === username
                            ? "bg-primary text-primary-foreground ml-6"
                            : "bg-muted text-foreground mr-6"
                        }`}
                      >
                        <p className="font-semibold opacity-85 mb-0.5">{m.sender}</p>
                        <p>{m.text}</p>
                      </div>
                    ))}
                  </div>
                  <form onSubmit={handleSendChat} className="flex gap-2">
                    <input
                      type="text"
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      placeholder="Ask about condition or pickup..."
                      aria-label="Message owner"
                      className="flex-1 h-9 px-3 rounded-lg border border-input bg-background text-xs"
                    />
                    <Button type="submit" size="sm" className="h-9 px-3" aria-label="Send message">
                      <FiSend className="w-3.5 h-3.5" />
                    </Button>
                  </form>
                </div>
              )}

              {/* Escrow Guarantee Note */}
              <p className="flex items-start gap-2 text-[11px] text-muted-foreground leading-relaxed pt-1">
                <FiShield className="w-4 h-4 text-success shrink-0 mt-0.5" />
                <span>
                  Protected by <strong>Rent App Escrow</strong>: funds are held securely
                  until you verify item condition at handover.
                </span>
              </p>
            </div>

            {/* Owner Profile Card */}
            <div className="rounded-2xl border border-border bg-card p-4 flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-full bg-primary/15 text-primary flex items-center justify-center font-extrabold text-base shrink-0">
                {(item.owner?.name || "O").slice(0, 2).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <p className="text-sm font-bold truncate">{item.owner?.name}</p>
                  {item.owner?.verified && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-success/15 text-success">
                      <FiCheckCircle className="w-3 h-3" />
                      ID Verified
                    </span>
                  )}
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Replies {item.owner?.responseTime || "~30 min"} • Member since{" "}
                  {item.owner?.memberSince || "2024"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Fullscreen Lightbox */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-[80] bg-black/95 flex items-center justify-center p-4"
          onClick={(e) => {
            e.stopPropagation();
            setLightboxOpen(false);
          }}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="Close zoomed image"
            className="absolute top-4 right-4 h-10 w-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center"
          >
            <FiX className="w-5 h-5" />
          </button>
          <SafeImage
            src={images[imgIdx]}
            alt={item.title}
            category={item.category}
            loading="eager"
            className="max-w-full max-h-[88vh] object-contain rounded-xl"
          />
        </div>
      )}
    </div>
  );
};

export default ProductDetailModal;
