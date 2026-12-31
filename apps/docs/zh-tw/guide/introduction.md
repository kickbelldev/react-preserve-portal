---
title: 簡介
description: 使用 React Preserve Portal 把元件移到頁面的另一處，而不重新掛載。
---

# 簡介

React Preserve Portal **把 React 元件移到頁面的另一處，而不重新掛載它**。影片繼續播放，輸入框保留文字，元件的狀態也不會遺失。

## 要解決的問題 {#the-problem}

當元件換到另一個父節點下時，React 會卸載它，再掛載一個新的。你可以把 React 狀態提升到 store 中再恢復，但有些狀態存在於 DOM 節點本身，會隨節點一起遺失：

- `<video>` 已載入的資料和播放位置
- `<iframe>` 中的頁面
- `<canvas>` 的 WebGL context
- 地圖或編輯器函式庫建立的 DOM
- 正在編輯的文字的游標、選取範圍和捲動位置

要保留這一切，辦法就是保留節點本身，然後移動它。

## 工作原理 {#how-it-works}

在 **Host** 中渲染一次內容，並在它可能出現的位置放置空的 **Slot**。選擇另一個 Slot 時，同一個 DOM 節點會移動到那裡。

| 部分                 | 作用                                         |
| -------------------- | -------------------------------------------- |
| `createPortal()`     | 定義 Portal 及其插槽名稱。在元件外呼叫一次。 |
| `Player.Host`        | 存放內容。每個 Portal 使用一個 Host。        |
| `Player.Slot`        | 標記內容可以出現的位置。保持為空。           |
| `Player.usePortal()` | 讀取目前插槽，並用 `setSlotKey()` 更改它。   |

兩個 Slot 是同一個播放器的兩個位置，而不是兩個播放器。

## 與 React 的 `createPortal` 相比 {#compared-with-react-s-createportal}

React DOM 的 `createPortal(children, target)` 也能渲染到頁面的其他位置。但如果更改 `target`，React 會把它當作另一個 Portal，並重新掛載內容。

本函式庫始終交給 React 同一個容器，然後在 Slot 之間移動這個容器。在 React 看來什麼都沒變，因此不會重新掛載。

## 什麼時候使用 {#when-to-use-it}

- 正在播放的影片縮小成迷你播放器。
- iframe、地圖或 WebGL canvas 要移到另一個面板，而重新載入很慢。
- 編輯器在使用者輸入時移動。
- 小元件在路由切換時一直存活，但出現在不同的位置。

你也可能不需要它。如果 CSS Grid 或 Flex 就能改變版面配置，或者你需要的是對話方塊、彈出層或分頁，請看[瀏覽器 API 與替代方案](./web-platform)。

## 開始之前 {#before-you-start}

- 需要 React 和 React DOM **18 或更高版本**。使用 TypeScript 時，需要 **5 或更高版本**。
- 只要內容需要存活，就要讓 Host 保持掛載。對路由來說，這意味著放在共用版面配置中。
- 部分瀏覽器狀態取決於瀏覽器。例如，Safari 會重新載入 iframe。請看[哪些內容會保留](./preservation#what-survives)。

接下來，在[快速開始](./quick-start)中建立你的第一個 Portal。
