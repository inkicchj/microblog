---
title: "用 Next.js 构建个人博客"
date: "2026-05-28"
excerpt: "从零开始，使用 Next.js 和 Tailwind CSS 搭建一个极简风格的静态博客。"
tags: ["Next.js", "前端", "教程"]
---

## 为什么选择 Next.js

在 2026 年，Next.js 已经成为了 React 生态中最主流的框架之一。它提供了：

- **静态生成 (SSG)**：在构建时生成静态 HTML，加载速度极快
- **文件系统路由**：基于文件结构自动生成路由，直观易用
- **零配置部署**：一键部署到 Vercel，极其方便

## 项目结构

一个典型博客项目的目录结构如下：

```
my-blog/
├── app/
│   ├── layout.tsx        # 全局布局
│   ├── page.tsx          # 首页
│   ├── globals.css       # 全局样式
│   ├── about/
│   │   └── page.tsx      # 关于页面
│   └── posts/
│       └── [slug]/
│           └── page.tsx  # 文章详情页
├── components/
│   └── PostCard.tsx      # 文章卡片组件
├── content/              # Markdown 文章
├── lib/
│   └── posts.ts          # 文章处理工具
└── package.json
```

## 设计理念

一个好的博客设计应该：

1. **留白足够** — 给内容呼吸的空间
2. **排版考究** — 合适的字体、字号和行高让阅读更舒适
3. **减少干扰** — 去掉不必要的元素，让读者专注于内容本身

> 好的设计是尽可能少的设计。

## Markdown 支持

博客使用 Markdown 编写内容，并用 `gray-matter` 解析 frontmatter 元数据。

每篇文章都可以包含标签 (tags)，方便分类浏览。文章会在首页按时间倒序排列。
