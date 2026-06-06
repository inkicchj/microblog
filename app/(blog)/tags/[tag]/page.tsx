import { getStore } from '@/lib/store';
import { PostCard } from '@/components/PostCard';
import { notFound } from 'next/navigation';

export default async function TagPage({ params }: { params: { tag: string } }) {
  const tag = decodeURIComponent(params.tag);
  const store = getStore();
  const posts = await store.getPostsByTag(tag);

  if (posts.length === 0) {
    notFound();
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <section className="mb-12 animate-fade-in">
        <h1 className="text-2xl font-bold tracking-tight mb-2">
          <span className="text-muted/60">标签 / </span>
          {tag}
        </h1>
        <p className="text-sm text-muted mt-1">{posts.length} 篇文章</p>
      </section>

      <div className="divide-y divide-border/40">
        {posts.map((post) => (
          <PostCard key={post.slug} post={post} />
        ))}
      </div>

      <footer className="mt-12 pt-6 border-t border-border/40">
        <a href="/" className="text-sm text-muted hover:text-text transition-colors">
          &larr; 返回首页
        </a>
      </footer>
    </div>
  );
}
