---
title: 浏览器 API 与替代方案
description: 根据你需要的行为，选择 CSS、React Portal、moveBefore、View Transition 或 Activity。
---

# 浏览器 API 与替代方案

本库只解决一个问题：把正在运行的组件移到另一个父节点下。如果你只需要改变外观或显示位置，浏览器或 React 可能已经提供了所需的功能。

## 按任务选择 {#choose-by-task}

| 任务                               | 首先考虑                                    |
| ---------------------------------- | ------------------------------------------- |
| 在响应式布局中改变位置或顺序       | CSS Grid / Flex；先确认是否真的需要移动 DOM |
| 在其他元素上方显示菜单或弹出层     | 原生 Popover API 和 CSS 定位                |
| 打开带焦点管理的模态框             | `<dialog>` 和 `showModal()`                 |
| 在同一位置隐藏和恢复标签页         | React 19.2 或更高版本的 `Activity`          |
| 把内容渲染到另一个固定的 DOM 位置  | React DOM 的 `createPortal`                 |
| 在不同位置之间移动同一个组件和 DOM | React Preserve Portal                       |

如果用 CSS 改变顺序，请确认键盘和屏幕阅读器的顺序依然合理。

## 本库如何使用 `moveBefore` {#how-the-library-uses-movebefore}

`moveBefore` 是浏览器的方法，移动元素时不会重置它。当两个 Slot 都在页面上时，本库会自动使用它，否则回退到 `appendChild`。你可以这样检查是否支持：

```ts
const supportsMoveBefore = typeof Element.prototype.moveBefore === 'function'
```

请看 [MDN 上的浏览器支持情况](https://developer.mozilla.org/en-US/docs/Web/API/Element/moveBefore#browser_compatibility)，以及有无它时[移动会保留什么](./preservation#what-survives)。

## 为移动添加动画 {#animate-a-move}

多数情况下，请使用 [`<Host animate>`](../api#animate)。它在所有浏览器中都能使用。

如果页面的其他部分也要随移动一起产生动画，请改用浏览器的 View Transition。用 `Player.usePortal()` 返回的 `setSlotKey`，在点击处理函数中调用：

```tsx
import { flushSync } from 'react-dom'

export function moveToMini(setSlotKey: (slot: 'mini') => void) {
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!document.startViewTransition || reduceMotion) {
    setSlotKey('mini')
    return
  }
  const transition = document.startViewTransition(() => {
    flushSync(() => setSlotKey('mini'))
  })
  void transition.ready.catch(() => {})
}
```

`flushSync` 让 React 在浏览器拍摄快照之前完成更新。普通的移动不需要它。在没有 View Transition 的浏览器中，或启用了减少动态效果时，内容会直接移动而没有动画。你可以在[演示](../playground)中试试。

## 与 Activity 结合 {#combining-with-activity}

`Activity`（React 19.2）在原位置隐藏内容。它保留状态和 DOM，并清理 Effect。它不会把内容移到另一个父节点。

用 `setSlotKey(null)` 隐藏则不同：它把内容从页面取下，但 Effect 会继续运行。如果两者都用，请看 [Suspense 与 Activity](./lifecycle-safety#suspense-and-activity)。

## 参考资料 {#references}

- [MDN: Element.moveBefore](https://developer.mozilla.org/en-US/docs/Web/API/Element/moveBefore)
- [MDN: startViewTransition](https://developer.mozilla.org/en-US/docs/Web/API/Document/startViewTransition)
- [MDN: Popover API](https://developer.mozilla.org/en-US/docs/Web/API/Popover_API)
- [React: Activity](https://react.dev/reference/react/Activity)
- [React: createPortal](https://react.dev/reference/react-dom/createPortal)
