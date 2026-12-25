"use client";
import React, { useContext, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  FiCalendar,
  FiMapPin,
  FiSearch,
  FiSliders,
  FiX,
} from "react-icons/fi";
import { AppContext } from "@/context/AppContext";
import { CATEGORIES, CONDITION_OPTIONS } from "@/data/marketplaceData";
import { formatCurrency, sanitizeText } from "@/lib/security";
import MarketplaceProductCard from "./MarketplaceProductCard";
import ProductDetailModal from "./ProductDetailModal";
import { Button } from "./ui/button";

const DISTANCE_STEPS = [2, 5, 10, 25, 50];

const CatalogSkeleton = () => (
  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
    {Array.from({ length: 6 }).map((_, i) => (
      <div
        key={i}
        className="rounded-2xl border border-border bg-card overflow-hidden"
      >
        <div className="h-52 skeleton-shimmer" />
        <div className="p-4 space-y-3">
          <div className="h-3 w-24 rounded skeleton-shimmer" />
          <div className="h-4 w-5/6 rounded skeleton-shimmer" />
          <div className="h-3 w-2/3 rounded skeleton-shimmer" />
          <div className="h-6 w-1/3 rounded skeleton-shimmer mt-2" />
        </div>
      </div>
    ))}
  </div>
);

const CatalogBrowser = ({ defaultTransactionType = "all" }) => {
  const searchParams = useSearchParams();
  const { listings, hydrated, selectedLocation } = useContext(AppContext);

  const [query, setQuery] = useState("");
  const [cityQuery, setCityQuery] = useState("");
  const [distanceIdx, setDistanceIdx] = useState(4); // 50 km default so all seed items appear initially
  const [txType, setTxType] = useState(defaultTransactionType); // all | rent | sell
  const [rateFrequency, setRateFrequency] = useState(
    defaultTransactionType === "sell" ? "buy" : "day"
  );
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedSubcategory, setSelectedSubcategory] = useState("all");
  const [selectedConditions, setSelectedConditions] = useState([]);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [sortBy, setSortBy] = useState("relevance");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [activeItem, setActiveItem] = useState(null);

  // Sync URL query params (?q=, ?category=, ?item=)
  useEffect(() => {
    const qParam = searchParams.get("q");
    const catParam = searchParams.get("category");
    const itemParam = searchParams.get("item");
    if (qParam !== null) setQuery(qParam);
    if (catParam) {
      setSelectedCategory(catParam);
      setSelectedSubcategory("all");
    }
    if (itemParam && listings.length > 0) {
      const found = listings.find((l) => l.id === itemParam);
      if (found) setActiveItem(found);
    }
  }, [searchParams, listings]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") setMobileFiltersOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const maxDistance = DISTANCE_STEPS[distanceIdx] || 50;

  const activeCategoryObj = useMemo(
    () => CATEGORIES.find((c) => c.id === selectedCategory),
    [selectedCategory]
  );

  const toggleCondition = (val) => {
    setSelectedConditions((prev) =>
      prev.includes(val) ? prev.filter((c) => c !== val) : [...prev, val]
    );
  };

  const clearAllFilters = () => {
    setQuery("");
    setCityQuery("");
    setDistanceIdx(4);
    setTxType("all");
    setRateFrequency("day");
    setMinPrice("");
    setMaxPrice("");
    setSelectedCategory("all");
    setSelectedSubcategory("all");
    setSelectedConditions([]);
    setStartDate("");
    setEndDate("");
    setSortBy("relevance");
  };

  const getComparablePrice = (item) => {
    if (rateFrequency === "buy") return item.salePrice ?? item.ratePerDay ?? 0;
    if (rateFrequency === "week") return item.ratePerWeek ?? item.salePrice ?? 0;
    return item.ratePerDay ?? item.salePrice ?? 0;
  };

  const filteredListings = useMemo(() => {
    const q = sanitizeText(query).toLowerCase();
    const locQ = sanitizeText(cityQuery).toLowerCase();
    const minP = minPrice !== "" ? Number(minPrice) : null;
    const maxP = maxPrice !== "" ? Number(maxPrice) : null;

    const list = listings.filter((item) => {
      if (txType === "rent" && item.listingType === "sell") return false;
      if (txType === "sell" && item.listingType === "rent") return false;

      if (selectedCategory !== "all" && item.category !== selectedCategory) {
        return false;
      }
      if (
        selectedSubcategory !== "all" &&
        item.subcategory !== selectedSubcategory
      ) {
        return false;
      }
      if (
        selectedConditions.length > 0 &&
        !selectedConditions.includes(item.condition)
      ) {
        return false;
      }
      if (Number(item.distanceKm) > maxDistance) return false;

      if (locQ) {
        const matchesLoc =
          (item.city || "").toLowerCase().includes(locQ) ||
          (item.neighborhood || "").toLowerCase().includes(locQ) ||
          (item.pincode || "").includes(locQ);
        if (!matchesLoc) return false;
      }

      if (q) {
        const haystack = [
          item.title,
          item.brand,
          item.model,
          item.description,
          item.category,
          item.subcategory,
          item.neighborhood,
          item.city,
          ...(item.tags || []),
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      const compPrice = getComparablePrice(item);
      if (minP !== null && Number.isFinite(minP) && compPrice < minP) return false;
      if (maxP !== null && Number.isFinite(maxP) && compPrice > maxP) return false;

      if (startDate && endDate && Array.isArray(item.blockedDates)) {
        const conflict = item.blockedDates.some(
          (b) => b >= startDate && b <= endDate
        );
        if (conflict) return false;
      }

      return true;
    });

    const sorted = [...list];
    if (sortBy === "distance") {
      sorted.sort((a, b) => (a.distanceKm || 99) - (b.distanceKm || 99));
    } else if (sortBy === "price-asc") {
      sorted.sort((a, b) => getComparablePrice(a) - getComparablePrice(b));
    } else if (sortBy === "rating") {
      sorted.sort((a, b) => (b.owner?.rating || 0) - (a.owner?.rating || 0));
    }
    return sorted;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    listings,
    query,
    cityQuery,
    maxDistance,
    txType,
    rateFrequency,
    minPrice,
    maxPrice,
    selectedCategory,
    selectedSubcategory,
    selectedConditions,
    startDate,
    endDate,
    sortBy,
  ]);

  // Active Filter Pills
  const activePills = [];
  if (query.trim()) activePills.push({ label: `"${sanitizeText(query)}"`, clear: () => setQuery("") });
  if (cityQuery.trim()) activePills.push({ label: `Area: ${sanitizeText(cityQuery)}`, clear: () => setCityQuery("") });
  if (maxDistance < 50) activePills.push({ label: `Within ${maxDistance} km`, clear: () => setDistanceIdx(4) });
  if (txType !== "all") activePills.push({ label: txType === "rent" ? "For Rent" : "For Sale", clear: () => setTxType("all") });
  if (selectedCategory !== "all") activePills.push({ label: activeCategoryObj?.shortName || selectedCategory, clear: () => { setSelectedCategory("all"); setSelectedSubcategory("all"); } });
  if (selectedSubcategory !== "all") activePills.push({ label: selectedSubcategory, clear: () => setSelectedSubcategory("all") });
  selectedConditions.forEach((c) => activePills.push({ label: c, clear: () => toggleCondition(c) }));
  if (minPrice !== "" || maxPrice !== "") {
    activePills.push({
      label: `${minPrice ? formatCurrency(minPrice) : "₹0"} – ${maxPrice ? formatCurrency(maxPrice) : "Any"}`,
      clear: () => { setMinPrice(""); setMaxPrice(""); },
    });
  }
  if (startDate || endDate) {
    activePills.push({
      label: `${startDate || "Any"} → ${endDate || "Any"}`,
      clear: () => { setStartDate(""); setEndDate(""); },
    });
  }

  const filterPanel = (
    <div className="space-y-6">
      {/* Search */}
      <div>
        <label htmlFor="catalog-search" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
          Search
        </label>
        <div className="relative mt-2">
          <FiSearch className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            id="catalog-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Camera, drill, tuxedo..."
            className="w-full h-10 pl-9 pr-3 rounded-xl border border-input bg-background text-sm"
          />
        </div>
      </div>

      {/* Transaction Type Toggle */}
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
          Transaction Type
        </span>
        <div className="mt-2 grid grid-cols-3 gap-1 p-1 rounded-xl bg-muted border border-border">
          {[
            { id: "all", label: "All" },
            { id: "rent", label: "For Rent" },
            { id: "sell", label: "For Sale" },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => {
                setTxType(opt.id);
                if (opt.id === "sell") setRateFrequency("buy");
                else if (rateFrequency === "buy") setRateFrequency("day");
              }}
              aria-pressed={txType === opt.id}
              className={`py-2 rounded-lg text-xs font-semibold transition-all ${
                txType === opt.id
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Location & Distance Slider */}
      <div>
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
            <FiMapPin className="w-3.5 h-3.5 text-primary" />
            Distance
          </span>
          <span className="text-xs font-bold text-primary">Within {maxDistance} km</span>
        </div>
        <input
          type="range"
          min={0}
          max={DISTANCE_STEPS.length - 1}
          step={1}
          value={distanceIdx}
          onChange={(e) => setDistanceIdx(Number(e.target.value))}
          aria-label="Filter by maximum distance in kilometers"
          className="mt-2.5 w-full accent-indigo-600 cursor-pointer"
        />
        <div className="flex justify-between text-[10px] text-muted-foreground mt-1">
          {DISTANCE_STEPS.map((d) => (
            <span key={d}>{d}km</span>
          ))}
        </div>
        <input
          type="text"
          value={cityQuery}
          onChange={(e) => setCityQuery(e.target.value)}
          placeholder="City, area, or pincode"
          aria-label="Filter by city or pincode"
          className="mt-3 w-full h-9 px-3 rounded-xl border border-input bg-background text-xs"
        />
      </div>

      {/* Price Range & Frequency */}
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
          Price Range (₹)
        </span>
        <div className="mt-2 grid grid-cols-3 gap-1 p-1 rounded-xl bg-muted border border-border">
          {[
            { id: "day", label: "Per Day" },
            { id: "week", label: "Per Week" },
            { id: "buy", label: "Outright" },
          ].map((freq) => (
            <button
              key={freq.id}
              type="button"
              onClick={() => setRateFrequency(freq.id)}
              aria-pressed={rateFrequency === freq.id}
              className={`py-1.5 rounded-lg text-[11px] font-semibold transition-all ${
                rateFrequency === freq.id
                  ? "bg-card text-foreground shadow-sm border border-border"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {freq.label}
            </button>
          ))}
        </div>
        <div className="mt-2.5 grid grid-cols-2 gap-2">
          <input
            type="number"
            min={0}
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            placeholder="Min ₹"
            aria-label="Minimum price in rupees"
            className="h-9 px-3 rounded-xl border border-input bg-background text-xs"
          />
          <input
            type="number"
            min={0}
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            placeholder="Max ₹"
            aria-label="Maximum price in rupees"
            className="h-9 px-3 rounded-xl border border-input bg-background text-xs"
          />
        </div>
      </div>

      {/* Category & Subcategory */}
      <div className="space-y-2.5">
        <label htmlFor="catalog-category" className="text-xs font-bold uppercase tracking-wider text-muted-foreground block">
          Category
        </label>
        <select
          id="catalog-category"
          value={selectedCategory}
          onChange={(e) => {
            setSelectedCategory(e.target.value);
            setSelectedSubcategory("all");
          }}
          className="w-full h-10 px-3 rounded-xl border border-input bg-background text-sm"
        >
          <option value="all">All Categories</option>
          {CATEGORIES.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>

        {activeCategoryObj && (
          <select
            value={selectedSubcategory}
            onChange={(e) => setSelectedSubcategory(e.target.value)}
            aria-label="Filter by subcategory"
            className="w-full h-9 px-3 rounded-xl border border-input bg-background text-xs"
          >
            <option value="all">All {activeCategoryObj.shortName}</option>
            {activeCategoryObj.subcategories.map((sub) => (
              <option key={sub} value={sub}>
                {sub}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Condition Chips */}
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
          Condition
        </span>
        <div className="mt-2 flex flex-wrap gap-2">
          {CONDITION_OPTIONS.map((c) => {
            const active = selectedConditions.includes(c.value);
            return (
              <button
                key={c.value}
                type="button"
                onClick={() => toggleCondition(c.value)}
                aria-pressed={active}
                title={c.tooltip}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                  active
                    ? "bg-primary text-primary-foreground border-primary shadow-sm"
                    : "bg-background text-foreground border-border hover:border-primary/50"
                }`}
              >
                {c.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Availability Dates */}
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
          <FiCalendar className="w-3.5 h-3.5 text-primary" />
          Availability Window
        </span>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            aria-label="Availability start date"
            className="h-9 px-2 rounded-xl border border-input bg-background text-[11px]"
          />
          <input
            type="date"
            value={endDate}
            min={startDate}
            onChange={(e) => setEndDate(e.target.value)}
            aria-label="Availability end date"
            className="h-9 px-2 rounded-xl border border-input bg-background text-[11px]"
          />
        </div>
      </div>

      {activePills.length > 0 && (
        <Button
          type="button"
          variant="outline"
          onClick={clearAllFilters}
          className="w-full rounded-xl text-xs font-semibold"
        >
          Clear All Filters
        </Button>
      )}
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-border">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-primary mb-1">
            Verified Peer-to-Peer Catalog
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            {txType === "sell"
              ? "Buy Quality Pre-Owned & New Gear"
              : txType === "rent"
              ? "Rent Items Nearby"
              : "Rent & Buy Marketplace"}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {filteredListings.length} listing{filteredListings.length === 1 ? "" : "s"} near{" "}
            <strong className="text-foreground">
              {selectedLocation?.label || "Indiranagar, Bengaluru"}
            </strong>
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Mobile Filter Trigger */}
          <Button
            type="button"
            variant="outline"
            onClick={() => setMobileFiltersOpen(true)}
            className="lg:hidden rounded-xl gap-2 text-sm font-semibold"
          >
            <FiSliders className="w-4 h-4" />
            Filters
            {activePills.length > 0 && (
              <span className="ml-1 px-1.5 py-0.5 text-[10px] rounded-full bg-primary text-primary-foreground">
                {activePills.length}
              </span>
            )}
          </Button>

          {/* Sort Select */}
          <label className="flex items-center gap-2 text-xs text-muted-foreground">
            <span className="hidden sm:inline font-medium">Sort:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort listings"
              className="h-10 px-3 rounded-xl border border-input bg-card text-foreground text-xs sm:text-sm font-medium"
            >
              <option value="relevance">Relevance</option>
              <option value="distance">Distance (Nearest)</option>
              <option value="price-asc">Price (Low to High)</option>
              <option value="rating">Highest Rated</option>
            </select>
          </label>
        </div>
      </div>

      {/* Category Quick-Filter Chips */}
      <div className="flex gap-2 overflow-x-auto scroll-hide py-4">
        <button
          type="button"
          onClick={() => {
            setSelectedCategory("all");
            setSelectedSubcategory("all");
          }}
          className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap border transition-colors ${
            selectedCategory === "all"
              ? "bg-primary text-primary-foreground border-primary"
              : "bg-card text-foreground border-border hover:border-primary/50"
          }`}
        >
          All Categories
        </button>
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => {
              setSelectedCategory(c.id);
              setSelectedSubcategory("all");
            }}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap border transition-colors ${
              selectedCategory === c.id
                ? "bg-primary text-primary-foreground border-primary"
                : "bg-card text-foreground border-border hover:border-primary/50"
            }`}
          >
            {c.shortName}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-2">
        {/* Sticky Desktop Sidebar Filters */}
        <aside className="hidden lg:block lg:col-span-3">
          <div className="sticky top-20 rounded-2xl border border-border bg-card p-5 shadow-sm max-h-[calc(100vh-6rem)] overflow-y-auto">
            <h2 className="text-sm font-bold flex items-center gap-2 mb-5 pb-3 border-b border-border">
              <FiSliders className="w-4 h-4 text-primary" />
              Filters &amp; Discovery
            </h2>
            {filterPanel}
          </div>
        </aside>

        {/* Main Results Area */}
        <div className="lg:col-span-9 space-y-5">
          {/* Active Filter Pills */}
          {activePills.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              {activePills.map((pill) => (
                <button
                  key={pill.label}
                  type="button"
                  onClick={pill.clear}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-accent text-accent-foreground border border-primary/20 text-xs font-semibold hover:bg-primary/15 transition-colors"
                >
                  <span>{pill.label}</span>
                  <FiX className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              ))}
              <button
                type="button"
                onClick={clearAllFilters}
                className="text-xs font-semibold text-destructive hover:underline ml-1"
              >
                Clear All Filters
              </button>
            </div>
          )}

          {!hydrated ? (
            <CatalogSkeleton />
          ) : filteredListings.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-border bg-card py-16 px-6 text-center">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-muted flex items-center justify-center mb-4">
                <FiMapPin className="w-6 h-6 text-muted-foreground" />
              </div>
              <h2 className="text-lg font-bold">No items found in this area</h2>
              <p className="mt-1.5 text-sm text-muted-foreground max-w-md mx-auto">
                Try expanding your distance slider, clearing category or condition
                filters, or searching a broader keyword.
              </p>
              <Button
                type="button"
                onClick={clearAllFilters}
                className="mt-5 rounded-xl font-semibold"
              >
                Reset All Filters
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {filteredListings.map((item) => (
                <MarketplaceProductCard
                  key={item.id}
                  item={item}
                  rateFrequency={rateFrequency}
                  onSelect={setActiveItem}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div
          className="fixed inset-0 z-[70] lg:hidden bg-slate-950/60 backdrop-blur-sm flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Filter listings"
          onClick={() => setMobileFiltersOpen(false)}
        >
          <div
            className="w-full max-w-sm bg-card text-card-foreground h-full overflow-y-auto p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 mb-5 border-b border-border">
              <h2 className="text-base font-bold flex items-center gap-2">
                <FiSliders className="w-4 h-4 text-primary" />
                Filters
              </h2>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
                className="h-9 w-9 rounded-full flex items-center justify-center hover:bg-muted"
              >
                <FiX className="w-5 h-5" />
              </button>
            </div>
            {filterPanel}
            <div className="mt-6 pt-4 border-t border-border">
              <Button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="w-full rounded-xl font-bold"
              >
                Show {filteredListings.length} Results
              </Button>
            </div>
          </div>
        </div>
      )}

      {activeItem && (
        <ProductDetailModal
          item={activeItem}
          onClose={() => setActiveItem(null)}
        />
      )}
    </div>
  );
};

export default CatalogBrowser;
