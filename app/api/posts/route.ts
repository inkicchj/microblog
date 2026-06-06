import { NextRequest, NextResponse } from 'next/server';
import { getAdminFromRequest } from '@/lib/auth';
import { getStore } from '@/lib/store';

// GET /api/posts — 获取文章列表（支持分页、管理员模式）
export async function GET(request: NextRequest) {
  const store = getStore();
  const { searchParams } = new URL(request.url);
  const page = parseInt(searchParams.get('page') || '1', 10);
  const pageSize = parseInt(searchParams.get('pageSize') || '10', 10);
  const paginated = searchParams.get('paginated');
  const admin = searchParams.get('admin');

  // 管理员模式：包含草稿
  if (admin === 'true') {
    const adminCheck = await getAdminFromRequest(request);
    if (!adminCheck) {
      return NextResponse.json({ error: '未授权。' }, { status: 401 });
    }
    const posts = await store.getAllPostsAdmin();
    if (paginated === 'true') {
      const total = posts.length;
      const totalPages = Math.max(1, Math.ceil(total / pageSize));
      const safePage = Math.max(1, Math.min(page, totalPages));
      const start = (safePage - 1) * pageSize;
      return NextResponse.json({
        posts: posts.slice(start, start + pageSize),
        total, page: safePage, pageSize, totalPages,
      });
    }
    return NextResponse.json(posts);
  }

  if (paginated === 'true') {
    const result = await store.getPostsPaginated(page, pageSize);
    return NextResponse.json(result);
  }

  const posts = await store.getAllPosts();
  return NextResponse.json(posts);
}

// POST /api/posts — 创建文章（需要认证）
export async function POST(request: NextRequest) {
  const admin = await getAdminFromRequest(request);
  if (!admin) {
    return NextResponse.json({ error: '未授权访问。' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { title, content, excerpt, tags, date } = body;
    const draft = body.draft === true || body.draft === 'true';
    const pinned = body.pinned === true || body.pinned === 'true';

    // 输入验证
    if (!title || typeof title !== 'string' || title.length > 200) {
      return NextResponse.json({ error: '标题不能为空且不超过200字符。' }, { status: 400 });
    }
    if (!content || typeof content !== 'string' || content.length > 100000) {
      return NextResponse.json({ error: '内容不能为空且不超过100000字符。' }, { status: 400 });
    }

    // 生成 URL 安全的 slug（仅保留 ASCII 字母、数字和连字符）
    const generateSlug = (t: string): string => {
      const ascii = t
        .toLowerCase()
        .replace(/[\s]+/g, '-')
        .replace(/[^a-z0-9-]/g, '')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 80);
      // 如果标题全是中文没有英文，用时间戳生成 slug
      return ascii || `post-${Date.now()}`;
    };

    const slug = body.slug && typeof body.slug === 'string' && /^[a-z0-9-]+$/.test(body.slug)
      ? body.slug
      : generateSlug(title);

    const now = date || new Date().toISOString().split('T')[0];

    const store = getStore();

    // 检查 slug 是否已存在
    const existing = await store.getPostBySlug(slug);
    if (existing) {
      return NextResponse.json({ error: '已存在相同标题的文章。' }, { status: 409 });
    }

    await store.createPost({
      slug,
      title: title.trim(),
      content: content.trim(),
      excerpt: (excerpt || content.slice(0, 150)).trim(),
      tags: tags || [],
      date: now,
      draft,
      pinned,
    });

    return NextResponse.json({ success: true, slug }, { status: 201 });
  } catch {
    return NextResponse.json({ error: '创建文章失败。' }, { status: 500 });
  }
}
