# 个人博客 — 管理功能完成

## 概览

为个人博客添加了完整的管理后台系统，包括管理员认证、文章 CRUD、安全防护。

## 新增功能

### 认证系统
- **JWT 认证**：使用 `jose` 库签发/验证 token，24小时有效期
- **密码哈希**：使用 `bcryptjs` (12轮) 存储密码
- **HttpOnly Cookie**：token 存储在 HttpOnly cookie 中，防止 XSS 窃取
- **登录限速**：15分钟内最多5次尝试
- **凭据配置**：通过环境变量 `ADMIN_USERNAME` / `ADMIN_PASSWORD_HASH` 配置

### 文章管理 API
- `GET /api/posts` — 公开接口，获取文章列表
- `POST /api/posts` — 需认证，创建文章
- `GET /api/posts/[slug]` — 公开接口，获取单篇文章
- `PUT /api/posts/[slug]` — 需认证，更新文章
- `DELETE /api/posts/[slug]` — 需认证，删除文章

### 管理界面
- `/admin/login` — 登录页
- `/admin` — 管理仪表盘（文章列表 + 删除）
- `/admin/posts/new` — 新建文章编辑器
- `/admin/posts/[slug]/edit` — 编辑文章编辑器
- Markdown 编辑 + 实时预览

### 安全防护
- **全局中间件**：保护所有 `/admin/*` 路由（登录页除外）
- **CSRF 防护**：验证 POST/PUT/DELETE 请求的 Origin/Referer
- **安全头**：X-Content-Type-Options, X-Frame-Options, X-XSS-Protection
- **输入验证**：标题≤200字符，内容≤100000字符，用户名≤50字符
- **路由分组**：登录页不显示管理导航栏

### 存储适配
- 文件系统存储（本地开发）
- Vercel 环境自动切换 `/tmp` 写入目录
- 统一的 `PostStore` 接口，可扩展其他后端

## 项目结构

```
app/
├── admin/
│   ├── login/              ← 登录页 (无管理导航)
│   └── (dashboard)/
│       ├── layout.tsx      ← 管理布局 (含导航)
│       ├── page.tsx        ← 仪表盘
│       └── posts/
│           ├── new/        ← 新建文章
│           └── [slug]/edit/ ← 编辑文章
├── api/
│   ├── auth/login/         ← 登录 API
│   ├── auth/check/         ← 认证状态检查
│   └── posts/              ← 文章 CRUD API
└── posts/[slug]/           ← 公开文章页 (改用 store)
lib/
├── auth.ts                 ← JWT (Edge 兼容)
├── auth-server.ts          ← 密码验证 (Node.js)
├── store.ts                ← 存储抽象层
└── utils.ts                ← 工具函数
middleware.ts               ← 全局安全中间件
scripts/
└── generate-password-hash.js ← 密码哈希生成脚本
```

## 部署配置

在 Vercel 上部署需设置以下环境变量：
- `ADMIN_USERNAME`
- `ADMIN_PASSWORD_HASH` (运行 `node scripts/generate-password-hash.js` 生成)
- `JWT_SECRET` (运行 `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` 生成)
- `NEXT_PUBLIC_APP_URL` (部署后的域名)

默认管理员账号：`admin` / `admin123`（仅本地开发，生产务必修改）

## 访问路径

| 路径 | 用途 | 认证 |
|------|------|------|
| `/` | 博客首页 | 否 |
| `/posts/[slug]` | 文章详情 | 否 |
| `/about` | 关于页 | 否 |
| `/admin/login` | 管理员登录 | 否 |
| `/admin` | 管理仪表盘 | 是 |
| `/admin/posts/new` | 新建文章 | 是 |
| `/admin/posts/[slug]/edit` | 编辑文章 | 是 |
