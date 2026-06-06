'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { formatDate } from '@/lib/utils';

interface PostItem {
  slug: string;
  title: string;
  date: string;
  tags?: string[];
  draft?: boolean;
  pinned?: boolean;
}

interface PaginatedResult {
  posts: PostItem[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export default function AdminDashboard() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const currentPage = Math.max(1, parseInt(searchParams.get('page') || '1', 10) || 1);

  const [data, setData] = useState<PaginatedResult | null>(null);
  const [allPosts, setAllPosts] = useState<PostItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  // 搜索时加载全部文章
  useEffect(() => {
    if (!searchTerm.trim()) {
      setAllPosts([]);
      return;
    }
    let ignore = false;
    fetch('/api/posts?admin=true')
      .then((r) => r.json())
      .then((posts) => { if (!ignore) setAllPosts(posts); })
      .catch(() => {});
    return () => { ignore = true; };
  }, [searchTerm]);

  const fetchPosts = useCallback(async (page: number) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/posts?admin=true&paginated=true&page=${page}&pageSize=10`);
      if (res.ok) {
        setData(await res.json());
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPosts(currentPage);
  }, [currentPage, fetchPosts]);

  function goToPage(p: number) {
    const params = new URLSearchParams();
    if (p > 1) params.set('page', String(p));
    const qs = params.toString();
    router.push(qs ? `/admin?${qs}` : '/admin');
  }

  async function handleDelete(slug: string, title: string) {
    if (!confirm(`确认删除文章「${title}」？此操作不可撤销。`)) return;

    setDeleting(slug);
    try {
      const res = await fetch(`/api/posts/${slug}`, { method: 'DELETE' });
      if (res.ok) {
        fetchPosts(currentPage);
      } else {
        const result = await res.json();
        alert(result.error || '删除失败');
      }
    } catch {
      alert('网络错误');
    } finally {
      setDeleting(null);
    }
  }

  async function handleLogout() {
    document.cookie = 'admin_token=; Path=/; Max-Age=0';
    router.push('/admin/login');
    router.refresh();
  }

  const posts = data?.posts || [];
  const total = data?.total || 0;
  const totalPages = data?.totalPages || 1;
  const page = data?.page || 1;

  // 搜索时过滤全部文章，否则用分页数据
  const filteredPosts = searchTerm.trim()
    ? allPosts.filter(
        (p) =>
          p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (p.tags || []).some((t) => t.toLowerCase().includes(searchTerm.toLowerCase()))
      )
    : posts;

  const showPagination = !searchTerm.trim(); // 搜索时不显示分页

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">管理后台</h1>
          <p className="text-sm text-muted mt-1">管理你的博客文章</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.push('/admin/posts/new')}
            className="px-4 py-2 bg-accent text-white rounded-lg text-sm font-medium hover:bg-text transition-colors"
          >
            新建文章
          </button>
          <button
            onClick={() => router.push('/admin/settings')}
            className="px-3 py-2 text-sm text-muted hover:text-text transition-colors"
          >
            设置
          </button>
          <button
            onClick={handleLogout}
            className="px-3 py-2 text-sm text-muted hover:text-text transition-colors"
          >
            退出
          </button>
        </div>
      </div>

      {/* 搜索 */}
      <div className="mb-6">
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="搜索文章标题或内容..."
          className="w-full px-3 py-2 border border-border rounded-lg text-sm bg-white dark:bg-[#1a1a1a] text-text placeholder:text-muted/40 focus:outline-none focus:ring-2 focus:ring-black/5 transition-colors"
        />
      </div>

      {loading ? (
        <div className="text-center py-20 text-muted text-sm">加载中...</div>
      ) : posts.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-muted mb-4">还没有文章</p>
          <button
            onClick={() => router.push('/admin/posts/new')}
            className="text-sm text-accent hover:underline"
          >
            创建第一篇文章
          </button>
        </div>
      ) : filteredPosts.length === 0 ? (
        <div className="text-center py-20 text-muted text-sm">
          没有找到匹配的文章。
        </div>
      ) : (
        <>
          <div className="divide-y divide-border/40">
            {filteredPosts.map((post) => (
              <div
                key={post.slug}
                className="flex items-center justify-between py-4 gap-4"
              >
                <div className="min-w-0 flex-1">
                  <a
                    href={`/posts/${post.slug}`}
                    className="font-medium hover:text-muted transition-colors line-clamp-1"
                    target="_blank"
                  >
                    {post.title}
                  </a>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs text-muted/60 font-mono">
                      {formatDate(post.date)}
                    </span>
                    {post.pinned && (
                      <span className="text-xs px-1.5 py-0.5 rounded bg-orange-50 text-orange-600 font-medium">置顶</span>
                    )}
                    {post.draft && (
                      <span className="text-xs px-1.5 py-0.5 rounded bg-yellow-50 text-yellow-700 font-medium">草稿</span>
                    )}
                    {post.tags?.map((tag) => (
                      <button
                        key={tag}
                        onClick={() => setSearchTerm(tag)}
                        className="text-xs px-1.5 py-0.5 rounded bg-black/[0.04] dark:bg-white/[0.06] text-muted/60 hover:bg-black/[0.08] dark:hover:bg-white/[0.1] hover:text-muted transition-colors cursor-pointer"
                      >
                        {tag}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => router.push(`/admin/posts/${post.slug}/edit`)}
                    className="text-xs px-2.5 py-1.5 rounded-lg border border-border hover:bg-black/[0.02] dark:hover:bg-white/[0.03] transition-colors"
                  >
                    编辑
                  </button>
                  <button
                    onClick={() => handleDelete(post.slug, post.title)}
                    disabled={deleting === post.slug}
                    className="text-xs px-2.5 py-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 transition-colors disabled:opacity-50"
                  >
                    {deleting === post.slug ? '删除中...' : '删除'}
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* 分页 */}
          {showPagination && totalPages > 1 && (
            <div className="flex items-center justify-between pt-6 mt-6 border-t border-border/30">
              <span className="text-xs text-muted/60">
                共 {total} 篇，第 {page}/{totalPages} 页
              </span>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => goToPage(page - 1)}
                  disabled={page <= 1}
                  className="px-2.5 py-1.5 text-xs rounded-md border border-border hover:bg-black/[0.02] dark:hover:bg-white/[0.03] transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  上一页
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1)
                  .filter((p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1)
                  .reduce<(number | string)[]>((acc, p, idx, arr) => {
                    if (idx > 0 && p - (arr[idx - 1] as number) > 1) acc.push('...');
                    acc.push(p);
                    return acc;
                  }, [])
                  .map((p, i) =>
                    typeof p === 'string' ? (
                      <span key={`dots-${i}`} className="px-1.5 text-xs text-muted/40">...</span>
                    ) : (
                      <button
                        key={p}
                        onClick={() => goToPage(p)}
                        className={`w-7 h-7 text-xs rounded-md transition-colors ${p === page ? 'bg-accent text-white' : 'hover:bg-black/[0.04] dark:hover:bg-white/[0.06] text-muted'
                          }`}
                      >
                        {p}
                      </button>
                    )
                  )}
                <button
                  onClick={() => goToPage(page + 1)}
                  disabled={page >= totalPages}
                  className="px-2.5 py-1.5 text-xs rounded-md border border-border hover:bg-black/[0.02] dark:hover:bg-white/[0.03] transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  下一页
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
