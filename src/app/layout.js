import { Inter } from "next/font/google";
import "./globals.css";
import { AppProvider } from "@/context/AppContext";
import { ThemeProvider } from "@/components/ThemeProvider";
import Script from "next/script";

const inter = Inter({ subsets: ["latin"], display: "swap" });

export const metadata = {
  title: {
    default: "Rent App — Peer-to-Peer Rental, Purchase & Exchange Marketplace",
    template: "%s | Rent App",
  },
  description:
    "Borrow tools, gear, or outfits nearby. Sell or exchange what you don't need. Verified, secure peer-to-peer marketplace backed by escrow and refundable deposits.",
  openGraph: {
    title: "Rent App — Peer-to-Peer Rental, Purchase & Exchange Marketplace",
    description:
      "Borrow tools, gear, or outfits nearby. Sell or exchange what you don't need. Verified, secure peer-to-peer.",
    type: "website",
    siteName: "Rent App",
  },
  twitter: {
    card: "summary_large_image",
    title: "Rent App — Peer-to-Peer Marketplace",
    description:
      "Borrow tools, gear, or outfits nearby. Sell or exchange what you don't need.",
  },
};

export const viewport = {
  themeColor: "#4F46E5",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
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
        <Script
          id="razorpay-checkout-js"
          src="https://checkout.razorpay.com/v1/checkout.js"
          strategy="lazyOnload"
        />
      </body>
    </html>
  );
}
