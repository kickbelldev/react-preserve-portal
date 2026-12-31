---
title: SSR 與 hydration
description: 了解伺服器 HTML、用戶端邊界，以及 Portal 內容何時掛載。
---

# SSR 與 hydration

`Host` 中的內容只在 hydration 之後於瀏覽器中渲染。在伺服器上，`Host` 什麼都不渲染，每個 `Slot` 渲染一個空元素。

## 用戶端邊界 {#client-boundaries}

在 Next.js 和其他使用 React Server Components 的框架中，請把 `createPortal()` 和使用它的程式碼放在帶有 `'use client'` 的檔案中。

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

- 需要被搜尋引擎收錄的文字請放在 Host 外面。
- 給 Slot 設定尺寸，這樣內容出現時頁面不會跳動。

## 伺服器上的資料 {#data-on-the-server}

伺服器總是從初始狀態開始：沒有 Slot，選擇為 [`defaultSlot`](../api#default-slot) 或 `null`。各個請求看不到彼此的狀態。

不要用 Portal ID 儲存使用者或請求資料，也不要在伺服器上呼叫 `Player.setSlotKey()`。請像往常一樣透過 props 傳遞資料。

## 僅限瀏覽器的函式庫 {#browser-only-libraries}

Host 不會在伺服器上渲染內容，但內容所在的檔案仍會在伺服器上被匯入。如果編輯器或地圖函式庫在匯入時就讀取 `window`，請使用框架提供的僅用戶端匯入方式載入它，例如帶 `ssr: false` 的 `next/dynamic`。
