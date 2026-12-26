"use client";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { Toaster } from "@/components/ui/toaster";
import { createContext, useCallback, useEffect, useMemo, useState } from "react";
import {
  LOCATIONS,
  SEED_EXCHANGE_PROPOSALS,
  SEED_LISTINGS,
  SEED_NOTIFICATIONS,
} from "@/data/marketplaceData";
import { readStorage, writeStorage } from "@/lib/security";
import { fetchListingsWithFallback, isApiConfigured } from "@/lib/api";

export const AppContext = createContext();

const STORAGE_KEYS = {
  wishlist: "rentapp_v1_wishlist",
  userListings: "rentapp_v1_user_listings",
  orders: "rentapp_v1_orders",
  proposals: "rentapp_v1_proposals",
  notifications: "rentapp_v1_notifications",
  location: "rentapp_v1_location",
  messages: "rentapp_v1_messages",
};

function normalizeFirebaseProduct(raw, idx) {
  if (!raw || typeof raw !== "object") return null;
  if (raw.id && raw.category && raw.owner) return raw;
  const numericPrice = Number(raw.price) || 0;
  const isRent = raw.type === "rent";
  return {
    id: raw.id || `fb-${idx}-${encodeURIComponent(raw.name || "item").slice(0, 12)}`,
    title: raw.name || raw.title || "Community Listing",
    brand: raw.brand || "",
    model: raw.model || "",
    category: raw.category || "home-party",
    subcategory: raw.subcategory || "General",
    listingType: isRent ? "rent" : "sell",
    exchangeAvailable: Boolean(raw.exchangeAvailable),
    condition: raw.condition || "Good",
    ratePerDay: isRent ? Math.max(50, Math.round(numericPrice * 0.05)) : null,
    ratePerWeek: isRent ? Math.max(250, Math.round(numericPrice * 0.25)) : null,
    salePrice: !isRent ? numericPrice : null,
    securityDeposit: isRent ? Math.max(500, Math.round(numericPrice * 0.2)) : 0,
    minRentalDays: 1,
    distanceKm: 2.5,
    neighborhood: "Indiranagar",
    city: "Bengaluru",
    pincode: "560038",
    instantBooking: true,
    handoverOptions: ["In-person pickup"],
    status: "Active",
    images: raw.imageUrl ? [raw.imageUrl] : [],
    owner: {
      id: raw.ownerId || "u-community",
      name: raw.username || "Verified Member",
      avatar: "",
      verified: true,
      rating: 4.8,
      reviewCount: 6,
      responseTime: "~30 min",
      memberSince: "2024",
    },
    description: raw.description || "Community-listed item available through Rent App Escrow.",
    specs: { Condition: raw.condition || "Good", Source: "Community Listing" },
    rules: ["Inspect at pickup", "Protected by Rent App Escrow"],
    tags: [(raw.name || "").toLowerCase()].filter(Boolean),
    blockedDates: [],
    exchangeInfo: null,
  };
}

export const AppProvider = ({ children }) => {
  // Existing auth & Firebase state (preserved)
  const [username, setUsername] = useState("");
  const [userImage, setUserImage] = useState("");
  const [currentUserId, setCurrentUserId] = useState("");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [rentedItems, setRentedItems] = useState([]);
  const [purchasedItems, setPurchasedItems] = useState([]);
  const [myProducts, setMyProducts] = useState([]);
  const [allProducts, setAllProducts] = useState([]);

  // Enhanced Rent App marketplace state (localStorage-persisted fallback)
  const [hydrated, setHydrated] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState(LOCATIONS[0]);
  const [wishlist, setWishlist] = useState([]);
  const [userListings, setUserListings] = useState([]);
  const [orders, setOrders] = useState([]);
  const [exchangeProposals, setExchangeProposals] = useState(SEED_EXCHANGE_PROPOSALS);
  const [notifications, setNotifications] = useState(SEED_NOTIFICATIONS);
  const [messages, setMessages] = useState({});
  const [apiListings, setApiListings] = useState([]);

  useEffect(() => {
    if (!isApiConfigured()) return undefined;
    let active = true;
    fetchListingsWithFallback({}, []).then(({ items, source }) => {
      if (active && source === "api" && items.length > 0) {
        setApiListings(items);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    setWishlist(readStorage(STORAGE_KEYS.wishlist, ["ra-101", "ra-105"]));
    setUserListings(readStorage(STORAGE_KEYS.userListings, []));
    setOrders(readStorage(STORAGE_KEYS.orders, []));
    const savedProposals = readStorage(STORAGE_KEYS.proposals, null);
    if (Array.isArray(savedProposals) && savedProposals.length > 0) {
      setExchangeProposals(savedProposals);
    }
    const savedNotifs = readStorage(STORAGE_KEYS.notifications, null);
    if (Array.isArray(savedNotifs) && savedNotifs.length > 0) {
      setNotifications(savedNotifs);
    }
    const savedLoc = readStorage(STORAGE_KEYS.location, null);
    if (savedLoc && savedLoc.label) {
      setSelectedLocation(savedLoc);
    }
    setMessages(readStorage(STORAGE_KEYS.messages, {}));
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    writeStorage(STORAGE_KEYS.wishlist, wishlist);
  }, [wishlist, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    writeStorage(STORAGE_KEYS.userListings, userListings);
  }, [userListings, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    writeStorage(STORAGE_KEYS.orders, orders);
  }, [orders, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    writeStorage(STORAGE_KEYS.proposals, exchangeProposals);
  }, [exchangeProposals, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    writeStorage(STORAGE_KEYS.notifications, notifications);
  }, [notifications, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    writeStorage(STORAGE_KEYS.location, selectedLocation);
  }, [selectedLocation, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    writeStorage(STORAGE_KEYS.messages, messages);
  }, [messages, hydrated]);

  // Unified catalog combining active user listings + fetched Firebase listings + curated fallback seed listings
  const listings = useMemo(() => {
    const activeUserListings = userListings.filter(
      (item) => item.status === "Active" || item.status === "Booked"
    );
    const normalizedRemote = (allProducts || [])
      .map((item, idx) => normalizeFirebaseProduct(item, idx))
      .filter(Boolean);

    const seen = new Set();
    const merged = [];
    for (const item of [...activeUserListings, ...apiListings, ...normalizedRemote, ...SEED_LISTINGS]) {
      if (!seen.has(item.id)) {
        seen.add(item.id);
        merged.push(item);
      }
    }
    return merged;
  }, [userListings, apiListings, allProducts]);

  const toggleWishlist = useCallback((id) => {
    setWishlist((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [id, ...prev]
    );
  }, []);

  const addNotification = useCallback((notif) => {
    setNotifications((prev) => [
      {
        id: `n-${Date.now()}`,
        time: "Just now",
        unread: true,
        ...notif,
      },
      ...prev,
    ]);
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  }, []);

  const addUserListing = useCallback(
    (listing) => {
      const created = {
        ...listing,
        id: listing.id || `usr-${Date.now()}`,
        createdAt: listing.createdAt || new Date().toISOString(),
      };
      setUserListings((prev) => [created, ...prev]);
      addNotification({
        type: "listing",
        title:
          created.status === "Draft"
            ? "Listing saved as draft"
            : `Listing created (${created.status})`,
        description: created.title,
        href: "/dashboard?tab=listings",
      });
      return created;
    },
    [addNotification]
  );

  const updateUserListing = useCallback((id, patch) => {
    setUserListings((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch } : item))
    );
  }, []);

  const deleteUserListing = useCallback((id) => {
    setUserListings((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const addOrder = useCallback(
    (order) => {
      const created = {
        ...order,
        id: `ord-${Date.now()}`,
        createdAt: new Date().toISOString(),
      };
      setOrders((prev) => [created, ...prev]);
      if (order.orderType === "Rent") {
        setRentedItems((prev) => [created, ...prev]);
      } else {
        setPurchasedItems((prev) => [created, ...prev]);
      }
      setMyProducts((prev) => [created, ...prev]);
      addNotification({
        type: "booking",
        title: order.orderType === "Rent" ? "Rental request confirmed" : "Purchase order placed",
        description: `${order.title} — Protected by Rent App Escrow.`,
        href: "/dashboard?tab=orders",
      });
      return created;
    },
    [addNotification]
  );

  const addExchangeProposal = useCallback(
    (proposal) => {
      const created = {
        ...proposal,
        id: `ex-${Date.now()}`,
        direction: "outgoing",
        status: "Proposed",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      setExchangeProposals((prev) => [created, ...prev]);
      addNotification({
        type: "exchange",
        title: "Trade proposal sent",
        description: `Offered ${proposal.offeredItem.title} for ${proposal.requestedItem.title}.`,
        href: "/exchange?tab=inbox",
      });
      return created;
    },
    [addNotification]
  );

  const updateExchangeProposal = useCallback((id, updater) => {
    setExchangeProposals((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        const next = typeof updater === "function" ? updater(p) : { ...p, ...updater };
        return { ...next, updatedAt: new Date().toISOString() };
      })
    );
  }, []);

  const sendMessage = useCallback((threadKey, text, sender = "You") => {
    if (!threadKey || !text.trim()) return;
    setMessages((prev) => ({
      ...prev,
      [threadKey]: [
        ...(prev[threadKey] || []),
        {
          id: `m-${Date.now()}`,
          sender,
          text: text.trim(),
          time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ],
    }));
  }, []);

  const unreadCount = useMemo(
    () => notifications.filter((n) => n.unread).length,
    [notifications]
  );

  return (
    <AppContext.Provider
      value={{
        // Existing keys
        username,
        setUsername,
        userImage,
        setUserImage,
        currentUserId,
        setCurrentUserId,
        isAuthenticated,
        setIsAuthenticated,
        rentedItems,
        setRentedItems,
        purchasedItems,
        setPurchasedItems,
        allProducts,
        setAllProducts,
        myProducts,
        setMyProducts,
        // Extended Rent App state
        hydrated,
        selectedLocation,
        setSelectedLocation,
        listings,
        userListings,
        addUserListing,
        updateUserListing,
        deleteUserListing,
        wishlist,
        toggleWishlist,
        orders,
        addOrder,
        exchangeProposals,
        addExchangeProposal,
        updateExchangeProposal,
        notifications,
        unreadCount,
        addNotification,
        markAllNotificationsRead,
        messages,
        sendMessage,
      }}
    >
      <div className="min-h-screen flex flex-col bg-background text-foreground">
        <Navbar />
        <main id="main-content" className="flex-1 focus:outline-none" tabIndex={-1}>
          {children}
        </main>
        <Footer />
      </div>
      <Toaster />
    </AppContext.Provider>
  );
};
