---
title: 與 React DOM 比較
description: 使用 React DOM 和 Preserve Portal 移動相同的元件，比較輸入值、React 狀態和影片播放情況。
---

# 與 React DOM 比較

在任一張卡片中輸入備註，兩邊都會同步更新。讓兩個計數器加一，播放影片，再將兩張卡片一起從 A 移到 B。

<PortalPlayground compare />

## 有什麼變化？ {#what-changed}

兩張卡片使用同一個元件。卡片上方會顯示輸入框是否仍是移動前的 DOM 節點。

目標容器改變時，[React DOM](https://react.dev/reference/react-dom/createPortal) 會重新建立 Portal 內容。備註會清空，計數器歸零，影片回到開頭。

Preserve Portal 會移動原本的容器，保留輸入值和 React 狀態。[影片播放情況視瀏覽器而定](./guide/preservation#what-survives)。
