import { NextResponse, type NextRequest } from "next/server";

/**
 * Next 16 "proxy" (eski middleware). Optimistik route himoyasi: refresh cookie
 * borligini tekshiradi (to'liq avtorizatsiya backend + RSC qatlamida). Sirli
 * tekshiruv emas — faqat UX redirect.
 */
const REFRESH_COOKIE = "billz_rt";
const PUBLIC_PREFIXES = ["/login", "/register", "/forgot-password"];

export function proxy(request: NextRequest): NextResponse {
  const { pathname } = request.nextUrl;

  // '/' bosh sahifa o'zi (cookie bo'yicha) yo'naltiradi.
  if (pathname === "/") return NextResponse.next();

  const hasSession = request.cookies.has(REFRESH_COOKIE);
  const isPublic = PUBLIC_PREFIXES.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`),
  );

  // Sessiya yo'q + himoyalangan sahifa → login (next bilan).
  if (!hasSession && !isPublic) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  // Sessiya bor + ochiq auth sahifasi → dashboard.
  if (hasSession && isPublic) {
    const url = request.nextUrl.clone();
    url.pathname = "/dashboard";
    url.search = "";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  // API (BFF), _next, statik fayllarni chetlab o'tadi.
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
