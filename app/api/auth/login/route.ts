import { NextRequest, NextResponse } from 'next/server';
import { signToken, setAuthCookie } from '@/lib/auth';
import { verifyPassword } from '@/lib/auth-server';

// 限速：简单的内存计数器
const rateLimit = new Map<string, { count: number; resetAt: number }>();
const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000; // 15分钟

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const record = rateLimit.get(ip);
  if (!record || now > record.resetAt) {
    rateLimit.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return true;
  }
  if (record.count >= MAX_ATTEMPTS) return false;
  record.count++;
  return true;
}

export async function POST(request: NextRequest) {
  // 速率限制
  const ip = request.headers.get('x-forwarded-for') || 'unknown';
  if (!checkRateLimit(ip)) {
    return NextResponse.json(
      { error: '登录尝试过于频繁，请15分钟后再试。' },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const { username, password } = body;

    // 输入验证
    if (!username || !password) {
      return NextResponse.json(
        { error: '用户名和密码不能为空。' },
        { status: 400 }
      );
    }

    if (typeof username !== 'string' || typeof password !== 'string') {
      return NextResponse.json(
        { error: '无效的输入格式。' },
        { status: 400 }
      );
    }

    if (username.length > 50 || password.length > 128) {
      return NextResponse.json(
        { error: '输入长度超出限制。' },
        { status: 400 }
      );
    }

    // 验证用户名
    const expectedUsername = process.env.ADMIN_USERNAME || 'admin';
    if (username !== expectedUsername) {
      return NextResponse.json(
        { error: '用户名或密码错误。' },
        { status: 401 }
      );
    }

    // 验证密码
    const valid = await verifyPassword(password);
    if (!valid) {
      return NextResponse.json(
        { error: '用户名或密码错误。' },
        { status: 401 }
      );
    }

    // 签发 token
    const token = await signToken({ username, role: 'admin' });

    const response = NextResponse.json({ success: true });
    response.headers.set('Set-Cookie', setAuthCookie(token));

    return response;
  } catch {
    return NextResponse.json(
      { error: '请求格式错误。' },
      { status: 400 }
    );
  }
}
