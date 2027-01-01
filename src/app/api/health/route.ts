import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

/**
 * Health check verifying live local PostgreSQL connectivity via Prisma.
 * Never exposes DATABASE_URL or credentials.
 */
export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return NextResponse.json({
      status: "ok",
      service: "eduflow",
      database: "postgresql",
      connected: true,
      timestamp: new Date().toISOString(),
    });
  } catch {
    return NextResponse.json(
      {
        status: "error",
        service: "eduflow",
        database: "postgresql",
        connected: false,
      },
      { status: 503 }
    );
  }
}
