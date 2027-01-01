import * as React from "react";
import { connection } from "next/server";
import { PlannerClient } from "@/components/planner/planner-client";
import { CardSkeleton, Skeleton } from "@/components/ui/skeleton";
import { getPlannerData } from "@/lib/planner/queries";

function PlannerSkeleton() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Skeleton className="h-5 w-28 rounded-full" />
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-4 w-96 max-w-full" />
      </div>
      <Skeleton className="h-12 w-full rounded-xl" />
      <div className="grid gap-4 md:grid-cols-3">
        <CardSkeleton />
        <CardSkeleton />
        <CardSkeleton />
      </div>
    </div>
  );
}

async function PlannerDataLoader() {
  await connection();
  const data = await getPlannerData();
  return <PlannerClient initialData={data} />;
}

export default function PlannerPage() {
  return (
    <React.Suspense fallback={<PlannerSkeleton />}>
      <PlannerDataLoader />
    </React.Suspense>
  );
}
