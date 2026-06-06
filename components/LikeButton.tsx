'use client';

import { useState, useEffect } from 'react';

interface LikeButtonProps {
  slug: string;
}

export function LikeButton({ slug }: LikeButtonProps) {
  const [count, setCount] = useState(0);
  const [liked, setLiked] = useState(false);
  const [loading, setLoading] = useState(true);
  const [animating, setAnimating] = useState(false);

  useEffect(() => {
    async function fetchCount() {
      try {
        const res = await fetch(`/api/likes/${slug}`);
        if (res.ok) {
          const data = await res.json();
          setCount(data.count);
          // 从 localStorage 读取本地是否已点赞
          setLiked(localStorage.getItem(`liked:${slug}`) === 'true');
        }
      } catch { /* ignore */ }
      finally { setLoading(false); }
    }
    fetchCount();
  }, [slug]);

  async function handleLike() {
    if (liked) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/likes/${slug}`, { method: 'POST' });
      const data = await res.json();

      if (res.ok) {
        setCount(data.count);
        setLiked(true);
        localStorage.setItem(`liked:${slug}`, 'true');
        setAnimating(true);
        setTimeout(() => setAnimating(false), 600);
      } else if (res.status === 409) {
        // 已点赞
        setLiked(true);
        setCount(data.count);
        localStorage.setItem(`liked:${slug}`, 'true');
      }
    } catch { /* ignore */ }
    finally { setLoading(false); }
  }

  if (loading) {
    return <span className="text-sm text-muted/40">—</span>;
  }

  return (
    <button
      onClick={handleLike}
      disabled={liked}
      className={`group flex items-center gap-1.5 text-sm transition-all duration-300 select-none ${
        liked
          ? 'text-red-500 cursor-default'
          : 'text-muted hover:text-red-500 cursor-pointer'
      }`}
    >
      <span
        className={`inline-block transition-transform duration-300 ${
          animating ? 'scale-125' : ''
        }`}
      >
        {liked ? '❤️' : '🤍'}
      </span>
      <span className="tabular-nums">{count}</span>
    </button>
  );
}
