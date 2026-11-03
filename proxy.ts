import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/** Noindex preview and non-production hosts so they never compete with apex. */
export function proxy(request: NextRequest) {
  const response = NextResponse.next();
  const host = request.headers.get("host") ?? "";
  const isPreviewHost = host.endsWith(".vercel.app");
  const isNonProduction =
    process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production";

  if (isPreviewHost || isNonProduction) {
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|pdf)$).*)",
  ],
};
