import { getSettings } from '@/lib/store';

export default function About() {
  const settings = getSettings();

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <section className="animate-fade-in">
        <h1 className="text-3xl font-bold tracking-tight mb-6">关于</h1>
        <div className="prose prose-neutral max-w-none">
          {settings.aboutContent.split('\n').map((line, i) =>
            line.trim() ? (
              <p key={i} className="text-muted leading-relaxed mb-4">
                {line.trim()}
              </p>
            ) : (
              <div key={i} className="mb-4" />
            )
          )}
        </div>
      </section>
    </div>
  );
}
