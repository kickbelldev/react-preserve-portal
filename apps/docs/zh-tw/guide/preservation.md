---
title: 狀態保留的原理
description: 了解各瀏覽器在移動時保留什麼、隱藏時會發生什麼，以及內容能存活多久。
---

# 狀態保留的原理

`Host` 會建立一個容器元素，並始終把內容渲染到其中。選擇另一個 Slot 時，移動的是這個容器。React 一直渲染到同一個元素中，所以沒有理由重新掛載。

## 哪些內容會保留？ {#what-survives}

在兩個都位於頁面上的 Slot 之間移動時：

|                              | Chrome 和 Edge 133+、Firefox 144+ | Safari 和較舊的版本                   |
| ---------------------------- | --------------------------------- | ------------------------------------- |
| DOM 節點、React 狀態、輸入值 | 保留                              | 保留                                  |
| 焦點、捲動位置、編輯器游標   | 保留                              | [會恢復](#without-movebefore)         |
| 影片播放                     | 保留                              | [多數情況下保留](#without-movebefore) |
| iframe 內容、CSS 動畫        | 保留                              | 重新開始                              |

其他變化保留得更少：

| 發生的事情                      | DOM 節點和 React 狀態 | 焦點、播放、iframe |
| ------------------------------- | --------------------- | ------------------ |
| 用 `null` 或 `reset()` 隱藏內容 | 保留                  | 可能遺失           |
| 選中的 Slot 從頁面移除          | 保留                  | 可能遺失           |
| `Host` 卸載，或它的 `key` 改變  | 遺失                  | 遺失               |

::: warning 隱藏不等於暫停
隱藏的內容仍處於掛載狀態。它的 Effect、計時器和訂閱會繼續執行。要停止影片，請自己呼叫 `pause()`。
:::

### 沒有 `moveBefore` 的瀏覽器 {#without-movebefore}

較新的瀏覽器提供 `moveBefore`，它移動元素時不會重置元素。只要可用，本函式庫就會使用它。截至 2026 年 12 月，Safari 尚不支援，因此本函式庫在 Safari 中用 `appendChild` 重新插入容器，再修復瀏覽器遺漏的內容。這是 0.6.0 新增的功能。

- **焦點**會回到原來的元素。該元素會再收到一次 `focus` 事件。
- 內容中的**捲動位置**會恢復，且沒有捲動動畫。Shadow DOM 內部除外。
- **影片**會繼續播放。本函式庫在移動後立即觸發一次版面計算，否則 Safari 可能會重建影片輸出，使聲音跳過或停頓約一秒。這在 macOS 的 Safari 中測試過，沒有在 iOS 上測試。

iframe 會重新載入，CSS 動畫會重新開始。本函式庫從不替你呼叫 `play()` 或 `pause()`。

有兩項修復也適用於支援 `moveBefore` 的瀏覽器：獲得焦點的 `contenteditable` 編輯器中的文字選取範圍，以及某些會重置捲動位置的 Firefox 版本（例如 153 ESR）中的捲動位置。

## 不是普通移動的情況 {#when-a-move-is-not-a-plain-move}

只有當容器和新的 Slot 都在同一個文件中時，`moveBefore` 才能使用。首次出現、隱藏以及從隱藏恢復，始終使用 `appendChild`。不支援移動到另一個文件。

## 首次渲染 {#first-render}

預設情況下，內容可能在容器進入頁面之前就掛載。這時，在第一個 Effect 中測得的尺寸可能為零，`autoFocus` 也可能失效。使用 `mountWhen="connected"` 可以等到容器進入頁面。請看[生命週期與所有權](./lifecycle-safety#mount-after-connecting)。

## React 樹與 DOM 樹 {#react-tree-and-dom-tree}

內容同時屬於兩棵樹：

- **React context 和事件**跟隨 `Host`。只包住 Slot 的 Provider 無法作用於內容。
- **CSS 繼承和原生 DOM 事件**跟隨 Slot，也就是內容實際所在的位置。

如果 Slot 屬於另一個 React root，那個 root 的事件處理函式也可能執行。Shadow DOM 中的文字選擇和輸入法輸入不作保證。

## Host 與 ID {#hosts-and-ids}

- 每個 Portal 使用一個 Host。多個 Host 會各自渲染自己的內容，卻共用一個選中的插槽，開發版組建會對此發出警告。
- 使用固定的 ID。狀態按 ID 儲存，直到頁面關閉，所以不要為每次渲染或每個清單項建立新的 ID。如果必須這樣做，請用 [`dispose()`](./lifecycle-safety#dispose) 釋放。
- Host 掛載期間，不要改變它的 `as` 標籤。如果要更改，請給 Host 一個新的 `key`，這會重置內容。

## 無障礙 {#accessibility}

- 放置 Slot 時，請確保移動之後的閱讀順序依然合理。
- 隱藏會把獲得焦點的元素從頁面移除。請把焦點移到有意義的位置，例如用來隱藏內容的按鈕。
- 本函式庫不會加入焦點陷阱或 ARIA 角色。
