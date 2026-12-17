import { NextResponse } from "next/server";

const LOCALES = ["fr", "ar", "en"];
const DEFAULT_LOCALE = "fr";

function hasLocalePrefix(pathname) {
  return LOCALES.some(
    (locale) => pathname === `/${locale}` || pathname.startsWith(`/${locale}/`),
  );
}

export function proxy(request) {
  const { pathname, search } = request.nextUrl;

  if (!hasLocalePrefix(pathname)) {
    const locale = DEFAULT_LOCALE;
    const url = request.nextUrl.clone();
    url.pathname = `/${locale}${pathname === "/" ? "" : pathname}`;
    return NextResponse.redirect(url);
  }

  const segments = pathname.split("/").filter(Boolean);
  const locale = segments[0];
  const rest = segments.slice(1);

  const isAdmin = rest[0] === "admin";
  const isLogin = isAdmin && rest[1] === "login";
  const session = request.cookies.get("access_token")?.value;

  if (isAdmin && !isLogin && !session) {
    const url = request.nextUrl.clone();
    url.pathname = `/${locale}/admin/login`;
    url.search = `?next=${encodeURIComponent(pathname + search)}`;
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
