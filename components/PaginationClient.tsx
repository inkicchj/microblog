'use client';

import { useRouter, useSearchParams } from 'next/navigation';

interface Props {
  page: number;
  totalPages: number;
  total: number;
}

export function PaginationClient({ page, totalPages, total }: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();

  function goToPage(p: number) {
    const params = new URLSearchParams(searchParams.toString());
    if (p <= 1) {
      params.delete('page');
    } else {
      params.set('page', String(p));
    }
    const qs = params.toString();
    router.push(qs ? `?${qs}` : '/');
  }

  if (totalPages <= 1) return null;

  const pg: (number | string)[] = [];
  for (let i = 1; i <= totalPages; i++) {
    if (i === 1 || i === totalPages || (i >= page - 1 && i <= page + 1)) {
      pg.push(i);
    } else if (pg[pg.length - 1] !== '...') {
      pg.push('...');
    }
  }

  return (
    <div className="flex items-center justify-between pt-8 mt-8 border-t border-border/30">
      <span className="text-xs text-muted/60">
        共 {total} 篇，第 {page}/{totalPages} 页
      </span>
      <div className="flex items-center gap-1">
        <button
          onClick={() => goToPage(page - 1)}
          disabled={page <= 1}
          className="px-2.5 py-1.5 text-xs rounded-md border border-border hover:bg-black/[0.02] dark:hover:bg-white/[0.03] transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
        >
          上一页
        </button>
        {pg.map((p, i) =>
          p === '...' ? (
            <span key={`dots-${i}`} className="px-1.5 text-xs text-muted/40">...</span>
          ) : (
            <button
              key={p}
              onClick={() => goToPage(p as number)}
              className={`w-7 h-7 text-xs rounded-md transition-colors ${
                p === page
                  ? 'bg-accent text-white'
                  : 'hover:bg-black/[0.04] dark:hover:bg-white/[0.06] text-muted'
              }`}
            >
              {p}
            </button>
          )
        )}
        <button
          onClick={() => goToPage(page + 1)}
          disabled={page >= totalPages}
          className="px-2.5 py-1.5 text-xs rounded-md border border-border hover:bg-black/[0.02] dark:hover:bg-white/[0.03] transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
        >
          下一页
        </button>
      </div>
    </div>
  );
}
