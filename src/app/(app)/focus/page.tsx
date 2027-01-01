import * as React from "react";
import { connection } from "next/server";
import { FocusClient } from "@/components/focus/focus-client";
import { Skeleton } from "@/components/ui/skeleton";
import { getFocusPageData } from "@/lib/focus/queries";

function FocusSkeleton() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Skeleton className="h-5 w-28 rounded-full" />
        <Skeleton className="h-8 w-56" />
      </div>
      <div className="grid gap-6 lg:grid-cols-12">
        <Skeleton className="h-[420px] rounded-2xl lg:col-span-7" />
        <Skeleton className="h-[420px] rounded-2xl lg:col-span-5" />
      </div>
    </div>
  );
}

async function FocusDataLoader({
  searchParams,
}: {
  searchParams: Promise<{ taskId?: string }>;
}) {
  await connection();
  const params = await searchParams;
  const data = await getFocusPageData(params.taskId ?? null);
  return <FocusClient initialData={data} />;
}

export default function FocusPage({
  searchParams,
}: {
  searchParams: Promise<{ taskId?: string }>;
}) {
  return (
    <React.Suspense fallback={<FocusSkeleton />}>
      <FocusDataLoader searchParams={searchParams} />
    </React.Suspense>
  );
}
