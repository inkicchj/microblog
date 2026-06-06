import { getSettings } from '@/lib/store';
import { ThemeToggle } from '@/components/ThemeToggle';
import { SearchBar } from '@/components/SearchBar';

export default function BlogLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = getSettings();

  return (
    <>
      <header className="sticky top-0 z-50 bg-bg/80 backdrop-blur-md border-b border-border">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <a href="/" className="text-base sm:text-lg font-semibold tracking-tight text-text hover:text-muted transition-colors">
            {settings.siteName}
          </a>
          <nav className="flex items-center gap-4 sm:gap-6 text-sm">
            <a href="/" className="text-muted hover:text-text transition-colors">文章</a>
            <a href="/about" className="text-muted hover:text-text transition-colors">关于</a>
            <SearchBar />
            <ThemeToggle />
          </nav>
        </div>
      </header>
      <main className="flex-1">
        {children}
      </main>
      <footer className="border-t border-border py-8 mt-16">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 text-center text-sm text-muted">
          <p>{settings.footerText}</p>
        </div>
      </footer>
    </>
  );
}
