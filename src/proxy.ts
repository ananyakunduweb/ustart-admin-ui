import { NextRequest, NextResponse } from 'next/server';

const ACCESS_TOKEN_COOKIE = process.env.NEXT_PUBLIC_TOKEN_NAME || 'accessToken';
const REFRESH_TOKEN_COOKIE = process.env.NEXT_PUBLIC_REFRESH_TOKEN_NAME || 'refreshToken';

export function proxy(request: NextRequest) {
  const hasAccessToken = Boolean(request.cookies.get(ACCESS_TOKEN_COOKIE)?.value);
  const hasRefreshToken = Boolean(request.cookies.get(REFRESH_TOKEN_COOKIE)?.value);

  if (!hasAccessToken && !hasRefreshToken) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = '/auth/login';

    if (request.nextUrl.pathname !== '/') {
      loginUrl.searchParams.set('returnUrl', request.nextUrl.pathname);
    }

    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/', '/dashboard/:path*'],
};
