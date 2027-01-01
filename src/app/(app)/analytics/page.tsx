import * as React from "react";
import { connection } from "next/server";
import { AnalyticsClient } from "@/components/analytics/analytics-client";
import { CardSkeleton, Skeleton } from "@/components/ui/skeleton";
import { getAnalyticsData } from "@/lib/analytics/queries";

function AnalyticsSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-10 w-64" />
      <Skeleton className="h-14 w-full rounded-xl" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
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

async function AnalyticsDataLoader({
  searchParams,
}: {
  searchParams: Promise<{
    range?: string;
    from?: string;
    to?: string;
    minStreak?: string;
  }>;
}) {
  await connection();
  const params = await searchParams;
  const data = await getAnalyticsData(params);
  return <AnalyticsClient data={data} />;
}

export default function AnalyticsPage({
  searchParams,
}: {
  searchParams: Promise<{
    range?: string;
    from?: string;
    to?: string;
    minStreak?: string;
  }>;
}) {
  return (
    <React.Suspense fallback={<AnalyticsSkeleton />}>
      <AnalyticsDataLoader searchParams={searchParams} />
    </React.Suspense>
  );
}
