'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { MarkdownEditor } from '@/components/admin/MarkdownEditor';

export default function EditPostPage() {
  const router = useRouter();
  const params = useParams();
  const slug = params.slug as string;
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [post, setPost] = useState<{
    title: string;
    content: string;
    tags: string[];
    date: string;
    draft: boolean;
    pinned: boolean;
  } | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(`/api/posts/${slug}`);
        if (res.ok) {
          const data = await res.json();
          setPost({
            title: data.title,
            content: data.content,
            tags: data.tags || [],
            date: data.date,
            draft: data.draft || false,
            pinned: data.pinned || false,
          });
        } else {
          router.push('/admin');
        }
      } catch {
        router.push('/admin');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [slug, router]);

  async function handleSave(data: {
    title: string;
    content: string;
    tags: string[];
    date: string;
    slug?: string;
    draft?: boolean;
    pinned?: boolean;
  }) {
    setSaving(true);
    try {
      const res = await fetch(`/api/posts/${slug}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: data.title,
          content: data.content,
          excerpt: data.content.slice(0, 150),
          tags: data.tags,
          date: data.date,
          draft: data.draft,
          pinned: data.pinned,
        }),
      });

      const result = await res.json();

      if (res.ok) {
        router.push('/admin');
        router.refresh();
      } else {
        alert(result.error || '保存失败');
      }
    } catch {
      alert('网络错误');
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-20 text-center text-muted text-sm">
        加载中...
      </div>
    );
  }

  if (!post) return null;

  return (
    <MarkdownEditor
      initialTitle={post.title}
      initialContent={post.content}
      initialTags={post.tags}
      initialDate={post.date}
      initialDraft={post.draft}
      initialPinned={post.pinned}
      onSave={handleSave}
      saving={saving}
      mode="edit"
    />
  );
}
