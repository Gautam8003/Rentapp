import React, { Suspense } from "react";
import UserDashboard from "@/components/UserDashboard";
import { buildMetadata } from "@/config/seo";

export const metadata = buildMetadata({
  title: "Account Dashboard",
  description:
    "Manage your RentApp listings, orders, escrow deposits, and privacy settings.",
  path: "/dashboard",
  noIndex: true,
});

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 py-12 text-center text-sm text-muted-foreground">
          Loading dashboard...
        </div>
      }
    >
      <UserDashboard />
    </Suspense>
  );
}
