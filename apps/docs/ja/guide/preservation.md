---
title: 状態が保たれる仕組み
description: ブラウザごとに移動で保たれるもの、隠したときの動作、コンテンツの寿命を説明します。
---

# 状態が保たれる仕組み

`Host` はコンテナー要素を 1 つ作り、コンテンツを常にその中へレンダリングします。別の Slot を選ぶと、そのコンテナーが移動します。React は同じ要素にレンダリングし続けるので、再マウントする理由がありません。

## 何が保たれるか {#what-survives}

どちらもページ上にある 2 つの Slot の間を移動する場合:

|                                                     | Chrome と Edge 133 以降、Firefox 144 以降    | Safari と古いバージョン                       |
| --------------------------------------------------- | -------------------------------------------- | --------------------------------------------- |
| DOM ノード、React の state、入力値、canvas と WebGL | 保たれる                                     | 保たれる                                      |
| フォーカス、スクロール位置、エディターのカーソル    | 保たれる                                     | [復元される](#without-movebefore)             |
| 動画の再生                                          | 保たれる                                     | [ほとんどの場合保たれる](#without-movebefore) |
| iframe の中身、CSS アニメーション                   | 保たれる                                     | 最初からやり直し                              |
| 全画面表示                                          | 保たれる                                     | 解除される                                    |
| 韓国語や日本語など、変換中の文字                    | [重複または分離することがある](#composition) | 途切れることがある                            |

ほかの変化では、保たれるものが少なくなります。

| 起きること                                         | DOM ノード、React の state、canvas | フォーカス、再生、iframe |
| -------------------------------------------------- | ---------------------------------- | ------------------------ |
| `setSlotKey(null)` でコンテンツを隠す              | 保たれる                           | 失われることがある       |
| 選択中の Slot がページから取り除かれる             | 保たれる                           | 失われることがある       |
| `Host` がアンマウントされる、または `key` が変わる | 失われる                           | 失われる                 |

**頼ってよいもの。** 「保たれる」と「復元される」は約束です。実際のブラウザでの自動テストで確かめており、崩れた場合はバグとして直します。「ほとんどの場合」と「ことがある」は約束ではないので、アプリ側で備えてください。

**Firefox での例外。** コンテンツの中に `<iframe>` と、`@keyframes` を定義した `<style>` の両方があると、CSS アニメーションは最初からやり直しになります。`moveBefore` だけを使った場合も同じです。その `<style>` は `Host` の外に置いてください。

::: warning 隠しても一時停止はしません
隠れたコンテンツはマウントされたままです。Effect、タイマー、購読は動き続けます。動画を止めるには、自分で `pause()` を呼んでください。
:::

### 変換中の文字 {#composition}

日本語、韓国語、中国語の入力では、何度かキーを押して文字を確定します。その間は、できるだけエディターを移動しないでください。

- **Chromium** では、TipTap や Quill などの `contenteditable` エディターに未確定の文字が残ることがあります。韓国語の `안` を入力しながらキーごとに移動すると `ㅇ아안` になりました。通常の `<input>` は正しいままでした。
- **Firefox** では、`ㅇㅏㄴ` のように文字が分かれることがあります。
- macOS の **Safari** と iPhone のアプリ内 WebView では、韓国語を試したとき、文字は正しいままでした。

`moveBefore` だけを使っても、ブラウザの動作は同じです。入力中に移動する可能性がある場合は、文字が確定するまで待ってください。

```tsx
import { useEffect } from 'react'

let composing = false
let next: 'page' | 'dock' | null = null
let timer = 0

// 隠すときも Notes.setSlotKey の代わりに使います。
export function moveNotes(slot: 'page' | 'dock' | null) {
  if (composing && slot) {
    next = slot
    return
  }
  stopWaiting() // 隠すときは待ちません。
  Notes.setSlotKey(slot)
}

function stopWaiting() {
  clearTimeout(timer)
  composing = false
  next = null
}

export function NotesHost() {
  useEffect(() => stopWaiting, []) // アンマウント時に待機中の移動を取り消します。
  return (
    <Notes.Host>
      <div
        onCompositionStart={() => {
          clearTimeout(timer)
          composing = true
        }}
        onCompositionEnd={() => {
          clearTimeout(timer)
          timer = window.setTimeout(() => {
            composing = false
            if (next) moveNotes(next)
          }, 100)
        }}
      >
        <Editor />
      </div>
    </Notes.Host>
  )
}
```

短い待ち時間は省かないでください。Firefox は文字が届く少し前に `compositionend` を知らせることがあり、その瞬間に移動すると文字が失われます。

### `moveBefore` のないブラウザ {#without-movebefore}

新しいブラウザには、要素をリセットせずに移動する [`moveBefore`](https://developer.mozilla.org/en-US/docs/Web/API/Element/moveBefore) があります。ライブラリは、使える場合はこれを使います。2026 年 12 月の時点で Safari は対応していないため、Safari では `appendChild` でコンテナーを挿入し直し、ブラウザが落としたものを後から直します。

- **フォーカス**は、持っていた要素に戻ります。その要素にはもう一度 `focus` イベントが届きます。
- コンテンツ内の**スクロール位置**は、スクロールのアニメーションなしで戻ります。Shadow DOM の中は対象外です。
- **動画**は、ほとんどの場合再生を続けます。移動の直後にライブラリがレイアウトを計算させます。そうしないと、Safari が映像の出力を作り直し、音が飛んだり 1 秒ほど止まったりすることがあるためです。これは macOS の Safari、iOS 27.3 のシミュレーター、実機の iPhone のアプリ内 WebView で確認しました。

iframe は再読み込みされ、CSS アニメーションは最初から始まり、全画面表示は解除されます。ライブラリが代わりに `play()` や `pause()` を呼ぶことはありません。

次の 2 つの復元は、`moveBefore` のあるブラウザでも行います。フォーカスのある `contenteditable` エディターの選択範囲と、153 ESR などスクロール位置をリセットする Firefox でのスクロール位置です。

## 単純な移動にならない場合 {#when-a-move-is-not-a-plain-move}

`moveBefore` が使えるのは、コンテナーと新しい Slot がどちらも同じドキュメントにある場合だけです。最初の表示、隠すとき、隠した状態から戻るときは、常に `appendChild` を使います。別のドキュメントへの移動には対応していません。

非常に大きなコンテンツの移動には、どの方法でも時間がかかります。ブラウザがレイアウトを計算し直すためです。Chromium での計測では、約 10,000 要素で 90 ms ほどでした。

## React ツリーと DOM ツリー {#react-tree-and-dom-tree}

コンテンツは同時に 2 つのツリーに属します。

- **React のコンテキストとイベント**は `Host` に従います。Slot だけを囲む Provider は、コンテンツに届きません。
- **CSS の継承とネイティブの DOM イベント**は、コンテンツが実際にある Slot に従います。

## アクセシビリティ {#accessibility}

- 移動した後も読み上げの順序が自然になるように Slot を置いてください。
- 隠すと、フォーカスのある要素がページから消えます。コンテンツを隠したボタンなど、意味のある場所へフォーカスを移してください。
- ライブラリがフォーカストラップや ARIA ロールを追加することはありません。
