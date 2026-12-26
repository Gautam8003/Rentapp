import "dotenv/config";
import prisma from "../src/lib/prisma.js";

async function main() {
  console.log("[seed] Seeding RentApp database...");

  const arjun = await prisma.user.upsert({
    where: { email: "arjun.demo@rentapp.local" },
    update: {},
    create: {
      email: "arjun.demo@rentapp.local",
      name: "Arjun Mehta",
      city: "Bengaluru",
      neighborhood: "Indiranagar",
      pincode: "560038",
      verified: true,
      rating: 4.9,
      reviewCount: 28,
      responseTime: "~15 min",
    },
  });

  const rohan = await prisma.user.upsert({
    where: { email: "rohan.demo@rentapp.local" },
    update: {},
    create: {
      email: "rohan.demo@rentapp.local",
      name: "Rohan Kapoor",
      city: "Bengaluru",
      neighborhood: "Koramangala",
      pincode: "560034",
      verified: true,
      rating: 4.8,
      reviewCount: 19,
      responseTime: "~30 min",
    },
  });

  const maya = await prisma.user.upsert({
    where: { email: "maya.demo@rentapp.local" },
    update: {},
    create: {
      email: "maya.demo@rentapp.local",
      name: "Maya Nair",
      city: "Bengaluru",
      neighborhood: "Indiranagar",
      pincode: "560038",
      verified: true,
      rating: 5.0,
      reviewCount: 14,
      responseTime: "~10 min",
    },
  });

  const listingsData = [
    {
      id: "seed-ra-101",
      ownerId: arjun.id,
      title: "Sony Alpha A7 III Mirrorless Camera + 28-70mm Lens",
      description:
        "Full-frame 24.2MP mirrorless camera kit ideal for weddings, travel shoots, and product photography. Includes 2 batteries, 64GB SD card, charger, and padded sling bag.",
      brand: "Sony",
      model: "ILCE-7M3",
      category: "electronics",
      subcategory: "Cameras & Lenses",
      listingType: "hybrid",
      condition: "like_new",
      status: "active",
      ratePerDay: 2499,
      ratePerWeek: 14500,
      salePrice: 112000,
      securityDeposit: 12000,
      minRentalDays: 1,
      instantBooking: true,
      exchangeAvailable: true,
      lookingFor: "MacBook Air M2 or DJI Mini 4 Pro",
      cashAdjustmentMax: 15000,
      swapZone: "Indiranagar Metro Safe Swap Zone",
      handoverOptions: ["In-person pickup", "Owner delivery"],
      rules: ["No beach sand exposure", "Return with batteries charged"],
      tags: ["camera", "sony", "photography", "4k"],
      specs: { Sensor: "24.2MP Full-Frame", Video: "4K HDR @ 30fps" },
      city: "Bengaluru",
      neighborhood: "Indiranagar",
      pincode: "560038",
      distanceKm: 1.8,
      images: [
        {
          url: "https://images.pexels.com/photos/90946/pexels-photo-90946.jpeg?auto=compress&cs=tinysrgb&w=900",
          isCover: true,
          sortOrder: 0,
        },
      ],
    },
    {
      id: "seed-ra-102",
      ownerId: rohan.id,
      title: "DeWalt 20V MAX Brushless Hammer Drill & Impact Kit",
      description:
        "Heavy-duty brushless combo kit with two 4.0Ah lithium batteries, fast charger, 40-piece bit set, and hard carry case.",
      brand: "DeWalt",
      model: "DCK299M2",
      category: "power-tools",
      subcategory: "Drills & Drivers",
      listingType: "rent",
      condition: "good",
      status: "active",
      ratePerDay: 550,
      ratePerWeek: 2900,
      salePrice: null,
      securityDeposit: 2500,
      minRentalDays: 1,
      instantBooking: true,
      exchangeAvailable: false,
      handoverOptions: ["In-person pickup", "Owner delivery"],
      rules: ["Wear eye protection", "Clean dust before return"],
      tags: ["drill", "dewalt", "tools", "diy"],
      specs: { Voltage: "20V MAX XR", Batteries: "2 x 4.0Ah Li-ion" },
      city: "Bengaluru",
      neighborhood: "Koramangala",
      pincode: "560034",
      distanceKm: 2.3,
      images: [
        {
          url: "https://images.pexels.com/photos/1249611/pexels-photo-1249611.jpeg?auto=compress&cs=tinysrgb&w=900",
          isCover: true,
          sortOrder: 0,
        },
      ],
    },
    {
      id: "seed-ra-103",
      ownerId: maya.id,
      title: "PlayStation 5 Disc Edition + 2 DualSense Controllers",
      description:
        "Clean PS5 Disc Edition with 2 DualSense wireless controllers, HDMI 2.1 cable, and charging dock.",
      brand: "Sony",
      model: "CFI-1215A",
      category: "electronics",
      subcategory: "Gaming Consoles",
      listingType: "hybrid",
      condition: "like_new",
      status: "active",
      ratePerDay: 999,
      ratePerWeek: 5500,
      salePrice: 36500,
      securityDeposit: 8000,
      minRentalDays: 2,
      instantBooking: true,
      exchangeAvailable: true,
      lookingFor: "Road Bike, DSLR Camera, or Electric Guitar",
      cashAdjustmentMax: 5000,
      swapZone: "100 Feet Road Cafe Public Hub",
      handoverOptions: ["In-person pickup", "Owner delivery"],
      rules: ["Sign out of personal PSN accounts before return"],
      tags: ["ps5", "gaming", "console"],
      specs: { Storage: "825GB NVMe SSD", Output: "4K @ 120Hz" },
      city: "Bengaluru",
      neighborhood: "Indiranagar",
      pincode: "560038",
      distanceKm: 1.2,
      images: [
        {
          url: "https://images.pexels.com/photos/442576/pexels-photo-442576.jpeg?auto=compress&cs=tinysrgb&w=900",
          isCover: true,
          sortOrder: 0,
        },
      ],
    },
  ];

  for (const data of listingsData) {
    const { images, ...listingFields } = data;
    await prisma.listing.upsert({
      where: { id: listingFields.id },
      update: {},
      create: {
        ...listingFields,
        images: { create: images },
      },
    });
  }

  console.log(`[seed] Done. Seeded 3 users and ${listingsData.length} listings.`);
}

main()
  .catch((err) => {
    console.error("[seed] Error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
