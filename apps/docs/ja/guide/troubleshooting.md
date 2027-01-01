---
title: トラブルシューティング
description: コンテンツが表示されない、状態がリセットされる、フォーカスが失われる、iframe が再読み込みされる場合の直し方です。
---

# トラブルシューティング

## 何も表示されない {#nothing-appears}

次の順に確かめてください。

1. **スロットは選ばれていますか。** [`defaultSlot`](../api#default-slot) がない場合、`setSlotKey('main')` を呼ぶまでコンテンツは隠れています。
2. **そのキーの Slot はマウントされていますか。** Slot ができる前にスロットを選べますが、コンテンツが現れるのは Slot ができてからです。
3. **Slot は見えていますか。** Slot とその親に `display: none` やサイズゼロがないか確かめてください。

どれが原因かは、次のコードでわかります。

```tsx
const { slotKey, targets } = Player.usePortal()
const target = slotKey === null ? undefined : targets.get(slotKey)
// slotKey is null: nothing is selected.
// target is undefined: no Slot is registered for that key.
// target.isConnected is false: the Slot is not on the page.
```

開発者ツールでポータルのコンテナーをドラッグしないでください。ライブラリは気付かず、状態がページと合わなくなります。

## 移動すると状態がリセットされる {#state-resets-when-the-content-moves}

何かがコンテンツを再マウントしています。よくある原因は次のとおりです。

- `createPortal()` をコンポーネントの中で呼んでいる。外に移してください。
- Host を条件付きでレンダリングしている、または `key` が変わる。
- コンテンツ自体のコンポーネントの型や `key` が変わる。
- Host を含むレイアウトをルーターが置き換える。

開発中は、Strict Mode が Effect を 1 回余分に実行します。これは再マウントではありません。確かめるには、非制御の input が文字を保っているかを見てください。

## iframe が再読み込みされる、フォーカスが失われる {#an-iframe-reloads-or-focus-is-lost}

iframe のページが保たれるのは、次のすべてを満たす場合だけです。

- ブラウザが `moveBefore` に対応している (Safari は非対応)
- 移動の瞬間に、両方の Slot がページ上にある
- 途中でコンテンツを隠さない

そのため、両方の Slot をマウントしておき、古いほうを先に取り除かないでください。0.6.0 からは、フォーカスは [Safari でも復元されます](./preservation#without-movebefore)が、iframe は Safari では今も再読み込みされます。

## 隠しても動画やタイマーが動き続ける {#a-video-or-timer-keeps-running-while-hidden}

隠してもコンテンツはアンマウントされません。`slotKey` が `null` になったら、自分で処理を止めてください。[動画のガイド](./video-player)に完全なサンプルがあります。

また、Slot が見えていなくてもスロットは選ばれていることがあります。`slotKey !== null` は、コンテンツが見えているという意味ではありません。

## 隠した後にもう一度表示する {#showing-content-again-after-reset}

`setSlotKey('main')` を呼びます。`setSlotKey(null)` の後も Slot は登録されたままです。

`setSlotKey(null)` は、コンテンツの中の状態を消しません。消したい場合は、コンテンツにリセットの操作を加えるか、`key` を変えてください。

## コンテンツが違う Slot に現れる {#content-appears-in-the-wrong-slot}

マウントされた 2 つの Slot が、同じポータル ID とスロットキーを使っていないか確かめてください。最後に登録されたものが優先されます。それがアンマウントされると、コンテンツは 1 つ前の Slot に戻ります。開発ビルドでは、宣言していないスロットキーと、1 つの ID に複数の Host がある場合に警告が出ます。

自分で要素を登録する場合は、[`registerTarget` が返すクリーンアップ関数](../api#register-an-external-dom-destination)を使い、`targets` のマップを直接変えないでください。

## 再生コントロールと動画の状態が合わない {#playback-controls-disagree-with-the-video}

- 状態は動画の `play`、`pause`、`ended` イベントから取ってください。クリックで真偽値を反転させないでください。
- `play()` が返す Promise を処理してください。自動再生のルール、ソースの変更、ネットワークエラーで拒否されることがあります。
- プレーヤーを閉じる前に一時停止してください。隠れた動画は、ブラウザが自分で一時停止することがあります。
- ソースが変わった後は、古い `play()` の結果を無視してください。

[動画のガイド](./video-player)は、ブラウザ標準のコントロールを使うことで、この問題のほとんどを避けています。

## NodeNext での CommonJS の型エラー {#commonjs-type-errors-with-nodenext}

0.4.1 以降に上げてください。0.4.0 では、`require` 用の型定義の形式が間違っていました。[移行ガイド](../migration)をご覧ください。

## バグを報告する {#report-a-bug}

[GitHub の issue](https://github.com/kickbelldev/react-preserve-portal/issues) に、次のことを書いてください。

- ライブラリ、React、ブラウザのバージョン
- 問題を再現するコード
- 移動の前と後にマウントされている Host と Slot

個人情報や認証情報は含めないでください。
