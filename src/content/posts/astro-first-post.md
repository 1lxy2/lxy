---
title: 用 Astro 搭一个个人站
description: 从零开始，用 Astro 做静态站点：为什么选它、内容集合怎么用、部署到 GitHub Pages 的完整流程。
date: 2026-11-28
category: 前端开发
tags: [Astro, 静态站点, GitHub Pages]
readingTime: 8
---

这是本站的第一篇文章，用假数据占位。之后会替换成真实内容。

## 为什么是 Astro

Astro 是一个静态站点生成器。它在构建时把组件和 Markdown 编译成纯 HTML，浏览器拿到的不需要额外 JS。对于以内容为主的个人站，这意味着更快的加载速度和更简单的部署。

对比传统方案：

- **React / Vue**：整页打包成 JS，浏览器端渲染，首屏更重
- **纯手写 HTML**：轻，但文章多了以后维护困难
- **Astro**：写作时用组件和 Markdown，发布后是纯 HTML —— 两者兼顾

## 内容集合

Astro 的 Content Collections 可以让每篇文章的元数据都有类型约束：

```js
const posts = defineCollection({
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    tags: z.array(z.string()),
  }),
});
```

写错字段名会直接在构建时报错，不用等到线上才发现。

## 部署

构建产物在 `dist/`，推到 GitHub 后由 Actions 自动发布到 Pages。整个过程不需要服务器，也不需要付费。

## 小结

静态站的核心优势是**没有后端**：不会宕机、不用运维、加载快。把精力放在写内容上就好。
