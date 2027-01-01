---
title: 動画プレーヤー
description: 1 つの video 要素をフルプレーヤーとミニプレーヤーで共有し、閉じるときに明示的に一時停止します。
---

# 動画プレーヤー

`<video>` を 1 つ Host に置き、フル表示とミニプレーヤーに Slot を 1 つずつ置きます。ライブラリが行うのはプレーヤーの移動だけです。再生、一時停止、閉じる動作はあなたが決めます。

## 完全なサンプル {#a-complete-example}

[パッケージをインストール](./quick-start)し、動画を `/video.mp4` に置くか、`src` を自分の URL に変えてください。Vite のアプリでは、そのファイルは `public/video.mp4` です。

動画を再生してから、**Show in mini** を押してください。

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

## 両方の Slot をマウントしておく {#keep-both-slots-mounted}

ミニプレーヤーは `hidden` を使っています。これは Slot をページから取り除かずに見えなくします。メインの Slot も残ります。ページ上にある 2 つの Slot の間の移動なら、再生も含めて最も多くのものが保たれます。

`mountWhen="connected"` は、最初の Slot がページ上に現れるまで動画のマウントを待ちます。その後の移動には影響しません。

## 閉じて、また開く {#closing-and-reopening}

**Close player** は `setSlotKey(null)` を呼び、動画を隠します。`Video` コンポーネントは `slotKey === null` を見て一時停止します。**Show in main** を押すと、同じ動画が同じ再生位置で戻り、見る人が再生を押して続けます。

ライブラリが代わりに一時停止することはありません。この Effect がないと、閉じた動画の音が鳴り続けることがあります。

## 自分でコントロールを作る場合 {#if-you-build-your-own-controls}

動画の `play`、`pause`、`ended` イベントを正しい状態として扱い、`play()` が拒否された場合も処理してください。[トラブルシューティング](./troubleshooting#playback-controls-disagree-with-the-video)をご覧ください。

## 期待できること {#what-to-expect}

- **移動**しても動画は再生を続けます。古いブラウザでは途切れることがあるので、再生を押す手段を必ず残してください。[保たれるもの](./preservation#what-survives)をご覧ください。
- **隠す**と、再生が途切れることがあります。
- **`src` を変える**と、同じ要素でも別の動画が読み込まれます。

[デモ](../playground)を試すか、[ルーティング](./routing)に進んで URL からスロットを選んでみてください。
