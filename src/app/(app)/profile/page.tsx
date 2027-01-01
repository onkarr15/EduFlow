import * as React from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { ProfileClient } from "@/components/profile/profile-client";
import { Skeleton } from "@/components/ui/skeleton";
import { getLocalSessionUser } from "@/lib/auth/session";

async function ProfileLoader() {
  await connection();
  const user = await getLocalSessionUser();
  if (!user) redirect("/login?next=/profile");

  return (
    <ProfileClient
      profile={{
        email: user.email,
        fullName: user.profile?.fullName || "",
        username: user.profile?.username || "",
        timezone: user.profile?.timezone || "UTC",
      }}
    />
  );
}

export default function ProfilePage() {
  return (
    <React.Suspense
      fallback={<Skeleton className="h-96 max-w-3xl rounded-2xl" />}
    >
      <ProfileLoader />
    </React.Suspense>
  );
}
