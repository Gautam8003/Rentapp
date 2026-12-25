// Centralized SEO, social metadata, Local SEO readiness, and JSON-LD config for RentApp.

const rawSiteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || "https://rent-app-lovat.vercel.app";

export const SITE_URL = rawSiteUrl.replace(/\/+$/, "");
export const SITE_NAME = "RentApp";

export const HOME_TITLE =
  "RentApp – Rent, Buy, Sell & Exchange Products Near You";
export const HOME_DESCRIPTION =
  "Discover RentApp, your marketplace to rent products, buy pre-owned items, sell unused goods and exchange products with people in your community.";

export const DEFAULT_OG_IMAGE = "/og-rentapp.png";
export const DEFAULT_OG_IMAGE_WIDTH = 1200;
export const DEFAULT_OG_IMAGE_HEIGHT = 630;
export const DEFAULT_OG_IMAGE_ALT =
  "RentApp – Peer-to-peer rental marketplace to rent, buy, sell, and exchange products near you";

// Optional env-gated verification codes & analytics (never hardcode real/fake IDs)
export const GSC_VERIFICATION_CODE =
  process.env.NEXT_PUBLIC_GSC_VERIFICATION_CODE || "";
export const BING_VERIFICATION_CODE =
  process.env.NEXT_PUBLIC_BING_VERIFICATION_CODE || "";
export const GA4_MEASUREMENT_ID =
  process.env.NEXT_PUBLIC_GA4_MEASUREMENT_ID || "";
export const ANALYTICS_DOMAIN = process.env.NEXT_PUBLIC_ANALYTICS_DOMAIN || "";
export const ANALYTICS_SRC = process.env.NEXT_PUBLIC_ANALYTICS_SRC || "";

// Local SEO foundation: populate once confirmed launch cities are finalized (no fake addresses).
export const operatingLocations = [];

export const PRIVATE_ROUTES = [
  "/api/",
  "/dashboard",
  "/settings",
  "/messages",
  "/swaps",
  "/login",
  "/auth",
  "/checkout",
  "/drafts",
];

export const PUBLIC_STATIC_ROUTES = [
  { path: "/", changefreq: "daily", priority: "1.0" },
  { path: "/rent", changefreq: "daily", priority: "0.9" },
  { path: "/buy", changefreq: "daily", priority: "0.9" },
  { path: "/exchange", changefreq: "daily", priority: "0.85" },
  { path: "/sell", changefreq: "weekly", priority: "0.8" },
  { path: "/info/about", changefreq: "monthly", priority: "0.6" },
  { path: "/info/careers", changefreq: "monthly", priority: "0.5" },
  { path: "/info/press", changefreq: "monthly", priority: "0.5" },
  { path: "/info/sustainability", changefreq: "monthly", priority: "0.6" },
  { path: "/info/safety", changefreq: "monthly", priority: "0.7" },
  { path: "/info/deposits", changefreq: "monthly", priority: "0.7" },
  { path: "/info/protection", changefreq: "monthly", priority: "0.7" },
  { path: "/info/terms", changefreq: "yearly", priority: "0.4" },
  { path: "/info/privacy", changefreq: "yearly", priority: "0.4" },
  { path: "/info/disputes", changefreq: "monthly", priority: "0.5" },
  { path: "/info/guidelines", changefreq: "monthly", priority: "0.5" },
  { path: "/info/help", changefreq: "monthly", priority: "0.7" },
  { path: "/info/contact", changefreq: "monthly", priority: "0.6" },
  { path: "/info/report", changefreq: "monthly", priority: "0.5" },
];

export function absoluteUrl(path = "/") {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${SITE_URL}${normalized === "/" ? "" : normalized}`;
}

export function buildMetadata({
  title,
  description,
  path = "/",
  noIndex = false,
  ogType = "website",
  image = DEFAULT_OG_IMAGE,
  keywords,
} = {}) {
  const finalTitle = title || HOME_TITLE;
  const finalDescription = description || HOME_DESCRIPTION;
  const canonical = absoluteUrl(path);
  const ogImageUrl = image.startsWith("http") ? image : absoluteUrl(image);

  return {
    title: finalTitle,
    description: finalDescription,
    ...(keywords ? { keywords } : {}),
    alternates: {
      canonical,
    },
    robots: noIndex
      ? { index: false, follow: false, nocache: true }
      : { index: true, follow: true },
    openGraph: {
      type: ogType,
      siteName: SITE_NAME,
      title: finalTitle,
      description: finalDescription,
      url: canonical,
      images: [
        {
          url: ogImageUrl,
          width: DEFAULT_OG_IMAGE_WIDTH,
          height: DEFAULT_OG_IMAGE_HEIGHT,
          alt: DEFAULT_OG_IMAGE_ALT,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: finalTitle,
      description: finalDescription,
      images: [ogImageUrl],
    },
  };
}

export function mapConditionToSchema(condition) {
  switch (condition) {
    case "New":
      return "https://schema.org/NewCondition";
    case "Like New":
    case "Good":
    case "Fair":
    default:
      return "https://schema.org/UsedCondition";
  }
}

export function buildOrganizationSchema() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    url: SITE_URL,
    logo: absoluteUrl("/logo.png"),
    description: HOME_DESCRIPTION,
  };
  if (operatingLocations.length > 0) {
    schema.areaServed = operatingLocations.map((city) => ({
      "@type": "City",
      name: city,
    }));
  }
  return schema;
}

export function buildWebsiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: SITE_URL,
    potentialAction: {
      "@type": "SearchAction",
      target: `${SITE_URL}/rent?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };
}

export function buildBreadcrumbSchema(items = []) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((entry, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: entry.name,
      item: absoluteUrl(entry.path),
    })),
  };
}

export function buildProductSchema(item) {
  if (!item || !item.title) return null;
  const priceValue =
    item.salePrice !== null && item.salePrice !== undefined && item.salePrice > 0
      ? item.salePrice
      : item.ratePerDay;

  if (!priceValue || priceValue <= 0) return null;

  const images = (item.images || [])
    .filter((src) => typeof src === "string" && /^https?:\/\//.test(src))
    .slice(0, 4);

  const schema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: item.title,
    description: item.description || item.title,
    ...(images.length > 0 ? { image: images } : {}),
    category: item.subcategory || item.category || "General",
    itemCondition: mapConditionToSchema(item.condition),
    offers: {
      "@type": "Offer",
      priceCurrency: "INR",
      price: String(priceValue),
      availability:
        item.status === "Booked"
          ? "https://schema.org/OutOfStock"
          : "https://schema.org/InStock",
      url: absoluteUrl(`/rent?item=${encodeURIComponent(item.id)}`),
    },
  };

  if (
    item.owner &&
    Number(item.owner.reviewCount) > 0 &&
    Number(item.owner.rating) > 0
  ) {
    schema.aggregateRating = {
      "@type": "AggregateRating",
      ratingValue: String(item.owner.rating),
      reviewCount: String(item.owner.reviewCount),
    };
  }

  return schema;
}
