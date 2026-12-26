import { Router } from "express";
import { z } from "zod";
import prisma from "../lib/prisma.js";

const router = Router();

// Public non-sensitive owner projection (never expose email/phone/private fields)
const OWNER_PUBLIC_SELECT = {
  id: true,
  name: true,
  avatarUrl: true,
  verified: true,
  rating: true,
  reviewCount: true,
  responseTime: true,
  createdAt: true,
};

const CONDITION_MAP = {
  new: "new",
  like_new: "like_new",
  "like new": "like_new",
  good: "good",
  fair: "fair",
};

const createListingSchema = z.object({
  ownerId: z.string().min(1),
  title: z.string().trim().min(4).max(120),
  description: z.string().trim().min(15).max(3000),
  brand: z.string().trim().max(80).optional(),
  model: z.string().trim().max(80).optional(),
  category: z.string().trim().min(2).max(60),
  subcategory: z.string().trim().max(80).optional(),
  listingType: z.enum(["rent", "sell", "hybrid"]).default("hybrid"),
  condition: z.enum(["new", "like_new", "good", "fair"]).default("good"),
  ratePerDay: z.number().int().positive().nullable().optional(),
  ratePerWeek: z.number().int().positive().nullable().optional(),
  salePrice: z.number().int().positive().nullable().optional(),
  securityDeposit: z.number().int().nonnegative().default(0),
  minRentalDays: z.number().int().min(1).max(30).default(1),
  instantBooking: z.boolean().default(false),
  exchangeAvailable: z.boolean().default(false),
  lookingFor: z.string().trim().max(200).optional(),
  cashAdjustmentMax: z.number().int().nonnegative().optional(),
  swapZone: z.string().trim().max(160).optional(),
  handoverOptions: z.array(z.string().trim().max(60)).min(1).default(["In-person pickup"]),
  rules: z.array(z.string().trim().max(120)).default([]),
  tags: z.array(z.string().trim().max(40)).max(8).default([]),
  specs: z.record(z.string(), z.string()).optional(),
  city: z.string().trim().min(2).max(80),
  neighborhood: z.string().trim().min(2).max(100),
  pincode: z.string().regex(/^\d{6}$/, "Pincode must be 6 digits"),
  images: z
    .array(
      z.object({
        url: z.string().url(),
        isCover: z.boolean().optional(),
      })
    )
    .max(6)
    .default([]),
});

function formatListingResponse(record) {
  const conditionLabels = {
    new: "New",
    like_new: "Like New",
    good: "Good",
    fair: "Fair",
  };
  const images = [...(record.images || [])]
    .sort((a, b) => Number(b.isCover) - Number(a.isCover) || a.sortOrder - b.sortOrder)
    .map((img) => img.url);

  return {
    id: record.id,
    title: record.title,
    description: record.description,
    brand: record.brand || "",
    model: record.model || "",
    category: record.category,
    subcategory: record.subcategory || "",
    listingType: record.listingType,
    condition: conditionLabels[record.condition] || "Good",
    status: record.status,
    ratePerDay: record.ratePerDay,
    ratePerWeek: record.ratePerWeek,
    salePrice: record.salePrice,
    securityDeposit: record.securityDeposit,
    minRentalDays: record.minRentalDays,
    instantBooking: record.instantBooking,
    exchangeAvailable: record.exchangeAvailable,
    handoverOptions: record.handoverOptions,
    rules: record.rules,
    tags: record.tags,
    specs: record.specs || {},
    city: record.city,
    neighborhood: record.neighborhood,
    pincode: record.pincode,
    distanceKm: record.distanceKm ?? 2.5,
    images,
    blockedDates: (record.blockedDates || []).map((b) =>
      b.date instanceof Date ? b.date.toISOString().split("T")[0] : String(b.date)
    ),
    exchangeInfo: record.exchangeAvailable
      ? {
          lookingFor: record.lookingFor || "Open to reasonable swap offers",
          cashAdjustmentMax: record.cashAdjustmentMax || 0,
          swapZone: record.swapZone || `${record.neighborhood} Safe Swap Zone`,
        }
      : null,
    owner: record.owner
      ? {
          id: record.owner.id,
          name: record.owner.name,
          avatar: record.owner.avatarUrl || "",
          verified: record.owner.verified,
          rating: record.owner.rating,
          reviewCount: record.owner.reviewCount,
          responseTime: record.owner.responseTime || "~30 min",
          memberSince: record.owner.createdAt
            ? String(new Date(record.owner.createdAt).getFullYear())
            : "2026",
        }
      : null,
    createdAt: record.createdAt,
  };
}

// GET /api/listings
router.get("/", async (req, res, next) => {
  try {
    const {
      q,
      category,
      city,
      type,
      condition,
      minPrice,
      maxPrice,
      sort = "relevance",
      page = "1",
      limit = "20",
    } = req.query;

    const safePage = Math.max(1, Number.parseInt(String(page), 10) || 1);
    const safeLimit = Math.min(50, Math.max(1, Number.parseInt(String(limit), 10) || 20));
    const skip = (safePage - 1) * safeLimit;

    const where = {
      status: "active",
    };

    if (category && category !== "all") {
      where.category = String(category);
    }

    if (city) {
      where.city = { contains: String(city).trim(), mode: "insensitive" };
    }

    if (type === "rent") {
      where.listingType = { in: ["rent", "hybrid"] };
    } else if (type === "sell") {
      where.listingType = { in: ["sell", "hybrid"] };
    } else if (type === "hybrid") {
      where.listingType = "hybrid";
    }

    if (condition) {
      const normalized = CONDITION_MAP[String(condition).toLowerCase()];
      if (normalized) where.condition = normalized;
    }

    if (q) {
      const query = String(q).trim();
      where.OR = [
        { title: { contains: query, mode: "insensitive" } },
        { description: { contains: query, mode: "insensitive" } },
        { brand: { contains: query, mode: "insensitive" } },
        { neighborhood: { contains: query, mode: "insensitive" } },
        { city: { contains: query, mode: "insensitive" } },
      ];
    }

    const minNum = minPrice !== undefined && minPrice !== "" ? Number(minPrice) : null;
    const maxNum = maxPrice !== undefined && maxPrice !== "" ? Number(maxPrice) : null;
    if ((minNum !== null && Number.isFinite(minNum)) || (maxNum !== null && Number.isFinite(maxNum))) {
      const range = {};
      if (minNum !== null && Number.isFinite(minNum)) range.gte = minNum;
      if (maxNum !== null && Number.isFinite(maxNum)) range.lte = maxNum;
      where.AND = [
        {
          OR: [{ ratePerDay: range }, { salePrice: range }],
        },
      ];
    }

    let orderBy = { createdAt: "desc" };
    if (sort === "distance") orderBy = { distanceKm: "asc" };
    else if (sort === "price-asc") orderBy = { ratePerDay: "asc" };
    else if (sort === "rating") orderBy = { owner: { rating: "desc" } };

    const [total, records] = await Promise.all([
      prisma.listing.count({ where }),
      prisma.listing.findMany({
        where,
        orderBy,
        skip,
        take: safeLimit,
        include: {
          images: true,
          blockedDates: true,
          owner: { select: OWNER_PUBLIC_SELECT },
        },
      }),
    ]);

    return res.json({
      items: records.map(formatListingResponse),
      pagination: {
        page: safePage,
        limit: safeLimit,
        total,
        totalPages: Math.max(1, Math.ceil(total / safeLimit)),
      },
    });
  } catch (err) {
    return next(err);
  }
});

// GET /api/listings/:id
router.get("/:id", async (req, res, next) => {
  try {
    const id = String(req.params.id).trim();
    const record = await prisma.listing.findUnique({
      where: { id },
      include: {
        images: true,
        blockedDates: true,
        owner: { select: OWNER_PUBLIC_SELECT },
      },
    });

    if (!record) {
      return res.status(404).json({ error: "Listing not found" });
    }

    return res.json({ item: formatListingResponse(record) });
  } catch (err) {
    return next(err);
  }
});

// POST /api/listings
// Guarded behind ALLOW_UNAUTHENTICATED_LISTING_WRITES until Phase 2 auth middleware is wired.
router.post("/", async (req, res, next) => {
  try {
    if (process.env.ALLOW_UNAUTHENTICATED_LISTING_WRITES !== "true") {
      return res.status(403).json({
        error:
          "Listing writes are disabled until Phase 2 authentication is wired. Set ALLOW_UNAUTHENTICATED_LISTING_WRITES=true only in local dev.",
      });
    }

    const parsed = createListingSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: "Validation failed",
        details: parsed.error.flatten().fieldErrors,
      });
    }

    const { images, ...fields } = parsed.data;

    const created = await prisma.listing.create({
      data: {
        ...fields,
        status: "pending_verification",
        images: {
          create: images.map((img, idx) => ({
            url: img.url,
            isCover: Boolean(img.isCover ?? idx === 0),
            sortOrder: idx,
          })),
        },
      },
      include: {
        images: true,
        blockedDates: true,
        owner: { select: OWNER_PUBLIC_SELECT },
      },
    });

    return res.status(201).json({ item: formatListingResponse(created) });
  } catch (err) {
    return next(err);
  }
});

export default router;
