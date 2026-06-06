import { Suspense } from 'react';
import { ThemeToggle } from '@/components/ThemeToggle';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-bg">
      {/* 管理导航 */}
      <header className="sticky top-0 z-50 bg-bg/80 backdrop-blur-md border-b border-border/50">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <a href="/admin" className="text-sm font-semibold tracking-tight text-text">
              管理后台
            </a>
            <span className="text-xs text-muted/40">|</span>
            <a href="/" className="text-xs text-muted hover:text-text transition-colors" target="_blank">
              查看博客
            </a>
          </div>
          <ThemeToggle />
        </div>
      </header>
      <main>
        <Suspense fallback={
          <div className="text-center py-20 text-muted text-sm">加载中...</div>
        }>
          {children}
        </Suspense>
      </main>
    </div>
  );
}
