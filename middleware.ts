import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { verifyToken } from '@/lib/auth';

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 保护 /admin 路径（登录页除外）
  if (pathname.startsWith('/admin') && !pathname.startsWith('/admin/login')) {
    const token = request.cookies.get('admin_token')?.value;
    if (!token) {
      const loginUrl = new URL('/admin/login', request.url);
      loginUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(loginUrl);
    }

    const payload = await verifyToken(token);
    if (!payload) {
      const loginUrl = new URL('/admin/login', request.url);
      loginUrl.searchParams.set('redirect', pathname);
      const response = NextResponse.redirect(loginUrl);
      response.cookies.delete('admin_token');
      return response;
    }
  }

  // CSRF 保护：检查写入 API 的 Origin/Referer
  if (pathname.startsWith('/api/') && ['POST', 'PUT', 'DELETE', 'PATCH'].includes(request.method)) {
    const origin = request.headers.get('origin');
    const referer = request.headers.get('referer');
    const host = request.headers.get('host') || '';

    // 开发环境放宽限制
    if (process.env.NODE_ENV === 'development') {
      return NextResponse.next();
    }

    // 验证 origin 或 referer 与 host 匹配
    const isValidOrigin = origin && (
      origin === `https://${host}` ||
      origin === `http://${host}` ||
      (process.env.NEXT_PUBLIC_APP_URL && origin === process.env.NEXT_PUBLIC_APP_URL)
    );

    const isValidReferer = referer && (
      referer.startsWith(`https://${host}`) ||
      referer.startsWith(`http://${host}`) ||
      (process.env.NEXT_PUBLIC_APP_URL && referer.startsWith(process.env.NEXT_PUBLIC_APP_URL))
    );

    // 如果是 API 调用（非浏览器），允许无 origin
    if (!origin && !referer && request.headers.get('content-type')?.includes('application/json')) {
      // 可能是 curl/API 客户端调用，但需要 token 验证（在具体 API 中处理）
      return NextResponse.next();
    }

    if (!isValidOrigin && !isValidReferer) {
      return NextResponse.json(
        { error: 'CSRF validation failed' },
        { status: 403 }
      );
    }
  }

  // 安全头
  const response = NextResponse.next();

  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('X-XSS-Protection', '1; mode=block');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');

  // 管理页面禁止缓存
  if (pathname.startsWith('/admin')) {
    response.headers.set('Cache-Control', 'no-store, max-age=0');
  }

  return response;
}

export const config = {
  matcher: ['/admin/:path*', '/api/:path*'],
};
