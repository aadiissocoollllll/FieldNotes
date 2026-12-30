import { NextRequest, NextResponse } from "next/server";

export function proxy(request: NextRequest) {
  const session = request.cookies.get("fieldnotes_session");
  if (!session?.value) {
    const signIn = new URL("/signin", request.url);
    signIn.searchParams.set("next", request.nextUrl.pathname);
    return NextResponse.redirect(signIn);
  }
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/studio/:path*",
    "/support/:path*",
    "/editorial/:path*",
    "/settings",
    "/notifications",
    "/reader/:path*"
  ]
};
