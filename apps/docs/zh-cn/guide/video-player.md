---
title: 视频播放器
description: 让完整播放器和迷你播放器共用一个 video 元素，并在关闭时显式暂停。
---

# 视频播放器

把一个 `<video>` 放进 Host，再为完整视图和迷你播放器各放一个 Slot。本库负责移动播放器，播放、暂停和关闭仍由你控制。

## 完整示例 {#a-complete-example}

先[安装软件包](./quick-start)，然后把视频放在 `/video.mp4`，或把 `src` 改成你自己的 URL。在 Vite 应用中，这个文件是 `public/video.mp4`。

播放视频，然后选择 **Show in mini**。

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

## 让两个 Slot 都保持挂载 {#keep-both-slots-mounted}

迷你播放器使用 `hidden`，它只是隐藏，并不会把 Slot 从页面移除。主 Slot 也一直保留。在页面上的两个 Slot 之间移动时，保留的内容最多，包括播放状态。

`mountWhen="connected"` 会等到第一个 Slot 出现在页面上，再挂载视频。它不影响之后的移动。

## 关闭与重新打开 {#closing-and-reopening}

**Close player** 调用 `setSlotKey(null)`，隐藏视频。`Video` 组件发现 `slotKey === null` 后暂停播放。**Show in main** 会让同一个视频回到同一位置，由观看者点击播放继续。

本库从不替你暂停。如果没有那个 Effect，关闭后的视频可能会继续发出声音。

## 如果你自己制作控件 {#if-you-build-your-own-controls}

请以视频的 `play`、`pause` 和 `ended` 事件为准，并处理 `play()` 被拒绝的情况。请看[故障排查](./troubleshooting#playback-controls-disagree-with-the-video)。

## 预期行为 {#what-to-expect}

- **移动**时视频会继续播放。较旧的浏览器仍可能中断播放，所以请始终保留可以点击播放的方式。请看[哪些内容会保留](./preservation#what-survives)。
- **隐藏**可能会中断播放。
- **更改 `src`** 会加载另一个视频，即使元素还是同一个。

试试[演示](../playground)，或继续阅读[路由](./routing)，根据 URL 选择插槽。
