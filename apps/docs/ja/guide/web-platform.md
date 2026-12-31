---
title: ブラウザ API と代替手段
description: 必要な動作に合わせて、CSS、React のポータル、moveBefore、View Transition、Activity を選びます。
---

# ブラウザ API と代替手段

このライブラリが解決する問題は 1 つです。動いているコンポーネントを別の親へ移すことです。見た目や表示場所を変えるだけなら、ブラウザや React にすでに必要なものがあるかもしれません。

## 目的から選ぶ {#choose-by-task}

| 目的                                           | まず検討するもの                                            |
| ---------------------------------------------- | ----------------------------------------------------------- |
| レスポンシブなレイアウトで位置や順序を変える   | CSS Grid / Flex。DOM の移動が本当に必要かも確かめてください |
| メニューやポップオーバーをほかの要素の上に出す | ネイティブの Popover API と CSS の配置                      |
| フォーカスを管理するモーダルを開く             | `<dialog>` と `showModal()`                                 |
| 同じ場所でタブを隠し、元に戻す                 | React 19.2 以降の `Activity`                                |
| 固定された別の DOM の場所にレンダリングする    | React DOM の `createPortal`                                 |
| 同じコンポーネントと DOM を場所の間で移す      | React Preserve Portal                                       |

CSS で順序を変える場合は、キーボードとスクリーンリーダーの順序が不自然にならないか確かめてください。

## ライブラリでの `moveBefore` の使い方 {#how-the-library-uses-movebefore}

`moveBefore` は、要素をリセットせずに移動するブラウザのメソッドです。両方の Slot がページ上にある場合はライブラリが自動で使い、そうでない場合は `appendChild` を使います。対応しているかは次のように確かめられます。

```ts
const supportsMoveBefore = typeof Element.prototype.moveBefore === 'function'
```

[MDN のブラウザ対応表](https://developer.mozilla.org/en-US/docs/Web/API/Element/moveBefore#browser_compatibility)と、これがある場合とない場合に[移動で保たれるもの](./preservation#what-survives)をご覧ください。

## 移動をアニメーションさせる {#animate-a-move}

ほとんどの場合は [`<Host animate>`](../api#animate) を使ってください。すべてのブラウザで動きます。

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

## Activity と組み合わせる {#combining-with-activity}

`Activity` (React 19.2) は、コンテンツをその場で隠します。state と DOM を保ち、Effect をクリーンアップします。コンテンツを別の親へ移すことはありません。

`setSlotKey(null)` で隠すのは別の動作です。コンテンツをページから外しますが、Effect は動き続けます。両方を使う場合は [Suspense と Activity](./lifecycle-safety#suspense-and-activity) をご覧ください。

## 参考資料 {#references}

- [MDN: Element.moveBefore](https://developer.mozilla.org/en-US/docs/Web/API/Element/moveBefore)
- [MDN: startViewTransition](https://developer.mozilla.org/en-US/docs/Web/API/Document/startViewTransition)
- [MDN: Popover API](https://developer.mozilla.org/en-US/docs/Web/API/Popover_API)
- [React: Activity](https://react.dev/reference/react/Activity)
- [React: createPortal](https://react.dev/reference/react-dom/createPortal)
