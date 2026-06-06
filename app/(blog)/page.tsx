import { getStore, getSettings } from '@/lib/store';
import { PostCard } from '@/components/PostCard';
import { PaginationClient } from '@/components/PaginationClient';

export default async function Home({
  searchParams,
}: {
  searchParams: { page?: string };
}) {
  const store = getStore();
  const settings = getSettings();
  const pageSize = settings.pageSize || 5;
  const page = Math.max(1, parseInt(searchParams.page || '1', 10) || 1);
  const { posts, total, totalPages } = await store.getPostsPaginated(page, pageSize);

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <section className="mb-16 animate-fade-in">
        <h1 className="text-3xl font-bold tracking-tight mb-3">{settings.heroTitle}</h1>
        <p className="text-lg text-muted leading-relaxed max-w-lg">
          {settings.heroSubtitle}
        </p>
      </section>

      <section>
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-sm font-medium text-muted uppercase tracking-wider">文章</h2>
          <span className="text-xs text-muted/60">{total} 篇</span>
        </div>

        {posts.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-muted">还没有文章。</p>
            <p className="text-sm text-muted/60 mt-2">
              在 <code className="bg-black/[0.04] dark:bg-white/[0.06] px-1.5 py-0.5 rounded text-sm">content/</code> 目录下创建 Markdown 文件开始写作。
            </p>
          </div>
        ) : (
          <div className="divide-y divide-border/40">
            {posts.map((post) => (
              <PostCard key={post.slug} post={post} />
            ))}
          </div>
        )}

        <PaginationClient page={page} totalPages={totalPages} total={total} />
      </section>
    </div>
  );
}
