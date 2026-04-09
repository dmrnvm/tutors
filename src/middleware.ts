import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = await getToken({ req: request, secret: process.env.NEXTAUTH_SECRET });

  const isAuthPage = pathname === "/" || pathname === "/login" || pathname === "/signup";
  if (isAuthPage && token) {
    const url = request.nextUrl.clone();
    url.pathname = token.role === "TUTOR" ? "/dashboard/tutor" : "/dashboard/student";
    return NextResponse.redirect(url);
  }

  if (pathname.startsWith("/dashboard/tutor")) {
    if (!token || token.role !== "TUTOR") {
      return NextResponse.redirect(new URL("/login", request.url));
    }
  }

  if (pathname.startsWith("/dashboard/student")) {
    if (!token || token.role !== "STUDENT") {
      return NextResponse.redirect(new URL("/login", request.url));
    }
  }

  if (pathname.startsWith("/tutor/")) {
    if (!token) {
      return NextResponse.redirect(new URL("/login", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/",
    "/login",
    "/signup",
    "/dashboard/tutor/:path*",
    "/dashboard/tutor/appointments/:path*",
    "/dashboard/student/:path*",
    "/dashboard/student/profile/:path*",
    "/dashboard/student/appointments/:path*",
    "/tutor/:path*",
  ],
};
