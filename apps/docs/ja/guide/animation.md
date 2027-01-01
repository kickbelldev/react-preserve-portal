---
title: アニメーション
description: Host animate で移動と非表示にアニメーションを付けます。ページ全体を動かすには View Transition を使います。
---

# アニメーション

Host は、コンテンツを古い Slot から新しい Slot まで滑らせ、拡大縮小します。どんなコンテンツでも使え、ほかのライブラリは必要ありません。

```tsx
<Player.Host animate>
  <VideoPlayer />
</Player.Host>

// Duration and easing are configurable.
<Player.Host animate={{ duration: 300, easing: 'ease-out' }}>…</Player.Host>
```

## どう動くか {#what-you-see}

| 状況                                     | 見え方                                                                                |
| ---------------------------------------- | ------------------------------------------------------------------------------------- |
| 別の Slot へ移動する                     | 450 ミリ秒かけて移動し、わずかに行き過ぎてから戻ります。`cubic-bezier(.2,.9,.3,1.08)` |
| 隠す、または再び表示する                 | 半分の時間でフェードします。                                                          |
| 終わる前にもう一度移動する               | コンテンツが今ある位置から続けます                                                    |
| サイズの違う Slot                        | 幅に合わせて均等に拡大縮小するので、文字や動画はゆがみません                          |
| ユーザーが視差効果を減らす設定にしている | アニメーションなし                                                                    |
| 隠れた親の中から移動する                 | アニメーションなし                                                                    |

**フェードアウトの間**、コンテンツはページに残りますが、クリックもキーボード操作も受け付けず、中にあったフォーカスは外れます。`slotKey` はすぐに `null` になるので、`null` を見て動画を止めるコードは遅れません。選択中の Slot 自体がアンマウントされた場合、コンテンツはすぐに取り除かれます。

**幅に応じて高さが変わるコンテンツ**では、増えた高さが移動しながら現れます。減った高さは、移動の始まりで消えます。

**移動している間、コンテンツはページのほかの要素より手前に描画されます。** ドキュメントの後ろにある要素が、途中でコンテンツを隠すことはありません。重なりの順序を自分で決めるには、Host の `style` に `zIndex` を指定します。新しい Slot が、`overflow: hidden` の要素や、独自の重ね合わせコンテキストを作る要素 (`position: fixed` や `z-index` など) の中にある場合、コンテンツはその要素の中にとどまります。その境界を越える必要がある場合は [View Transition](#view-transition) を使ってください。

**パフォーマンス。** 計測するのは移動の前と後に 1 回ずつで、毎フレームではありません。アニメーションが変えるのは `transform`、`opacity`、`clip-path` だけなので、再生中にレイアウトは発生しません。`animate` がなければ、何も計測しません。

## View Transition {#view-transition}

移動に合わせてページのほかの部分も動かしたい場合は、代わりにブラウザの View Transition を使います。`Player.usePortal()` の `setSlotKey` を渡して、クリックハンドラーから呼んでください。

```tsx
import { flushSync } from 'react-dom'

export function moveToMini(setSlotKey: (slot: 'mini') => void) {
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!document.startViewTransition || reduceMotion) {
    setSlotKey('mini')
    return
  }
  const transition = document.startViewTransition(() => {
    flushSync(() => setSlotKey('mini'))
  })
  void transition.ready.catch(() => {})
}
```

`flushSync` は、ブラウザがスナップショットを撮る前に React を更新させます。普通の移動には必要ありません。View Transition のないブラウザや、視差効果を減らす設定では、アニメーションなしで移動します。[デモ](../playground)で試せます。
