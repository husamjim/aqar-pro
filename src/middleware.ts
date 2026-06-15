import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 1. Skip checks for static assets and paths that must remain public
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/favicon.ico") ||
    pathname.startsWith("/manifest.json") ||
    pathname.startsWith("/uploads/") ||
    pathname.startsWith("/maintenance") ||
    pathname.startsWith("/login")
  ) {
    return NextResponse.next();
  }

  // 2. Fetch global maintenance mode state (Edge-compatible local fetch)
  let isMaintenanceActive = false;
  try {
    const stateUrl = new URL("/maintenance_state.json", request.url);
    const stateRes = await fetch(stateUrl, { next: { revalidate: 0 } } as any);
    if (stateRes.ok) {
      const stateData = await stateRes.json();
      isMaintenanceActive = !!stateData.active;
    }
  } catch (err) {
    // If file doesn't exist or fails, defaults to false
  }

  // 3. Inspect user session cookie
  const sessionCookie = request.cookies.get("aqar_session");
  let user: any = null;

  if (sessionCookie && sessionCookie.value) {
    try {
      const jsonStr = atob(sessionCookie.value);
      user = JSON.parse(jsonStr);
    } catch (err) {
      // Ignore invalid session cookies
    }
  }

  // 4. If Maintenance Mode is Active
  if (isMaintenanceActive) {
    // Bypass for ADMIN and MAINTENANCE roles
    const isStaff = user && (user.role === "ADMIN" || user.role === "MAINTENANCE");
    if (!isStaff) {
      // Redirect to maintenance warning splash page
      return NextResponse.redirect(new URL("/maintenance", request.url));
    }
  }

  // 5. Protect Dashboard Routes
  if (pathname.startsWith("/dashboard")) {
    if (!user || !user.role) {
      // No active session, redirect to login
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("from", pathname);
      return NextResponse.redirect(loginUrl);
    }

    // Role verification per dashboard path
    if (pathname.startsWith("/dashboard/admin")) {
      if (user.role !== "ADMIN") {
        return NextResponse.redirect(new URL("/", request.url));
      }
    } else if (pathname.startsWith("/dashboard/maintenance")) {
      if (user.role !== "MAINTENANCE" && user.role !== "ADMIN") {
        return NextResponse.redirect(new URL("/", request.url));
      }
    } else if (pathname.startsWith("/dashboard/owner")) {
      if (user.role !== "OWNER" && user.role !== "ADMIN") {
        return NextResponse.redirect(new URL("/", request.url));
      }
    } else if (pathname.startsWith("/dashboard/buyer")) {
      if (user.role !== "BUYER" && user.role !== "OWNER" && user.role !== "ADMIN") {
        return NextResponse.redirect(new URL("/", request.url));
      }
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (we keep API routes open so that status checks / login fetches work)
     * - static assets
     */
    "/((?!api|_next/static|_next/image|favicon.ico|manifest.json|uploads).*)",
  ],
};
