import { NextRequest, NextResponse } from "next/server";

export function proxy(request: NextRequest) {
  const session = request.cookies.get("fieldnotes_session");
  if (!session?.value) {
    const signIn = new URL("/signin", request.url);
    const target = `${request.nextUrl.pathname}${request.nextUrl.search}`;
    signIn.searchParams.set("next", target.startsWith("/") && !target.startsWith("//") ? target : "/studio");
    return NextResponse.redirect(signIn);
  }
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/studio",
    "/studio/:path*",
    "/dashboard",
    "/dashboard/:path*",
    "/write",
    "/write/:path*",
    "/profile",
    "/profile/:path*",
    "/bookmarks",
    "/library",
    "/support/:path*",
    "/editorial/members",
    "/editorial/reviews",
    "/editorial/submissions",
    "/editorial-desk",
    "/messages",
    "/messages/:path*",
    "/following",
    "/feed",
    "/settings",
    "/settings/:path*",
    "/notifications",
    "/reader/:path*"
  ]
};
