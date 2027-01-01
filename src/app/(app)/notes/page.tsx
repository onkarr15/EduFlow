import * as React from "react";
import { connection } from "next/server";
import { NotesClient } from "@/components/notes/notes-client";
import { Skeleton } from "@/components/ui/skeleton";
import { getNotesPageData } from "@/lib/notes-resources/queries";

function NotesSkeleton() {
  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <Skeleton className="h-96 rounded-2xl lg:col-span-3" />
      <Skeleton className="h-96 rounded-2xl lg:col-span-9" />
    </div>
  );
}

async function NotesLoader() {
  await connection();
  const data = await getNotesPageData();
  return <NotesClient initialData={data} />;
}

export default function NotesPage() {
  return (
    <React.Suspense fallback={<NotesSkeleton />}>
      <NotesLoader />
    </React.Suspense>
  );
}
