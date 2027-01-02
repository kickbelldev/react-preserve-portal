---
title: React DOM と比較
description: 同じコンポーネントを React DOM と Preserve Portal で移動し、入力値、React の state、動画の再生を比較します。
---

# React DOM と比較

片方のメモを編集すると両方に反映されます。カウンターを増やして動画を再生し、両方のカードを A から B に移動してみましょう。

<PortalPlayground compare />

## 何が変わりましたか？ {#what-changed}

両方のカードは同じコンポーネントを使っています。カードの上には、入力欄が移動前と同じ DOM ノードかどうかが表示されます。

[React DOM](https://react.dev/reference/react-dom/createPortal) は移動先が変わるとポータルの内容を作り直します。メモは消え、カウンターは 0 に、動画は先頭に戻ります。

Preserve Portal は既存のコンテナを移動します。入力値と React の state はそのままです。[動画の再生はブラウザによって異なります](./guide/preservation#what-survives)。
