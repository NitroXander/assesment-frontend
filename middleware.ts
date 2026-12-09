import { NextRequest, NextResponse } from "next/server";

const AUTH_COOKIE_NAME = "AssesmentAuth";
const PROTECTED_ROUTES = ["/", "/rooms", "/bookings"];

function isProtectedPath(pathname: string): boolean {
  return PROTECTED_ROUTES.some((route) =>
    route === "/" ? pathname === "/" : pathname === route || pathname.startsWith(`${route}/`)
  );
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hasAuthCookie = Boolean(request.cookies.get(AUTH_COOKIE_NAME)?.value);

  if (isProtectedPath(pathname) && !hasAuthCookie) {
    const loginUrl = new URL("/login", request.url);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/rooms/:path*", "/bookings/:path*"],
};
