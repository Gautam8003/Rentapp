// Client-side security, sanitization, rate limiting, and INR currency utilities for Rent App.

const LISTING_RATE_KEY = "rentapp_v1_listing_rate_log";
const PROPOSAL_RATE_KEY = "rentapp_v1_proposal_rate_log";
const MAX_LISTINGS_PER_WINDOW = 5;
const MAX_PROPOSALS_PER_WINDOW = 8;
const WINDOW_MS = 10 * 60 * 1000; // 10 minutes

export const ALLOWED_IMAGE_MIME = ["image/jpeg", "image/png", "image/webp"];
export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export function formatCurrency(amount) {
  const numeric = Number(amount);
  if (!Number.isFinite(numeric)) return "₹0";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: numeric % 1 === 0 ? 0 : 2,
  }).format(numeric);
}

export function sanitizeText(value = "") {
  if (typeof value !== "string") return "";
  return value.replace(/[<>]/g, "").trim();
}

export function maskPhoneNumber(phone = "") {
  const digits = String(phone).replace(/\D/g, "");
  if (digits.length < 4) return "Hidden until confirmed";
  return `${"•".repeat(Math.max(6, digits.length - 4))}${digits.slice(-4)}`;
}

export function isValidImageUrl(url) {
  if (!url || typeof url !== "string") return false;
  if (url.startsWith("data:image/")) return true;
  if (url.startsWith("blob:")) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function validateImageFile(file) {
  if (!file) return { valid: false, error: "No file selected." };
  if (!ALLOWED_IMAGE_MIME.includes(file.type)) {
    return { valid: false, error: "Only JPG, PNG, and WebP images are supported." };
  }
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return { valid: false, error: `"${file.name}" exceeds the 5 MB limit.` };
  }
  return { valid: true, error: null };
}

function checkRateLimit(storageKey, maxCount) {
  if (typeof window === "undefined") {
    return { allowed: true, remaining: maxCount, retryAfterSec: 0 };
  }
  try {
    const now = Date.now();
    const raw = window.sessionStorage.getItem(storageKey);
    const parsed = raw ? JSON.parse(raw) : [];
    const recent = Array.isArray(parsed)
      ? parsed.filter((ts) => typeof ts === "number" && now - ts < WINDOW_MS)
      : [];

    if (recent.length >= maxCount) {
      const oldest = recent[0];
      const retryAfterSec = Math.max(1, Math.ceil((WINDOW_MS - (now - oldest)) / 1000));
      return { allowed: false, remaining: 0, retryAfterSec };
    }

    return { allowed: true, remaining: maxCount - recent.length, retryAfterSec: 0 };
  } catch {
    return { allowed: true, remaining: maxCount, retryAfterSec: 0 };
  }
}

function recordRateEvent(storageKey) {
  if (typeof window === "undefined") return;
  try {
    const now = Date.now();
    const raw = window.sessionStorage.getItem(storageKey);
    const parsed = raw ? JSON.parse(raw) : [];
    const recent = Array.isArray(parsed)
      ? parsed.filter((ts) => typeof ts === "number" && now - ts < WINDOW_MS)
      : [];
    recent.push(now);
    window.sessionStorage.setItem(storageKey, JSON.stringify(recent));
  } catch {
    // Ignore storage errors
  }
}

export const checkListingRateLimit = () => checkRateLimit(LISTING_RATE_KEY, MAX_LISTINGS_PER_WINDOW);
export const recordListingSubmission = () => recordRateEvent(LISTING_RATE_KEY);

export const checkProposalRateLimit = () => checkRateLimit(PROPOSAL_RATE_KEY, MAX_PROPOSALS_PER_WINDOW);
export const recordProposalSubmission = () => recordRateEvent(PROPOSAL_RATE_KEY);

export function daysBetween(startStr, endStr) {
  if (!startStr || !endStr) return 0;
  const start = new Date(startStr);
  const end = new Date(endStr);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return 0;
  const diffMs = end.getTime() - start.getTime();
  return Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
}

export function calculateRentalCost({ ratePerDay, days, deposit = 0, serviceFeeRate = 0.05 }) {
  const safeDays = Math.max(1, Number(days) || 1);
  const safeRate = Math.max(0, Number(ratePerDay) || 0);
  const safeDeposit = Math.max(0, Number(deposit) || 0);
  const subtotal = Math.round(safeRate * safeDays);
  const serviceFee = Math.round(subtotal * serviceFeeRate);
  const total = subtotal + safeDeposit + serviceFee;
  return { days: safeDays, subtotal, serviceFee, deposit: safeDeposit, total };
}

export function safeJsonParse(raw, fallback) {
  try {
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function readStorage(key, fallback) {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function writeStorage(key, value) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}
