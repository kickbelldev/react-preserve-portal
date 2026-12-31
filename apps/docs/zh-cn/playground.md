---
title: 交互式演示
description: 移动备注、计数器和视频，看看哪些状态会保留，以及隐藏时会发生什么。
---

# 交互式演示

修改备注，点击计数器，然后选择**移到迷你**。移动的是同一张卡片，里面的内容都不会重置。

<PortalPlayground />

## 可以试试 {#what-to-try}

- **移动它。** 备注、计数器和移动次数都会保留。备注是普通的 input，另外两个是 React 状态。
- **先隐藏，再移到主视图。** 一切都会恢复。`reset()` 也只是隐藏卡片，不会清除里面的内容。
- **播放视频，然后移动。** 视频会继续播放。隐藏卡片时，这个演示会自己暂停视频，所以请点击播放继续。

## 顶部的标签 {#the-label-at-the-top}

它显示你的浏览器是否支持 `moveBefore`。支持时，移动过程中保留的内容最多；不支持时，iframe 会重新加载。各浏览器的差异请看[哪些内容会保留](./guide/preservation#what-survives)。

## 动画开关 {#the-animation-switches}

- **移动动画 (FLIP)** 是本库自带的 [`<Host animate>`](./api#animate)，在所有浏览器中都能使用。
- **View Transition** 是浏览器自己的效果，只有在支持它的浏览器中才能使用。

一次只能开启一个。保留状态并不需要它们。如果系统设置了减少动态效果，动画和视频自动播放都会关闭，正在播放的视频也会暂停。

## 在你的应用中使用 {#use-it-in-your-app}

从[快速开始](./guide/quick-start)入手，或者按照[视频指南](./guide/video-player)制作迷你播放器。本页的代码在 [playground.tsx](https://github.com/kickbelldev/react-preserve-portal/blob/main/apps/docs/.vitepress/theme/playground.tsx) 中。
