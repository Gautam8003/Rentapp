// Centralized API helper for RentApp frontend -> Express backend.
// Gracefully falls back to local UI data when NEXT_PUBLIC_API_URL is unset or unreachable.

const rawApiUrl = process.env.NEXT_PUBLIC_API_URL || "";

export const API_BASE_URL = rawApiUrl.replace(/\/+$/, "");

export function isApiConfigured() {
  return Boolean(API_BASE_URL);
}

/**
 * Fetches JSON from the backend API with a short timeout.
 * Returns null if the API base URL is unset or the request fails.
 */
export async function apiGet(path, { timeoutMs = 4000, params } = {}) {
  if (!API_BASE_URL) return null;

  const url = new URL(`${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`);
  if (params && typeof params === "object") {
    Object.entries(params).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== "" && val !== "all") {
        url.searchParams.set(key, String(val));
      }
    });
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(url.toString(), {
      method: "GET",
      headers: { Accept: "application/json" },
      signal: controller.signal,
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Fetches catalog listings from the backend API, falling back to fallbackListings.
 */
export async function fetchListingsWithFallback(params = {}, fallbackListings = []) {
  const data = await apiGet("/api/listings", { params });
  if (data && Array.isArray(data.items) && data.items.length > 0) {
    return {
      items: data.items,
      pagination: data.pagination || null,
      source: "api",
    };
  }
  return {
    items: fallbackListings,
    pagination: null,
    source: "fallback",
  };
}

/**
 * Fetches a single listing by ID from the backend API, falling back to fallbackItem.
 */
export async function fetchListingByIdWithFallback(id, fallbackItem = null) {
  if (!id) return { item: fallbackItem, source: "fallback" };
  const data = await apiGet(`/api/listings/${encodeURIComponent(id)}`);
  if (data && data.item) {
    return { item: data.item, source: "api" };
  }
  return { item: fallbackItem, source: "fallback" };
}
