import type { Metadata } from 'next';
import { Analytics } from '@vercel/analytics/react';
import { getSettings } from '@/lib/store';
import { ThemeProvider } from '@/components/ThemeProvider';
import { ReadingProgress } from '@/components/ReadingProgress';
import './globals.css';

export async function generateMetadata(): Promise<Metadata> {
  const settings = getSettings();
  const icons = settings.favicon ? { icon: settings.favicon } : undefined;
  return {
    title: settings.siteName,
    description: settings.siteDescription,
    ...(icons && { icons }),
  };
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <body className="min-h-screen flex flex-col">
        <ThemeProvider>
          <ReadingProgress />
          {children}
        </ThemeProvider>
        <Analytics />
      </body>
    </html>
  );
}
