import { type NextRequest, NextResponse } from "next/server";

import { getAuthConfig, isPublicPath, SESSION_COOKIE, verifySessionToken } from "./lib/auth";
import { isLibraryEnabled, isLibraryPath } from "./lib/features";

export default async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  if (isPublicPath(pathname)) {
    return NextResponse.next();
  }

  const { secret } = await getAuthConfig();
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const authorized = Boolean(secret && token && (await verifySessionToken(token, secret)));

  if (authorized) {
    if (!isLibraryEnabled() && isLibraryPath(pathname)) {
      if (pathname.startsWith("/api/")) {
        return NextResponse.json(
          { error: "کتابخانه‌ی معلم موقتاً در دسترس نیست." },
          { status: 404 },
        );
      }
      return NextResponse.redirect(new URL("/", request.url));
    }
    return NextResponse.next();
  }

  if (pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "برای دسترسی ابتدا وارد شوید." }, { status: 401 });
  }

  const hubUrl = new URL("/", request.url);
  const target = `${pathname}${search}`;
  if (target !== "/") {
    hubUrl.searchParams.set("next", target);
  }
  return NextResponse.redirect(hubUrl);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image).*)"],
};
