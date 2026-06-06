# 个人博客项目

## 技术栈
- Next.js 14 (App Router) + TypeScript
- Tailwind CSS 3.4
- 认证: jose (JWT) + bcryptjs
- 文章解析: gray-matter

## 核心约定
- 使用极简设计风格，大量留白
- 文章以 .md 格式存储在 content/ 目录
- 前端页面通过 PostStore 抽象层读取文章
- 管理功能通过 API Routes 操作
- 所有管理路由和写 API 需 JWT 认证
- auth.ts 用于 Edge 兼容（JWT），auth-server.ts 用于 Node.js（bcrypt）
- 本地开发管理员: admin / admin123
- 系统设置存储在 data/settings.json，支持动态修改
- slug 必须是 ASCII 字符（a-z, 0-9, -），中文标题自动生成 `post-{timestamp}` 格式
- 首页分页: 5篇/页，管理后台分页: 10篇/页

## 页面路由
| 路径 | 用途 |
|------|------|
| / | 首页 (分页) |
| /posts/[slug] | 文章详情 |
| /tags/[tag] | 标签聚合 |
| /about | 关于 |
| /admin/login | 登录 |
| /admin | 仪表盘 (分页) |
| /admin/posts/new | 新建 |
| /admin/posts/[slug]/edit | 编辑 |
| /admin/settings | 系统设置 |

## API 路由
| 方法 | 路径 | 认证 |
|------|------|------|
| POST | /api/auth/login | 否 |
| GET | /api/auth/check | 是 |
| GET | /api/posts | 否 |
| POST | /api/posts | 是 |
| GET | /api/posts/[slug] | 否 |
| PUT | /api/posts/[slug] | 是 |
| DELETE | /api/posts/[slug] | 是 |
| GET | /api/settings | 否 |
| PUT | /api/settings | 是 |
| POST | /api/upload | 是 |
