---
title: "CSS Grid 实战技巧"
date: "2026-05-12"
excerpt: "掌握 CSS Grid 的核心概念和常用技巧，让你在布局方面游刃有余。"
tags: ["CSS", "前端", "教程"]
---

## 基础概念

CSS Grid 是二维布局系统，同时控制行和列。与 Flexbox 互补——Flexbox 适合一维，Grid 适合二维。

### 核心属性速览

- `display: grid` — 启用网格
- `grid-template-columns` — 定义列
- `grid-template-rows` — 定义行
- `gap` — 间距
- `grid-column` / `grid-row` — 放置元素

## 实用技巧

### 自适应列数

不需要媒体查询就能实现响应式：

```css
grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
```

### 圣杯布局

```css
.container {
  display: grid;
  grid-template:
    "header header header" auto
    "nav    main   aside" 1fr
    "footer footer footer" auto
    / 200px 1fr 200px;
}
```

### 居中一个元素

```css
.container {
  display: grid;
  place-items: center;
}
```

## 总结

Grid 是现代 CSS 布局的基石。掌握它，你将能轻松应对各种布局需求。
