---
title: 瀏覽器 API 與替代方案
description: 根據你需要的行為，選擇 CSS、React Portal、moveBefore、View Transition 或 Activity。
---

# 瀏覽器 API 與替代方案

本函式庫只解決一個問題：把正在執行的元件移到另一個父節點下。如果你只需要改變外觀或顯示位置，瀏覽器或 React 可能已經提供了所需的功能。

## 按任務選擇 {#choose-by-task}

| 任務                               | 優先考慮                                    |
| ---------------------------------- | ------------------------------------------- |
| 在響應式版面配置中改變位置或順序   | CSS Grid / Flex；先確認是否真的需要移動 DOM |
| 在其他元素上方顯示選單或彈出層     | 原生 Popover API 和 CSS 定位                |
| 開啟帶焦點管理的對話方塊           | `<dialog>` 和 `showModal()`                 |
| 在同一位置隱藏和恢復分頁           | React 19.2 或更高版本的 `Activity`          |
| 把內容渲染到另一個固定的 DOM 位置  | React DOM 的 `createPortal`                 |
| 在不同位置之間移動同一個元件和 DOM | React Preserve Portal                       |

如果用 CSS 改變順序，請確認鍵盤和螢幕閱讀器的順序依然合理。

## 本函式庫如何使用 `moveBefore` {#how-the-library-uses-movebefore}

`moveBefore` 是瀏覽器的方法，移動元素時不會重置它。當兩個 Slot 都在頁面上時，本函式庫會自動使用它，否則改用 `appendChild`。你可以這樣檢查是否支援：

```ts
const supportsMoveBefore = typeof Element.prototype.moveBefore === 'function'
```

請看 [MDN 上的瀏覽器支援情況](https://developer.mozilla.org/en-US/docs/Web/API/Element/moveBefore#browser_compatibility)，以及有無它時[移動會保留什麼](./preservation#what-survives)。

## 為移動加入動畫 {#animate-a-move}

多數情況下，請使用 [`<Host animate>`](../api#animate)。它在所有瀏覽器中都能使用。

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

## 與 Activity 結合 {#combining-with-activity}

`Activity`（React 19.2）在原位置隱藏內容。它保留狀態和 DOM，並清理 Effect。它不會把內容移到另一個父節點。

用 `setSlotKey(null)` 隱藏則不同：它把內容從頁面取下，但 Effect 會繼續執行。如果兩者都用，請看 [Suspense 與 Activity](./lifecycle-safety#suspense-and-activity)。

## 參考資料 {#references}

- [MDN: Element.moveBefore](https://developer.mozilla.org/en-US/docs/Web/API/Element/moveBefore)
- [MDN: startViewTransition](https://developer.mozilla.org/en-US/docs/Web/API/Document/startViewTransition)
- [MDN: Popover API](https://developer.mozilla.org/en-US/docs/Web/API/Popover_API)
- [React: Activity](https://react.dev/reference/react/Activity)
- [React: createPortal](https://react.dev/reference/react-dom/createPortal)
