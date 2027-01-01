---
title: 动画
description: 用 Host animate 为移动和隐藏添加动画，或用 View Transition 让整个页面一起产生动画。
---

# 动画

Host 会让内容从旧 Slot 滑动并缩放到新 Slot。它适用于任何内容，也不需要其他库。

```tsx
<Player.Host animate>
  <VideoPlayer />
</Player.Host>

// Duration and easing are configurable.
<Player.Host animate={{ duration: 300, easing: 'ease-out' }}>…</Player.Host>
```

## 动画效果 {#what-you-see}

| 情况                 | 你看到的效果                                                     |
| -------------------- | ---------------------------------------------------------------- |
| 移动到另一个 Slot    | 用 450 毫秒移动，并略微超出后回弹，`cubic-bezier(.2,.9,.3,1.08)` |
| 隐藏或再次显示       | 用一半的时长淡入淡出。                                           |
| 在结束前再次移动     | 从内容当前所在的位置继续                                         |
| 尺寸不同的 Slot      | 按宽度等比缩放，因此文字和视频不会变形                           |
| 用户偏好减少动态效果 | 没有动画                                                         |
| 从隐藏的父元素中移出 | 没有动画                                                         |

**淡出期间**，内容仍在页面上，但不响应点击和键盘操作，其中的焦点也会丢失。`slotKey` 会立即变为 `null`，因此在 `null` 时暂停视频的代码不会被延迟。如果选中的 Slot 自身被卸载，内容会立即移除。

**如果内容的高度随宽度变化**，多出的高度会在移动过程中逐渐显现。减少的高度会在移动开始时消失。

**移动期间，内容会绘制在页面其他部分之上**，因此文档中靠后的元素不会在途中遮住它。如果想自己决定层级，请在 Host 的 `style` 中设置 `zIndex`。如果新的 Slot 位于带有 `overflow: hidden` 或自带层叠上下文（例如 `position: fixed` 或 `z-index`）的元素中，内容会留在该元素之内。如果必须越过这样的边界，请使用 [View Transition](#view-transition)。

**性能。** 本库只在移动前后各测量一次，而不是每一帧都测量。动画只改变 `transform`、`opacity` 和 `clip-path`，因此播放期间不会引起布局。没有 `animate` 时，不做任何测量。

## View Transition {#view-transition}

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
