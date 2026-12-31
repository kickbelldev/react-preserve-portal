---
title: 简介
description: 使用 React Preserve Portal 把组件移到页面的另一处，而不重新挂载。
---

# 简介

React Preserve Portal **把 React 组件移到页面的另一处，而不重新挂载它**。视频继续播放，输入框保留文字，组件的状态也不会丢失。

## 要解决的问题 {#the-problem}

当组件换到另一个父节点下时，React 会卸载它，再挂载一个新的。你可以把 React 状态提升到 store 中再恢复，但有些状态存在于 DOM 节点本身，会随节点一起丢失：

- `<video>` 已加载的数据和播放位置
- `<iframe>` 中的页面
- `<canvas>` 的 WebGL 上下文
- 地图或编辑器库创建的 DOM
- 正在编辑的文本的光标、选区和滚动位置

要保留这一切，办法就是保留节点本身，然后移动它。

## 工作原理 {#how-it-works}

在 **Host** 中渲染一次内容，并在它可能出现的位置放置空的 **Slot**。选择另一个 Slot 时，同一个 DOM 节点会移动到那里。

| 部分                 | 作用                                         |
| -------------------- | -------------------------------------------- |
| `createPortal()`     | 定义 Portal 及其插槽名称。在组件外调用一次。 |
| `Player.Host`        | 存放内容。每个 Portal 使用一个 Host。        |
| `Player.Slot`        | 标记内容可以出现的位置。保持为空。           |
| `Player.usePortal()` | 读取当前插槽，并用 `setSlotKey()` 更改它。   |

两个 Slot 是同一个播放器的两个位置，而不是两个播放器。

## 与 React 的 `createPortal` 相比 {#compared-with-react-s-createportal}

React DOM 的 `createPortal(children, target)` 也能渲染到页面的其他位置。但如果更改 `target`，React 会把它当作另一个 Portal，并重新挂载内容。

本库始终交给 React 同一个容器，然后在 Slot 之间移动这个容器。在 React 看来什么都没变，因此不会重新挂载。

## 什么时候使用 {#when-to-use-it}

- 正在播放的视频缩小成迷你播放器。
- iframe、地图或 WebGL canvas 要移到另一个面板，而重新加载很慢。
- 编辑器在用户输入时移动。
- 小组件在路由切换时一直存活，但出现在不同的位置。

你也可能不需要它。如果 CSS Grid 或 Flex 就能改变布局，或者你需要的是模态框、弹出层或标签页，请看[浏览器 API 与替代方案](./web-platform)。

## 开始之前 {#before-you-start}

- 需要 React 和 React DOM **18 或更高版本**。使用 TypeScript 时，需要 **5 或更高版本**。
- 只要内容需要存活，就要让 Host 保持挂载。对路由来说，这意味着放在共享布局中。
- 部分浏览器状态取决于浏览器。例如，Safari 会重新加载 iframe。请看[哪些内容会保留](./preservation#what-survives)。

接下来，在[快速开始](./quick-start)中创建你的第一个 Portal。
