'use client';

import { useState, useRef } from 'react';

interface ImageUploaderProps {
  onUpload: (markdown: string) => void;
}

export function ImageUploader({ onUpload }: ImageUploaderProps) {
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (res.ok && data.url) {
        const alt = file.name.replace(/\.[^.]+$/, '');
        onUpload(`![${alt}](${data.url})`);
      } else {
        alert(data.error || '上传失败');
      }
    } catch {
      alert('网络错误');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  }

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/gif,image/webp,image/svg+xml"
        onChange={handleFile}
        className="hidden"
      />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={uploading}
        className="text-xs px-2.5 py-1.5 rounded-lg border border-border hover:bg-black/[0.02] dark:hover:bg-white/[0.03] transition-colors disabled:opacity-50"
        title="上传图片到 Vercel Blob"
      >
        {uploading ? '上传中...' : '图片'}
      </button>
    </>
  );
}
