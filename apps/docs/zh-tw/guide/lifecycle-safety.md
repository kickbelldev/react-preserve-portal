---
title: 進階用法
description: 在首次渲染時測量內容、使用 Suspense 與 Activity、釋放 Portal ID，以及不支援的情況。
---

# 進階用法

普通的移動不需要閱讀本頁。如果你要在首次渲染時測量內容、使用 Suspense 或 Activity，或者動態建立 Portal ID，請閱讀本頁。

## 等到內容進入頁面 {#mount-after-connecting}

```tsx
<Panel.Host mountWhen="connected">
  <Editor />
</Panel.Host>
```

預設（`"immediate"`）情況下，內容可能在容器進入頁面之前掛載。使用 `"connected"` 時，首次掛載會等待，因此 layout effect 中的測量和 `autoFocus` 都能正常運作。它只影響首次掛載。之後的移動和隱藏從不重新掛載內容。

- 位於頁面上的內容，尺寸仍可能測得為零，例如在隱藏的父元素中。之後的尺寸變化請使用 `ResizeObserver`。
- 註冊自己的目標元素之前，請先把它們加入頁面。本函式庫只在首次連接之前監視文件，並且不監視 Shadow DOM 內部。

## Suspense 與 Activity {#suspense-and-activity}

結果取決於哪個部分位於隱藏的邊界之內：

| 邊界之內          | 結果                                                |
| ----------------- | --------------------------------------------------- |
| Host，Slot 在外面 | 容器留在 Slot 中。React 隱藏內容並清理它的 Effect。 |
| 選中的 Slot       | Slot 可能會取消註冊，這會把內容從頁面移除。         |

用 `setSlotKey(null)` 隱藏則不同：它把內容從頁面取下，但 Effect 會繼續執行。如果 iframe 不能重新載入，請讓它的 Slot 保持掛載和註冊。

`Activity` 需要 React 19.2 或更高版本。

## 釋放 ID {#dispose}

狀態按 ID 儲存，直到頁面關閉，所以不要為每次渲染或每個清單項目建立新的 ID。如果你的應用程式確實需要動態建立 ID，請釋放不再需要的 ID：

```tsx
// After every React owner of this ID has unmounted:
root.unmount()
cleanupManualTarget()
const released = Panel.dispose()
```

- 狀態已清除時，`dispose()` 回傳 `true`，原本就沒有狀態時也一樣。
- 只要還有 Host、Slot、Hook、訂閱者或手動註冊存在，它就回傳 `false` 且什麼都不做，被 Activity 隱藏的也算在內。
- 不要在渲染期間呼叫，也不要在使用相同 ID 的元件正在掛載時呼叫。
- 之後再呼叫從 `usePortal()` 保留下來的函式會擲出例外。舊的清理函式什麼都不做。再次掛載 Portal 時會從全新的狀態開始。

要隱藏仍在使用的 Portal，請改用 `setSlotKey(null)`。

## 不支援的情況 {#what-is-not-supported}

- **其他文件。** 目標位置必須與 Host 在同一個文件中，因此 Document Picture-in-Picture 視窗和 iframe 文件都不能用。React 的事件監聽器不會跟著內容一起移動。
- **自己的內容。** 目標位置不能是 Portal 容器，也不能是其中的任何元素。
- **跨 React root 的事件隔離。** 如果 Slot 屬於另一個 root，那個 root 的事件處理函式也可能執行。
- **Shadow DOM 中的文字輸入。** 不保證選擇和輸入法輸入可用。

前兩項會在移動任何東西之前檢查，並擲出錯誤。
