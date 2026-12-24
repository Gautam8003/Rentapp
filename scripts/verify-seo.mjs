import fs from "node:fs";
import path from "node:path";

const publicDir = path.join(process.cwd(), "public");
const robotsPath = path.join(publicDir, "robots.txt");
const sitemapPath = path.join(publicDir, "sitemap.xml");
const ogPath = path.join(publicDir, "og-rentapp.png");

const assert = (cond, msg) => {
  if (!cond) {
    console.error(`[seo-check] FAIL: ${msg}`);
    process.exit(1);
  }
  console.log(`[seo-check] PASS: ${msg}`);
};

// 1. robots.txt
assert(fs.existsSync(robotsPath), "public/robots.txt exists");
const robots = fs.readFileSync(robotsPath, "utf8");
assert(robots.includes("User-agent: *"), "robots.txt has User-agent");
assert(robots.includes("Disallow: /dashboard"), "robots.txt disallows /dashboard");
assert(robots.includes("Disallow: /api/"), "robots.txt disallows /api/");
assert(/Sitemap:\s+https?:\/\/.+\/sitemap\.xml/.test(robots), "robots.txt references absolute sitemap.xml URL");

// 2. sitemap.xml
assert(fs.existsSync(sitemapPath), "public/sitemap.xml exists");
const sitemap = fs.readFileSync(sitemapPath, "utf8");
assert(sitemap.startsWith('<?xml version="1.0" encoding="UTF-8"?>'), "sitemap.xml has XML declaration");
assert(sitemap.includes('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'), "sitemap.xml has valid urlset namespace");
assert(sitemap.includes("</urlset>"), "sitemap.xml closes urlset tag");
const locs = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
assert(locs.length >= 10, `sitemap.xml lists ${locs.length} canonical public URLs`);
assert(
  !locs.some((u) => /\/(dashboard|api|login|auth|settings|messages|swaps|drafts)/.test(u)),
  "sitemap.xml excludes private/auth/API URLs"
);

// 3. OG image PNG dimensions (read IHDR width/height bytes)
assert(fs.existsSync(ogPath), "public/og-rentapp.png exists");
const png = fs.readFileSync(ogPath);
const isPng = png.slice(0, 8).toString("hex") === "89504e470d0a1a0a";
assert(isPng, "og-rentapp.png has valid PNG signature");
const width = png.readUInt32BE(16);
const height = png.readUInt32BE(20);
assert(width === 1200 && height === 630, `og-rentapp.png dimensions are ${width}x${height}`);
