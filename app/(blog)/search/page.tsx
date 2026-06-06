import { getStore } from '@/lib/store';
import { PostMeta } from '@/lib/store';
import Fuse from 'fuse.js';
import { PostCard } from '@/components/PostCard';

export default async function SearchPage({
  searchParams,
}: {
  searchParams: { q?: string };
}) {
  const q = searchParams.q || '';
  const store = getStore();
  const allPosts = await store.getAllPosts();

  let results: PostMeta[] = [];

  if (q.trim()) {
    const fuse = new Fuse(allPosts, {
      keys: ['title', 'excerpt', 'tags'],
      threshold: 0.4,
      includeScore: true,
    });
    results = fuse.search(q.trim()).map((r) => r.item);
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      {q.trim() ? (
        <>
          <section className="mb-12 animate-fade-in">
            <h1 className="text-2xl font-bold tracking-tight mb-2">
              搜索 &ldquo;{q.trim()}&rdquo;
            </h1>
            <p className="text-sm text-muted mt-1">
              {results.length} 篇结果
            </p>
          </section>

          {results.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-muted">没有找到相关文章。</p>
              <p className="text-sm text-muted/60 mt-2">试试其他关键词。</p>
            </div>
          ) : (
            <div className="divide-y divide-border/40">
              {results.map((post) => (
                <PostCard key={post.slug} post={post} />
              ))}
            </div>
          )}
        </>
      ) : (
        <div className="text-center py-20 animate-fade-in">
          <p className="text-4xl mb-4">🔍</p>
          <h1 className="text-xl font-semibold mb-2">搜索文章</h1>
          <p className="text-sm text-muted">
            使用导航栏的搜索框，或按 <kbd className="px-1.5 py-0.5 text-xs border border-border rounded">Ctrl+K</kbd> 快捷键
          </p>
        </div>
      )}
    </div>
  );
}
