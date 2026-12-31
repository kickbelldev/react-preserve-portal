---
title: 互動式展示
description: 移動備註、計數器和影片，看看哪些狀態會保留，以及隱藏時會發生什麼。
---

# 互動式展示

修改備註，點選計數器，然後選擇**移到迷你**。移動的是同一張卡片，裡面的內容都不會重置。

<PortalPlayground />

## 可以試試 {#what-to-try}

- **移動它。** 備註、計數器和移動次數都會保留。備註是普通的 input，另外兩個是 React 狀態。
- **先隱藏，再移到主畫面。** 一切都會恢復。`reset()` 也只是隱藏卡片，不會清除裡面的內容。
- **播放影片，然後移動。** 影片會繼續播放。隱藏卡片時，這個展示會自己暫停影片，所以請點選播放繼續。

## 頂部的標籤 {#the-label-at-the-top}

它顯示你的瀏覽器是否支援 `moveBefore`。支援時，移動過程中保留的內容最多；不支援時，iframe 會重新載入。各瀏覽器的差異請看[哪些內容會保留](./guide/preservation#what-survives)。

## 動畫開關 {#the-animation-switches}

- **移動動畫 (FLIP)** 是本函式庫自帶的 [`<Host animate>`](./api#animate)，在所有瀏覽器中都能使用。
- **View Transition** 是瀏覽器自己的效果，只有在支援它的瀏覽器中才能使用。

一次只能開啟一個。保留狀態並不需要它們。如果系統設定了減少動態效果，動畫和影片自動播放都會關閉，正在播放的影片也會暫停。

## 在你的應用程式中使用 {#use-it-in-your-app}

從[快速開始](./guide/quick-start)入手，或者按照[影片指南](./guide/video-player)製作迷你播放器。本頁的程式碼在 [playground.tsx](https://github.com/kickbelldev/react-preserve-portal/blob/main/apps/docs/.vitepress/theme/playground.tsx) 中。
