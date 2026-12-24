"use client";
import { useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import {
  ANALYTICS_DOMAIN,
  ANALYTICS_SRC,
  GA4_MEASUREMENT_ID,
} from "@/config/seo";

/**
 * Env-gated analytics tracker.
 * Disabled cleanly in development or whenever measurement/domain env vars are unset.
 */
export default function AnalyticsTracker() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;

    // Load GA4 script once when configured
    if (GA4_MEASUREMENT_ID && !document.getElementById("rentapp-ga4")) {
      const s = document.createElement("script");
      s.id = "rentapp-ga4";
      s.async = true;
      s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(
        GA4_MEASUREMENT_ID
      )}`;
      document.head.appendChild(s);

      window.dataLayer = window.dataLayer || [];
      window.gtag = function gtag() {
        window.dataLayer.push(arguments);
      };
      window.gtag("js", new Date());
      window.gtag("config", GA4_MEASUREMENT_ID, { send_page_view: false });
    }

    // Load privacy-friendly analytics (e.g. Plausible / Umami) when configured
    if (
      ANALYTICS_DOMAIN &&
      ANALYTICS_SRC &&
      !document.getElementById("rentapp-analytics")
    ) {
      const p = document.createElement("script");
      p.id = "rentapp-analytics";
      p.defer = true;
      p.setAttribute("data-domain", ANALYTICS_DOMAIN);
      p.src = ANALYTICS_SRC;
      document.head.appendChild(p);
    }
  }, []);

  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (!GA4_MEASUREMENT_ID || typeof window.gtag !== "function") return;
    const qs = searchParams?.toString();
    const pagePath = qs ? `${pathname}?${qs}` : pathname;
    window.gtag("event", "page_view", { page_path: pagePath });
  }, [pathname, searchParams]);

  return null;
}
