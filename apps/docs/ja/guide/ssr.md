---
title: SSR とハイドレーション
description: サーバーの HTML、クライアント境界、ポータルのコンテンツがマウントされるタイミングを説明します。
---

# SSR とハイドレーション

`Host` の中のコンテンツは、ハイドレーションの後にブラウザでだけレンダリングされます。サーバーでは、`Host` は何も出力せず、各 `Slot` は空の要素を出力します。

## クライアント境界 {#client-boundaries}

Next.js など React Server Components を使うフレームワークでは、`createPortal()` とそれを使うコードを `'use client'` のあるファイルに置きます。

```tsx [ClientPanel.tsx]
'use client'

import { createPortal } from '@charley-kim/react-preserve-portal'

const Panel = createPortal({
  id: 'persistent-panel',
  slots: ['main'],
  defaultSlot: 'main',
})

export function ClientPanel() {
  return (
    <>
      <Panel.Host>
        <input aria-label="Note" />
      </Panel.Host>
      <Panel.Slot slotKey="main" style={{ minHeight: 120 }} />
    </>
  )
}
```

- 検索エンジンに読ませたいテキストは Host の外に置いてください。
- Slot にサイズを指定しておくと、コンテンツが現れたときにページがずれません。

## サーバー上のデータ {#data-on-the-server}

サーバーは常に初期状態から始まります。Slot はなく、選択は [`defaultSlot`](../api#default-slot) または `null` です。リクエスト同士が互いの状態を見ることはありません。

ユーザーやリクエストのデータをポータル ID の下に保存しないでください。また、サーバーで `Player.setSlotKey()` を呼ばないでください。データはいつもどおり props で渡します。

## ブラウザ専用のライブラリ {#browser-only-libraries}

Host はサーバーでコンテンツをレンダリングしませんが、そのコンテンツのファイルはサーバーでもインポートされます。エディターや地図のライブラリがインポートされた瞬間に `window` を読む場合は、`ssr: false` を付けた `next/dynamic` のような、フレームワークのクライアント専用インポートで読み込んでください。
