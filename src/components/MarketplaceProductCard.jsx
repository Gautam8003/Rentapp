"use client";
import React, { useContext, useState } from "react";
import {
  FiCheckCircle,
  FiChevronLeft,
  FiChevronRight,
  FiHeart,
  FiMapPin,
  FiRepeat,
  FiShield,
  FiStar,
  FiZap,
} from "react-icons/fi";
import { AppContext } from "@/context/AppContext";
import { CONDITION_OPTIONS, CATEGORIES } from "@/data/marketplaceData";
import { formatCurrency } from "@/lib/security";
import SafeImage from "./ui/SafeImage";

const MarketplaceProductCard = ({
  item,
  onSelect,
  rateFrequency = "day", // "day" | "week" | "buy"
  showSwapBadge = true,
}) => {
  const { wishlist, toggleWishlist } = useContext(AppContext);
  const [imgIndex, setImgIndex] = useState(0);

  const images =
    Array.isArray(item.images) && item.images.length > 0 ? item.images : [""];
  const isSaved = wishlist.includes(item.id);
  const conditionMeta =
    CONDITION_OPTIONS.find((c) => c.value === item.condition) ||
    CONDITION_OPTIONS[2];
  const categoryName =
    CATEGORIES.find((c) => c.id === item.category)?.shortName || item.category;

  const prevImage = (e) => {
    e.stopPropagation();
    setImgIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const nextImage = (e) => {
    e.stopPropagation();
    setImgIndex((prev) => (prev + 1) % images.length);
  };

  const handleWishlist = (e) => {
    e.stopPropagation();
    toggleWishlist(item.id);
  };

  const rentLabel =
    rateFrequency === "week" && item.ratePerWeek
      ? `${formatCurrency(item.ratePerWeek)}/week`
      : item.ratePerDay
      ? `${formatCurrency(item.ratePerDay)}/day`
      : null;

  return (
    <article
      onClick={() => onSelect && onSelect(item)}
      onKeyDown={(e) => {
        if ((e.key === "Enter" || e.key === " ") && onSelect) {
          e.preventDefault();
          onSelect(item);
        }
      }}
      tabIndex={onSelect ? 0 : undefined}
      role={onSelect ? "button" : undefined}
      aria-label={`View details for ${item.title}`}
      className="group flex flex-col rounded-2xl border border-border bg-card text-card-foreground overflow-hidden shadow-sm hover:shadow-xl hover:border-primary/40 transition-all duration-300 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      {/* Multi-image Thumbnail Carousel */}
      <div className="relative h-52 sm:h-56 bg-muted overflow-hidden shrink-0">
        <SafeImage
          src={images[imgIndex]}
          alt={`${item.title} photo ${imgIndex + 1}`}
          category={item.category}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />

        {/* Subtle gradient for overlay legibility */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-black/45 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/50 to-transparent" />

        {/* Top Left Condition Badge */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <span
            className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border backdrop-blur-sm ${conditionMeta.color}`}
          >
            {item.condition}
          </span>
          {showSwapBadge && item.exchangeAvailable && (
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-exchange text-white shadow-sm">
              <FiRepeat className="w-3 h-3" aria-hidden="true" />
              Swap
            </span>
          )}
        </div>

        {/* Wishlist Heart */}
        <button
          type="button"
          onClick={handleWishlist}
          aria-label={isSaved ? `Remove ${item.title} from saved` : `Save ${item.title}`}
          aria-pressed={isSaved}
          className={`absolute top-3 right-3 h-8 w-8 rounded-full flex items-center justify-center backdrop-blur-md transition-all ${
            isSaved
              ? "bg-rose-600 text-white shadow-md scale-105"
              : "bg-white/90 text-slate-700 hover:bg-white hover:text-rose-600"
          }`}
        >
          <FiHeart className={`w-4 h-4 ${isSaved ? "fill-current" : ""}`} />
        </button>

        {/* Carousel Prev/Next Controls */}
        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={prevImage}
              aria-label="Previous image"
              className="absolute left-2 top-1/2 -translate-y-1/2 h-7 w-7 rounded-full bg-black/55 hover:bg-black/75 text-white flex items-center justify-center opacity-100 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 transition-opacity"
            >
              <FiChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={nextImage}
              aria-label="Next image"
              className="absolute right-2 top-1/2 -translate-y-1/2 h-7 w-7 rounded-full bg-black/55 hover:bg-black/75 text-white flex items-center justify-center opacity-100 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 transition-opacity"
            >
              <FiChevronRight className="w-4 h-4" />
            </button>
            <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex gap-1.5">
              {images.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setImgIndex(idx);
                  }}
                  aria-label={`View image ${idx + 1}`}
                  className={`h-1.5 rounded-full transition-all ${
                    idx === imgIndex ? "w-4 bg-white" : "w-1.5 bg-white/60"
                  }`}
                />
              ))}
            </div>
          </>
        )}

        {/* Booking Mode Pill */}
        <div className="absolute bottom-2.5 left-3">
          {item.listingType === "sell" ? (
            <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-md bg-slate-900/80 text-white backdrop-blur-sm">
              For Sale
            </span>
          ) : item.instantBooking ? (
            <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-md bg-success/95 text-white shadow-sm">
              <FiZap className="w-3 h-3" aria-hidden="true" />
              Instant Booking Available
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-md bg-royal/95 text-white shadow-sm">
              Request to Rent
            </span>
          )}
        </div>
      </div>

      {/* Card Body */}
      <div className="flex flex-col flex-1 p-4">
        <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground mb-1">
          <span className="font-medium text-primary truncate">{categoryName}</span>
          {item.owner?.rating && (
            <span className="inline-flex items-center gap-1 font-semibold text-foreground shrink-0">
              <FiStar className="w-3.5 h-3.5 text-amber-500 fill-amber-500" aria-hidden="true" />
              {item.owner.rating.toFixed(1)}
              <span className="text-muted-foreground font-normal">
                ({item.owner.reviewCount})
              </span>
            </span>
          )}
        </div>

        <h3 className="text-sm sm:text-[15px] font-bold leading-snug line-clamp-2 group-hover:text-primary transition-colors min-h-[2.6rem]">
          {item.title}
        </h3>

        {/* Distance & Location */}
        <p className="mt-2 flex items-center gap-1 text-xs text-muted-foreground truncate">
          <FiMapPin className="w-3.5 h-3.5 text-primary/80 shrink-0" aria-hidden="true" />
          <span className="truncate">
            {item.distanceKm} km away • {item.neighborhood}, {item.city}
          </span>
        </p>

        {/* Pricing Block */}
        <div className="mt-3 pt-3 border-t border-border/70 space-y-1.5 flex-1 flex flex-col justify-end">
          <div className="flex items-baseline justify-between gap-2 flex-wrap">
            {rentLabel && rateFrequency !== "buy" ? (
              <p className="text-base font-extrabold text-foreground">
                {rentLabel.split("/")[0]}
                <span className="text-xs font-medium text-muted-foreground">
                  /{rentLabel.split("/")[1]}
                </span>
              </p>
            ) : item.salePrice ? (
              <p className="text-base font-extrabold text-foreground">
                Buy: {formatCurrency(item.salePrice)}
              </p>
            ) : null}

            {item.salePrice && rentLabel && rateFrequency !== "buy" && (
              <span className="text-xs font-semibold text-royal">
                Buy: {formatCurrency(item.salePrice)}
              </span>
            )}
          </div>

          {item.securityDeposit > 0 && item.listingType !== "sell" && (
            <p className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-700 dark:text-amber-300">
              <FiShield className="w-3 h-3 shrink-0" aria-hidden="true" />
              Security Deposit: {formatCurrency(item.securityDeposit)} (refundable)
            </p>
          )}

          {/* Owner Verified Footer */}
          <div className="pt-2 flex items-center justify-between text-[11px] text-muted-foreground">
            <span className="inline-flex items-center gap-1 truncate font-medium text-foreground/85">
              {item.owner?.verified && (
                <FiCheckCircle
                  className="w-3.5 h-3.5 text-success shrink-0"
                  aria-label="Verified owner"
                />
              )}
              <span className="truncate">{item.owner?.name || "Owner"}</span>
            </span>
            <span className="text-primary font-semibold group-hover:underline shrink-0">
              View Details →
            </span>
          </div>
        </div>
      </div>
    </article>
  );
};

export default MarketplaceProductCard;
