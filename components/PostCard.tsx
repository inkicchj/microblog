'use client';

import { useRouter } from 'next/navigation';
import { PostMeta } from '@/lib/store';
import { formatDate } from '@/lib/utils';

export function PostCard({ post }: { post: PostMeta }) {
  const router = useRouter();

  return (
    <article className="post-card animate-fade-in group">
      <div
        onClick={() => router.push(`/posts/${post.slug}`)}
        className="block py-8 -mx-4 px-4 rounded-lg hover:bg-black/[0.02] dark:hover:bg-white/[0.03] dark:hover:bg-white/[0.03] transition-colors cursor-pointer"
        role="link"
        tabIndex={0}
        onKeyDown={(e) => { if (e.key === 'Enter') router.push(`/posts/${post.slug}`); }}
      >
        <div className="flex items-baseline gap-3 mb-2">
          <time className="text-sm text-muted font-mono tabular-nums shrink-0">
            {formatDate(post.date)}
          </time>
          {post.readingTime && (
            <span className="text-xs text-muted/60">
              {post.readingTime} min read
            </span>
          )}
        </div>
        <h2 className="text-xl font-semibold tracking-tight mb-1.5 group-hover:text-muted transition-colors text-text">
          {post.pinned && (
            <span className="inline-block mr-1.5 text-xs text-orange-500 align-middle">📌</span>
          )}
          {post.title}
        </h2>
        <p className="text-muted leading-relaxed line-clamp-2">
          {post.excerpt}
        </p>
        {post.tags && post.tags.length > 0 && (
          <div className="flex gap-2 mt-3">
            {post.tags.map((tag) => (
              <a
                key={tag}
                href={`/tags/${encodeURIComponent(tag)}`}
                onClick={(e) => e.stopPropagation()}
                className="text-xs px-2 py-0.5 rounded-full bg-black/[0.04] dark:bg-white/[0.06] dark:bg-white/[0.06] text-muted hover:bg-black/[0.08] dark:hover:bg-white/[0.1] dark:hover:bg-white/[0.1] hover:text-text transition-colors"
              >
                {tag}
              </a>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}
