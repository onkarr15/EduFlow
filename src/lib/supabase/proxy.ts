import { NextResponse, type NextRequest } from "next/server";

const PROTECTED_PREFIXES = [
  "/dashboard",
  "/planner",
  "/focus",
  "/analytics",
  "/notes",
  "/resources",
  "/study-circle",
  "/profile",
  "/settings",
];

const AUTH_ROUTES = ["/login", "/signup", "/forgot-password"];
const LOCAL_SESSION_COOKIE = "eduflow_session";

function isProtectedPath(pathname: string): boolean {
  return PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

function isAuthRoute(pathname: string): boolean {
  return AUTH_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );
}

/**
 * Next.js 16 Proxy session guard for local PostgreSQL cookie sessions.
 * Full session hash verification happens server-side in Server Actions / Route Handlers.
 */
export async function updateSession(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const hasSessionCookie = Boolean(
    request.cookies.get(LOCAL_SESSION_COOKIE)?.value
  );

  if (!hasSessionCookie && isProtectedPath(pathname)) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    const nextPath = `${pathname}${search}`;
    if (nextPath.startsWith("/") && !nextPath.startsWith("//")) {
      loginUrl.searchParams.set("next", nextPath);
    }
    return NextResponse.redirect(loginUrl);
  }

  if (hasSessionCookie && isAuthRoute(pathname)) {
    const dashboardUrl = request.nextUrl.clone();
    dashboardUrl.pathname = "/dashboard";
    dashboardUrl.search = "";
    return NextResponse.redirect(dashboardUrl);
  }

  return NextResponse.next({
    request: { headers: request.headers },
  });
}
