---
title: 比較 Portal 和 ViewTransition
description: 比較 createPortal、React 19.3 的 ViewTransition 和 Preserve Portal 移動卡片時的掛載次數、輸入值、計數器和影片播放。
---

# 比較 Portal 和 ViewTransition

在任一卡片輸入備註，增加計數並播放影片。把三張卡片從 A 移到 B，觀察中間卡片的動畫和掛載次數。

<PortalPlayground compare />

## 有什麼變化？ {#what-changed}

三張卡片都使用同一個元件。上方的標記表示移動前後輸入框是否為同一個 DOM 節點。掛載次數從 1 開始，每次換成新實例時加 1。

[createPortal](https://react.dev/reference/react-dom/createPortal) 的目標 DOM 改變時，React 會重新建立內容。備註會清空，計數器歸零，新影片暫停在第 0 秒。

中間的卡片使用 React 19.3 的 [ViewTransition](https://react.dev/reference/react/ViewTransition#animating-a-shared-element)。為離開和進入的卡片指定相同名稱，看起來就像同一張卡片在移動。此例會掛載新實例。如果只改變同一實例的版面配置，就能保留狀態。

Preserve Portal 在兩個 Slot 之間移動同一個容器，以 `Host animate` 呈現動畫。輸入框與計數器保持不變。[影片播放情況視瀏覽器支援而定](./guide/preservation#what-survives)。
