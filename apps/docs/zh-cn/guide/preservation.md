---
title: 状态保留的原理
description: 了解各浏览器在移动时保留什么、隐藏时会发生什么，以及内容能存活多久。
---

# 状态保留的原理

`Host` 会创建一个容器元素，并始终把内容渲染到其中。选择另一个 Slot 时，移动的是这个容器。React 一直渲染到同一个元素中，所以没有理由重新挂载。

## 哪些内容会保留？ {#what-survives}

在两个都位于页面上的 Slot 之间移动时：

|                                               | Chrome 和 Edge 133+、Firefox 144+ | Safari 和较旧的版本                   |
| --------------------------------------------- | --------------------------------- | ------------------------------------- |
| DOM 节点、React 状态、输入值、canvas 和 WebGL | 保留                              | 保留                                  |
| 焦点、滚动位置、编辑器光标                    | 保留                              | [会恢复](#without-movebefore)         |
| 视频播放                                      | 保留                              | [多数情况下保留](#without-movebefore) |
| iframe 内容、CSS 动画                         | 保留                              | 重新开始                              |
| 全屏                                          | 保留                              | 退出                                  |
| 尚未完成组字的输入，例如韩语或日语            | [可能重复或拆开](#composition)    | 可能中断                              |

其他变化保留得更少：

| 发生的事情                     | DOM 节点、React 状态、canvas | 焦点、播放、iframe |
| ------------------------------ | ---------------------------- | ------------------ |
| 用 `setSlotKey(null)` 隐藏内容 | 保留                         | 可能丢失           |
| 选中的 Slot 从页面移除         | 保留                         | 可能丢失           |
| `Host` 卸载，或它的 `key` 改变 | 丢失                         | 丢失               |

**可以依赖的内容。**“保留”和“会恢复”是承诺：我们在真实浏览器中用自动化测试检查，一旦失效就当作 bug 修复。“多数情况下”和“可能”不是承诺，请在应用中做好准备。

**Firefox 中的一个例外。**如果内容中同时有 `<iframe>` 和定义 `@keyframes` 的 `<style>`，CSS 动画会重新开始。单独使用 `moveBefore` 时也是如此。请把该 `<style>` 放在 `Host` 之外。

::: warning 隐藏不等于暂停
隐藏的内容仍处于挂载状态。它的 Effect、定时器和订阅会继续运行。要停止视频，请自己调用 `pause()`。
:::

### 正在组字的文本 {#composition}

中文、日语和韩语输入法需要按多次键才能完成一个字。在此期间请尽量不要移动编辑器。

- **Chromium** 可能会在 TipTap、Quill 等 `contenteditable` 编辑器中留下未完成的字。输入韩语 `안` 时每按一次键就移动一次，结果变成 `ㅇ아안`。普通的 `<input>` 保持正确。
- **Firefox** 可能会把字拆开，例如 `ㅇㅏㄴ`。
- macOS 的 **Safari** 和 iPhone 的应用内 WebView 在用韩语测试时，文本保持正确。

只使用 `moveBefore` 时，浏览器的行为也一样。如果用户输入时可能发生移动，请等到组字完成：

```tsx
import { useEffect } from 'react'

let composing = false
let next: 'page' | 'dock' | null = null
let timer = 0

// 隐藏时也用它代替 Notes.setSlotKey。
export function moveNotes(slot: 'page' | 'dock' | null) {
  if (composing && slot) {
    next = slot
    return
  }
  stopWaiting() // 隐藏时不等待。
  Notes.setSlotKey(slot)
}

function stopWaiting() {
  clearTimeout(timer)
  composing = false
  next = null
}

export function NotesHost() {
  useEffect(() => stopWaiting, []) // 卸载时取消等待中的移动。
  return (
    <Notes.Host>
      <div
        onCompositionStart={() => {
          clearTimeout(timer)
          composing = true
        }}
        onCompositionEnd={() => {
          clearTimeout(timer)
          timer = window.setTimeout(() => {
            composing = false
            if (next) moveNotes(next)
          }, 100)
        }}
      >
        <Editor />
      </div>
    </Notes.Host>
  )
}
```

请保留这段短暂的等待。Firefox 可能在文字到达之前稍早触发 `compositionend`，此时移动会丢失文字。

### 没有 `moveBefore` 的浏览器 {#without-movebefore}

较新的浏览器提供 [`moveBefore`](https://developer.mozilla.org/en-US/docs/Web/API/Element/moveBefore)，它移动元素时不会重置元素。只要可用，本库就会使用它。截至 2026 年 12 月，Safari 尚不支持，因此本库在 Safari 中用 `appendChild` 重新插入容器，再修复浏览器丢掉的内容。

- **焦点**会回到原来的元素。该元素会再收到一次 `focus` 事件。
- 内容中的**滚动位置**会恢复，且没有滚动动画。Shadow DOM 内部除外。
- **视频**在多数情况下会继续播放。本库在移动后立即触发一次布局，否则 Safari 可能会重建视频输出，使声音跳过或停顿约一秒。这在 macOS 的 Safari、iOS 27.3 模拟器以及 iPhone 真机的应用内 WebView 中测试过。

iframe 会重新加载，CSS 动画会重新开始，全屏会退出。本库从不替你调用 `play()` 或 `pause()`。

有两项修复也适用于支持 `moveBefore` 的浏览器：获得焦点的 `contenteditable` 编辑器中的文本选区，以及某些会重置滚动位置的 Firefox 版本（例如 153 ESR）中的滚动位置。

## 不是普通移动的情况 {#when-a-move-is-not-a-plain-move}

只有当容器和新的 Slot 都在同一个文档中时，`moveBefore` 才能使用。首次出现、隐藏以及从隐藏恢复，始终使用 `appendChild`。不支持移动到另一个文档。

移动非常大的内容时，无论用什么方法都需要时间，因为浏览器要重新计算布局。在我们的 Chromium 测试中，约 10,000 个元素用了 90 ms 左右。

## React 树与 DOM 树 {#react-tree-and-dom-tree}

内容同时属于两棵树：

- **React 上下文和事件**跟随 `Host`。只包住 Slot 的 Provider 无法作用于内容。
- **CSS 继承和原生 DOM 事件**跟随 Slot，也就是内容实际所在的位置。

## 无障碍 {#accessibility}

- 放置 Slot 时，请确保移动之后的阅读顺序依然合理。
- 隐藏会把获得焦点的元素从页面移除。请把焦点移到有意义的位置，例如用来隐藏内容的按钮。
- 本库不会添加焦点陷阱或 ARIA 角色。
