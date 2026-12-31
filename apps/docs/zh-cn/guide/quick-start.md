---
title: 快速开始
description: 安装软件包，然后在一个完整的 React 示例中让编辑器在两个位置之间移动。
---

# 快速开始

让一个输入框和一个计数器在页面的两个位置之间移动。不需要视频文件、路由或其他库。

## 1. 安装 {#install}

::: code-group

```sh [npm]
npm install @charley-kim/react-preserve-portal
```

```sh [pnpm]
pnpm add @charley-kim/react-preserve-portal
```

```sh [yarn]
yarn add @charley-kim/react-preserve-portal
```

:::

你需要一个使用 React 和 React DOM 18 或更高版本的应用。使用 TypeScript 时，需要 5 或更高版本。

## 2. 添加示例 {#add-the-example}

把下面的代码粘贴到 `App.tsx`。在 Next.js 中，请在顶部加上 `'use client'`。`createPortal()` 要放在组件外面；如果在组件内调用，每次渲染都会重新挂载内容。

```tsx [App.tsx]
import { useState } from 'react'
import { createPortal } from '@charley-kim/react-preserve-portal'

const Panel = createPortal({
  id: 'editor',
  slots: ['main', 'mini'],
  defaultSlot: 'main',
})

function Editor() {
  const [count, setCount] = useState(0)
  return (
    <div>
      <input aria-label="Note" defaultValue="Edit this before moving" />
      <button onClick={() => setCount(count + 1)}>Count: {count}</button>
    </div>
  )
}

export default function App() {
  const { setSlotKey } = Panel.usePortal()

  return (
    <main>
      <Panel.Host>
        <Editor />
      </Panel.Host>

      <section>
        <h2>Main view</h2>
        <Panel.Slot slotKey="main" style={{ minHeight: 80 }} />
      </section>
      <section>
        <h2>Mini view</h2>
        <Panel.Slot slotKey="mini" style={{ minHeight: 80 }} />
      </section>

      <button onClick={() => setSlotKey('main')}>Show in main</button>
      <button onClick={() => setSlotKey('mini')}>Show in mini</button>
      <button onClick={() => setSlotKey(null)}>Hide</button>
    </main>
  )
}
```

## 3. 检查结果 {#check-the-result}

1. 在主区域修改备注，并增加计数。
2. 选择 **Show in mini**。两个值都应该跟着内容移动。
3. 选择 **Hide**，再选择 **Show in main**。值应该还在。

`Editor` 只有一个，位于 Host 中。Slot 只标记它可以出现的位置，并保持为空，所以标题和占位内容请放在 Slot 旁边。

## 需要了解的几点 {#good-to-know}

- **初始插槽。** `defaultSlot: 'main'` 会让内容从一开始就显示。不设置时，内容会一直隐藏，直到你调用 `setSlotKey`。
- **Host 的存活时间。** 只要 Host 保持挂载，这些值就会保留。
- **Slot 可以晚一点出现。** 你可以在 Slot 挂载之前选择插槽。Slot 挂载后，内容就会出现。
- **每个 Portal 一个 ID。** 给每个 Portal 设置各自的 `id`。
- **测量或自动聚焦。** 如果内容在首次渲染时需要做其中一项，请给 Host 加上 [`mountWhen="connected"`](./lifecycle-safety#mount-after-connecting)。

接下来，可以制作[迷你播放器](./video-player)，接入[路由](./routing)，或查阅 [API](../api)。
