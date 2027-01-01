---
title: 0.7 への移行
description: 0.7.0 で削除された API の置き換え方と、以前のバージョンからの移行を説明します。
---

# 0.7 への移行

## 0.6.x から 0.7.0 へ {#from-0-6-x-to-0-7-0}

0.6.2 で非推奨にした 5 つの API を削除しました。それ以外はこれまでどおり動き、必要な React と TypeScript のバージョンも変わりません。

| 削除                          | 代わりに使うもの                                                                        |
| ----------------------------- | --------------------------------------------------------------------------------------- |
| `returnPath`, `setReturnPath` | アプリ側の状態。[ルーティングのガイド](./guide/routing)の例をご覧ください               |
| `unregisterTarget(key)`       | [`registerTarget`](./api#register-an-external-dom-destination) が返すクリーンアップ関数 |
| `<Player.Host node={…} />`    | `<Player.Host>…</Player.Host>`                                                          |
| `reset()`                     | `setSlotKey(null)`                                                                      |

TypeScript では、残っている箇所がすべてエラーになります。JavaScript だけの場合、`<Player.Host node={…} />` はエラーを出さずに何も表示しないので、コード内の `node=` を検索してください。

以下の説明は、それぞれのバージョンの公開時点のものです。この 5 つの API が出てきたら、上の表に従ってください。

## 0.6.1 から 0.6.2 へ {#from-0-6-1-to-0-6-2}

動作の変更はありません。0.7.0 で削除された 5 つの API が非推奨になり、エディターでは取り消し線が表示されます。[代わりの方法](#from-0-6-x-to-0-7-0)をご覧ください。

## 0.5.x から 0.6.0 へ {#from-0-5-x-to-0-6-0}

既存の呼び出しはそのまま動き、必要な環境も変わりません。`Host animate` を使っている場合は、下で説明する隠すときの変更を確かめてください。

- [`defaultSlot`](./api#default-slot) は、マウント後に `setSlotKey('main')` を呼ぶ Effect の代わりになります。最初のスロットが props や URL で決まる場合は、Effect を残してください。
- [`Host className` と `style`](./api#fill-slot) は、コンテンツを包むコンテナーのスタイルを指定します。Slot の高さいっぱいに広げるときなどに使います。
- [`Player.setSlotKey()`](./api#set-slot-key) は、React コンポーネントの外からコンテンツを移します。[`Player.useSlotKey()`](./api#use-slot-key) は、ほかの変化では再レンダリングせずに選択を読み取ります。
- ブラウザがフォーカス、スクロール位置、エディターの選択範囲を落とした場合は、[移動の後に復元](./guide/preservation#without-movebefore)します。`moveBefore` のないブラウザでは、フォーカスのある要素にもう一度 `focus` イベントが届くことがあります。

**`animate` を使うと、隠すときにフェードアウトするようになりました。** 以前の `setSlotKey(null)` と `reset()` は、コンテンツをすぐに取り除いていました。今はフェードが終わるまで、設定した時間の半分の間、接続されたままです。`slotKey` はこれまでどおりすぐに `null` になります。要素がすぐにドキュメントから消えることを前提にしたコードやテストがある場合は、フェードを待つか、`animate` を使わないでください。`animate` がなければ、隠すときの動作は変わりません。

## 0.4.x から 0.5.0 へ {#from-0-4-x-to-0-5-0}

既存のファクトリー、`Host node`、`mountWhen`、フックの関数、`dispose()` は引き続き使えます。必要な環境も React/React DOM 18 以降、TypeScript 5 以降のままです。

- `Host animate` は任意の移動アニメーションです。既定ではオフで、`true` または `{ duration, easing }` でオンにします。視差効果を減らす設定に従います。
- `Slot ref` で移動先の DOM 要素を受け取れます。`as` のタグに合った ref の型を使ってください。React 18 と 19 の両方に対応しています。
- `usePortal()` が返すオブジェクトは、ポータルのスナップショットが変わるまで同じものになりました。

**重なった Slot を取り除くときの動作が変わりました。** 複数の移動先が同じキーを使う場合、最も新しい登録が優先されます。それを先に取り除くと、残っている中で最も新しい登録に戻るようになりました。代わりにコンテンツを隠すには、`setSlotKey(null)` または `reset()` を明示的に呼んでください。`unregisterTarget(key)` は、これまでどおりそのキーの登録をすべて消します。

接続された状態での移動中に `moveBefore` が失敗した場合、ライブラリは `appendChild` を使います。DOM ノードと React の state は残りますが、フォーカス、iframe、メディアの状態は保証しません。新しいオプションと既定値は [API リファレンス](./api)をご覧ください。

## 0.3.x から 0.4.0 へ {#from-0-3-x-to-0-4-0}

既存のファクトリーの呼び出し、`node` プロパティ、フックの関数は引き続き使えます。1.0 より前のこのマイナーリリースでは、安全でない使い方をいくつか制限しました。

- Slot は空にしてください。`children` や HTML のプレースホルダーは隣に移します。`children` と `dangerouslySetInnerHTML` は型チェックに失敗し、実行時には例外を投げます。
- `targets` は `ReadonlyMap` として扱い、スナップショットを変更する代わりに登録用の関数を使ってください。
- 移動先は、Host と同じドキュメントの、Host のコンテナーの外に置いてください。ドキュメントをまたぐ移動と循環する移動は、変更の前に拒否されます。

既定では、これまでどおりすぐにマウントします。最初の計測やオートフォーカスに接続が必要な場合は `mountWhen="connected"` を選んでください。外側の Suspense や Activity が隠れても Host のコンテナーは残るようになり、React 18 での最後のクリーンアップも正しく行われます。明示的に隠すとき、reset したとき、Slot が取り除かれたときは、これまでどおりコンテンツが外れます。

`Player.dispose()` は、React の所有者と手動の登録がすべてなくなった後に、使っていない ID を解放します。隠れているものも含めて所有者が残っている間は、解放しません。解放した後に、取っておいた関数を呼ぶと例外を投げます。新しくマウントすると新しいストアを使います。[ライフサイクルのガイド](./guide/lifecycle-safety)と [API リファレンス](./api)をご覧ください。

## 0.2.x から {#from-0-2-x}

既存のファクトリー、スロットキー、`node`、フックのメソッドは引き続き使えます。次の動作と型の条件を確かめてください。

### JSX の children {#jsx-children}

```tsx
// The 0.2.x syntax remains supported.
<Player.Host node={<VideoPlayer />} />

// In 0.3.0, you can also use ordinary JSX children.
<Player.Host><VideoPlayer /></Player.Host>
```

`node` と `children` を両方渡さないでください。スロット名のリテラル型は `as const` なしで推論され、公開している型定義には **TypeScript 5 以降**が必要です。

### `reset()` は移動先を残す {#reset-keeps-destinations}

以前の `reset()` は、移動先の登録も消していました。0.3.0 では、**コンテンツを隠して `returnPath` を消す**だけで、マウント中の移動先の登録は残します。すぐにまたスロットを選べます。

手動の登録を取り除くために `reset()` を使っていた場合は、代わりに `registerTarget()` が返すクリーンアップ関数を呼んでください。

### 登録のクリーンアップと SSR {#registration-cleanup-and-ssr}

`registerTarget()` はクリーンアップ関数を返すようになりました。既存のコードは戻り値を無視できますが、Effect から返すと、古いクリーンアップが新しい登録を消すのを防げます。

Host は、サーバーでのレンダリング中にはコンテンツを出力せず、ハイドレーションの後にマウントします。[SSR のガイド](./guide/ssr)をご覧ください。React のコンテキストとイベントは、これまでどおり Host の React ツリーに従います。

### 移動と購読 {#moves-and-subscriptions}

接続された状態での移動には、対応しているブラウザでは `moveBefore` を、それ以外では `appendChild` を使います。ストアの購読はポータル ID ごとに分かれているので、関係のないポータルからの通知が減ります。

すべての変更は [CHANGELOG](https://github.com/kickbelldev/react-preserve-portal/blob/main/packages/react-preserve-portal/CHANGELOG.md) をご覧ください。
