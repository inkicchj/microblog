import { NextRequest, NextResponse } from 'next/server';
import { put } from '@vercel/blob';
import { getAdminFromRequest } from '@/lib/auth';

export async function POST(request: NextRequest) {
  const admin = await getAdminFromRequest(request);
  if (!admin) {
    return NextResponse.json({ error: '未授权访问。' }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json({ error: '没有上传文件。' }, { status: 400 });
    }

    // 限制类型和大小
    const allowedTypes = ['image/png', 'image/jpeg', 'image/gif', 'image/webp', 'image/svg+xml'];
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json({ error: '仅支持 PNG, JPEG, GIF, WebP, SVG 格式。' }, { status: 400 });
    }

    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json({ error: '文件大小不能超过 5MB。' }, { status: 400 });
    }

    const blob = await put(file.name, file, {
      access: 'public',
      addRandomSuffix: true, // 防止同名覆盖
    });

    return NextResponse.json({
      success: true,
      url: blob.url,
      filename: blob.pathname,
    });
  } catch (error) {
    console.error('Upload error:', error);
    // 没有配置 BLOB_READ_WRITE_TOKEN 时返回友好提示
    if ((error as { code?: string }).code === 'ENV_NOT_FOUND') {
      return NextResponse.json(
        { error: 'Vercel Blob 未配置。请在环境变量中设置 BLOB_READ_WRITE_TOKEN。' },
        { status: 500 }
      );
    }
    return NextResponse.json({ error: '上传失败。' }, { status: 500 });
  }
}
