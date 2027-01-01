---
title: 狀態保留的原理
description: 了解各瀏覽器在移動時保留什麼、隱藏時會發生什麼，以及內容能存活多久。
---

# 狀態保留的原理

`Host` 會建立一個容器元素，並始終把內容渲染到其中。選擇另一個 Slot 時，移動的是這個容器。React 一直渲染到同一個元素中，所以沒有理由重新掛載。

## 哪些內容會保留？ {#what-survives}

在兩個都位於頁面上的 Slot 之間移動時：

|                                               | Chrome 和 Edge 133+、Firefox 144+ | Safari 和較舊的版本                   |
| --------------------------------------------- | --------------------------------- | ------------------------------------- |
| DOM 節點、React 狀態、輸入值、canvas 和 WebGL | 保留                              | 保留                                  |
| 焦點、捲動位置、編輯器游標                    | 保留                              | [會恢復](#without-movebefore)         |
| 影片播放                                      | 保留                              | [多數情況下保留](#without-movebefore) |
| iframe 內容、CSS 動畫                         | 保留                              | 重新開始                              |
| 全螢幕                                        | 保留                              | 退出                                  |
| 尚未完成組字的輸入，例如韓語或日語            | [可能重複或拆開](#composition)    | 可能中斷                              |

其他變化保留得更少：

| 發生的事情                     | DOM 節點、React 狀態、canvas | 焦點、播放、iframe |
| ------------------------------ | ---------------------------- | ------------------ |
| 用 `setSlotKey(null)` 隱藏內容 | 保留                         | 可能遺失           |
| 選中的 Slot 從頁面移除         | 保留                         | 可能遺失           |
| `Host` 卸載，或它的 `key` 改變 | 遺失                         | 遺失               |

**可以依賴的內容。**「保留」和「會恢復」是承諾：我們在真實瀏覽器中用自動化測試檢查，一旦失效就當作 bug 修復。「多數情況下」和「可能」不是承諾，請在應用程式中做好準備。

**Firefox 中的一個例外。**如果內容中同時有 `<iframe>` 和定義 `@keyframes` 的 `<style>`，CSS 動畫會重新開始。單獨使用 `moveBefore` 時也是如此。請把該 `<style>` 放在 `Host` 之外。

::: warning 隱藏不等於暫停
隱藏的內容仍處於掛載狀態。它的 Effect、計時器和訂閱會繼續執行。要停止影片，請自己呼叫 `pause()`。
:::

### 正在組字的文字 {#composition}

中文、日語和韓語輸入法需要按多次鍵才能完成一個字。在此期間請盡量不要移動編輯器。

- **Chromium** 可能會在 TipTap、Quill 等 `contenteditable` 編輯器中留下未完成的字。輸入韓語 `안` 時每按一次鍵就移動一次，結果變成 `ㅇ아안`。一般的 `<input>` 保持正確。
- **Firefox** 可能會把字拆開，例如 `ㅇㅏㄴ`。
- macOS 的 **Safari** 和 iPhone 的應用程式內 WebView 在用韓語測試時，文字保持正確。

只使用 `moveBefore` 時，瀏覽器的行為也一樣。如果使用者輸入時可能發生移動，請等到組字完成：

```tsx
import { useEffect } from 'react'

let composing = false
let next: 'page' | 'dock' | null = null
let timer = 0

// 隱藏時也用它代替 Notes.setSlotKey。
export function moveNotes(slot: 'page' | 'dock' | null) {
  if (composing && slot) {
    next = slot
    return
  }
  stopWaiting() // 隱藏時不等待。
  Notes.setSlotKey(slot)
}

function stopWaiting() {
  clearTimeout(timer)
  composing = false
  next = null
}

export function NotesHost() {
  useEffect(() => stopWaiting, []) // 卸載時取消等待中的移動。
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

請保留這段短暫的等待。Firefox 可能在文字到達之前稍早觸發 `compositionend`，此時移動會遺失文字。

### 沒有 `moveBefore` 的瀏覽器 {#without-movebefore}

較新的瀏覽器提供 [`moveBefore`](https://developer.mozilla.org/en-US/docs/Web/API/Element/moveBefore)，它移動元素時不會重置元素。只要可用，本函式庫就會使用它。截至 2026 年 12 月，Safari 尚不支援，因此本函式庫在 Safari 中用 `appendChild` 重新插入容器，再修復瀏覽器遺漏的內容。

- **焦點**會回到原來的元素。該元素會再收到一次 `focus` 事件。
- 內容中的**捲動位置**會恢復，且沒有捲動動畫。Shadow DOM 內部除外。
- **影片**在多數情況下會繼續播放。本函式庫在移動後立即觸發一次版面計算，否則 Safari 可能會重建影片輸出，使聲音跳過或停頓約一秒。這在 macOS 的 Safari、iOS 27.3 模擬器以及 iPhone 實機的應用程式內 WebView 中測試過。

iframe 會重新載入，CSS 動畫會重新開始，全螢幕會退出。本函式庫從不替你呼叫 `play()` 或 `pause()`。

有兩項修復也適用於支援 `moveBefore` 的瀏覽器：獲得焦點的 `contenteditable` 編輯器中的文字選取範圍，以及某些會重置捲動位置的 Firefox 版本（例如 153 ESR）中的捲動位置。

## 不是普通移動的情況 {#when-a-move-is-not-a-plain-move}

只有當容器和新的 Slot 都在同一個文件中時，`moveBefore` 才能使用。首次出現、隱藏以及從隱藏恢復，始終使用 `appendChild`。不支援移動到另一個文件。

移動非常大的內容時，無論用什麼方法都需要時間，因為瀏覽器要重新計算版面。在我們的 Chromium 測試中，約 10,000 個元素用了 90 ms 左右。

## React 樹與 DOM 樹 {#react-tree-and-dom-tree}

內容同時屬於兩棵樹：

- **React context 和事件**跟隨 `Host`。只包住 Slot 的 Provider 無法作用於內容。
- **CSS 繼承和原生 DOM 事件**跟隨 Slot，也就是內容實際所在的位置。

## 無障礙 {#accessibility}

- 放置 Slot 時，請確保移動之後的閱讀順序依然合理。
- 隱藏會把獲得焦點的元素從頁面移除。請把焦點移到有意義的位置，例如用來隱藏內容的按鈕。
- 本函式庫不會加入焦點陷阱或 ARIA 角色。
