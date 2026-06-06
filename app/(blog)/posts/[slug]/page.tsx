import { getStore } from '@/lib/store';
import { notFound } from 'next/navigation';
import { formatDate } from '@/lib/utils';
import { LikeButton } from '@/components/LikeButton';
import { ViewTracker } from '@/components/ViewTracker';

export default async function PostPage({ params }: { params: { slug: string } }) {
  const store = getStore();
  const post = await store.getPostBySlug(params.slug);

  if (!post) {
    notFound();
  }

  return (
    <article className="max-w-article mx-auto px-4 sm:px-6 py-8 sm:py-12 animate-fade-in">
      <header className="mb-10">
        <div className="flex items-center gap-3 mb-4">
          <time className="text-sm text-muted font-mono tabular-nums">
            {formatDate(post.date)}
          </time>
          {post.readingTime && (
            <span className="text-xs text-muted/60">
              {post.readingTime} min read
            </span>
          )}
          <ViewTracker slug={params.slug} />
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight leading-tight">
          {post.title}
        </h1>
        {post.tags && post.tags.length > 0 && (
          <div className="flex gap-2 mt-4">
            {post.tags.map((tag) => (
              <a
                key={tag}
                href={`/tags/${encodeURIComponent(tag)}`}
                className="text-xs px-2.5 py-1 rounded-full bg-black/[0.04] dark:bg-white/[0.06] text-muted hover:bg-black/[0.08] dark:hover:bg-white/[0.1] hover:text-text transition-colors"
              >
                {tag}
              </a>
            ))}
          </div>
        )}
      </header>

      <div
        className="article-content"
        dangerouslySetInnerHTML={{ __html: renderMarkdown(post.content) }}
      />

      <footer className="mt-16 pt-8 border-t border-border/40">
        <div className="flex items-center justify-between">
          <a
            href="/"
            className="text-sm text-muted hover:text-text transition-colors"
          >
            &larr; 返回文章列表
          </a>
          <LikeButton slug={params.slug} />
        </div>
      </footer>
    </article>
  );
}

function renderMarkdown(content: string): string {
  let html = content
    // 图片必须在链接之前处理
    .replace(/!\[([^\]]*)\]\(([^)]+)\)/g, '<img src="$2" alt="$1" loading="lazy" />')
    .replace(/^### (.+)$/gm, '<h3>$1</h3>')
    .replace(/^## (.+)$/gm, '<h2>$1</h2>')
    .replace(/^# (.+)$/gm, '<h2>$1</h2>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>')
    .replace(/^> (.+)$/gm, '<blockquote><p>$1</p></blockquote>')
    .replace(/^---$/gm, '<hr>')
    .replace(/^- (.+)$/gm, '<li>$1</li>')
    .replace(/(<li>.*<\/li>\n?)+/g, (match) => `<ul>${match}</ul>`)
    .replace(/```(\w*)\n([\s\S]*?)```/g, '<pre><code>$2</code></pre>')
    .split('\n\n')
    .map((block) => {
      const trimmed = block.trim();
      if (!trimmed) return '';
      if (trimmed.startsWith('<')) return trimmed;
      return `<p>${trimmed.replace(/\n/g, '<br>')}</p>`;
    })
    .join('\n');

  return html;
}
