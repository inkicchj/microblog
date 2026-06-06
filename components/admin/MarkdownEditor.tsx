'use client';

import { useState, useRef } from 'react';
import { ImageUploader } from './ImageUploader';

interface MarkdownEditorProps {
  initialTitle?: string;
  initialContent?: string;
  initialTags?: string[];
  initialDate?: string;
  initialDraft?: boolean;
  initialPinned?: boolean;
  onSave: (data: {
    title: string;
    content: string;
    tags: string[];
    date: string;
    slug?: string;
    draft?: boolean;
    pinned?: boolean;
  }) => Promise<void>;
  saving: boolean;
  mode: 'create' | 'edit';
}

export function MarkdownEditor({
  initialTitle = '',
  initialContent = '',
  initialTags = [],
  initialDate = new Date().toISOString().split('T')[0],
  initialDraft = false,
  initialPinned = false,
  onSave,
  saving,
  mode,
}: MarkdownEditorProps) {
  const [title, setTitle] = useState(initialTitle);
  const [content, setContent] = useState(initialContent);
  const [tagsInput, setTagsInput] = useState(initialTags.join(', '));
  const [date, setDate] = useState(initialDate);
  const [slug, setSlug] = useState('');
  const [draft, setDraft] = useState(initialDraft);
  const [pinned, setPinned] = useState(initialPinned);
  const [showPreview, setShowPreview] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;

    const tags = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    await onSave({ title: title.trim(), content: content.trim(), tags, date, slug: slug.trim() || undefined, draft, pinned });
  }

  function insertAtCursor(text: string) {
    const textarea = textareaRef.current;
    if (!textarea) {
      setContent((prev) => prev + '\n' + text + '\n');
      return;
    }
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const newContent = content.slice(0, start) + '\n' + text + '\n' + content.slice(end);
    setContent(newContent);
    // 恢复光标位置
    setTimeout(() => {
      textarea.focus();
      textarea.selectionStart = textarea.selectionEnd = start + text.length + 2;
    }, 0);
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <h1 className="text-2xl font-bold tracking-tight mb-8">
        {mode === 'create' ? '新建文章' : '编辑文章'}
      </h1>

      {/* 标题 */}
      <div className="mb-4">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="文章标题"
          className="w-full text-2xl font-bold border-none outline-none bg-transparent placeholder:text-muted/40"
          required
          maxLength={200}
        />
      </div>

      {/* 元数据 */}
      <div className="flex flex-wrap gap-3 mb-6">
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="text-xs px-2.5 py-1.5 border border-border rounded-lg bg-white dark:bg-[#1a1a1a]"
          title="发布日期"
        />
        <input
          type="text"
          value={tagsInput}
          onChange={(e) => setTagsInput(e.target.value)}
          placeholder="标签 (用逗号分隔)"
          className="text-xs px-2.5 py-1.5 border border-border rounded-lg bg-white dark:bg-[#1a1a1a] flex-1 min-w-[200px]"
        />
        {mode === 'create' && (
          <input
            type="text"
            value={slug}
            onChange={(e) => setSlug(e.target.value.replace(/[^a-z0-9-]/g, ''))}
            placeholder="自定义URL (可选)"
            className="text-xs px-2.5 py-1.5 border border-border rounded-lg bg-white dark:bg-[#1a1a1a] min-w-[160px]"
            pattern="^[a-z0-9-]*$"
          />
        )}
        <label className="flex items-center gap-1.5 text-xs text-muted cursor-pointer select-none">
          <input
            type="checkbox"
            checked={pinned}
            onChange={(e) => setPinned(e.target.checked)}
            className="w-3.5 h-3.5 accent-accent"
          />
          置顶
        </label>
        <label className="flex items-center gap-1.5 text-xs text-muted cursor-pointer select-none">
          <input
            type="checkbox"
            checked={draft}
            onChange={(e) => setDraft(e.target.checked)}
            className="w-3.5 h-3.5 accent-accent"
          />
          草稿
        </label>
      </div>

      {/* 编辑器 / 预览切换 */}
      <div className="flex items-center gap-2 mb-3 border-b border-border/40 pb-2">
        <button
          type="button"
          onClick={() => setShowPreview(false)}
          className={`text-xs px-3 py-1 rounded-md transition-colors ${
            !showPreview ? 'bg-black/[0.06] dark:bg-white/[0.08] font-medium' : 'text-muted hover:text-text'
          }`}
        >
          编辑
        </button>
        <button
          type="button"
          onClick={() => setShowPreview(true)}
          className={`text-xs px-3 py-1 rounded-md transition-colors ${
            showPreview ? 'bg-black/[0.06] dark:bg-white/[0.08] font-medium' : 'text-muted hover:text-text'
          }`}
        >
          预览
        </button>
        <div className="flex-1" />
        <ImageUploader onUpload={insertAtCursor} />
      </div>

      {showPreview ? (
        <div
          className="article-content min-h-[300px] p-4 border border-border/40 rounded-lg bg-white dark:bg-[#1a1a1a]"
          dangerouslySetInnerHTML={{ __html: renderMarkdown(content) }}
        />
      ) : (
        <textarea
          ref={textareaRef}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="开始写作... (Markdown)"
          className="w-full min-h-[400px] p-4 border border-border/40 rounded-lg bg-white dark:bg-[#1a1a1a] text-sm font-mono leading-relaxed resize-y outline-none focus:ring-2 focus:ring-black/5 transition-colors"
          required
        />
      )}

      {/* 操作 */}
      <div className="flex items-center gap-3 mt-6">
        <button
          type="submit"
          disabled={saving || !title.trim() || !content.trim()}
          className="px-6 py-2.5 bg-accent text-white rounded-lg text-sm font-medium hover:bg-text transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {saving ? '保存中...' : mode === 'create' ? '发布文章' : '保存修改'}
        </button>
        <a
          href="/admin"
          className="text-sm text-muted hover:text-text transition-colors"
        >
          取消
        </a>
      </div>
    </form>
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
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank">$1</a>')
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
