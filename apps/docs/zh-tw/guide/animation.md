---
title: 動畫
description: 用 Host animate 為移動和隱藏加入動畫，或用 View Transition 讓整個頁面一起產生動畫。
---

# 動畫

Host 會讓內容從舊 Slot 滑動並縮放到新 Slot。它適用於任何內容，也不需要其他函式庫。

```tsx
<Player.Host animate>
  <VideoPlayer />
</Player.Host>

// Duration and easing are configurable.
<Player.Host animate={{ duration: 300, easing: 'ease-out' }}>…</Player.Host>
```

## 動畫效果 {#what-you-see}

| 情況                   | 你看到的效果                                                     |
| ---------------------- | ---------------------------------------------------------------- |
| 移動到另一個 Slot      | 用 450 毫秒移動，並略微超出後回彈，`cubic-bezier(.2,.9,.3,1.08)` |
| 隱藏或再次顯示         | 用一半的時長淡入淡出。                                           |
| 在結束前再次移動       | 從內容目前所在的位置繼續                                         |
| 尺寸不同的 Slot        | 按寬度等比縮放，因此文字和影片不會變形                           |
| 使用者偏好減少動態效果 | 沒有動畫                                                         |
| 從隱藏的父元素中移出   | 沒有動畫                                                         |

**淡出期間**，內容仍在頁面上，但不回應點擊和鍵盤操作，其中的焦點也會消失。`slotKey` 會立即變為 `null`，因此在 `null` 時暫停影片的程式碼不會被延遲。如果選中的 Slot 自身被卸載，內容會立即移除。

**如果內容的高度隨寬度變化**，多出的高度會在移動過程中逐漸顯現。減少的高度會在移動開始時消失。

**移動期間，內容會繪製在頁面其他部分之上**，因此文件中較後面的元素不會在途中遮住它。如果想自己決定層級，請在 Host 的 `style` 中設定 `zIndex`。如果新的 Slot 位於帶有 `overflow: hidden` 或自成堆疊環境（例如 `position: fixed` 或 `z-index`）的元素中，內容會留在該元素之內。如果必須越過這樣的邊界，請使用 [View Transition](#view-transition)。

**效能。** 本函式庫只在移動前後各測量一次，而不是每一幀都測量。動畫只改變 `transform`、`opacity` 和 `clip-path`，因此播放期間不會觸發版面重新計算。沒有 `animate` 時，不做任何測量。

## View Transition {#view-transition}

如果頁面的其他部分也要隨移動一起產生動畫，請改用瀏覽器的 View Transition。用 `Player.usePortal()` 回傳的 `setSlotKey`，在點擊處理函式中呼叫：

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

`flushSync` 讓 React 在瀏覽器拍攝快照之前完成更新。普通的移動不需要它。在沒有 View Transition 的瀏覽器中，或啟用了減少動態效果時，內容會直接移動而沒有動畫。你可以在[展示](../playground)中試試。
