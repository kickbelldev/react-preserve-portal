---
title: 状态保留的原理
description: 了解各浏览器在移动时保留什么、隐藏时会发生什么，以及内容能存活多久。
---

# 状态保留的原理

`Host` 会创建一个容器元素，并始终把内容渲染到其中。选择另一个 Slot 时，移动的是这个容器。React 一直渲染到同一个元素中，所以没有理由重新挂载。

## 哪些内容会保留？ {#what-survives}

在两个都位于页面上的 Slot 之间移动时：

|                              | Chrome 和 Edge 133+、Firefox 144+ | Safari 和较旧的版本                   |
| ---------------------------- | --------------------------------- | ------------------------------------- |
| DOM 节点、React 状态、输入值 | 保留                              | 保留                                  |
| 焦点、滚动位置、编辑器光标   | 保留                              | [会恢复](#without-movebefore)         |
| 视频播放                     | 保留                              | [多数情况下保留](#without-movebefore) |
| iframe 内容、CSS 动画        | 保留                              | 重新开始                              |

其他变化保留得更少：

| 发生的事情                      | DOM 节点和 React 状态 | 焦点、播放、iframe |
| ------------------------------- | --------------------- | ------------------ |
| 用 `null` 或 `reset()` 隐藏内容 | 保留                  | 可能丢失           |
| 选中的 Slot 从页面移除          | 保留                  | 可能丢失           |
| `Host` 卸载，或它的 `key` 改变  | 丢失                  | 丢失               |

::: warning 隐藏不等于暂停
隐藏的内容仍处于挂载状态。它的 Effect、定时器和订阅会继续运行。要停止视频，请自己调用 `pause()`。
:::

### 没有 `moveBefore` 的浏览器 {#without-movebefore}

较新的浏览器提供 `moveBefore`，它移动元素时不会重置元素。只要可用，本库就会使用它。截至 2026 年 12 月，Safari 尚不支持，因此本库在 Safari 中用 `appendChild` 重新插入容器，再修复浏览器丢掉的内容。这是 0.6.0 新增的功能。

- **焦点**会回到原来的元素。该元素会再收到一次 `focus` 事件。
- 内容中的**滚动位置**会恢复，且没有滚动动画。Shadow DOM 内部除外。
- **视频**会继续播放。本库在移动后立即触发一次布局，否则 Safari 可能会重建视频输出，使声音跳过或停顿约一秒。这在 macOS 的 Safari 中测试过，没有在 iOS 上测试。

iframe 会重新加载，CSS 动画会重新开始。本库从不替你调用 `play()` 或 `pause()`。

有两项修复也适用于支持 `moveBefore` 的浏览器：获得焦点的 `contenteditable` 编辑器中的文本选区，以及某些会重置滚动位置的 Firefox 版本（例如 153 ESR）中的滚动位置。

## 不是普通移动的情况 {#when-a-move-is-not-a-plain-move}

只有当容器和新的 Slot 都在同一个文档中时，`moveBefore` 才能使用。首次出现、隐藏以及从隐藏恢复，始终使用 `appendChild`。不支持移动到另一个文档。

## 首次渲染 {#first-render}

默认情况下，内容可能在容器进入页面之前就挂载。这时，在第一个 Effect 中测得的尺寸可能为零，`autoFocus` 也可能失效。使用 `mountWhen="connected"` 可以等到容器进入页面。请看[生命周期与所有权](./lifecycle-safety#mount-after-connecting)。

## React 树与 DOM 树 {#react-tree-and-dom-tree}

内容同时属于两棵树：

- **React 上下文和事件**跟随 `Host`。只包住 Slot 的 Provider 无法作用于内容。
- **CSS 继承和原生 DOM 事件**跟随 Slot，也就是内容实际所在的位置。

如果 Slot 属于另一个 React 根，那个根的事件处理函数也可能运行。Shadow DOM 中的文本选择和输入法输入不作保证。

## Host 与 ID {#hosts-and-ids}

- 每个 Portal 使用一个 Host。多个 Host 会各自渲染自己的内容，却共用一个选中的插槽，开发版本会对此发出警告。
- 使用固定的 ID。状态按 ID 保存，直到页面关闭，所以不要为每次渲染或每个列表项创建新的 ID。如果必须这样做，请用 [`dispose()`](./lifecycle-safety#dispose) 释放。
- Host 挂载期间，不要改变它的 `as` 标签。如果要更改，请给 Host 一个新的 `key`，这会重置内容。

## 无障碍 {#accessibility}

- 放置 Slot 时，请确保移动之后的阅读顺序依然合理。
- 隐藏会把获得焦点的元素从页面移除。请把焦点移到有意义的位置，例如用来隐藏内容的按钮。
- 本库不会添加焦点陷阱或 ARIA 角色。
