---
title: 影片播放器
description: 讓完整播放器和迷你播放器共用一個 video 元素，並在關閉時明確暫停。
---

# 影片播放器

把一個 `<video>` 放進 Host，再為完整畫面和迷你播放器各放一個 Slot。本函式庫負責移動播放器，播放、暫停和關閉仍由你控制。

## 完整範例 {#a-complete-example}

先[安裝套件](./quick-start)，然後把影片放在 `/video.mp4`，或把 `src` 改成你自己的 URL。在 Vite 應用程式中，這個檔案是 `public/video.mp4`。

播放影片，然後選擇 **Show in mini**。

```tsx [App.tsx]
import { useEffect, useRef } from 'react'
import { createPortal } from '@charley-kim/react-preserve-portal'

const Player = createPortal({
  id: 'video-player',
  slots: ['main', 'mini'],
  defaultSlot: 'main',
})

function Video({ src }: { src: string }) {
  const video = useRef<HTMLVideoElement>(null)
  const slotKey = Player.useSlotKey()

  useEffect(() => {
    if (slotKey === null) video.current?.pause()
  }, [slotKey])

  return (
    <video
      ref={video}
      src={src}
      controls
      playsInline
      preload="metadata"
      aria-label="Example video"
      style={{ display: 'block', width: '100%' }}
    />
  )
}

export default function App() {
  const { slotKey, setSlotKey } = Player.usePortal()

  return (
    <main>
      <Player.Host mountWhen="connected">
        <Video src="/video.mp4" />
      </Player.Host>

      <h1>Watch</h1>
      <Player.Slot slotKey="main" style={{ maxWidth: 720, minHeight: 180 }} />
      <button onClick={() => setSlotKey('main')}>Show in main</button>
      <button onClick={() => setSlotKey('mini')}>Show in mini</button>

      <aside
        hidden={slotKey !== 'mini'}
        aria-label="Mini player"
        style={{
          position: 'fixed',
          right: 16,
          bottom: 16,
          width: 'min(320px, 90vw)',
        }}
      >
        <Player.Slot slotKey="mini" />
        <button onClick={() => setSlotKey('main')}>Return to main</button>
        <button onClick={() => setSlotKey(null)}>Close player</button>
      </aside>
    </main>
  )
}
```

## 讓兩個 Slot 都保持掛載 {#keep-both-slots-mounted}

迷你播放器使用 `hidden`，它只是隱藏，並不會把 Slot 從頁面移除。主 Slot 也一直保留。在頁面上的兩個 Slot 之間移動時，保留的內容最多，包括播放狀態。

`mountWhen="connected"` 會等到第一個 Slot 出現在頁面上，再掛載影片。它不影響之後的移動。

## 關閉與重新開啟 {#closing-and-reopening}

**Close player** 呼叫 `setSlotKey(null)`，隱藏影片。`Video` 元件發現 `slotKey === null` 後暫停播放。**Show in main** 會讓同一個影片回到同一位置，由觀看者點選播放繼續。

本函式庫從不替你暫停。如果沒有那個 Effect，關閉後的影片可能會繼續發出聲音。

## 如果你自己製作控制項 {#if-you-build-your-own-controls}

請以影片的 `play`、`pause` 和 `ended` 事件為準，並處理 `play()` 被拒絕的情況。請看[疑難排解](./troubleshooting#playback-controls-disagree-with-the-video)。

## 預期行為 {#what-to-expect}

- **移動**時影片會繼續播放。較舊的瀏覽器仍可能中斷播放，所以請始終保留可以點選播放的方式。請看[哪些內容會保留](./preservation#what-survives)。
- **隱藏**可能會中斷播放。
- **更改 `src`** 會載入另一個影片，即使元素還是同一個。

試試[展示](../playground)，或繼續閱讀[路由](./routing)，根據 URL 選擇插槽。
