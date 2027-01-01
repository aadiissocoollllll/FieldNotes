import { NextRequest, NextResponse } from "next/server";

export function proxy(request: NextRequest) {
  const session = request.cookies.get("fieldnotes_session");
  if (!session?.value) {
    const signIn = new URL("/signin", request.url);
    signIn.searchParams.set("next", request.nextUrl.pathname + request.nextUrl.search);
    return NextResponse.redirect(signIn);
  }
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/studio/:path*",
    "/support/:path*",
    "/editorial/:path*",
    "/editorial-desk",
    "/messages",
    "/messages/:path*",
    "/following",
    "/settings",
    "/settings/:path*",
    "/notifications",
    "/reader/:path*"
  ]
};
