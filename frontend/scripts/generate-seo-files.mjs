import fs from "node:fs";
import path from "node:path";

const rawSiteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || "https://rent-app-lovat.vercel.app";
const SITE_URL = rawSiteUrl.replace(/\/+$/, "");
const TODAY = new Date().toISOString().split("T")[0];

const PRIVATE_PATHS = [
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

const PUBLIC_ROUTES = [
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

const publicDir = path.join(process.cwd(), "public");
fs.mkdirSync(publicDir, { recursive: true });

// 1. robots.txt
const robotsTxt = [
  "User-agent: *",
  "Allow: /",
  ...PRIVATE_PATHS.map((p) => `Disallow: ${p}`),
  "",
  `Sitemap: ${SITE_URL}/sitemap.xml`,
  "",
].join("\n");

fs.writeFileSync(path.join(publicDir, "robots.txt"), robotsTxt, "utf8");

// 2. sitemap.xml
const escapeXml = (str) =>
  str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");

const urlEntries = PUBLIC_ROUTES.map(({ path: routePath, changefreq, priority }) => {
  const loc = `${SITE_URL}${routePath === "/" ? "/" : routePath}`;
  return [
    "  <url>",
    `    <loc>${escapeXml(loc)}</loc>`,
    `    <lastmod>${TODAY}</lastmod>`,
    `    <changefreq>${changefreq}</changefreq>`,
    `    <priority>${priority}</priority>`,
    "  </url>",
  ].join("\n");
}).join("\n");

const sitemapXml = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  urlEntries,
  "</urlset>",
  "",
].join("\n");

fs.writeFileSync(path.join(publicDir, "sitemap.xml"), sitemapXml, "utf8");

console.log(
  `[seo] Generated public/robots.txt and public/sitemap.xml (${PUBLIC_ROUTES.length} routes) for ${SITE_URL}`
);
