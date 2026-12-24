import React, { Suspense } from "react";
import UserDashboard from "@/components/UserDashboard";

export const metadata = {
  title: "Dashboard",
  description:
    "Manage your Rent App listings, orders, escrow deposits, and privacy settings.",
};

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
