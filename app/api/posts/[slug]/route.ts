import { NextRequest, NextResponse } from 'next/server';
import { getAdminFromRequest } from '@/lib/auth';
import { getStore } from '@/lib/store';

// GET /api/posts/[slug] — 获取单篇文章（无需认证）
export async function GET(
  _request: NextRequest,
  { params }: { params: { slug: string } }
) {
  const store = getStore();
  const post = await store.getPostBySlug(params.slug);
  if (!post) {
    return NextResponse.json({ error: '文章不存在。' }, { status: 404 });
  }
  return NextResponse.json(post);
}

// PUT /api/posts/[slug] — 更新文章（需要认证）
export async function PUT(
  request: NextRequest,
  { params }: { params: { slug: string } }
) {
  const admin = await getAdminFromRequest(request);
  if (!admin) {
    return NextResponse.json({ error: '未授权访问。' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { title, content, excerpt, tags, date } = body;
    const draft = body.draft === true || body.draft === 'true';
    const pinned = body.pinned === true || body.pinned === 'true';

    if (!title || typeof title !== 'string' || title.length > 200) {
      return NextResponse.json({ error: '标题不能为空且不超过200字符。' }, { status: 400 });
    }
    if (!content || typeof content !== 'string' || content.length > 100000) {
      return NextResponse.json({ error: '内容不能为空且不超过100000字符。' }, { status: 400 });
    }

    const store = getStore();
    const existing = await store.getPostBySlug(params.slug);
    if (!existing) {
      return NextResponse.json({ error: '文章不存在。' }, { status: 404 });
    }

    await store.updatePost(params.slug, {
      slug: params.slug,
      title: title.trim(),
      content: content.trim(),
      excerpt: (excerpt || content.slice(0, 150)).trim(),
      tags: tags || [],
      date: date || existing.date,
      draft: draft !== undefined ? draft : existing.draft,
      pinned: pinned !== undefined ? pinned : existing.pinned,
    });

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: '更新文章失败。' }, { status: 500 });
  }
}

// DELETE /api/posts/[slug] — 删除文章（需要认证）
export async function DELETE(
  request: NextRequest,
  { params }: { params: { slug: string } }
) {
  const admin = await getAdminFromRequest(request);
  if (!admin) {
    return NextResponse.json({ error: '未授权访问。' }, { status: 401 });
  }

  const store = getStore();
  const existing = await store.getPostBySlug(params.slug);
  if (!existing) {
    return NextResponse.json({ error: '文章不存在。' }, { status: 404 });
  }

  await store.deletePost(params.slug);
  return NextResponse.json({ success: true });
}
