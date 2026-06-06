'use client';

import { useRouter } from 'next/navigation';
import { useState, useRef, useEffect } from 'react';

export function SearchBar() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen(true);
      }
      if (e.key === 'Escape') setOpen(false);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!query.trim()) return;
    router.push(`/search?q=${encodeURIComponent(query.trim())}`);
    setOpen(false);
    setQuery('');
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 text-sm text-muted hover:text-text transition-colors"
      >
        <span className="hidden sm:inline text-xs text-muted/50 border border-border rounded px-1.5 py-0.5">
          Ctrl K
        </span>
      </button>

      {open && (
        <div className="fixed inset-0 z-[9999] flex items-start justify-center pt-[20vh]">
          <div className="absolute inset-0 bg-black/20 dark:bg-black/50 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <form onSubmit={handleSubmit} className="relative w-full max-w-md mx-4 bg-white dark:bg-[#1a1a1a] rounded-xl shadow-2xl border border-border overflow-hidden">
            <div className="flex items-center px-4 h-12">
              <span className="text-muted/50 mr-3">🔍</span>
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="搜索文章..."
                className="flex-1 bg-transparent outline-none text-sm text-text placeholder:text-muted/40"
              />
              <kbd className="text-[10px] text-muted/30 border border-border rounded px-1.5 py-0.5 hidden sm:block">
                ESC
              </kbd>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
