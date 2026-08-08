import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { isAdminAccessAllowed } from "@/lib/admin-access";

/**
 * First of three independent gates on /admin. The page and the login route
 * re-check the same rule themselves, because the Next docs warn that proxy
 * may be hoisted to a CDN and should not be treated as the only guard.
 *
 * Responds 404 rather than 403 so a deployed build does not disclose that an
 * admin surface exists.
 */
export function proxy(request: NextRequest) {
  if (!isAdminAccessAllowed(request.headers.get("host"))) {
    return new NextResponse(null, { status: 404 });
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};
