---
title: 路由
description: 把播放器放在共用版面配置中，並根據目前路由選擇它的位置。
---

# 路由

把 Host 放在切換路由時始終掛載的版面配置中，由每個路由選擇 Slot。如果你還沒有做過播放器，請先看[影片指南](./video-player)。

## 把路由器接入共用版面配置 {#connect-your-router-to-a-shared-layout}

這個版面配置適用於任何路由器。它需要目前路徑、一個導覽函式和要顯示的頁面。在 React Router 中，它們分別是 `useLocation().pathname`、`useNavigate()` 和 `<Outlet />`。

`/watch/` 下的頁面顯示完整播放器。離開這些頁面時，影片會移到迷你播放器。

```tsx [PlayerLayout.tsx]
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from '@charley-kim/react-preserve-portal'

const Player = createPortal({ id: 'routed-player', slots: ['main', 'mini'] })

type Props = {
  pathname: string
  navigate: (path: string) => void
  children: ReactNode
}

export function PlayerLayout({ pathname, navigate, children }: Props) {
  const { slotKey, setSlotKey } = Player.usePortal()
  const [returnPath, setReturnPath] = useState<string | null>(null)
  const watching = pathname.startsWith('/watch/')
  const wasWatching = useRef(false)
  const video = useRef<HTMLVideoElement>(null)

  if (watching && returnPath !== pathname) setReturnPath(pathname)

  useEffect(() => {
    if (watching) {
      setSlotKey('main')
    } else if (wasWatching.current) {
      setSlotKey('mini')
    }
    wasWatching.current = watching
  }, [pathname, watching, setSlotKey])

  useEffect(() => {
    if (slotKey === null) video.current?.pause()
  }, [slotKey])

  return (
    <>
      <Player.Host mountWhen="connected">
        <video
          ref={video}
          src="/video.mp4"
          controls
          playsInline
          style={{ width: '100%' }}
        />
      </Player.Host>
      {children}
      <section hidden={!watching} aria-label="Full player">
        <Player.Slot slotKey="main" />
      </section>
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
        {returnPath && (
          <button onClick={() => navigate(returnPath)}>Return to video</button>
        )}
        <button onClick={() => setSlotKey(null)}>Close player</button>
      </aside>
    </>
  )
}
```

## 檢查每種切換 {#check-each-transition}

| 操作                                      | 結果                                             |
| ----------------------------------------- | ------------------------------------------------ |
| 首先開啟首頁                              | 沒有選中 Slot，播放器隱藏。                      |
| 造訪 `/watch/1`                           | 選中 `main`，並把 `/watch/1` 記為 `returnPath`。 |
| 從 `/watch/1` 導覽到其他路由              | 選中 `mini`，同一個影片移入迷你播放器。          |
| 關閉迷你播放器，再造訪另一個非 watch 路由 | 保持隱藏。僅僅切換路由不會重新開啟它。           |
| 再次造訪 watch 路由                       | 顯示主播放器，播放由使用者控制。                 |

這裡的 `returnPath` 是這個版面自己的一般狀態。導覽由路由器完成；移動或隱藏播放器從不更改 URL。

## 把兩個 Slot 都放在版面配置中 {#keep-both-slots-in-the-layout}

這裡兩個 Slot 都保持掛載，`hidden` 只改變它們是否可見。如果每個頁面各有自己的 Slot，舊的可能會在新的出現之前消失。狀態會保留，但 iframe 會重新載入，焦點也可能遺失。

隱藏可能會中斷播放，較舊的瀏覽器在移動時也可能中斷。請保留影片的控制項。

## 內容會重新開始的情況 {#when-the-content-starts-over}

- 共用版面配置被卸載。
- Host 使用了會變化的 key，例如 `key={pathname}`。
- 瀏覽器載入了新頁面，而不是在應用程式內導覽。

詳情請看[狀態保留的原理](./preservation)。
