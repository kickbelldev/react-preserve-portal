---
title: ルーティング
description: プレーヤーを共通のレイアウトに置き、現在のルートから表示場所を選びます。
---

# ルーティング

ルートが変わってもマウントされたままのレイアウトに Host を置き、各ルートに Slot を選ばせます。まだプレーヤーを作っていない場合は、[動画のガイド](./video-player)から始めてください。

## ルーターを共通のレイアウトにつなぐ {#connect-your-router-to-a-shared-layout}

このレイアウトはどのルーターでも使えます。必要なのは、現在のパス、移動するための関数、表示するページです。React Router では `useLocation().pathname`、`useNavigate()`、`<Outlet />` にあたります。

`/watch/` 以下のページではフルプレーヤーを表示します。そこから離れると、動画はミニプレーヤーへ移ります。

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

## それぞれの遷移を確かめる {#check-each-transition}

| 操作                                               | 結果                                                       |
| -------------------------------------------------- | ---------------------------------------------------------- |
| 最初にホームを開く                                 | Slot は選ばれておらず、プレーヤーは隠れています。          |
| `/watch/1` を開く                                  | `main` を選び、`/watch/1` を `returnPath` として覚えます。 |
| `/watch/1` から別のルートへ移る                    | `mini` を選び、同じ動画がミニプレーヤーへ移ります。        |
| ミニプレーヤーを閉じ、watch 以外の別のルートを開く | 隠れたままです。ルートを変えただけでは再び開きません。     |
| もう一度 watch のルートを開く                      | メインプレーヤーを表示します。再生はユーザーが操作します。 |

ここでの `returnPath` は、このレイアウトが持つ普通の状態です。実際の移動はルーターが行います。プレーヤーを移動したり隠したりしても URL は変わりません。

## 両方の Slot をレイアウトに置く {#keep-both-slots-in-the-layout}

ここでは両方の Slot がマウントされたままで、`hidden` は見えるかどうかだけを変えます。もしページごとに Slot があると、新しい Slot ができる前に古い Slot が消えることがあります。state は残りますが、iframe は再読み込みされ、フォーカスは失われるかもしれません。

隠すと再生が途切れることがあり、古いブラウザでは移動中に途切れることもあります。動画のコントロールは使えるようにしておいてください。

## コンテンツが最初からやり直しになる場合 {#when-the-content-starts-over}

- 共通のレイアウトがアンマウントされる。
- Host に `key={pathname}` のような変化する key を付ける。
- アプリ内で移動せずに、ブラウザが新しいページを読み込む。

詳しくは[状態が保たれる仕組み](./preservation)をご覧ください。
