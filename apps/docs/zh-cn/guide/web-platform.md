---
title: 浏览器 API 与替代方案
description: 不需要移动正在运行的组件时，可以使用 CSS、React Portal、弹出层、dialog 或 Activity。
---

# 浏览器 API 与替代方案

本库只解决一个问题：把正在运行的组件移到另一个父节点下。如果你只需要改变外观或显示位置，浏览器或 React 可能已经提供了所需的功能。

## 按任务选择 {#choose-by-task}

| 任务                               | 首先考虑                                                                                                   |
| ---------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| 在响应式布局中改变位置或顺序       | CSS Grid / Flex；先确认是否真的需要移动 DOM                                                                |
| 在其他元素上方显示菜单或弹出层     | 原生 [Popover API](https://developer.mozilla.org/en-US/docs/Web/API/Popover_API) 和 CSS 定位               |
| 打开带焦点管理的模态框             | [`<dialog>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog) 和 `showModal()` |
| 在同一位置隐藏和恢复标签页         | React 19.2 或更高版本的 [`Activity`](https://react.dev/reference/react/Activity)                           |
| 把内容渲染到另一个固定的 DOM 位置  | React DOM 的 [`createPortal`](https://react.dev/reference/react-dom/createPortal)                          |
| 在不同位置之间移动同一个组件和 DOM | React Preserve Portal                                                                                      |

如果用 CSS 改变顺序，请确认键盘和屏幕阅读器的顺序依然合理。
