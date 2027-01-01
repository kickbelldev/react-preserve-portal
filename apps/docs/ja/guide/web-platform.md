---
title: ブラウザ API と代替手段
description: 動いているコンポーネントを移す必要がないときに使える、CSS、React のポータル、ポップオーバー、dialog、Activity を紹介します。
---

# ブラウザ API と代替手段

このライブラリが解決する問題は 1 つです。動いているコンポーネントを別の親へ移すことです。見た目や表示場所を変えるだけなら、ブラウザや React にすでに必要なものがあるかもしれません。

## 目的から選ぶ {#choose-by-task}

| 目的                                           | まず検討するもの                                                                                           |
| ---------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| レスポンシブなレイアウトで位置や順序を変える   | CSS Grid / Flex。DOM の移動が本当に必要かも確かめてください                                                |
| メニューやポップオーバーをほかの要素の上に出す | ネイティブの [Popover API](https://developer.mozilla.org/en-US/docs/Web/API/Popover_API) と CSS の配置     |
| フォーカスを管理するモーダルを開く             | [`<dialog>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog) と `showModal()` |
| 同じ場所でタブを隠し、元に戻す                 | React 19.2 以降の [`Activity`](https://react.dev/reference/react/Activity)                                 |
| 固定された別の DOM の場所にレンダリングする    | React DOM の [`createPortal`](https://react.dev/reference/react-dom/createPortal)                          |
| 同じコンポーネントと DOM を場所の間で移す      | React Preserve Portal                                                                                      |

CSS で順序を変える場合は、キーボードとスクリーンリーダーの順序が不自然にならないか確かめてください。
