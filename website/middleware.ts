import { NextResponse, type NextRequest } from "next/server";
import {
  defaultLanguage,
  isLanguage,
  LANGUAGE_COOKIE,
  LANGUAGE_COOKIE_MAX_AGE,
  localizePath,
  type Language,
} from "./app/_i18n/config";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const firstSegment = pathname.split("/")[1];
  const preferred = request.cookies.get(LANGUAGE_COOKIE)?.value;
  const url = request.nextUrl.clone();

  if (isLanguage(firstSegment)) {
    let response: NextResponse;
    if (firstSegment === defaultLanguage) {
      url.pathname = pathname.slice(`/${defaultLanguage}`.length) || "/";
      response = NextResponse.redirect(url, 308);
      response.headers.set("Cache-Control", "no-store");
    } else {
      response = NextResponse.next();
    }
    if (preferred !== firstSegment) rememberLanguage(response, firstSegment);
    return response;
  }

  if (isLanguage(preferred) && preferred !== defaultLanguage) {
    url.pathname = localizePath(pathname, preferred);
    // 307: depends on a cookie, so it must not be cached as permanent.
    return NextResponse.redirect(url, 307);
  }

  url.pathname = `/${defaultLanguage}${pathname === "/" ? "" : pathname}`;
  return NextResponse.rewrite(url);
}

function rememberLanguage(response: NextResponse, lang: Language) {
  response.cookies.set(LANGUAGE_COOKIE, lang, {
    path: "/",
    maxAge: LANGUAGE_COOKIE_MAX_AGE,
    sameSite: "lax",
  });
}

export const config = {
  // Skip Next internals and any file with an extension.
  matcher: ["/((?!_next|api|.*\\..*).*)"],
};
