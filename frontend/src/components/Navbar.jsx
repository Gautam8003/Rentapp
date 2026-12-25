"use client";
import React, { useContext, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  FiBell,
  FiChevronDown,
  FiHeart,
  FiMapPin,
  FiMenu,
  FiPlus,
  FiRepeat,
  FiSearch,
  FiShield,
  FiX,
  FiNavigation,
  FiCheck,
} from "react-icons/fi";
import RentAppLogo from "./RentAppLogo";
import MyProfile from "./MyProfile";
import { ToggleTheme } from "./ToggleTheme";
import { Button } from "./ui/button";
import { AppContext } from "@/context/AppContext";
import { fetchAllProducts, fetchPurchasedItems, fetchRentedItems } from "@/utils/FetchProducts";
import { LOCATIONS } from "@/data/marketplaceData";
import { formatCurrency, sanitizeText } from "@/lib/security";
import SafeImage from "./ui/SafeImage";

const NAV_LINKS = [
  { href: "/rent", label: "Rent & Buy", match: (p) => p === "/rent" || p === "/buy" },
  { href: "/exchange", label: "Exchange Hub", match: (p) => p.startsWith("/exchange") },
  { href: "/sell", label: "List an Item", match: (p) => p.startsWith("/sell") },
  { href: "/#how-it-works", label: "How It Works", match: () => false },
];

const Navbar = () => {
  const pathname = usePathname();
  const router = useRouter();
  const {
    setAllProducts,
    setRentedItems,
    setPurchasedItems,
    setMyProducts,
    currentUserId,
    listings,
    wishlist,
    toggleWishlist,
    notifications,
    unreadCount,
    markAllNotificationsRead,
    selectedLocation,
    setSelectedLocation,
  } = useContext(AppContext);

  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [locOpen, setLocOpen] = useState(false);
  const [pincodeInput, setPincodeInput] = useState("");
  const [locStatus, setLocStatus] = useState("");
  const [wishOpen, setWishOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const navRef = useRef(null);

  // Sync Firebase products gracefully without breaking fallback catalog
  useEffect(() => {
    let active = true;
    const getProducts = async () => {
      try {
        const productsList = await fetchAllProducts();
        if (!active) return;
        if (currentUserId) {
          const [rented, purchased] = await Promise.all([
            fetchRentedItems(currentUserId),
            fetchPurchasedItems(currentUserId),
          ]);
          if (!active) return;
          setRentedItems(rented);
          setPurchasedItems(purchased);
          setMyProducts([...rented, ...purchased]);
          const myUrls = new Set([...rented, ...purchased].map((p) => p.imageUrl));
          setAllProducts(productsList.filter((p) => !myUrls.has(p.imageUrl)));
        } else {
          setAllProducts(productsList);
        }
      } catch {
        // Offline / empty Firestore falls back gracefully to isolated seed data
      }
    };
    getProducts();
    return () => {
      active = false;
    };
  }, [currentUserId, setAllProducts, setMyProducts, setPurchasedItems, setRentedItems]);

  // Close popovers on outside click or Escape key
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        setSearchOpen(false);
        setLocOpen(false);
        setWishOpen(false);
        setNotifOpen(false);
        setMobileOpen(false);
      }
    };
    const onClickOutside = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setSearchOpen(false);
        setLocOpen(false);
        setWishOpen(false);
        setNotifOpen(false);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onClickOutside);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onClickOutside);
    };
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileOpen(false);
    setSearchOpen(false);
    setLocOpen(false);
    setWishOpen(false);
    setNotifOpen(false);
  }, [pathname]);

  const searchResults = useMemo(() => {
    const q = sanitizeText(query).toLowerCase();
    if (!q) return listings.slice(0, 4);
    return listings
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q) ||
          item.neighborhood.toLowerCase().includes(q) ||
          item.city.toLowerCase().includes(q) ||
          (item.tags || []).some((t) => t.toLowerCase().includes(q))
      )
      .slice(0, 5);
  }, [listings, query]);

  const wishlistItems = useMemo(
    () => listings.filter((item) => wishlist.includes(item.id)),
    [listings, wishlist]
  );

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const cleaned = sanitizeText(query);
    setSearchOpen(false);
    router.push(cleaned ? `/rent?q=${encodeURIComponent(cleaned)}` : "/rent");
  };

  const handleDetectLocation = () => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setLocStatus("Geolocation unavailable — enter city or pincode below.");
      return;
    }
    setLocStatus("Detecting location...");
    navigator.geolocation.getCurrentPosition(
      () => {
        setSelectedLocation(LOCATIONS[0]);
        setLocStatus("Updated to nearby area (Indiranagar).");
        setTimeout(() => {
          setLocOpen(false);
          setLocStatus("");
        }, 700);
      },
      () => {
        setLocStatus("Permission denied — pick a city or enter your pincode.");
      },
      { timeout: 5000 }
    );
  };

  const handleCustomLocationSubmit = (e) => {
    e.preventDefault();
    const cleaned = sanitizeText(pincodeInput);
    if (!cleaned) return;
    setSelectedLocation({
      id: `custom-${cleaned}`,
      label: cleaned,
      city: cleaned,
      neighborhood: cleaned,
      pincode: /^\d{6}$/.test(cleaned) ? cleaned : "",
    });
    setPincodeInput("");
    setLocOpen(false);
    setLocStatus("");
  };

  return (
    <header
      ref={navRef}
      className="sticky top-0 z-50 w-full border-b border-border/80 bg-background/95 backdrop-blur-md supports-[backdrop-filter]:bg-background/85 shadow-sm"
    >
      <div className="max-w-[1440px] mx-auto px-3 sm:px-5 lg:px-6 h-16 flex items-center justify-between gap-2 lg:gap-4">
        {/* LEFT: Logo + Tagline + Location Selector */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0 shrink-0">
          <Link
            href="/"
            className="rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring shrink-0"
            aria-label="Rent App home"
          >
            <RentAppLogo compact />
          </Link>

          {/* Location Selector */}
          <div className="relative hidden md:block">
            <button
              type="button"
              onClick={() => {
                setLocOpen((prev) => !prev);
                setSearchOpen(false);
                setWishOpen(false);
                setNotifOpen(false);
              }}
              aria-haspopup="dialog"
              aria-expanded={locOpen}
              aria-label="Select marketplace location"
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border border-border bg-muted/60 hover:bg-muted text-xs font-medium text-foreground transition-colors max-w-[185px]"
            >
              <FiMapPin className="w-3.5 h-3.5 text-primary shrink-0" />
              <span className="truncate">{selectedLocation?.neighborhood || "Near Me"}</span>
              <FiChevronDown className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
            </button>

            {locOpen && (
              <div
                role="dialog"
                aria-label="Choose location"
                className="absolute left-0 mt-2 w-80 rounded-2xl border border-border bg-popover text-popover-foreground shadow-xl p-4 z-50"
              >
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-semibold">Choose Your Location</h3>
                  <button
                    type="button"
                    onClick={() => setLocOpen(false)}
                    aria-label="Close location picker"
                    className="p-1 rounded-md hover:bg-muted text-muted-foreground"
                  >
                    <FiX className="w-4 h-4" />
                  </button>
                </div>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleDetectLocation}
                  className="w-full justify-start gap-2 mb-3 border-primary/30 text-primary hover:bg-accent"
                >
                  <FiNavigation className="w-3.5 h-3.5" />
                  Use My Current Location (Near Me)
                </Button>

                {locStatus && (
                  <p className="text-xs text-muted-foreground mb-2">{locStatus}</p>
                )}

                <form onSubmit={handleCustomLocationSubmit} className="flex gap-2 mb-3">
                  <input
                    type="text"
                    value={pincodeInput}
                    onChange={(e) => setPincodeInput(e.target.value)}
                    placeholder="City or 6-digit pincode"
                    aria-label="Enter city or pincode"
                    className="flex-1 h-9 px-3 rounded-lg border border-input bg-background text-xs"
                  />
                  <Button type="submit" size="sm" className="h-9 px-3 text-xs">
                    Set
                  </Button>
                </form>

                <div className="max-h-48 overflow-y-auto space-y-1">
                  {LOCATIONS.map((loc) => {
                    const active = selectedLocation?.id === loc.id;
                    return (
                      <button
                        key={loc.id}
                        type="button"
                        onClick={() => {
                          setSelectedLocation(loc);
                          setLocOpen(false);
                        }}
                        className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-left text-xs transition-colors ${
                          active
                            ? "bg-accent text-accent-foreground font-semibold"
                            : "hover:bg-muted"
                        }`}
                      >
                        <span className="truncate">
                          {loc.label}
                          <span className="text-muted-foreground ml-1.5">{loc.pincode}</span>
                        </span>
                        {active && <FiCheck className="w-3.5 h-3.5 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* CENTER: Quick Navigation Links */}
        <nav aria-label="Primary navigation" className="hidden xl:flex items-center gap-1">
          {NAV_LINKS.map((link) => {
            const active = link.match(pathname);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                  active
                    ? "text-primary bg-accent font-semibold"
                    : "text-foreground/80 hover:text-primary hover:bg-muted/70"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* RIGHT: Search + Actions + CTA */}
        <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
          {/* Search Bar with Instant Results Popover */}
          <div className="relative hidden lg:block w-52 xl:w-64">
            <form onSubmit={handleSearchSubmit} role="search">
              <FiSearch
                className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onFocus={() => {
                  setSearchOpen(true);
                  setLocOpen(false);
                  setWishOpen(false);
                  setNotifOpen(false);
                }}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setSearchOpen(true);
                }}
                placeholder="Search tools, bikes, outfits..."
                aria-label="Search marketplace items"
                aria-expanded={searchOpen}
                className="w-full h-9 pl-9 pr-3 rounded-full border border-input bg-muted/50 focus:bg-background text-sm transition-colors"
              />
            </form>

            {searchOpen && (
              <div
                role="listbox"
                aria-label="Instant search results"
                className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl border border-border bg-popover text-popover-foreground shadow-xl p-2 z-50"
              >
                <div className="px-2.5 py-1.5 flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  <span>{query ? "Matching Listings" : "Trending Near You"}</span>
                  <span className="font-normal normal-case">Esc to close</span>
                </div>
                {searchResults.length === 0 ? (
                  <p className="px-3 py-6 text-center text-sm text-muted-foreground">
                    No items found for &ldquo;{sanitizeText(query)}&rdquo;.
                  </p>
                ) : (
                  <div className="space-y-1">
                    {searchResults.map((item) => (
                      <Link
                        key={item.id}
                        href={`/rent?item=${encodeURIComponent(item.id)}`}
                        onClick={() => setSearchOpen(false)}
                        className="flex items-center gap-3 p-2 rounded-xl hover:bg-muted transition-colors"
                      >
                        <SafeImage
                          src={item.images?.[0]}
                          alt={item.title}
                          category={item.category}
                          className="w-11 h-11 rounded-lg object-cover shrink-0 border border-border/50"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium truncate">{item.title}</p>
                          <p className="text-xs text-muted-foreground truncate">
                            {item.neighborhood} • {item.distanceKm} km away
                          </p>
                        </div>
                        <span className="text-xs font-bold text-primary shrink-0">
                          {item.ratePerDay
                            ? `${formatCurrency(item.ratePerDay)}/d`
                            : formatCurrency(item.salePrice)}
                        </span>
                      </Link>
                    ))}
                  </div>
                )}
                <Link
                  href={query ? `/rent?q=${encodeURIComponent(sanitizeText(query))}` : "/rent"}
                  onClick={() => setSearchOpen(false)}
                  className="block mt-1 px-3 py-2 text-center text-xs font-semibold text-primary hover:bg-accent rounded-xl transition-colors"
                >
                  View all results in Rent &amp; Buy →
                </Link>
              </div>
            )}
          </div>

          {/* Wishlist Heart */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setWishOpen((prev) => !prev);
                setNotifOpen(false);
                setLocOpen(false);
                setSearchOpen(false);
              }}
              aria-label={`Saved wishlist, ${wishlist.length} items`}
              aria-expanded={wishOpen}
              className="relative h-9 w-9 rounded-full inline-flex items-center justify-center border border-border/70 bg-background hover:bg-muted transition-colors"
            >
              <FiHeart className="w-4 h-4" />
              {wishlist.length > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </button>

            {wishOpen && (
              <div
                role="dialog"
                aria-label="Saved wishlist"
                className="absolute right-0 mt-2 w-80 rounded-2xl border border-border bg-popover text-popover-foreground shadow-xl p-3 z-50"
              >
                <div className="flex items-center justify-between mb-2 px-1">
                  <h3 className="text-sm font-semibold">Saved Items ({wishlistItems.length})</h3>
                  <button
                    type="button"
                    onClick={() => setWishOpen(false)}
                    aria-label="Close wishlist"
                    className="p-1 rounded-md hover:bg-muted text-muted-foreground"
                  >
                    <FiX className="w-4 h-4" />
                  </button>
                </div>
                {wishlistItems.length === 0 ? (
                  <p className="text-xs text-muted-foreground text-center py-6">
                    Tap the heart on any listing to save it here.
                  </p>
                ) : (
                  <div className="space-y-1.5 max-h-64 overflow-y-auto">
                    {wishlistItems.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center gap-2.5 p-2 rounded-xl hover:bg-muted/80"
                      >
                        <SafeImage
                          src={item.images?.[0]}
                          alt={item.title}
                          category={item.category}
                          className="w-11 h-11 rounded-lg object-cover shrink-0"
                        />
                        <Link
                          href={`/rent?item=${encodeURIComponent(item.id)}`}
                          onClick={() => setWishOpen(false)}
                          className="flex-1 min-w-0"
                        >
                          <p className="text-xs font-semibold truncate">{item.title}</p>
                          <p className="text-[11px] text-primary font-bold mt-0.5">
                            {item.ratePerDay
                              ? `${formatCurrency(item.ratePerDay)}/day`
                              : formatCurrency(item.salePrice)}
                          </p>
                        </Link>
                        <button
                          type="button"
                          onClick={() => toggleWishlist(item.id)}
                          aria-label={`Remove ${item.title} from wishlist`}
                          className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                        >
                          <FiX className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                <Link
                  href="/rent"
                  onClick={() => setWishOpen(false)}
                  className="block mt-2 text-center text-xs font-semibold text-primary hover:bg-accent py-2 rounded-xl"
                >
                  Explore More Items
                </Link>
              </div>
            )}
          </div>

          {/* Messages / Notifications */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setNotifOpen((prev) => !prev);
                setWishOpen(false);
                setLocOpen(false);
                setSearchOpen(false);
              }}
              aria-label={`Notifications and messages, ${unreadCount} unread`}
              aria-expanded={notifOpen}
              className="relative h-9 w-9 rounded-full inline-flex items-center justify-center border border-border/70 bg-background hover:bg-muted transition-colors"
            >
              <FiBell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-primary text-primary-foreground text-[10px] font-bold flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div
                role="dialog"
                aria-label="Notifications and messages"
                className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl border border-border bg-popover text-popover-foreground shadow-xl p-3 z-50"
              >
                <div className="flex items-center justify-between mb-2 px-1">
                  <h3 className="text-sm font-semibold">Messages &amp; Alerts</h3>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={markAllNotificationsRead}
                      className="text-xs font-medium text-primary hover:underline"
                    >
                      Mark all read
                    </button>
                  )}
                </div>
                <div className="space-y-1 max-h-72 overflow-y-auto">
                  {notifications.map((n) => (
                    <Link
                      key={n.id}
                      href={n.href || "/dashboard"}
                      onClick={() => setNotifOpen(false)}
                      className={`flex items-start gap-2.5 p-2.5 rounded-xl transition-colors ${
                        n.unread ? "bg-accent/70 hover:bg-accent" : "hover:bg-muted"
                      }`}
                    >
                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                          n.type === "exchange"
                            ? "bg-exchange/15 text-exchange"
                            : n.type === "verification"
                            ? "bg-success/15 text-success"
                            : "bg-primary/15 text-primary"
                        }`}
                      >
                        {n.type === "exchange" ? (
                          <FiRepeat className="w-4 h-4" />
                        ) : (
                          <FiShield className="w-4 h-4" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-xs font-semibold truncate">{n.title}</p>
                          <span className="text-[10px] text-muted-foreground shrink-0">
                            {n.time}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                          {n.description}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="hidden sm:block">
            <ToggleTheme />
          </div>

          <MyProfile />

          <Link href="/sell" className="hidden sm:inline-flex shrink-0">
            <Button
              size="sm"
              className="rounded-full h-9 px-3.5 font-semibold gap-1.5 bg-primary hover:bg-indigo-700 text-primary-foreground shadow-sm shadow-primary/25"
            >
              <FiPlus className="w-4 h-4" />
              <span className="whitespace-nowrap">List an Item</span>
            </Button>
          </Link>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileOpen}
            className="xl:hidden h-9 w-9 rounded-full inline-flex items-center justify-center border border-border bg-background hover:bg-muted"
          >
            {mobileOpen ? <FiX className="w-5 h-5" /> : <FiMenu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Drawer */}
      {mobileOpen && (
        <div className="xl:hidden border-t border-border bg-background px-4 py-4 space-y-4 shadow-lg">
          <form onSubmit={handleSearchSubmit} className="relative" role="search">
            <FiSearch className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search tools, bikes, outfits..."
              aria-label="Search marketplace items"
              className="w-full h-10 pl-9 pr-3 rounded-xl border border-input bg-muted/40 text-sm"
            />
          </form>

          <div className="flex items-center gap-2 text-xs text-muted-foreground px-1">
            <FiMapPin className="w-3.5 h-3.5 text-primary" />
            <span>Showing near:</span>
            <span className="font-semibold text-foreground">{selectedLocation?.label}</span>
          </div>

          <nav aria-label="Mobile navigation" className="grid grid-cols-1 gap-1">
            {NAV_LINKS.map((link) => {
              const active = link.match(pathname);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`px-3 py-2.5 rounded-xl text-sm font-medium ${
                    active ? "bg-accent text-primary font-semibold" : "hover:bg-muted"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
            <Link
              href="/dashboard"
              className="px-3 py-2.5 rounded-xl text-sm font-medium hover:bg-muted"
            >
              Dashboard &amp; Orders
            </Link>
          </nav>

          <div className="flex items-center justify-between pt-2 border-t border-border gap-3">
            <ToggleTheme />
            <Link href="/sell" className="flex-1">
              <Button className="w-full rounded-xl font-semibold gap-1.5">
                <FiPlus className="w-4 h-4" />
                List an Item
              </Button>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
