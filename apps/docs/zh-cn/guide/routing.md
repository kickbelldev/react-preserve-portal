---
title: 路由
description: 把播放器放在共享布局中，并根据当前路由选择它的位置。
---

# 路由

把 Host 放在切换路由时始终挂载的布局中，由每个路由选择 Slot。如果你还没有做过播放器，请先看[视频指南](./video-player)。

## 把路由器接入共享布局 {#connect-your-router-to-a-shared-layout}

这个布局适用于任何路由器。它需要当前路径、一个导航函数和要显示的页面。在 React Router 中，它们分别是 `useLocation().pathname`、`useNavigate()` 和 `<Outlet />`。

`/watch/` 下的页面显示完整播放器。离开这些页面时，视频会移到迷你播放器。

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

## 检查每种切换 {#check-each-transition}

| 操作                                      | 结果                                             |
| ----------------------------------------- | ------------------------------------------------ |
| 首先打开首页                              | 没有选中 Slot，播放器隐藏。                      |
| 访问 `/watch/1`                           | 选中 `main`，并把 `/watch/1` 记为 `returnPath`。 |
| 从 `/watch/1` 导航到其他路由              | 选中 `mini`，同一个视频移入迷你播放器。          |
| 关闭迷你播放器，再访问另一个非 watch 路由 | 保持隐藏。仅仅切换路由不会重新打开它。           |
| 再次访问 watch 路由                       | 显示主播放器，播放由用户控制。                   |

这里的 `returnPath` 是这个布局自己的普通状态。导航由路由器完成；移动或隐藏播放器从不更改 URL。

## 把两个 Slot 都放在布局中 {#keep-both-slots-in-the-layout}

这里两个 Slot 都保持挂载，`hidden` 只改变它们是否可见。如果每个页面各有自己的 Slot，旧的可能会在新的出现之前消失。状态会保留，但 iframe 会重新加载，焦点也可能丢失。

隐藏可能会中断播放，较旧的浏览器在移动时也可能中断。请保留视频的控件。

## 内容会重新开始的情况 {#when-the-content-starts-over}

- 共享布局被卸载。
- Host 使用了会变化的 key，例如 `key={pathname}`。
- 浏览器加载了新页面，而不是在应用内导航。

详情请看[状态保留的原理](./preservation)。
