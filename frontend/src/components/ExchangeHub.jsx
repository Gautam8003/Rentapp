"use client";
import React, { useContext, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  FiArrowLeft,
  FiArrowRight,
  FiCheck,
  FiCheckCircle,
  FiClock,
  FiInbox,
  FiMapPin,
  FiMessageSquare,
  FiRepeat,
  FiSearch,
  FiSend,
  FiShield,
  FiStar,
  FiX,
} from "react-icons/fi";
import { AppContext } from "@/context/AppContext";
import { CATEGORIES, SWAP_CHECKLIST } from "@/data/marketplaceData";
import {
  checkProposalRateLimit,
  formatCurrency,
  recordProposalSubmission,
  sanitizeText,
} from "@/lib/security";
import { useToast } from "./ui/use-toast";
import { Button } from "./ui/button";
import SafeImage from "./ui/SafeImage";

const PIPELINE_STAGES = [
  "Proposed",
  "Negotiating",
  "Accepted",
  "Scheduled Meetup",
  "Completed",
];

function statusStyle(status) {
  switch (status) {
    case "Completed":
      return "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200 border-emerald-300";
    case "Scheduled Meetup":
    case "Accepted":
      return "bg-teal-100 text-teal-800 dark:bg-teal-950/60 dark:text-teal-200 border-teal-300";
    case "Negotiating":
      return "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-200 border-amber-300";
    case "Declined":
      return "bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-200 border-rose-300";
    default:
      return "bg-indigo-100 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-200 border-indigo-300";
  }
}

const ProposeTradeModal = ({ targetItem, myOfferPool, onClose, onSubmit }) => {
  const [step, setStep] = useState(1);
  const [offerMode, setOfferMode] = useState("existing"); // existing | draft
  const [selectedOfferId, setSelectedOfferId] = useState(myOfferPool[0]?.id || "");
  const [draftTitle, setDraftTitle] = useState("");
  const [draftValue, setDraftValue] = useState("");
  const [draftCategory, setDraftCategory] = useState(CATEGORIES[0].id);

  const [cashMode, setCashMode] = useState("none"); // none | you_pay | they_pay
  const [cashAmount, setCashAmount] = useState("");
  const [pitch, setPitch] = useState("");
  const [meetupType, setMeetupType] = useState("Safe Swap Zone");
  const [meetupSpot, setMeetupSpot] = useState(
    targetItem.exchangeInfo?.swapZone || `${targetItem.neighborhood} Public Hub`
  );
  const [meetupDate, setMeetupDate] = useState("2026-12-28 11:00 AM");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  const handleNext = () => {
    setError("");
    if (step === 1) {
      if (offerMode === "existing" && !selectedOfferId) {
        setError("Select an item to offer, or switch to quick-draft.");
        return;
      }
      if (offerMode === "draft") {
        if (sanitizeText(draftTitle).length < 3) {
          setError("Enter a title for the item you are offering.");
          return;
        }
        if (!draftValue || Number(draftValue) <= 0) {
          setError("Enter an estimated value in ₹.");
          return;
        }
      }
    }
    if (step === 2 && cashMode !== "none" && (!cashAmount || Number(cashAmount) <= 0)) {
      setError("Enter a positive cash adjustment amount in ₹, or select Even Swap.");
      return;
    }
    if (step === 3 && sanitizeText(pitch).length < 8) {
      setError("Add a short pitch message (at least 8 characters) about your item condition.");
      return;
    }
    setStep((s) => Math.min(4, s + 1));
  };

  const handleSendProposal = () => {
    if (submitting) return;
    setSubmitting(true);
    try {
      const existing = myOfferPool.find((x) => x.id === selectedOfferId);
      const offeredItem =
        offerMode === "draft"
          ? {
              id: `draft-${Date.now()}`,
              title: sanitizeText(draftTitle),
              value: Number(draftValue),
              image: CATEGORIES.find((c) => c.id === draftCategory)?.image || "",
              category: draftCategory,
            }
          : {
              id: existing.id,
              title: existing.title,
              value: existing.salePrice || (existing.ratePerDay || 1000) * 15,
              image: existing.images?.[0] || "",
              category: existing.category,
            };

      const targetVal =
        targetItem.salePrice || (targetItem.ratePerDay || 1000) * 15;

      onSubmit({
        counterparty: {
          name: targetItem.owner?.name || "Member",
          verified: Boolean(targetItem.owner?.verified),
          rating: targetItem.owner?.rating || 4.8,
          neighborhood: targetItem.neighborhood,
        },
        requestedItem: {
          id: targetItem.id,
          title: targetItem.title,
          value: targetVal,
          image: targetItem.images?.[0] || "",
          category: targetItem.category,
        },
        offeredItem,
        cashAdjustment: cashMode === "none" ? 0 : Number(cashAmount),
        cashDirection: cashMode,
        meetupZone: `${meetupType} • ${sanitizeText(meetupSpot)}`,
        meetupDate: sanitizeText(meetupDate) || "TBD",
        messages: [
          {
            sender: "You",
            text: sanitizeText(pitch),
            time: "Just now",
          },
        ],
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[75] flex items-center justify-center p-3 sm:p-4 bg-slate-950/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="propose-trade-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-3xl bg-card text-card-foreground border border-border shadow-2xl p-5 sm:p-6 space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-border pb-4">
          <div>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-exchange">
              <FiRepeat className="w-3.5 h-3.5" />
              Propose a Trade • Step {step} of 4
            </span>
            <h2 id="propose-trade-title" className="text-lg sm:text-xl font-extrabold mt-0.5 line-clamp-1">
              Swap for: {targetItem.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close trade modal"
            className="h-9 w-9 rounded-full flex items-center justify-center border border-border hover:bg-muted shrink-0"
          >
            <FiX className="w-4 h-4" />
          </button>
        </div>

        {/* Mini Progress */}
        <div className="grid grid-cols-4 gap-2">
          {["Offer", "Cash Top-Up", "Message", "Meetup"].map((label, idx) => (
            <div
              key={label}
              className={`h-1.5 rounded-full transition-colors ${
                step >= idx + 1 ? "bg-exchange" : "bg-muted"
              }`}
              title={label}
            />
          ))}
        </div>

        {/* STEP 1 */}
        {step === 1 && (
          <div className="space-y-4">
            <h3 className="text-sm font-bold">Select what you are offering</h3>
            <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-muted border border-border">
              <button
                type="button"
                onClick={() => setOfferMode("existing")}
                className={`py-2 rounded-lg text-xs font-semibold ${
                  offerMode === "existing" ? "bg-card shadow-sm text-foreground" : "text-muted-foreground"
                }`}
              >
                My Active Listings
              </button>
              <button
                type="button"
                onClick={() => setOfferMode("draft")}
                className={`py-2 rounded-lg text-xs font-semibold ${
                  offerMode === "draft" ? "bg-card shadow-sm text-foreground" : "text-muted-foreground"
                }`}
              >
                Quick-Draft an Item
              </button>
            </div>

            {offerMode === "existing" ? (
              <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                {myOfferPool.map((item) => {
                  const active = selectedOfferId === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedOfferId(item.id)}
                      className={`w-full flex items-center gap-3 p-2.5 rounded-xl border-2 text-left transition-all ${
                        active
                          ? "border-exchange bg-exchange/10"
                          : "border-border hover:border-exchange/40"
                      }`}
                    >
                      <SafeImage
                        src={item.images?.[0]}
                        alt={item.title}
                        category={item.category}
                        className="w-12 h-12 rounded-lg object-cover shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs sm:text-sm font-semibold truncate">{item.title}</p>
                        <p className="text-[11px] text-muted-foreground">
                          Est. value:{" "}
                          {formatCurrency(item.salePrice || (item.ratePerDay || 1000) * 15)}
                        </p>
                      </div>
                      {active && <FiCheckCircle className="w-5 h-5 text-exchange shrink-0" />}
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="space-y-3 rounded-2xl border border-border p-4 bg-muted/30">
                <div>
                  <label className="text-xs font-bold block mb-1">Item Title *</label>
                  <input
                    type="text"
                    value={draftTitle}
                    onChange={(e) => setDraftTitle(e.target.value)}
                    placeholder="e.g., iPad Air 5th Gen 64GB WiFi"
                    className="w-full h-10 px-3 rounded-xl border border-input bg-background text-sm"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-bold block mb-1">Estimated Value (₹) *</label>
                    <input
                      type="number"
                      min={1}
                      value={draftValue}
                      onChange={(e) => setDraftValue(e.target.value)}
                      placeholder="e.g., 35000"
                      className="w-full h-10 px-3 rounded-xl border border-input bg-background text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold block mb-1">Category</label>
                    <select
                      value={draftCategory}
                      onChange={(e) => setDraftCategory(e.target.value)}
                      className="w-full h-10 px-3 rounded-xl border border-input bg-background text-sm"
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.shortName}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* STEP 2 */}
        {step === 2 && (
          <div className="space-y-4">
            <h3 className="text-sm font-bold">Cash Adjustment / Top-Up (Optional)</h3>
            <p className="text-xs text-muted-foreground">
              Balance unequal item values safely via Rent App Escrow.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {[
                { id: "none", title: "Even Swap", desc: "Zero cash difference" },
                { id: "you_pay", title: "I will add ₹", desc: "Top up counterparty" },
                { id: "they_pay", title: "Request owner adds ₹", desc: "They balance difference" },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setCashMode(opt.id)}
                  className={`p-3.5 rounded-xl border-2 text-left transition-all ${
                    cashMode === opt.id
                      ? "border-exchange bg-exchange/10"
                      : "border-border hover:border-exchange/40"
                  }`}
                >
                  <p className="text-xs font-bold">{opt.title}</p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">{opt.desc}</p>
                </button>
              ))}
            </div>

            {cashMode !== "none" && (
              <div>
                <label className="text-xs font-bold block mb-1.5">
                  Adjustment Amount (INR ₹)
                </label>
                <input
                  type="number"
                  min={1}
                  value={cashAmount}
                  onChange={(e) => setCashAmount(e.target.value)}
                  placeholder="e.g., 5000"
                  className="w-full h-11 px-3 rounded-xl border border-input bg-background text-sm"
                />
              </div>
            )}
          </div>
        )}

        {/* STEP 3 */}
        {step === 3 && (
          <div className="space-y-3">
            <h3 className="text-sm font-bold">Proposal Pitch &amp; Condition Note</h3>
            <textarea
              rows={4}
              value={pitch}
              onChange={(e) => setPitch(e.target.value)}
              placeholder="Share age, condition, included accessories, and why this swap is fair for both sides..."
              className="w-full p-3.5 rounded-xl border border-input bg-background text-sm"
            />
          </div>
        )}

        {/* STEP 4 */}
        {step === 4 && (
          <div className="space-y-4">
            <h3 className="text-sm font-bold">Proposed Meetup &amp; Verification</h3>
            <div className="grid grid-cols-2 gap-2.5">
              {["Safe Swap Zone", "Public Spot"].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setMeetupType(t)}
                  className={`p-3 rounded-xl border-2 text-xs font-bold ${
                    meetupType === t
                      ? "border-exchange bg-exchange/10"
                      : "border-border"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
            <div>
              <label className="text-xs font-bold block mb-1">Suggested Location</label>
              <input
                type="text"
                value={meetupSpot}
                onChange={(e) => setMeetupSpot(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-input bg-background text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-bold block mb-1">Preferred Date &amp; Window</label>
              <input
                type="text"
                value={meetupDate}
                onChange={(e) => setMeetupDate(e.target.value)}
                placeholder="e.g., Sat 28 Dec, 11:00 AM – 1:00 PM"
                className="w-full h-10 px-3 rounded-xl border border-input bg-background text-sm"
              />
            </div>
          </div>
        )}

        {error && (
          <p className="text-xs font-semibold text-destructive" role="alert">
            {error}
          </p>
        )}

        <div className="pt-4 border-t border-border flex items-center justify-between gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={() => setStep((s) => Math.max(1, s - 1))}
            disabled={step === 1}
            className="rounded-xl gap-1.5"
          >
            <FiArrowLeft className="w-4 h-4" />
            Back
          </Button>
          {step < 4 ? (
            <Button
              type="button"
              onClick={handleNext}
              className="rounded-xl bg-exchange hover:bg-teal-700 text-white font-semibold gap-1.5"
            >
              Continue
              <FiArrowRight className="w-4 h-4" />
            </Button>
          ) : (
            <Button
              type="button"
              disabled={submitting}
              onClick={handleSendProposal}
              className="rounded-xl bg-exchange hover:bg-teal-700 text-white font-bold gap-1.5 px-6"
            >
              <FiSend className="w-4 h-4" />
              {submitting ? "Sending..." : "Send Trade Proposal"}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

const ExchangeHub = () => {
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const {
    listings,
    userListings,
    exchangeProposals,
    addExchangeProposal,
    updateExchangeProposal,
  } = useContext(AppContext);

  const [tab, setTab] = useState("browse"); // browse | inbox
  const [inboxDir, setInboxDir] = useState("incoming"); // incoming | outgoing
  const [query, setQuery] = useState("");
  const [catFilter, setCatFilter] = useState("all");
  const [cashOnly, setCashOnly] = useState(false);

  const [proposeTarget, setProposeTarget] = useState(null);
  const [openChatId, setOpenChatId] = useState(null);
  const [chatText, setChatText] = useState("");
  const [counterId, setCounterId] = useState(null);
  const [counterAmount, setCounterAmount] = useState("");
  const [counterNote, setCounterNote] = useState("");
  const [checklistTarget, setChecklistTarget] = useState(null);
  const [checkedSteps, setCheckedSteps] = useState([]);

  const swapListings = useMemo(
    () => listings.filter((item) => item.exchangeAvailable),
    [listings]
  );

  useEffect(() => {
    const t = searchParams.get("tab");
    const proposeId = searchParams.get("propose");
    if (t === "inbox") setTab("inbox");
    if (proposeId) {
      const found = listings.find((l) => l.id === proposeId);
      if (found) setProposeTarget(found);
    }
  }, [searchParams, listings]);

  const filteredSwaps = useMemo(() => {
    const q = sanitizeText(query).toLowerCase();
    return swapListings.filter((item) => {
      if (catFilter !== "all" && item.category !== catFilter) return false;
      if (cashOnly && !(item.exchangeInfo?.cashAdjustmentMax > 0)) return false;
      if (q) {
        const hay = [
          item.title,
          item.exchangeInfo?.lookingFor,
          item.neighborhood,
          item.city,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [swapListings, query, catFilter, cashOnly]);

  const offerPool = useMemo(() => {
    const activeMine = userListings.filter((u) => u.status !== "Draft");
    return activeMine.length > 0 ? activeMine : listings.slice(0, 4);
  }, [userListings, listings]);

  const filteredProposals = useMemo(
    () => exchangeProposals.filter((p) => p.direction === inboxDir),
    [exchangeProposals, inboxDir]
  );

  const handleProposalSubmit = (payload) => {
    const limit = checkProposalRateLimit();
    if (!limit.allowed) {
      toast({
        variant: "destructive",
        title: "Cooldown active",
        description: `Please wait ${limit.retryAfterSec}s before sending another proposal.`,
      });
      return;
    }
    addExchangeProposal(payload);
    recordProposalSubmission();
    setProposeTarget(null);
    setTab("inbox");
    setInboxDir("outgoing");
    toast({
      title: "Trade Proposal Sent!",
      description: `Track status and negotiation inside your Swaps Inbox.`,
    });
  };

  const handleStatusChange = (id, status, messageText) => {
    updateExchangeProposal(id, (p) => ({
      ...p,
      status,
      messages: messageText
        ? [...(p.messages || []), { sender: "You", text: messageText, time: "Just now" }]
        : p.messages,
    }));
    toast({ title: `Swap updated: ${status}` });
  };

  const handleSendCounter = (id) => {
    const amt = Number(counterAmount) || 0;
    const note = sanitizeText(counterNote) || `Counter-offer: ${formatCurrency(amt)} cash adjustment.`;
    updateExchangeProposal(id, (p) => ({
      ...p,
      status: "Negotiating",
      cashAdjustment: amt,
      cashDirection: amt > 0 ? "they_pay" : "none",
      messages: [...(p.messages || []), { sender: "You", text: note, time: "Just now" }],
    }));
    setCounterId(null);
    setCounterAmount("");
    setCounterNote("");
    toast({ title: "Counter-offer sent!" });
  };

  const handleSendMessage = (e, id) => {
    e.preventDefault();
    const cleaned = sanitizeText(chatText);
    if (!cleaned) return;
    updateExchangeProposal(id, (p) => ({
      ...p,
      messages: [...(p.messages || []), { sender: "You", text: cleaned, time: "Just now" }],
    }));
    setChatText("");
  };

  const openChecklist = (proposal) => {
    setChecklistTarget(proposal);
    setCheckedSteps([]);
  };

  const toggleCheck = (idx) => {
    setCheckedSteps((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };

  const completeSwap = () => {
    if (!checklistTarget) return;
    handleStatusChange(
      checklistTarget.id,
      "Completed",
      "Safe Meetup Checklist completed. Both items inspected and swap confirmed!"
    );
    setChecklistTarget(null);
    setCheckedSteps([]);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      {/* Header Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-teal-700 via-exchange to-indigo-700 text-white p-6 sm:p-9 shadow-lg">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-white/15 border border-white/25 mb-3">
              <FiRepeat className="w-3.5 h-3.5" />
              Peer-to-Peer Barter &amp; Swap Engine
            </span>
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
              Exchange Hub
            </h1>
            <p className="mt-2 text-sm sm:text-base text-white/85 leading-relaxed">
              Trade gear you no longer use directly with verified neighbors—zero cash
              needed, or balance unequal values with escrow-protected INR (₹) top-ups.
            </p>
          </div>

          <div className="inline-flex p-1.5 rounded-2xl bg-black/20 backdrop-blur border border-white/20 shrink-0 self-start">
            <button
              type="button"
              onClick={() => setTab("browse")}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                tab === "browse" ? "bg-white text-slate-900 shadow-sm" : "text-white/90 hover:text-white"
              }`}
            >
              Available for Trade ({swapListings.length})
            </button>
            <button
              type="button"
              onClick={() => setTab("inbox")}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-1.5 ${
                tab === "inbox" ? "bg-white text-slate-900 shadow-sm" : "text-white/90 hover:text-white"
              }`}
            >
              <FiInbox className="w-4 h-4" />
              Swaps ({exchangeProposals.length})
            </button>
          </div>
        </div>
      </div>

      {/* BROWSE SWAPS */}
      {tab === "browse" && (
        <div className="space-y-6">
          {/* Filter Bar */}
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between bg-card p-4 rounded-2xl border border-border">
            <div className="relative flex-1 max-w-md">
              <FiSearch className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search item offered or looking for..."
                aria-label="Search swaps"
                className="w-full h-10 pl-9 pr-3 rounded-xl border border-input bg-background text-sm"
              />
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <select
                value={catFilter}
                onChange={(e) => setCatFilter(e.target.value)}
                aria-label="Filter swaps by category"
                className="h-10 px-3 rounded-xl border border-input bg-background text-xs sm:text-sm"
              >
                <option value="all">All Categories</option>
                {CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.shortName}
                  </option>
                ))}
              </select>
              <label className="inline-flex items-center gap-2 text-xs font-semibold px-3 py-2 rounded-xl border border-border bg-muted/40 cursor-pointer">
                <input
                  type="checkbox"
                  checked={cashOnly}
                  onChange={(e) => setCashOnly(e.target.checked)}
                  className="accent-teal-600"
                />
                Cash Top-Up Accepted
              </label>
            </div>
          </div>

          {filteredSwaps.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-border bg-card py-16 text-center px-6">
              <p className="text-lg font-bold">No matching swaps found</p>
              <p className="text-sm text-muted-foreground mt-1">
                Try clearing your category filter or search query.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredSwaps.map((item) => (
                <article
                  key={item.id}
                  className="flex flex-col rounded-2xl border border-border bg-card overflow-hidden shadow-sm hover:shadow-xl hover:border-exchange/50 transition-all"
                >
                  <div className="relative h-52 bg-muted">
                    <SafeImage
                      src={item.images?.[0]}
                      alt={item.title}
                      category={item.category}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute top-3 left-3 inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-exchange text-white shadow-sm">
                      <FiRepeat className="w-3 h-3" />
                      Open to Swap
                    </span>
                    <span className="absolute top-3 right-3 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-black/65 text-white backdrop-blur-sm">
                      {item.condition}
                    </span>
                  </div>

                  <div className="flex-1 flex flex-col p-5 space-y-3">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                        Offering
                      </p>
                      <h3 className="text-base font-bold leading-snug mt-0.5 line-clamp-2">
                        {item.title}
                      </h3>
                    </div>

                    {/* Looking For Badge */}
                    <div className="rounded-xl border border-exchange/30 bg-exchange/10 p-3 space-y-1">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-exchange">
                        Looking For
                      </p>
                      <p className="text-xs font-semibold text-foreground">
                        {item.exchangeInfo?.lookingFor || "Open to reasonable swap offers"}
                      </p>
                    </div>

                    {/* Cash Adjustment Indicator */}
                    {item.exchangeInfo?.cashAdjustmentMax > 0 && (
                      <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 dark:text-amber-300">
                        <FiShield className="w-3.5 h-3.5 shrink-0" />
                        + Cash adjustment accepted (up to{" "}
                        {formatCurrency(item.exchangeInfo.cashAdjustmentMax)})
                      </p>
                    )}

                    <div className="flex items-center justify-between text-xs text-muted-foreground pt-1">
                      <span className="inline-flex items-center gap-1 truncate">
                        <FiMapPin className="w-3.5 h-3.5 text-exchange shrink-0" />
                        {item.distanceKm} km • {item.neighborhood}
                      </span>
                      <span className="inline-flex items-center gap-1 font-semibold text-foreground shrink-0">
                        <FiStar className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                        {item.owner?.rating?.toFixed(1)}
                      </span>
                    </div>

                    <div className="pt-3 mt-auto">
                      <Button
                        type="button"
                        onClick={() => setProposeTarget(item)}
                        className="w-full rounded-xl font-bold bg-exchange hover:bg-teal-700 text-white gap-2"
                      >
                        <FiRepeat className="w-4 h-4" />
                        Propose Exchange
                      </Button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TRADE MANAGEMENT / NEGOTIATION DASHBOARD */}
      {tab === "inbox" && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex p-1 rounded-xl bg-muted border border-border">
              {[
                { id: "incoming", label: `Incoming Proposals (${exchangeProposals.filter((p) => p.direction === "incoming").length})` },
                { id: "outgoing", label: `Outgoing Proposals (${exchangeProposals.filter((p) => p.direction === "outgoing").length})` },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setInboxDir(t.id)}
                  className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
                    inboxDir === t.id ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {filteredProposals.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-border bg-card py-14 text-center px-6">
              <p className="font-bold">No {inboxDir} trade proposals yet</p>
              <Button
                variant="outline"
                onClick={() => setTab("browse")}
                className="mt-4 rounded-xl"
              >
                Browse Available Swaps
              </Button>
            </div>
          ) : (
            <div className="space-y-5">
              {filteredProposals.map((p) => {
                const stageIdx = PIPELINE_STAGES.indexOf(p.status);
                const isDeclined = p.status === "Declined";
                return (
                  <div
                    key={p.id}
                    className="rounded-3xl border border-border bg-card p-5 sm:p-6 shadow-sm space-y-5"
                  >
                    {/* Top Row */}
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-10 h-10 rounded-full bg-exchange/15 text-exchange font-extrabold flex items-center justify-center text-sm">
                          {p.counterparty.name.slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-sm font-bold flex items-center gap-1.5">
                            {p.counterparty.name}
                            {p.counterparty.verified && (
                              <FiCheckCircle className="w-3.5 h-3.5 text-success" />
                            )}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {p.counterparty.neighborhood} • ★ {p.counterparty.rating}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`text-xs font-bold px-3 py-1 rounded-full border ${statusStyle(
                          p.status
                        )}`}
                      >
                        {p.status}
                      </span>
                    </div>

                    {/* Visual Status Pipeline */}
                    {!isDeclined && (
                      <div className="grid grid-cols-5 gap-1.5 sm:gap-2 pt-1">
                        {PIPELINE_STAGES.map((st, idx) => {
                          const reached = stageIdx >= idx;
                          return (
                            <div key={st} className="space-y-1">
                              <div
                                className={`h-2 rounded-full ${
                                  reached ? "bg-exchange" : "bg-muted"
                                }`}
                              />
                              <p
                                className={`text-[10px] font-semibold truncate ${
                                  reached ? "text-exchange" : "text-muted-foreground"
                                }`}
                              >
                                {st}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* Swap Items Comparison */}
                    <div className="grid grid-cols-1 md:grid-cols-11 gap-3 items-center">
                      <div className="md:col-span-5 flex items-center gap-3 p-3 rounded-2xl border border-border bg-muted/30">
                        <SafeImage
                          src={p.offeredItem.image}
                          alt={p.offeredItem.title}
                          category={p.offeredItem.category}
                          className="w-16 h-16 rounded-xl object-cover shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="text-[10px] font-bold uppercase text-exchange">
                            {p.direction === "incoming" ? "They Offer" : "You Offer"}
                          </p>
                          <p className="text-sm font-bold line-clamp-2">{p.offeredItem.title}</p>
                          <p className="text-xs text-muted-foreground">
                            Est. {formatCurrency(p.offeredItem.value)}
                          </p>
                        </div>
                      </div>

                      <div className="md:col-span-1 flex justify-center">
                        <div className="w-9 h-9 rounded-full bg-exchange/15 text-exchange flex items-center justify-center">
                          <FiRepeat className="w-4 h-4" />
                        </div>
                      </div>

                      <div className="md:col-span-5 flex items-center gap-3 p-3 rounded-2xl border border-border bg-muted/30">
                        <SafeImage
                          src={p.requestedItem.image}
                          alt={p.requestedItem.title}
                          category={p.requestedItem.category}
                          className="w-16 h-16 rounded-xl object-cover shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="text-[10px] font-bold uppercase text-primary">
                            {p.direction === "incoming" ? "For Your Item" : "Requested"}
                          </p>
                          <p className="text-sm font-bold line-clamp-2">{p.requestedItem.title}</p>
                          <p className="text-xs text-muted-foreground">
                            Est. {formatCurrency(p.requestedItem.value)}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Cash Adjustment & Meetup Summary */}
                    <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-muted-foreground">
                      <span className="font-semibold text-foreground">
                        Cash Adjustment:{" "}
                        {p.cashAdjustment > 0
                          ? `${formatCurrency(p.cashAdjustment)} (${
                              p.cashDirection === "they_pay" ? "They add" : "You add"
                            })`
                          : "Even Swap (₹0)"}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <FiMapPin className="w-3.5 h-3.5 text-exchange" />
                        {p.meetupZone}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <FiClock className="w-3.5 h-3.5 text-primary" />
                        {p.meetupDate}
                      </span>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-border">
                      {!isDeclined && p.status !== "Completed" && (
                        <>
                          {p.status !== "Accepted" && p.status !== "Scheduled Meetup" && (
                            <Button
                              size="sm"
                              onClick={() => handleStatusChange(p.id, "Accepted", "Accepted swap terms!")}
                              className="rounded-xl bg-success hover:bg-emerald-700 text-white font-semibold"
                            >
                              Accept Swap
                            </Button>
                          )}
                          {(p.status === "Accepted" || p.status === "Scheduled Meetup") && (
                            <Button
                              size="sm"
                              onClick={() => openChecklist(p)}
                              className="rounded-xl bg-exchange hover:bg-teal-700 text-white font-semibold gap-1.5"
                            >
                              <FiShield className="w-4 h-4" />
                              Safe Handover Checklist
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setCounterId(counterId === p.id ? null : p.id);
                              setCounterAmount(String(p.cashAdjustment || ""));
                            }}
                            className="rounded-xl font-semibold"
                          >
                            Make Counter-Offer
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleStatusChange(p.id, "Declined", "Declined this swap offer.")}
                            className="rounded-xl text-destructive hover:text-destructive hover:bg-destructive/10"
                          >
                            Decline
                          </Button>
                        </>
                      )}
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setOpenChatId(openChatId === p.id ? null : p.id)}
                        className="rounded-xl gap-1.5 ml-auto"
                      >
                        <FiMessageSquare className="w-4 h-4" />
                        {openChatId === p.id ? "Hide Chat" : `Open Chat (${(p.messages || []).length})`}
                      </Button>
                    </div>

                    {/* Inline Counter-Offer Form */}
                    {counterId === p.id && (
                      <div className="rounded-2xl border border-amber-300 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/30 p-4 space-y-3">
                        <p className="text-xs font-bold">Send Counter-Offer</p>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                          <input
                            type="number"
                            min={0}
                            value={counterAmount}
                            onChange={(e) => setCounterAmount(e.target.value)}
                            placeholder="Cash adjustment ₹"
                            className="h-9 px-3 rounded-lg border border-input bg-background text-xs"
                          />
                          <input
                            type="text"
                            value={counterNote}
                            onChange={(e) => setCounterNote(e.target.value)}
                            placeholder="Short message or meetup tweak"
                            className="sm:col-span-2 h-9 px-3 rounded-lg border border-input bg-background text-xs"
                          />
                        </div>
                        <div className="flex justify-end gap-2">
                          <Button size="sm" variant="ghost" onClick={() => setCounterId(null)}>
                            Cancel
                          </Button>
                          <Button
                            size="sm"
                            onClick={() => handleSendCounter(p.id)}
                            className="bg-amber-600 hover:bg-amber-700 text-white"
                          >
                            Send Counter
                          </Button>
                        </div>
                      </div>
                    )}

                    {/* Inline Chat Thread */}
                    {openChatId === p.id && (
                      <div className="rounded-2xl border border-border bg-muted/30 p-4 space-y-3">
                        <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                          {(p.messages || []).map((m, i) => (
                            <div
                              key={i}
                              className={`text-xs rounded-xl px-3 py-2 ${
                                m.sender === "You"
                                  ? "bg-primary text-primary-foreground ml-8"
                                  : "bg-card border border-border mr-8"
                              }`}
                            >
                              <div className="flex justify-between gap-2 font-semibold opacity-80 mb-0.5">
                                <span>{m.sender}</span>
                                <span>{m.time}</span>
                              </div>
                              <p>{m.text}</p>
                            </div>
                          ))}
                        </div>
                        <form onSubmit={(e) => handleSendMessage(e, p.id)} className="flex gap-2">
                          <input
                            type="text"
                            value={chatText}
                            onChange={(e) => setChatText(e.target.value)}
                            placeholder="Coordinate pickup time or ask a question..."
                            aria-label="Send swap chat message"
                            className="flex-1 h-9 px-3 rounded-lg border border-input bg-background text-xs"
                          />
                          <Button type="submit" size="sm" className="h-9 px-3 gap-1">
                            <FiSend className="w-3.5 h-3.5" />
                            Send
                          </Button>
                        </form>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Propose Trade 4-Step Modal */}
      {proposeTarget && (
        <ProposeTradeModal
          targetItem={proposeTarget}
          myOfferPool={offerPool}
          onClose={() => setProposeTarget(null)}
          onSubmit={handleProposalSubmit}
        />
      )}

      {/* Safe Meetup Handover Guide & Interactive Checklist Modal */}
      {checklistTarget && (
        <div
          className="fixed inset-0 z-[75] flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Safe Meetup Handover Checklist"
          onClick={() => setChecklistTarget(null)}
        >
          <div
            className="w-full max-w-lg rounded-3xl bg-card border border-border shadow-2xl p-6 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-exchange flex items-center gap-1">
                  <FiShield className="w-4 h-4" />
                  Safe Meetup Handover Guide
                </p>
                <h2 className="text-lg font-extrabold mt-0.5">
                  Confirm Before Completing Swap
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setChecklistTarget(null)}
                aria-label="Close checklist"
                className="h-8 w-8 rounded-full flex items-center justify-center hover:bg-muted"
              >
                <FiX className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2.5">
              {SWAP_CHECKLIST.map((line, idx) => {
                const checked = checkedSteps.includes(idx);
                return (
                  <label
                    key={idx}
                    className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-colors ${
                      checked
                        ? "border-success bg-success/10"
                        : "border-border hover:bg-muted/40"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleCheck(idx)}
                      className="mt-0.5 h-4 w-4 accent-emerald-600 shrink-0"
                    />
                    <span className="text-xs sm:text-sm">{line}</span>
                  </label>
                );
              })}
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-border">
              <span className="text-xs text-muted-foreground font-medium">
                {checkedSteps.length}/{SWAP_CHECKLIST.length} verified
              </span>
              <Button
                type="button"
                disabled={checkedSteps.length < SWAP_CHECKLIST.length}
                onClick={completeSwap}
                className="rounded-xl bg-success hover:bg-emerald-700 text-white font-bold gap-1.5"
              >
                <FiCheck className="w-4 h-4" />
                Mark Swap Completed
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ExchangeHub;
