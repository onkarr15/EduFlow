import { NextResponse } from "next/server";
import { getLocalSessionUser } from "@/lib/auth/session";

/**
 * Returns the authenticated user's profile and preferences from local PostgreSQL.
 */
export async function GET() {
  const user = await getLocalSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  return NextResponse.json({
    user: {
      id: user.id,
      email: user.email,
      createdAt: user.createdAt,
    },
    profile: user.profile,
    preferences: user.preferences,
  });
}
