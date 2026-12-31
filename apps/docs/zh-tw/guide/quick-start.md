---
title: 快速開始
description: 安裝套件，然後在一個完整的 React 範例中讓編輯器在兩個位置之間移動。
---

# 快速開始

讓一個輸入框和一個計數器在頁面的兩個位置之間移動。不需要影片檔案、路由或其他函式庫。

## 1. 安裝 {#install}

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

你需要一個使用 React 和 React DOM 18 或更高版本的應用程式。使用 TypeScript 時，需要 5 或更高版本。

## 2. 加入範例 {#add-the-example}

把下面的程式碼貼到 `App.tsx`。在 Next.js 中，請在頂部加上 `'use client'`。`createPortal()` 要放在元件外面；如果在元件內呼叫，每次渲染都會重新掛載內容。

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

## 3. 檢查結果 {#check-the-result}

1. 在主區域修改備註，並增加計數。
2. 選擇 **Show in mini**。兩個值都應該跟著內容移動。
3. 選擇 **Hide**，再選擇 **Show in main**。值應該還在。

`Editor` 只有一個，位於 Host 中。Slot 只標記它可以出現的位置，並保持為空，所以標題和預留內容請放在 Slot 旁邊。

## 需要了解的幾點 {#good-to-know}

- **初始插槽。** `defaultSlot: 'main'` 會讓內容從一開始就顯示。不設定時，內容會一直隱藏，直到你呼叫 `setSlotKey`。
- **Host 的存活時間。** 只要 Host 保持掛載，這些值就會保留。
- **Slot 可以晚一點出現。** 你可以在 Slot 掛載之前選擇插槽。Slot 掛載後，內容就會出現。
- **每個 Portal 一個 ID。** 給每個 Portal 設定各自的 `id`。
- **測量或自動聚焦。** 如果內容在首次渲染時需要做其中一項，請給 Host 加上 [`mountWhen="connected"`](./lifecycle-safety#mount-after-connecting)。

接下來，可以製作[迷你播放器](./video-player)，接入[路由](./routing)，或查閱 [API](../api)。
