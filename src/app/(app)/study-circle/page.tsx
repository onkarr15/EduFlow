import * as React from "react";
import { connection } from "next/server";
import { StudyCircleClient } from "@/components/study-circle/study-circle-client";
import { CardSkeleton, Skeleton } from "@/components/ui/skeleton";
import { getStudyCircleData } from "@/lib/study-circle/queries";

function CircleSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-10 w-64" />
      <Skeleton className="h-10 w-96 max-w-full rounded-xl" />
      <div className="grid gap-4 md:grid-cols-2">
        <CardSkeleton />
        <CardSkeleton />
      </div>
    </div>
  );
}

async function StudyCircleLoader() {
  await connection();
  const data = await getStudyCircleData();
  return <StudyCircleClient initialData={data} />;
}

export default function StudyCirclePage() {
  return (
    <React.Suspense fallback={<CircleSkeleton />}>
      <StudyCircleLoader />
    </React.Suspense>
  );
}
