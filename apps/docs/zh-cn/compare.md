---
title: 与 React DOM 比较
description: 使用 React DOM 和 Preserve Portal 移动相同的组件，比较输入值、React 状态和视频播放情况。
---

# 与 React DOM 比较

在任意一张卡片中输入备注，两边都会同步更新。给两个计数器加一，播放视频，再把两张卡片一起从 A 移到 B。

<PortalPlayground compare />

## 发生了什么变化？ {#what-changed}

两张卡片使用同一个组件。卡片上方会显示输入框是否仍是移动前的 DOM 节点。

目标容器改变时，[React DOM](https://react.dev/reference/react-dom/createPortal) 会重新创建门户内容。备注被清空，计数器归零，视频回到开头。

Preserve Portal 会移动原有容器，保留输入值和 React 状态。[视频播放情况取决于浏览器](./guide/preservation#what-survives)。
