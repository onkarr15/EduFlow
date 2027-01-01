import * as React from "react";
import { connection } from "next/server";
import { DashboardClient } from "@/components/dashboard/dashboard-client";
import { CardSkeleton, Skeleton } from "@/components/ui/skeleton";
import { getDashboardData } from "@/lib/dashboard/queries";

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-32 w-full rounded-2xl" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <CardSkeleton />
        <CardSkeleton />
        <CardSkeleton />
        <CardSkeleton />
        <CardSkeleton />
        <CardSkeleton />
      </div>
      <div className="grid gap-6 lg:grid-cols-12">
        <Skeleton className="h-72 rounded-2xl lg:col-span-7" />
        <Skeleton className="h-72 rounded-2xl lg:col-span-5" />
      </div>
    </div>
  );
}

async function DashboardDataLoader() {
  await connection();
  const data = await getDashboardData();
  return <DashboardClient data={data} />;
}

export default function DashboardPage() {
  return (
    <React.Suspense fallback={<DashboardSkeleton />}>
      <DashboardDataLoader />
    </React.Suspense>
  );
}
