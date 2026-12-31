---
title: クイックスタート
description: パッケージをインストールし、完全な React の例で 1 つのエディターを 2 つの場所の間で移します。
---

# クイックスタート

入力欄とカウンターを、ページ内の 2 か所の間で移します。動画ファイルもルーターも、ほかのライブラリも必要ありません。

## 1. インストール {#install}

::: code-group

```sh [npm]
npm install @charley-kim/react-preserve-portal
```

```sh [pnpm]
pnpm add @charley-kim/react-preserve-portal
```

```sh [yarn]
yarn add @charley-kim/react-preserve-portal
```

:::

React と React DOM 18 以降を使うアプリが必要です。TypeScript を使う場合は 5 以降にしてください。

## 2. サンプルを追加する {#add-the-example}

`App.tsx` に貼り付けます。Next.js では、先頭に `'use client'` を付けてください。`createPortal()` はコンポーネントの外に置きます。中で呼ぶと、レンダリングのたびにコンテンツが再マウントされます。

```tsx [App.tsx]
import { useState } from 'react'
import { createPortal } from '@charley-kim/react-preserve-portal'

const Panel = createPortal({
  id: 'editor',
  slots: ['main', 'mini'],
  defaultSlot: 'main',
})

function Editor() {
  const [count, setCount] = useState(0)
  return (
    <div>
      <input aria-label="Note" defaultValue="Edit this before moving" />
      <button onClick={() => setCount(count + 1)}>Count: {count}</button>
    </div>
  )
}

export default function App() {
  const { setSlotKey } = Panel.usePortal()

  return (
    <main>
      <Panel.Host>
        <Editor />
      </Panel.Host>

      <section>
        <h2>Main view</h2>
        <Panel.Slot slotKey="main" style={{ minHeight: 80 }} />
      </section>
      <section>
        <h2>Mini view</h2>
        <Panel.Slot slotKey="mini" style={{ minHeight: 80 }} />
      </section>

      <button onClick={() => setSlotKey('main')}>Show in main</button>
      <button onClick={() => setSlotKey('mini')}>Show in mini</button>
      <button onClick={() => setSlotKey(null)}>Hide</button>
    </main>
  )
}
```

## 3. 結果を確かめる {#check-the-result}

1. メインの場所でメモを書き換え、カウンターを増やします。
2. **Show in mini** を押します。どちらの値もコンテンツと一緒に移動するはずです。
3. **Hide** を押し、次に **Show in main** を押します。値は残っているはずです。

`Editor` は Host の中に 1 つあるだけです。Slot は現れる場所を示すもので、中は空のままです。見出しやプレースホルダーは Slot の隣に置いてください。

## 知っておくとよいこと {#good-to-know}

- **最初のスロット。** `defaultSlot: 'main'` を指定すると、最初からコンテンツが表示されます。指定しない場合は、`setSlotKey` を呼ぶまで隠れています。
- **Host の寿命。** 値は、Host がマウントされている間だけ残ります。
- **Slot は後からでもよい。** Slot がマウントされる前にスロットを選べます。Slot がマウントされた時点でコンテンツが現れます。
- **ポータルごとに 1 つの ID。** ポータルにはそれぞれ別の `id` を付けてください。
- **計測やオートフォーカス。** コンテンツが最初のレンダリングでどちらかを行う場合は、Host に [`mountWhen="connected"`](./lifecycle-safety#mount-after-connecting) を付けます。

次は[ミニプレーヤー](./video-player)を作るか、[ルーティング](./routing)につなぐか、[API](../api) を調べてみてください。
