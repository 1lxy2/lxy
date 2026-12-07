---
title: 现代 CSS 布局速查
description: Flexbox、Grid、容器查询这些年在 CSS 布局上的变化，附几个常用的实际例子。
date: 2026-10-30
category: 前端开发
tags: [CSS, 布局, 前端]
readingTime: 6
---

占位文章，用于演示文章列表和正文布局。

## Flex 还是 Grid

一句话区分：Flex 处理**一维**布局（行或列），Grid 处理**二维**布局（行列同时控制）。

导航栏用 Flex，文章卡片墙用 Grid，基本不会错。

## 容器查询

媒体查询看的是视口宽度，容器查询看的是父容器宽度。组件化布局里后者更合适：

```css
.card-container { container-type: inline-size; }
@container (min-width: 400px) {
  .card { display: grid; grid-template-columns: 1fr 2fr; }
}
```

## 小结

现代 CSS 已经能解决大部分布局问题，不一定需要引入 UI 框架。
