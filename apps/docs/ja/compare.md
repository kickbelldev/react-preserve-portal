---
title: ポータルと ViewTransition の比較
description: createPortal、React 19.3 の ViewTransition、Preserve Portal でマウント回数、入力値、カウンター、動画再生を比較します。
---

# ポータルと ViewTransition の比較

どれかのカードにメモを入力し、カウンターを増やして動画を再生します。3 枚を A から B へ移動し、中央のカードの動きとマウント回数に注目してください。

<PortalPlayground compare />

## 何が変わりましたか？ {#what-changed}

3 枚とも同じコンポーネントを使います。カードの上には移動前後で入力欄が同じ DOM ノードかどうかを表示します。マウント回数は 1 から始まり、新しいインスタンスに替わると増えます。

[createPortal](https://react.dev/reference/react-dom/createPortal) は移動先の DOM が変わると内容を作り直します。メモが消え、カウンターが 0 に戻り、新しい動画は 0 秒で停止します。

中央は React 19.3 の [ViewTransition](https://react.dev/reference/react/ViewTransition#animating-a-shared-element) です。消えるカードと現れるカードに同じ名前を付けると、1 枚が動いたように見えます。この例では新しくマウントされます。同じインスタンスのレイアウトだけを変える場合は state を維持できます。

Preserve Portal は 1 つのコンテナを 2 つの Slot 間で移動します。入力欄とカウンターはそのままで、`Host animate` が移動をアニメーション化します。[動画再生はブラウザーによって異なります](./guide/preservation#what-survives)。
