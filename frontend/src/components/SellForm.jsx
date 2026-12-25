"use client";
import React, { useContext, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  FiArrowLeft,
  FiArrowRight,
  FiCalendar,
  FiCheck,
  FiCheckCircle,
  FiEye,
  FiInfo,
  FiLock,
  FiMapPin,
  FiRepeat,
  FiSave,
  FiStar,
  FiTrash2,
  FiUploadCloud,
  FiX,
} from "react-icons/fi";
import { AppContext } from "@/context/AppContext";
import { useToast } from "./ui/use-toast";
import { Button } from "./ui/button";
import { CATEGORIES, CONDITION_OPTIONS } from "@/data/marketplaceData";
import {
  checkListingRateLimit,
  formatCurrency,
  recordListingSubmission,
  sanitizeText,
  validateImageFile,
} from "@/lib/security";
import MarketplaceProductCard from "./MarketplaceProductCard";

const STEPS = [
  { id: 1, label: "Type" },
  { id: 2, label: "Media" },
  { id: 3, label: "Details" },
  { id: 4, label: "Pricing" },
  { id: 5, label: "Location" },
];

const QUICK_RULES = [
  "No pets",
  "Return clean",
  "ID check at pickup",
  "No smoking",
  "Inspect together at handover",
  "Keep original accessories",
];

const HANDOVER_OPTIONS = [
  "In-person pickup",
  "Owner delivery",
  "Shipping available",
];

function fileToDataUrl(file) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : "");
    reader.onerror = () => resolve("");
    reader.readAsDataURL(file);
  });
}

const SellForm = () => {
  const router = useRouter();
  const { toast } = useToast();
  const { addUserListing, selectedLocation, username, currentUserId, isAuthenticated } =
    useContext(AppContext);

  const [step, setStep] = useState(1);
  const [mobilePreviewOpen, setMobilePreviewOpen] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const objectUrlsRef = useRef([]);

  // Step 1: Type
  const [listingType, setListingType] = useState("hybrid"); // rent | sell | hybrid
  const [exchangeAvailable, setExchangeAvailable] = useState(true);
  const [lookingFor, setLookingFor] = useState("");
  const [cashAdjustmentMax, setCashAdjustmentMax] = useState("");

  // Step 2: Media [{ id, previewUrl, dataUrl, name }]
  const [media, setMedia] = useState([]);
  const [coverIndex, setCoverIndex] = useState(0);

  // Step 3: Core Details
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0].id);
  const [subcategory, setSubcategory] = useState(CATEGORIES[0].subcategories[0]);
  const [condition, setCondition] = useState("Like New");
  const [description, setDescription] = useState("");
  const [brand, setBrand] = useState("");
  const [model, setModel] = useState("");
  const [tagInput, setTagInput] = useState("");
  const [tags, setTags] = useState([]);

  // Step 4: Pricing & Terms
  const [ratePerDay, setRatePerDay] = useState("");
  const [ratePerWeek, setRatePerWeek] = useState("");
  const [securityDeposit, setSecurityDeposit] = useState("");
  const [salePrice, setSalePrice] = useState("");
  const [minRentalDays, setMinRentalDays] = useState("1");
  const [rules, setRules] = useState(["Return clean", "ID check at pickup"]);
  const [lateFeeNote, setLateFeeNote] = useState("₹300/day after grace period");

  // Step 5: Location & Availability
  const [city, setCity] = useState(selectedLocation?.city || "Bengaluru");
  const [neighborhood, setNeighborhood] = useState(
    selectedLocation?.neighborhood || "Indiranagar"
  );
  const [pincode, setPincode] = useState(selectedLocation?.pincode || "560038");
  const [handoverOptions, setHandoverOptions] = useState(["In-person pickup"]);
  const [blockedDateInput, setBlockedDateInput] = useState("");
  const [blockedDates, setBlockedDates] = useState([]);

  // Cleanup any created object URLs on unmount
  useEffect(() => {
    const urlsRef = objectUrlsRef;
    return () => {
      urlsRef.current.forEach((url) => {
        try {
          URL.revokeObjectURL(url);
        } catch {
          // ignore
        }
      });
    };
  }, []);

  const activeCategoryObj = useMemo(
    () => CATEGORIES.find((c) => c.id === category) || CATEGORIES[0],
    [category]
  );

  const handleCategoryChange = (nextCatId) => {
    setCategory(nextCatId);
    const cat = CATEGORIES.find((c) => c.id === nextCatId);
    setSubcategory(cat?.subcategories?.[0] || "General");
  };

  const handleAddFiles = async (fileList) => {
    const incoming = Array.from(fileList || []);
    if (incoming.length === 0) return;

    const remainingSlots = Math.max(0, 6 - media.length);
    if (remainingSlots === 0) {
      setErrors((e) => ({ ...e, media: "Maximum 6 photos allowed per listing." }));
      return;
    }

    const accepted = [];
    for (const file of incoming.slice(0, remainingSlots)) {
      const check = validateImageFile(file);
      if (!check.valid) {
        setErrors((e) => ({ ...e, media: check.error }));
        continue;
      }
      const previewUrl = URL.createObjectURL(file);
      objectUrlsRef.current.push(previewUrl);
      const dataUrl = await fileToDataUrl(file);
      accepted.push({
        id: `img-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        previewUrl,
        dataUrl,
        name: file.name,
      });
    }

    if (accepted.length > 0) {
      setMedia((prev) => [...prev, ...accepted]);
      setErrors((e) => ({ ...e, media: undefined }));
    }
  };

  const removeMedia = (idx) => {
    const removed = media[idx];
    if (removed?.previewUrl) {
      try {
        URL.revokeObjectURL(removed.previewUrl);
      } catch {
        // ignore
      }
    }
    const next = media.filter((_, i) => i !== idx);
    setMedia(next);
    if (coverIndex >= next.length) setCoverIndex(Math.max(0, next.length - 1));
    else if (idx < coverIndex) setCoverIndex((c) => Math.max(0, c - 1));
  };

  const moveMedia = (idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= media.length) return;
    const next = [...media];
    [next[idx], next[target]] = [next[target], next[idx]];
    setMedia(next);
    if (coverIndex === idx) setCoverIndex(target);
    else if (coverIndex === target) setCoverIndex(idx);
  };

  const orderedImages = useMemo(() => {
    if (media.length === 0) return [];
    const cover = media[coverIndex] || media[0];
    const rest = media.filter((m) => m.id !== cover.id);
    return [cover, ...rest].map((m) => m.dataUrl || m.previewUrl);
  }, [media, coverIndex]);

  const toggleRule = (rule) => {
    setRules((prev) =>
      prev.includes(rule) ? prev.filter((r) => r !== rule) : [...prev, rule]
    );
  };

  const toggleHandover = (opt) => {
    setHandoverOptions((prev) =>
      prev.includes(opt) ? prev.filter((o) => o !== opt) : [...prev, opt]
    );
  };

  const addTag = (e) => {
    e.preventDefault();
    const cleaned = sanitizeText(tagInput).toLowerCase();
    if (!cleaned || tags.includes(cleaned) || tags.length >= 8) return;
    setTags((prev) => [...prev, cleaned]);
    setTagInput("");
  };

  const addBlockedDate = () => {
    if (!blockedDateInput || blockedDates.includes(blockedDateInput)) return;
    setBlockedDates((prev) => [...prev, blockedDateInput].sort());
    setBlockedDateInput("");
  };

  const validateStep = (targetStep) => {
    const nextErrors = {};
    if (targetStep === 3) {
      if (sanitizeText(title).length < 4) {
        nextErrors.title = "Enter a clear title (at least 4 characters).";
      }
      if (sanitizeText(description).length < 15) {
        nextErrors.description = "Add at least 15 characters describing condition and accessories.";
      }
    }
    if (targetStep === 4) {
      if (listingType !== "sell") {
        if (!ratePerDay || Number(ratePerDay) <= 0) {
          nextErrors.ratePerDay = "Enter a valid daily rental rate in ₹.";
        }
        if (securityDeposit === "" || Number(securityDeposit) < 0) {
          nextErrors.securityDeposit = "Enter a refundable security deposit (0 or higher).";
        }
      }
      if (listingType !== "rent") {
        if (!salePrice || Number(salePrice) <= 0) {
          nextErrors.salePrice = "Enter a valid sale price in ₹.";
        }
      }
    }
    if (targetStep === 5) {
      if (!sanitizeText(city)) nextErrors.city = "City is required.";
      if (!sanitizeText(neighborhood)) nextErrors.neighborhood = "Area / Neighborhood is required.";
      if (!/^\d{6}$/.test(pincode.trim())) {
        nextErrors.pincode = "Enter a valid 6-digit Indian pincode.";
      }
      if (handoverOptions.length === 0) {
        nextErrors.handover = "Select at least one handover option.";
      }
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const goNext = () => {
    if (!validateStep(step)) return;
    setStep((s) => Math.min(5, s + 1));
  };

  const buildPreviewItem = (status = "Pending Verification") => ({
    id: "preview",
    title: sanitizeText(title) || "Your Listing Title Preview",
    brand: sanitizeText(brand),
    model: sanitizeText(model),
    category,
    subcategory,
    listingType,
    exchangeAvailable,
    condition,
    ratePerDay: listingType !== "sell" ? Number(ratePerDay) || 500 : null,
    ratePerWeek: listingType !== "sell" ? Number(ratePerWeek) || null : null,
    salePrice: listingType !== "rent" ? Number(salePrice) || 12000 : null,
    securityDeposit: listingType !== "sell" ? Number(securityDeposit) || 0 : 0,
    minRentalDays: Math.max(1, Number(minRentalDays) || 1),
    distanceKm: 0.4,
    neighborhood: sanitizeText(neighborhood) || "Your Area",
    city: sanitizeText(city) || "Bengaluru",
    pincode: pincode.trim() || "560038",
    instantBooking: true,
    handoverOptions,
    status,
    images:
      orderedImages.length > 0
        ? orderedImages
        : [activeCategoryObj?.image || ""],
    owner: {
      id: currentUserId || "u-you",
      name: username || "You (Owner)",
      avatar: "",
      verified: isAuthenticated,
      rating: 5.0,
      reviewCount: 1,
      responseTime: "~10 min",
      memberSince: "2026",
    },
    description: sanitizeText(description),
    specs: {
      ...(brand ? { Brand: sanitizeText(brand) } : {}),
      ...(model ? { Model: sanitizeText(model) } : {}),
      Condition: condition,
    },
    rules: [...rules, ...(lateFeeNote ? [`Late fee: ${sanitizeText(lateFeeNote)}`] : [])],
    tags,
    blockedDates,
    exchangeInfo: exchangeAvailable
      ? {
          lookingFor: sanitizeText(lookingFor) || "Open to reasonable swap offers",
          lookingForCategory: category,
          cashAdjustmentMax: Number(cashAdjustmentMax) || 0,
          cashDirection: "either",
          swapZone: `${sanitizeText(neighborhood) || "Public"} Safe Swap Zone`,
        }
      : null,
  });

  const handleSubmitListing = (mode) => {
    // mode: "Draft" | "Pending Verification"
    if (submitting) return;
    if (mode !== "Draft") {
      for (const s of [3, 4, 5]) {
        if (!validateStep(s)) {
          setStep(s);
          toast({
            variant: "destructive",
            title: "Please fix highlighted fields",
            description: `Check Step ${s} before publishing your listing.`,
          });
          return;
        }
      }
      const limit = checkListingRateLimit();
      if (!limit.allowed) {
        toast({
          variant: "destructive",
          title: "Submission cooldown active",
          description: `For marketplace safety, please wait ${limit.retryAfterSec}s before creating another listing.`,
        });
        return;
      }
    }

    setSubmitting(true);
    try {
      const payload = buildPreviewItem(mode);
      delete payload.id;
      addUserListing(payload);
      if (mode !== "Draft") recordListingSubmission();

      toast({
        title: mode === "Draft" ? "Draft saved!" : "Listing submitted!",
        description:
          mode === "Draft"
            ? "You can finish and publish it anytime from your Dashboard."
            : "Status: Pending Verification. Track it in your Dashboard.",
      });
      router.push("/dashboard?tab=listings");
    } finally {
      setSubmitting(false);
    }
  };

  const previewItem = buildPreviewItem("Preview");

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-primary mb-1">
            5-Step Listing Wizard
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            List an Item to Rent, Sell or Swap
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Publish in under 2 minutes with protected escrow deposits and privacy-safe pickup zones.
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          onClick={() => setMobilePreviewOpen(true)}
          className="lg:hidden rounded-xl gap-2 self-start"
        >
          <FiEye className="w-4 h-4" />
          View Live Preview
        </Button>
      </div>

      {/* Step Progress Bar */}
      <nav aria-label="Listing wizard steps" className="mb-8">
        <ol className="grid grid-cols-5 gap-2 sm:gap-3">
          {STEPS.map((s) => {
            const done = step > s.id;
            const current = step === s.id;
            return (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => setStep(s.id)}
                  aria-current={current ? "step" : undefined}
                  className={`w-full flex flex-col sm:flex-row items-center justify-center gap-1.5 sm:gap-2 px-2 py-2.5 rounded-xl border text-xs font-semibold transition-all ${
                    current
                      ? "bg-primary text-primary-foreground border-primary shadow-sm"
                      : done
                      ? "bg-success/10 text-success border-success/30"
                      : "bg-card text-muted-foreground border-border hover:border-primary/40"
                  }`}
                >
                  <span
                    className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 ${
                      current
                        ? "bg-white/25 text-white"
                        : done
                        ? "bg-success text-white"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {done ? <FiCheck className="w-3 h-3" /> : s.id}
                  </span>
                  <span className="truncate">{s.label}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* LEFT: Active Wizard Form */}
        <div className="lg:col-span-8 rounded-3xl border border-border bg-card p-5 sm:p-8 shadow-sm space-y-6">
          {/* STEP 1: LISTING TYPE */}
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold">How would you like to list this item?</h2>
                <p className="text-sm text-muted-foreground mt-1">
                  Choose a single mode or unlock hybrid income with both Rent &amp; Sell.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {[
                  {
                    id: "rent",
                    title: "Rent Only",
                    desc: "Keep ownership and earn recurring income per day or week.",
                    badge: "Popular",
                  },
                  {
                    id: "sell",
                    title: "Sell Only",
                    desc: "One-time outright sale protected by 48h escrow inspection.",
                    badge: "Fast Cash",
                  },
                  {
                    id: "hybrid",
                    title: "Rent & Sell (Hybrid)",
                    desc: "Earn while it rents out and let interested shoppers buy outright.",
                    badge: "Best Yield",
                  },
                ].map((opt) => {
                  const active = listingType === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setListingType(opt.id)}
                      aria-pressed={active}
                      className={`text-left p-5 rounded-2xl border-2 transition-all ${
                        active
                          ? "border-primary bg-accent/60 shadow-sm"
                          : "border-border hover:border-primary/40"
                      }`}
                    >
                      <span className="inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-primary/10 text-primary mb-3">
                        {opt.badge}
                      </span>
                      <h3 className="text-base font-bold">{opt.title}</h3>
                      <p className="mt-1.5 text-xs text-muted-foreground leading-relaxed">
                        {opt.desc}
                      </p>
                    </button>
                  );
                })}
              </div>

              {/* Optional Exchange Toggle */}
              <div className="rounded-2xl border border-exchange/35 bg-exchange/5 p-5 space-y-4">
                <label className="flex items-start justify-between gap-4 cursor-pointer">
                  <div>
                    <p className="text-sm font-bold flex items-center gap-2 text-foreground">
                      <FiRepeat className="w-4 h-4 text-exchange" />
                      Also open to Peer-to-Peer Exchange (Swap)
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Feature this listing in the Exchange Hub so neighbors can propose trades.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={exchangeAvailable}
                    onChange={(e) => setExchangeAvailable(e.target.checked)}
                    className="h-5 w-5 rounded accent-teal-600 mt-0.5 shrink-0"
                  />
                </label>

                {exchangeAvailable && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-exchange/20">
                    <div>
                      <label className="text-xs font-semibold block mb-1">
                        Looking For (Optional)
                      </label>
                      <input
                        type="text"
                        value={lookingFor}
                        onChange={(e) => setLookingFor(e.target.value)}
                        placeholder="e.g., Road bike, DSLR, or laptop"
                        className="w-full h-10 px-3 rounded-xl border border-input bg-background text-sm"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold block mb-1">
                        Max Cash Adjustment Accepted (₹)
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={cashAdjustmentMax}
                        onChange={(e) => setCashAdjustmentMax(e.target.value)}
                        placeholder="e.g., 5000"
                        className="w-full h-10 px-3 rounded-xl border border-input bg-background text-sm"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* STEP 2: MEDIA */}
          {step === 2 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-xl font-bold">Upload Photos</h2>
                <p className="text-sm text-muted-foreground mt-1">
                  Add up to 6 crisp photos (JPG, PNG, or WebP, max 5 MB each). First image acts as the cover.
                </p>
              </div>

              <label
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragActive(true);
                }}
                onDragLeave={() => setDragActive(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragActive(false);
                  handleAddFiles(e.dataTransfer.files);
                }}
                className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-10 text-center cursor-pointer transition-colors ${
                  dragActive
                    ? "border-primary bg-accent/60"
                    : "border-border bg-muted/30 hover:border-primary/50"
                }`}
              >
                <FiUploadCloud className="w-10 h-10 text-primary mb-3" />
                <p className="text-sm font-semibold">
                  Drag &amp; drop photos here, or{" "}
                  <span className="text-primary underline">browse files</span>
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Accepted: JPG, PNG, WebP • Max 5 MB per image • {media.length}/6 added
                </p>
                <input
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => handleAddFiles(e.target.files)}
                  className="sr-only"
                />
              </label>

              {errors.media && (
                <p className="text-xs font-medium text-destructive" role="alert">
                  {errors.media}
                </p>
              )}

              {media.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {media.map((m, idx) => {
                    const isCover = idx === coverIndex;
                    return (
                      <div
                        key={m.id}
                        className={`rounded-2xl overflow-hidden border-2 bg-muted ${
                          isCover ? "border-primary shadow-md" : "border-border"
                        }`}
                      >
                        <div className="relative h-32">
                          <img
                            src={m.previewUrl}
                            alt={`Upload preview ${idx + 1}`}
                            className="w-full h-full object-cover"
                          />
                          {isCover && (
                            <span className="absolute top-2 left-2 inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-primary text-primary-foreground">
                              <FiStar className="w-3 h-3" /> Cover
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() => removeMedia(idx)}
                            aria-label={`Remove ${m.name}`}
                            className="absolute top-2 right-2 h-7 w-7 rounded-full bg-black/65 text-white flex items-center justify-center hover:bg-destructive"
                          >
                            <FiTrash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <div className="p-2 flex items-center justify-between gap-1 bg-card text-[11px]">
                          <div className="flex gap-1">
                            <button
                              type="button"
                              onClick={() => moveMedia(idx, -1)}
                              disabled={idx === 0}
                              aria-label="Move image left"
                              className="px-1.5 py-0.5 rounded border border-border disabled:opacity-30 hover:bg-muted"
                            >
                              ←
                            </button>
                            <button
                              type="button"
                              onClick={() => moveMedia(idx, 1)}
                              disabled={idx === media.length - 1}
                              aria-label="Move image right"
                              className="px-1.5 py-0.5 rounded border border-border disabled:opacity-30 hover:bg-muted"
                            >
                              →
                            </button>
                          </div>
                          {!isCover && (
                            <button
                              type="button"
                              onClick={() => setCoverIndex(idx)}
                              className="font-semibold text-primary hover:underline"
                            >
                              Set as Cover
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* STEP 3: CORE DETAILS */}
          {step === 3 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-xl font-bold">Core Item Details</h2>
                <p className="text-sm text-muted-foreground mt-1">
                  Accurate descriptions and honest condition ratings build trust and speed up bookings.
                </p>
              </div>

              <div>
                <label htmlFor="listing-title" className="text-xs font-bold block mb-1.5">
                  Listing Title *
                </label>
                <input
                  id="listing-title"
                  type="text"
                  maxLength={90}
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    setErrors((err) => ({ ...err, title: undefined }));
                  }}
                  placeholder="e.g., Canon EOS R6 Mirrorless Camera + 24-105mm Lens"
                  className="w-full h-11 px-3.5 rounded-xl border border-input bg-background text-sm"
                />
                {errors.title && (
                  <p className="text-xs text-destructive mt-1" role="alert">
                    {errors.title}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="listing-cat" className="text-xs font-bold block mb-1.5">
                    Category *
                  </label>
                  <select
                    id="listing-cat"
                    value={category}
                    onChange={(e) => handleCategoryChange(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl border border-input bg-background text-sm"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="listing-subcat" className="text-xs font-bold block mb-1.5">
                    Subcategory
                  </label>
                  <select
                    id="listing-subcat"
                    value={subcategory}
                    onChange={(e) => setSubcategory(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl border border-input bg-background text-sm"
                  >
                    {activeCategoryObj.subcategories.map((sub) => (
                      <option key={sub} value={sub}>
                        {sub}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Condition Selector with Tooltips */}
              <div>
                <span className="text-xs font-bold block mb-2">Condition *</span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {CONDITION_OPTIONS.map((c) => {
                    const active = condition === c.value;
                    return (
                      <button
                        key={c.value}
                        type="button"
                        onClick={() => setCondition(c.value)}
                        title={c.tooltip}
                        aria-pressed={active}
                        className={`p-3 rounded-xl border text-left transition-all ${
                          active
                            ? "border-primary bg-accent/70 ring-1 ring-primary"
                            : "border-border hover:border-primary/40"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-xs font-bold">{c.label}</span>
                          <FiInfo className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                        </div>
                        <p className="text-[10px] text-muted-foreground mt-1 line-clamp-2">
                          {c.tooltip}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="listing-brand" className="text-xs font-bold block mb-1.5">
                    Brand
                  </label>
                  <input
                    id="listing-brand"
                    type="text"
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    placeholder="e.g., Bosch, Sony, Trek"
                    className="w-full h-10 px-3 rounded-xl border border-input bg-background text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="listing-model" className="text-xs font-bold block mb-1.5">
                    Model
                  </label>
                  <input
                    id="listing-model"
                    type="text"
                    value={model}
                    onChange={(e) => setModel(e.target.value)}
                    placeholder="e.g., EOS R6 Mark II"
                    className="w-full h-10 px-3 rounded-xl border border-input bg-background text-sm"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="listing-desc" className="text-xs font-bold block mb-1.5">
                  Detailed Description *
                </label>
                <textarea
                  id="listing-desc"
                  rows={4}
                  value={description}
                  onChange={(e) => {
                    setDescription(e.target.value);
                    setErrors((err) => ({ ...err, description: undefined }));
                  }}
                  placeholder="Include what accessories come in the box, usage history, and any minor cosmetic notes..."
                  className="w-full p-3.5 rounded-xl border border-input bg-background text-sm resize-y"
                />
                {errors.description && (
                  <p className="text-xs text-destructive mt-1" role="alert">
                    {errors.description}
                  </p>
                )}
              </div>

              {/* Tags */}
              <div>
                <label htmlFor="listing-tags" className="text-xs font-bold block mb-1.5">
                  Search Tags (up to 8)
                </label>
                <form onSubmit={addTag} className="flex gap-2">
                  <input
                    id="listing-tags"
                    type="text"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    placeholder="e.g., wedding, 4k, weekend"
                    className="flex-1 h-10 px-3 rounded-xl border border-input bg-background text-sm"
                  />
                  <Button type="submit" variant="outline" className="h-10 rounded-xl">
                    Add Tag
                  </Button>
                </form>
                {tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-2.5">
                    {tags.map((t) => (
                      <span
                        key={t}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-muted text-xs font-medium"
                      >
                        #{t}
                        <button
                          type="button"
                          onClick={() => setTags((prev) => prev.filter((x) => x !== t))}
                          aria-label={`Remove tag ${t}`}
                        >
                          <FiX className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* STEP 4: PRICING & TERMS */}
          {step === 4 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold">Pricing &amp; Rental Terms (INR ₹)</h2>
                <p className="text-sm text-muted-foreground mt-1">
                  Set transparent rates. Deposits are held in Rent App Escrow and auto-refunded upon safe return.
                </p>
              </div>

              {listingType !== "sell" && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label htmlFor="rate-day" className="text-xs font-bold block mb-1.5">
                      Daily Rate (₹) *
                    </label>
                    <input
                      id="rate-day"
                      type="number"
                      min={1}
                      value={ratePerDay}
                      onChange={(e) => {
                        setRatePerDay(e.target.value);
                        setErrors((err) => ({ ...err, ratePerDay: undefined }));
                      }}
                      placeholder="e.g., 850"
                      className="w-full h-11 px-3 rounded-xl border border-input bg-background text-sm"
                    />
                    {errors.ratePerDay && (
                      <p className="text-xs text-destructive mt-1" role="alert">
                        {errors.ratePerDay}
                      </p>
                    )}
                  </div>
                  <div>
                    <label htmlFor="rate-week" className="text-xs font-bold block mb-1.5">
                      Weekly Rate (₹)
                    </label>
                    <input
                      id="rate-week"
                      type="number"
                      min={1}
                      value={ratePerWeek}
                      onChange={(e) => setRatePerWeek(e.target.value)}
                      placeholder="e.g., 4500"
                      className="w-full h-11 px-3 rounded-xl border border-input bg-background text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="sec-deposit" className="text-xs font-bold block mb-1.5">
                      Security Deposit (₹) *
                    </label>
                    <input
                      id="sec-deposit"
                      type="number"
                      min={0}
                      value={securityDeposit}
                      onChange={(e) => {
                        setSecurityDeposit(e.target.value);
                        setErrors((err) => ({ ...err, securityDeposit: undefined }));
                      }}
                      placeholder="e.g., 3000"
                      className="w-full h-11 px-3 rounded-xl border border-input bg-background text-sm"
                    />
                    {errors.securityDeposit && (
                      <p className="text-xs text-destructive mt-1" role="alert">
                        {errors.securityDeposit}
                      </p>
                    )}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {listingType !== "rent" && (
                  <div>
                    <label htmlFor="sale-price" className="text-xs font-bold block mb-1.5">
                      Outright Sale Price (₹) *
                    </label>
                    <input
                      id="sale-price"
                      type="number"
                      min={1}
                      value={salePrice}
                      onChange={(e) => {
                        setSalePrice(e.target.value);
                        setErrors((err) => ({ ...err, salePrice: undefined }));
                      }}
                      placeholder="e.g., 28000"
                      className="w-full h-11 px-3 rounded-xl border border-input bg-background text-sm"
                    />
                    {errors.salePrice && (
                      <p className="text-xs text-destructive mt-1" role="alert">
                        {errors.salePrice}
                      </p>
                    )}
                  </div>
                )}

                {listingType !== "sell" && (
                  <div>
                    <label htmlFor="min-days" className="text-xs font-bold block mb-1.5">
                      Minimum Rental Duration (days)
                    </label>
                    <input
                      id="min-days"
                      type="number"
                      min={1}
                      max={30}
                      value={minRentalDays}
                      onChange={(e) => setMinRentalDays(e.target.value)}
                      className="w-full h-11 px-3 rounded-xl border border-input bg-background text-sm"
                    />
                  </div>
                )}
              </div>

              {/* Owner Rules Quick-Toggle Chips */}
              <div>
                <span className="text-xs font-bold block mb-2">Owner Rules</span>
                <div className="flex flex-wrap gap-2">
                  {QUICK_RULES.map((rule) => {
                    const active = rules.includes(rule);
                    return (
                      <button
                        key={rule}
                        type="button"
                        onClick={() => toggleRule(rule)}
                        aria-pressed={active}
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                          active
                            ? "bg-primary text-primary-foreground border-primary"
                            : "bg-background border-border hover:border-primary/40"
                        }`}
                      >
                        {active && <FiCheck className="inline w-3 h-3 mr-1" />}
                        {rule}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label htmlFor="late-fee" className="text-xs font-bold block mb-1.5">
                  Late Return / Handling Note
                </label>
                <input
                  id="late-fee"
                  type="text"
                  value={lateFeeNote}
                  onChange={(e) => setLateFeeNote(e.target.value)}
                  placeholder="e.g., ₹300/day after 2-hour grace period"
                  className="w-full h-10 px-3 rounded-xl border border-input bg-background text-sm"
                />
              </div>
            </div>
          )}

          {/* STEP 5: LOCATION & AVAILABILITY */}
          {step === 5 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold">Pickup Location &amp; Availability</h2>
                <p className="text-sm text-muted-foreground mt-1">
                  Help nearby shoppers discover your listing without exposing sensitive details.
                </p>
              </div>

              <div className="flex items-start gap-2.5 p-3.5 rounded-2xl border border-success/30 bg-success/10 text-xs text-foreground">
                <FiLock className="w-4 h-4 text-success shrink-0 mt-0.5" />
                <span>
                  <strong>Privacy Protection:</strong> Only your approximate neighborhood,
                  city, and rounded distance are public. Your exact street address and phone
                  number remain hidden until a booking or swap is confirmed.
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="loc-city" className="text-xs font-bold block mb-1.5">
                    City *
                  </label>
                  <input
                    id="loc-city"
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl border border-input bg-background text-sm"
                  />
                  {errors.city && (
                    <p className="text-xs text-destructive mt-1">{errors.city}</p>
                  )}
                </div>
                <div>
                  <label htmlFor="loc-area" className="text-xs font-bold block mb-1.5">
                    Area / Neighborhood *
                  </label>
                  <input
                    id="loc-area"
                    type="text"
                    value={neighborhood}
                    onChange={(e) => setNeighborhood(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl border border-input bg-background text-sm"
                  />
                  {errors.neighborhood && (
                    <p className="text-xs text-destructive mt-1">{errors.neighborhood}</p>
                  )}
                </div>
                <div>
                  <label htmlFor="loc-pin" className="text-xs font-bold block mb-1.5">
                    Pincode (6 digits) *
                  </label>
                  <input
                    id="loc-pin"
                    type="text"
                    maxLength={6}
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value.replace(/\D/g, ""))}
                    placeholder="560038"
                    className="w-full h-11 px-3 rounded-xl border border-input bg-background text-sm"
                  />
                  {errors.pincode && (
                    <p className="text-xs text-destructive mt-1">{errors.pincode}</p>
                  )}
                </div>
              </div>

              {/* Handover Options */}
              <div>
                <span className="text-xs font-bold block mb-2">Handover Options *</span>
                <div className="flex flex-wrap gap-2.5">
                  {HANDOVER_OPTIONS.map((opt) => {
                    const active = handoverOptions.includes(opt);
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => toggleHandover(opt)}
                        aria-pressed={active}
                        className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-all ${
                          active
                            ? "bg-primary text-primary-foreground border-primary shadow-sm"
                            : "bg-background border-border hover:border-primary/40"
                        }`}
                      >
                        {active && <FiCheck className="inline w-3.5 h-3.5 mr-1.5" />}
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {errors.handover && (
                  <p className="text-xs text-destructive mt-1">{errors.handover}</p>
                )}
              </div>

              {/* Block Unavailable Dates */}
              <div>
                <span className="text-xs font-bold flex items-center gap-1.5 mb-2">
                  <FiCalendar className="w-4 h-4 text-primary" />
                  Block Unavailable Dates (Optional)
                </span>
                <div className="flex gap-2">
                  <input
                    type="date"
                    value={blockedDateInput}
                    onChange={(e) => setBlockedDateInput(e.target.value)}
                    aria-label="Pick unavailable date to block"
                    className="flex-1 sm:flex-none sm:w-52 h-10 px-3 rounded-xl border border-input bg-background text-sm"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={addBlockedDate}
                    className="h-10 rounded-xl"
                  >
                    Block Date
                  </Button>
                </div>
                {blockedDates.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-3">
                    {blockedDates.map((d) => (
                      <span
                        key={d}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-900 dark:bg-amber-950/60 dark:text-amber-200 text-xs font-semibold"
                      >
                        {d}
                        <button
                          type="button"
                          onClick={() =>
                            setBlockedDates((prev) => prev.filter((x) => x !== d))
                          }
                          aria-label={`Unblock ${d}`}
                        >
                          <FiX className="w-3.5 h-3.5" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Wizard Navigation Footer */}
          <div className="pt-6 border-t border-border flex flex-wrap items-center justify-between gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => setStep((s) => Math.max(1, s - 1))}
              disabled={step === 1}
              className="rounded-xl gap-2"
            >
              <FiArrowLeft className="w-4 h-4" />
              Back
            </Button>

            <div className="flex flex-wrap items-center gap-2.5">
              <Button
                type="button"
                variant="outline"
                disabled={submitting}
                onClick={() => handleSubmitListing("Draft")}
                className="rounded-xl gap-1.5"
              >
                <FiSave className="w-4 h-4" />
                Save Draft
              </Button>

              {step < 5 ? (
                <Button
                  type="button"
                  onClick={goNext}
                  className="rounded-xl font-semibold gap-2 px-6"
                >
                  Next Step
                  <FiArrowRight className="w-4 h-4" />
                </Button>
              ) : (
                <Button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleSubmitListing("Pending Verification")}
                  className="rounded-xl font-bold gap-2 px-6 bg-success hover:bg-emerald-700 text-white"
                >
                  <FiCheckCircle className="w-4 h-4" />
                  {submitting ? "Publishing..." : "Publish Listing"}
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT: Sticky Live Preview Card (Desktop) */}
        <aside className="hidden lg:block lg:col-span-4 sticky top-20 space-y-3">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <FiEye className="w-4 h-4 text-primary" />
              Live Shopper Preview
            </h2>
            <span className="text-[11px] font-medium text-muted-foreground">
              Updates in real time
            </span>
          </div>
          <MarketplaceProductCard item={previewItem} />
          <div className="rounded-2xl border border-border bg-muted/40 p-4 text-xs text-muted-foreground space-y-1.5">
            <p className="font-semibold text-foreground flex items-center gap-1.5">
              <FiMapPin className="w-3.5 h-3.5 text-primary" />
              Estimated summary
            </p>
            {listingType !== "sell" && ratePerDay && (
              <p>
                Daily rental: <strong className="text-foreground">{formatCurrency(ratePerDay)}/day</strong>
                {securityDeposit ? ` + ${formatCurrency(securityDeposit)} refundable deposit` : ""}
              </p>
            )}
            {listingType !== "rent" && salePrice && (
              <p>
                Outright purchase: <strong className="text-foreground">{formatCurrency(salePrice)}</strong>
              </p>
            )}
          </div>
        </aside>
      </div>

      {/* Mobile Live Preview Modal */}
      {mobilePreviewOpen && (
        <div
          className="fixed inset-0 z-[70] lg:hidden bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Live listing preview"
          onClick={() => setMobilePreviewOpen(false)}
        >
          <div
            className="w-full max-w-sm space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setMobilePreviewOpen(false)}
                aria-label="Close preview"
                className="h-9 w-9 rounded-full bg-white text-slate-900 flex items-center justify-center shadow-lg"
              >
                <FiX className="w-5 h-5" />
              </button>
            </div>
            <MarketplaceProductCard item={previewItem} />
          </div>
        </div>
      )}
    </div>
  );
};

export default SellForm;
