---
title: SSR 与水合
description: 了解服务器 HTML、客户端边界，以及 Portal 内容何时挂载。
---

# SSR 与水合

`Host` 中的内容只在水合之后于浏览器中渲染。在服务器上，`Host` 什么都不渲染，每个 `Slot` 渲染一个空元素。

## 客户端边界 {#client-boundaries}

在 Next.js 和其他使用 React Server Components 的框架中，请把 `createPortal()` 和使用它的代码放在带有 `'use client'` 的文件中。

```tsx [ClientPanel.tsx]
'use client'

import { createPortal } from '@charley-kim/react-preserve-portal'

const Panel = createPortal({
  id: 'persistent-panel',
  slots: ['main'],
  defaultSlot: 'main',
})

export function ClientPanel() {
  return (
    <>
      <Panel.Host>
        <input aria-label="Note" />
      </Panel.Host>
      <Panel.Slot slotKey="main" style={{ minHeight: 120 }} />
    </>
  )
}
```

- 需要被搜索引擎收录的文字请放在 Host 外面。
- 给 Slot 设定尺寸，这样内容出现时页面不会跳动。

## 服务器上的数据 {#data-on-the-server}

服务器总是从初始状态开始：没有 Slot，选择为 [`defaultSlot`](../api#default-slot) 或 `null`。各个请求看不到彼此的状态。

不要用 Portal ID 存储用户或请求数据，也不要在服务器上调用 `Player.setSlotKey()`。请像往常一样通过 props 传递数据。

## 仅限浏览器的库 {#browser-only-libraries}

Host 不会在服务器上渲染内容，但内容所在的文件仍会在服务器上被导入。如果编辑器或地图库在导入时就读取 `window`，请使用框架提供的仅客户端导入方式加载它，例如带 `ssr: false` 的 `next/dynamic`。
