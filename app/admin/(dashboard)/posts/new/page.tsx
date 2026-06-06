'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { MarkdownEditor } from '@/components/admin/MarkdownEditor';

export default function NewPostPage() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);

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
      const res = await fetch('/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: data.title,
          content: data.content,
          excerpt: data.content.slice(0, 150),
          tags: data.tags,
          date: data.date,
          slug: data.slug || undefined,
          draft: data.draft || false,
          pinned: data.pinned || false,
        }),
      });

      const result = await res.json();

      if (res.ok) {
        router.push('/admin');
        router.refresh();
      } else {
        alert(result.error || '创建失败');
      }
    } catch {
      alert('网络错误');
    } finally {
      setSaving(false);
    }
  }

  return <MarkdownEditor onSave={handleSave} saving={saving} mode="create" />;
}
