import { NextRequest, NextResponse } from 'next/server';
import { getAdminFromRequest } from '@/lib/auth';
import { getSettings, saveSettings } from '@/lib/store';

// GET /api/settings — 获取设置（无需认证）
export async function GET() {
  const settings = getSettings();
  return NextResponse.json(settings);
}

// PUT /api/settings — 更新设置（需要认证）
export async function PUT(request: NextRequest) {
  const admin = await getAdminFromRequest(request);
  if (!admin) {
    return NextResponse.json({ error: '未授权访问。' }, { status: 401 });
  }

  try {
    const body = await request.json();

    // 过滤：只允许更新白名单中的字段
    const updates: Record<string, string | number> = {};
    const stringFields = ['siteName', 'siteDescription', 'heroTitle', 'heroSubtitle', 'aboutContent', 'footerText', 'favicon'];
    for (const key of stringFields) {
      if (typeof body[key] === 'string') {
        updates[key] = body[key].slice(0, 5000);
      }
    }
    // pageSize 单独处理
    if (typeof body.pageSize === 'number' || (typeof body.pageSize === 'string' && /^\d+$/.test(body.pageSize))) {
      const val = parseInt(String(body.pageSize), 10);
      if (val >= 1 && val <= 50) {
        updates.pageSize = val;
      }
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json({ error: '没有有效的更新字段。' }, { status: 400 });
    }

    const updated = saveSettings(updates);
    return NextResponse.json(updated);
  } catch {
    return NextResponse.json({ error: '保存设置失败。' }, { status: 500 });
  }
}
