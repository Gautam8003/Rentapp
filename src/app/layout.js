import React, { Suspense } from "react";
import { Inter } from "next/font/google";
import "./globals.css";
import { AppProvider } from "@/context/AppContext";
import { ThemeProvider } from "@/components/ThemeProvider";
import Script from "next/script";
import JsonLdScript from "@/components/JsonLdScript";
import AnalyticsTracker from "@/components/AnalyticsTracker";
import {
  BING_VERIFICATION_CODE,
  GSC_VERIFICATION_CODE,
  HOME_DESCRIPTION,
  HOME_TITLE,
  SITE_NAME,
  SITE_URL,
  buildMetadata,
  buildOrganizationSchema,
  buildWebsiteSchema,
} from "@/config/seo";

const inter = Inter({ subsets: ["latin"], display: "swap" });

const baseMeta = buildMetadata({
  title: HOME_TITLE,
  description: HOME_DESCRIPTION,
  path: "/",
  keywords: [
    "rental marketplace",
    "rent equipment",
    "buy used products",
    "exchange goods",
    "peer-to-peer marketplace",
    "RentApp",
  ],
});

const verificationMeta = {};
if (GSC_VERIFICATION_CODE) verificationMeta.google = GSC_VERIFICATION_CODE;
if (BING_VERIFICATION_CODE) {
  verificationMeta.other = { "msvalidate.01": BING_VERIFICATION_CODE };
}

export const metadata = {
  metadataBase: new URL(SITE_URL),
  ...baseMeta,
  title: {
    default: HOME_TITLE,
    template: `%s | ${SITE_NAME}`,
  },
  ...(Object.keys(verificationMeta).length > 0
    ? { verification: verificationMeta }
    : {}),
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#4F46E5",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <JsonLdScript id="schema-organization" data={buildOrganizationSchema()} />
        <JsonLdScript id="schema-website" data={buildWebsiteSchema()} />
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:px-4 focus:py-2 focus:rounded-lg focus:bg-primary focus:text-primary-foreground focus:font-semibold focus:shadow-lg"
        >
          Skip to main content
        </a>
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange
        >
          <AppProvider>{children}</AppProvider>
        </ThemeProvider>
        <Suspense fallback={null}>
          <AnalyticsTracker />
        </Suspense>
        <Script
          id="razorpay-checkout-js"
          src="https://checkout.razorpay.com/v1/checkout.js"
          strategy="lazyOnload"
        />
      </body>
    </html>
  );
}
