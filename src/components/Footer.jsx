import React from "react";
import Link from "next/link";
import { FiLock, FiShield, FiCheckCircle } from "react-icons/fi";
import RentAppLogo from "./RentAppLogo";

const FOOTER_COLUMNS = [
  {
    title: "Company",
    links: [
      { label: "About Rent App", href: "/info/about" },
      { label: "Careers", href: "/info/careers" },
      { label: "Press", href: "/info/press" },
      { label: "Sustainability Impact", href: "/info/sustainability" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "How It Works", href: "/#how-it-works" },
      { label: "Safety & Verification", href: "/info/safety" },
      { label: "Security Deposit Rules", href: "/info/deposits" },
      { label: "Buyer & Seller Protection Policy", href: "/info/protection" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Terms of Service", href: "/info/terms" },
      { label: "Privacy Policy", href: "/info/privacy" },
      { label: "Dispute Resolution", href: "/info/disputes" },
      { label: "Community Guidelines", href: "/info/guidelines" },
    ],
  },
  {
    title: "Support",
    links: [
      { label: "Help Center / FAQ", href: "/info/help" },
      { label: "Contact Support", href: "/info/contact" },
      { label: "Trust & Safety Report", href: "/info/report" },
    ],
  },
];

const PAYMENT_METHODS = ["UPI", "Cards", "Net Banking", "Wallets"];

const Footer = () => {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-slate-950 text-slate-300 border-t border-slate-800 mt-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-5">
            <Link href="/" aria-label="Rent App home" className="inline-block">
              <RentAppLogo inverse />
            </Link>
            <p className="text-sm text-slate-400 leading-relaxed max-w-xs">
              India&apos;s trusted peer-to-peer marketplace to borrow, buy, sell,
              and exchange everyday gear safely with neighbors nearby.
            </p>
            {/* Trust Badges */}
            <div className="flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-emerald-300">
                <FiShield className="w-3.5 h-3.5" aria-hidden="true" />
                Secure Escrow
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-teal-300">
                <FiCheckCircle className="w-3.5 h-3.5" aria-hidden="true" />
                ID Verified
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-blue-300">
                <FiLock className="w-3.5 h-3.5" aria-hidden="true" />
                SSL Encrypted
              </span>
            </div>
          </div>

          {/* 4 Grouped Columns */}
          <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-8">
            {FOOTER_COLUMNS.map((col) => (
              <div key={col.title}>
                <h3 className="text-sm font-semibold text-white tracking-wide mb-3.5">
                  {col.title}
                </h3>
                <ul className="space-y-2.5">
                  {col.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        className="text-sm text-slate-400 hover:text-white transition-colors"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-slate-800 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs text-slate-400 text-center md:text-left">
            &copy; {year} Rent App. All rights reserved.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="text-xs text-slate-400 mr-1">Protected payments:</span>
            {PAYMENT_METHODS.map((method) => (
              <span
                key={method}
                className="text-[11px] font-semibold px-2.5 py-1 rounded-md bg-slate-900 border border-slate-700 text-slate-200"
              >
                {method}
              </span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
