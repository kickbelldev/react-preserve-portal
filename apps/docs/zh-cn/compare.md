---
title: 对比 Portal 和 ViewTransition
description: 对比 createPortal、React 19.3 的 ViewTransition 和 Preserve Portal 移动卡片时的挂载次数、输入值、计数器和视频播放。
---

# 对比 Portal 和 ViewTransition

在任意卡片中输入备注，增加计数并播放视频。将三张卡片从 A 移到 B，观察中间卡片的动画和挂载次数。

<PortalPlayground compare />

## 发生了什么变化？ {#what-changed}

三张卡片使用同一个组件。上方的标记表示移动前后输入框是否为同一个 DOM 节点。挂载次数从 1 开始，每次换成新实例时加 1。

[createPortal](https://react.dev/reference/react-dom/createPortal) 的目标 DOM 改变时，React 会重新创建内容。备注被清空，计数器归零，新视频暂停在第 0 秒。

中间的卡片使用 React 19.3 的 [ViewTransition](https://react.dev/reference/react/ViewTransition#animating-a-shared-element)。为离开和进入的卡片设置相同的名称，视觉上就像同一张卡片在移动。此例会挂载新实例。如果只是改变同一实例的布局，状态可以保留。

Preserve Portal 在两个 Slot 之间移动同一个容器，通过 `Host animate` 展示动画。输入框和计数器保持不变。[视频播放取决于浏览器支持](./guide/preservation#what-survives)。
