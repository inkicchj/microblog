import { NextRequest, NextResponse } from 'next/server';
import { getLikeCount, addLike } from '@/lib/store';
import crypto from 'crypto';

// 从请求头生成匿名投票标识（IP + UA 哈希）
function getVoterId(request: NextRequest): string {
  const ip = request.headers.get('x-forwarded-for') || 'unknown';
  const ua = request.headers.get('user-agent') || '';
  return crypto.createHash('sha256').update(`${ip}:${ua}`).digest('hex').slice(0, 16);
}

// GET /api/likes/[slug] — 获取点赞数
export async function GET(
  _request: NextRequest,
  { params }: { params: { slug: string } }
) {
  const voterId = getVoterId(_request);
  const count = getLikeCount(params.slug);
  // 检查当前用户是否已点赞（简单检查，不做完整校验）
  const alreadyVoted = false; // GET 请求不暴露投票历史
  return NextResponse.json({ count, alreadyVoted });
}

// POST /api/likes/[slug] — 点赞
export async function POST(
  request: NextRequest,
  { params }: { params: { slug: string } }
) {
  const voterId = getVoterId(request);

  try {
    const result = addLike(params.slug, voterId);
    if (result.alreadyVoted) {
      return NextResponse.json(
        { count: result.count, alreadyVoted: true, message: '你已经点过赞了' },
        { status: 409 }
      );
    }
    return NextResponse.json({ count: result.count, alreadyVoted: false });
  } catch {
    return NextResponse.json({ error: '点赞失败' }, { status: 500 });
  }
}
