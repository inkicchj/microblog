'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { SiteSettings } from '@/lib/store';

export default function SettingsPage() {
  const router = useRouter();
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchSettings();
  }, []);

  async function fetchSettings() {
    try {
      const res = await fetch('/api/settings');
      if (res.ok) {
        setSettings(await res.json());
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    setMessage('');

    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...settings, pageSize: Number(settings.pageSize) }),
      });

      if (res.ok) {
        setMessage('设置已保存。刷新前台页面查看效果。');
      } else {
        const data = await res.json();
        setMessage(data.error || '保存失败');
      }
    } catch {
      setMessage('网络错误');
    } finally {
      setSaving(false);
    }
  }

  function update(key: keyof SiteSettings, value: string | number) {
    setSettings((prev) => (prev ? { ...prev, [key]: value } : prev));
  }

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-20 text-center text-muted text-sm">
        加载中...
      </div>
    );
  }

  if (!settings) return null;

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <h1 className="text-2xl font-bold tracking-tight mb-8">系统设置</h1>

      {message && (
        <div className={`text-sm px-4 py-3 rounded-lg mb-6 ${
          message.includes('失败') || message.includes('错误')
            ? 'bg-red-50 text-red-600'
            : 'bg-green-50 text-green-700'
        }`}>
          {message}
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        <Field
          label="网站名称"
          value={settings.siteName}
          onChange={(v) => update('siteName', v)}
          placeholder="My Blog"
        />
        <Field
          label="网站描述 (SEO)"
          value={settings.siteDescription}
          onChange={(v) => update('siteDescription', v)}
          placeholder="思考、记录、分享。"
        />
        <Field
          label="首页标题"
          value={settings.heroTitle}
          onChange={(v) => update('heroTitle', v)}
          placeholder="Hi, I'm a blogger."
        />
        <Field
          label="首页副标题"
          value={settings.heroSubtitle}
          onChange={(v) => update('heroSubtitle', v)}
          placeholder="思考、编码、记录..."
        />
        <div>
          <label className="block text-sm font-medium mb-1.5">关于页面内容</label>
          <textarea
            value={settings.aboutContent}
            onChange={(e) => update('aboutContent', e.target.value)}
            rows={6}
            className="w-full px-3 py-2 border border-border rounded-lg text-sm bg-white dark:bg-[#1a1a1a] focus:outline-none focus:ring-2 focus:ring-black/10 resize-y"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1.5">首页分页大小</label>
          <input
            type="number"
            value={settings.pageSize}
            onChange={(e) => {
              const v = parseInt(e.target.value, 10);
              if (v >= 1 && v <= 50) update('pageSize', v);
            }}
            min={1}
            max={50}
            className="w-32 px-3 py-2 border border-border rounded-lg text-sm bg-white dark:bg-[#1a1a1a] focus:outline-none focus:ring-2 focus:ring-black/10"
          />
          <p className="text-xs text-muted/50 mt-1">每页显示文章数（1-50）</p>
        </div>
        <FaviconUpload
          value={settings.favicon}
          onChange={(v) => update('favicon', v)}
        />
        <Field
          label="页脚版权信息"
          value={settings.footerText}
          onChange={(v) => update('footerText', v)}
          placeholder="© 2026 My Blog"
        />

        <div className="flex items-center gap-3 pt-2">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 bg-accent text-white rounded-lg text-sm font-medium hover:bg-text transition-colors disabled:opacity-50"
          >
            {saving ? '保存中...' : '保存设置'}
          </button>
          <a
            href="/admin"
            className="text-sm text-muted hover:text-text transition-colors"
          >
            返回仪表盘
          </a>
        </div>
      </form>
    </div>
  );
}

function FaviconUpload({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    // 校验尺寸：favicon 不应太大
    if (file.size > 500 * 1024) {
      alert('Favicon 文件大小不超过 500KB');
      return;
    }

    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch('/api/upload', { method: 'POST', body: formData });
      if (res.ok) {
        const data = await res.json();
        onChange(data.url);
      } else {
        const data = await res.json();
        alert(data.error || '上传失败');
      }
    } catch {
      alert('网络错误');
    }
    e.target.value = '';
  }

  return (
    <div>
      <label className="block text-sm font-medium mb-1.5">网站图标 (Favicon)</label>
      <div className="flex items-center gap-3">
        <label className="px-4 py-2 border border-border rounded-lg text-sm cursor-pointer hover:bg-black/[0.02] dark:hover:bg-white/[0.03] transition-colors">
          上传图片
          <input type="file" accept="image/png,image/jpeg,image/svg+xml,image/x-icon" onChange={handleFile} className="hidden" />
        </label>
        {value && (
          <div className="flex items-center gap-2">
            <img src={value} alt="Favicon" className="w-6 h-6 rounded" />
            <button
              type="button"
              onClick={() => onChange('')}
              className="text-xs text-red-500 hover:text-red-700 transition-colors"
            >
              移除
            </button>
          </div>
        )}
      </div>
      {value && (
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full mt-2 px-3 py-2 border border-border rounded-lg text-sm bg-white dark:bg-[#1a1a1a] focus:outline-none focus:ring-2 focus:ring-black/10"
          placeholder="或直接粘贴图标 URL"
        />
      )}
      <p className="text-xs text-muted/50 mt-1">推荐 32×32 或 64×64 PNG。也可直接输入图标 URL。</p>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
}) {
  return (
    <div>
      <label className="block text-sm font-medium mb-1.5">{label}</label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full px-3 py-2 border border-border rounded-lg text-sm bg-white dark:bg-[#1a1a1a] focus:outline-none focus:ring-2 focus:ring-black/10 transition-colors"
      />
    </div>
  );
}
