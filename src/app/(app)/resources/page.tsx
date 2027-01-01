import * as React from "react";
import { connection } from "next/server";
import { ResourcesClient } from "@/components/resources/resources-client";
import { CardSkeleton, Skeleton } from "@/components/ui/skeleton";
import { getResourcesPageData } from "@/lib/notes-resources/queries";

function ResourcesSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-12 w-full rounded-xl" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <CardSkeleton />
        <CardSkeleton />
        <CardSkeleton />
      </div>
    </div>
  );
}

async function ResourcesLoader() {
  await connection();
  const data = await getResourcesPageData();
  return <ResourcesClient initialData={data} />;
}

export default function ResourcesPage() {
  return (
    <React.Suspense fallback={<ResourcesSkeleton />}>
      <ResourcesLoader />
    </React.Suspense>
  );
}
