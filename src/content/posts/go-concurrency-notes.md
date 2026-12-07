---
title: Go 并发编程踩坑笔记
description: 记录 goroutine、channel 和 sync 包使用中遇到的几个典型问题，以及对应的排查方法。
date: 2026-11-15
category: 后端开发
tags: [Go, 并发, 学习笔记]
readingTime: 12
---

这是一篇关于 Go 并发的占位文章。内容都是示例。

## goroutine 与闭包

循环里启动 goroutine 时，循环变量的捕获是经典坑：

```go
for i := 0; i < 5; i++ {
    go func() {
        fmt.Println(i) // 可能全是 5
    }()
}
```

修复方式是把变量作为参数传入。

## channel 的关闭

关闭 channel 后仍可从中读取剩余数据，但向已关闭的 channel 写入会 panic。多个写者时，关闭的责任归属需要明确。

## 数据竞争

用 `go run -race` 可以检测数据竞争。这是并发调试最实用的工具，写并发代码时建议常开。

## 小结

并发问题的关键是**明确所有权**：谁负责关闭、谁负责写入、共享状态如何同步。
