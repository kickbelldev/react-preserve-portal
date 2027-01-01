---
title: 高级用法
description: 在首次渲染时测量内容、使用 Suspense 与 Activity、释放 Portal ID，以及不支持的情况。
---

# 高级用法

普通的移动不需要阅读本页。如果你要在首次渲染时测量内容、使用 Suspense 或 Activity，或者动态创建 Portal ID，请阅读本页。

## 等到内容进入页面 {#mount-after-connecting}

```tsx
<Panel.Host mountWhen="connected">
  <Editor />
</Panel.Host>
```

默认（`"immediate"`）情况下，内容可能在容器进入页面之前挂载。使用 `"connected"` 时，首次挂载会等待，因此 layout effect 中的测量和 `autoFocus` 都能正常工作。它只影响首次挂载。之后的移动和隐藏从不重新挂载内容。

- 位于页面上的内容，尺寸仍可能测得为零，例如在隐藏的父元素中。之后的尺寸变化请使用 `ResizeObserver`。
- 注册自己的目标元素之前，请先把它们加入页面。本库只在首次连接之前监视文档，并且不监视 Shadow DOM 内部。

## Suspense 与 Activity {#suspense-and-activity}

结果取决于哪个部分位于隐藏的边界之内：

| 边界之内          | 结果                                                |
| ----------------- | --------------------------------------------------- |
| Host，Slot 在外面 | 容器留在 Slot 中。React 隐藏内容并清理它的 Effect。 |
| 选中的 Slot       | Slot 可能会取消注册，这会把内容从页面移除。         |

用 `setSlotKey(null)` 隐藏则不同：它把内容从页面取下，但 Effect 会继续运行。如果 iframe 不能重新加载，请让它的 Slot 保持挂载和注册。

`Activity` 需要 React 19.2 或更高版本。

## 释放 ID {#dispose}

状态按 ID 保存，直到页面关闭，所以不要为每次渲染或每个列表项创建新的 ID。如果你的应用确实需要动态创建 ID，请释放不再需要的 ID：

```tsx
// After every React owner of this ID has unmounted:
root.unmount()
cleanupManualTarget()
const released = Panel.dispose()
```

- 状态已清除时，`dispose()` 返回 `true`，原本就没有状态时也一样。
- 只要还有 Host、Slot、Hook、订阅者或手动注册存在，它就返回 `false` 且什么都不做，被 Activity 隐藏的也算在内。
- 不要在渲染期间调用，也不要在使用相同 ID 的组件正在挂载时调用。
- 之后再调用从 `usePortal()` 保留下来的函数会抛出异常。旧的清理函数什么都不做。再次挂载 Portal 时会从全新的状态开始。

要隐藏仍在使用的 Portal，请改用 `setSlotKey(null)`。

## 不支持的情况 {#what-is-not-supported}

- **其他文档。** 目标位置必须与 Host 在同一个文档中，因此 Document Picture-in-Picture 窗口和 iframe 文档都不能用。React 的事件监听器不会跟着内容一起移动。
- **自己的内容。** 目标位置不能是 Portal 容器，也不能是其中的任何元素。
- **跨 React 根的事件隔离。** 如果 Slot 属于另一个根，那个根的事件处理函数也可能运行。
- **Shadow DOM 中的文本输入。** 不保证选择和输入法输入可用。

前两项会在移动任何东西之前检查，并抛出错误。
