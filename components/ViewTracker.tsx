'use client';

import { useEffect, useState } from 'react';

export function ViewTracker({ slug }: { slug: string }) {
  const [count, setCount] = useState<number>(0);

  useEffect(() => {
    let ignore = false;
    async function track() {
      try {
        // 先获取当前计数
        const getRes = await fetch(`/api/views/${slug}`);
        if (getRes.ok && !ignore) {
          const getData = await getRes.json();
          setCount(getData.count);
        }
        // 再增加计数
        const postRes = await fetch(`/api/views/${slug}`, { method: 'POST' });
        if (postRes.ok && !ignore) {
          const postData = await postRes.json();
          setCount(postData.count);
        }
      } catch { /* ignore */ }
    }
    track();
    return () => { ignore = true; };
  }, [slug]);

  if (count === 0) return null;

  return (
    <span className="text-xs text-muted/60">
      {count} 次阅读
    </span>
  );
}
