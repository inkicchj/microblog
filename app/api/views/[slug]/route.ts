import { NextRequest, NextResponse } from 'next/server';
import { incrementView, getViews } from '@/lib/store';

// GET /api/views/[slug] — 获取阅读量
export async function GET(
  _request: NextRequest,
  { params }: { params: { slug: string } }
) {
  const views = getViews();
  return NextResponse.json({ count: views[params.slug] || 0 });
}

// POST /api/views/[slug] — 记录阅读 +1
export async function POST(
  request: NextRequest,
  { params }: { params: { slug: string } }
) {
  // 防止爬虫/重复计数：简单 UA 检查
  const ua = request.headers.get('user-agent') || '';
  if (!ua || ua.toLowerCase().includes('bot') || ua.toLowerCase().includes('crawler')) {
    return NextResponse.json({ count: 0, skipped: true });
  }

  const count = incrementView(params.slug);
  return NextResponse.json({ count });
}
