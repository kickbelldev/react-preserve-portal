---
title: API リファレンス
description: createPortal、Host、Slot、usePortal、useSlotKey、setSlotKey、dispose の型、既定値、動作です。
---

# API リファレンス

すべてのオプションとその動作をまとめたページです。初めての方は[クイックスタート](./guide/quick-start)から始めてください。

## `createPortal({ id, slots, defaultSlot })` {#createportal-id-slots}

```tsx
import { createPortal } from '@charley-kim/react-preserve-portal'

export const Player = createPortal({ id: 'player', slots: ['main', 'mini'] })
// Returns { id, slots, Host, Slot, usePortal, useSlotKey, setSlotKey, dispose }
// Player.Slot's slotKey: 'main' | 'mini'
```

| オプション    | 型                          | 意味                                                                                                    |
| ------------- | --------------------------- | ------------------------------------------------------------------------------------------------------- |
| `id`          | `string`                    | 読み込まれた 1 つのライブラリの中で状態を共有するためのキー。独立したポータルごとに別の ID を使います。 |
| `slots`       | `readonly string[]`         | 使えるスロットキー。TypeScript 5 以降ではリテラル型が自動で推論されます。                               |
| `defaultSlot` | 宣言したスロットキー / なし | 最初に選ばれるスロット。指定しないと、コンテンツは隠れた状態で始まります。0.6.0 から。                  |

コンポーネントの外で一度だけ呼びます。レンダリング中に呼ぶと、新しいコンポーネントの型が作られ、コンテンツが再マウントされます。スロット名は TypeScript が検査します。素の JavaScript の値は検査されません。

### 最初のスロットを決める {#default-slot}

`setSlotKey` を呼ばずに、最初からコンテンツを表示します。0.6.0 から。

```tsx
const Player = createPortal({
  id: 'player',
  slots: ['main', 'mini'],
  defaultSlot: 'main',
})
```

- ポータルの状態が最初に作られるときに一度だけ適用されます。Host をもう一度マウントしても、現在のスロットのままです。
- マウント前に `setSlotKey` を呼んだ場合は、そのスロットが使われます。
- サーバーも同じスロットから始まるので、ハイドレーションが一致します。
- `animate` を使っていても、この最初の表示はフェードインしません。
- 複数の `createPortal` の呼び出しが同じ ID を使う場合は、同じ `defaultSlot` を渡してください。

## `Host`

```tsx
<Player.Host>
  <VideoPlayer />
</Player.Host>
```

| プロパティ  | 型 / 既定値                                  | 意味                                                                                                                        |
| ----------- | -------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `children`  | `ReactNode`                                  | 保持するコンテンツ。`children` か `node` のどちらかを渡します。                                                             |
| `node`      | `ReactNode`                                  | 互換性のために残しているコンテンツのプロパティ。非推奨です。[代わりの方法](./migration#from-0-6-1-to-0-6-2)をご覧ください。 |
| `as`        | HTML タグ / `'div'`                          | コンテナーのタグ。作成時に決まります。マウント中は変えないでください。                                                      |
| `className` | `string`                                     | コンテンツを包むコンテナーのクラス。0.6.0 から。                                                                            |
| `style`     | `CSSProperties`                              | そのコンテナーのインラインスタイル。0.6.0 から。                                                                            |
| `mountWhen` | `'immediate' \| 'connected'` / `'immediate'` | すぐにマウントするか、ドキュメントに最初に接続されるまで待つか。                                                            |
| `animate`   | `boolean \| { duration, easing }` / `false`  | スロットが変わったとき、古い位置から新しい位置までアニメーションします。[下の説明](#animate)をご覧ください。                |

`mountWhen="connected"` は、コンテンツが最初のレンダリングで自分のサイズを測る場合や `autoFocus` を使う場合に役立ちます。[詳しい説明](./guide/lifecycle-safety#mount-after-connecting)。

Host は、ほかの HTML 属性や ref を受け付けません。イベントや ARIA 属性は、コンテンツか Slot に付けてください。サーバーでは、Host は何も出力しません。

### スロットいっぱいに広げる {#fill-slot}

Slot とコンテンツの間には Host のコンテナーがあります。`height: 100%` のコンテンツには、そのコンテナーにも高さが必要です。

```tsx
<Player.Host style={{ height: '100%' }}>
  <video src="/video.mp4" style={{ width: '100%', height: '100%' }} />
</Player.Host>
<Player.Slot slotKey="main" style={{ height: 360 }} />
```

`style` は、ほかの React 要素と同じように働きます。変えてもコンテンツは再マウントされません。

`animate` を使う場合、ここに `transform`、`opacity`、`clip-path` を指定しないでください。アニメーションがそれらを使うためです。代わりにコンテンツに指定してください。

### 移動アニメーション {#animate}

Host は、コンテンツを古い Slot から新しい Slot まで滑らせ、拡大縮小します。どんなコンテンツでも使え、ほかのライブラリは必要ありません。0.5.0 から。

```tsx
<Player.Host animate>
  <VideoPlayer />
</Player.Host>

// Duration and easing are configurable.
<Player.Host animate={{ duration: 300, easing: 'ease-out' }}>…</Player.Host>
```

| 状況                                     | 見え方                                                                                |
| ---------------------------------------- | ------------------------------------------------------------------------------------- |
| 別の Slot へ移動する                     | 450 ミリ秒かけて移動し、わずかに行き過ぎてから戻ります。`cubic-bezier(.2,.9,.3,1.08)` |
| 隠す、または再び表示する                 | 半分の時間でフェードします。隠すときのフェードは 0.6.0 から。                         |
| 終わる前にもう一度移動する               | コンテンツが今ある位置から続けます                                                    |
| サイズの違う Slot                        | 幅に合わせて均等に拡大縮小するので、文字や動画はゆがみません                          |
| ユーザーが視差効果を減らす設定にしている | アニメーションなし                                                                    |
| 隠れた親の中から移動する                 | アニメーションなし                                                                    |

**フェードアウトの間**、コンテンツはページに残りますが、クリックもキーボード操作も受け付けず、中にあったフォーカスは外れます。`slotKey` はすぐに `null` になるので、`null` を見て動画を止めるコードは遅れません。選択中の Slot 自体がアンマウントされた場合、コンテンツはすぐに取り除かれます。

**幅に応じて高さが変わるコンテンツ**では、増えた高さが移動しながら現れます (0.6.0 から)。減った高さは、移動の始まりで消えます。

**移動している間、コンテンツはページのほかの要素より手前に描画されます。** ドキュメントの後ろにある要素が、途中でコンテンツを隠すことはありません。重なりの順序を自分で決めるには、Host の `style` に `zIndex` を指定します。新しい Slot が、`overflow: hidden` の要素や、独自の重ね合わせコンテキストを作る要素 (`position: fixed` や `z-index` など) の中にある場合、コンテンツはその要素の中にとどまります。その境界を越える必要がある場合は [View Transition](./guide/web-platform) を使ってください。

**パフォーマンス。** 計測するのは移動の前と後に 1 回ずつで、毎フレームではありません。アニメーションが変えるのは `transform`、`opacity`、`clip-path` だけなので、再生中にレイアウトは発生しません。`animate` がなければ、何も計測しません。

## `Slot`

```tsx
<Player.Slot
  slotKey="main"
  as="section"
  className="player-area"
  aria-label="Player"
/>
```

| プロパティ | 型 / 既定値                 | 意味                                               |
| ---------- | --------------------------- | -------------------------------------------------- |
| `slotKey`  | 宣言したスロットキー        | この移動先を識別します。                           |
| `as`       | HTML タグ / `'div'`         | 移動先のタグ。子を持てる要素を使ってください。     |
| `ref`      | タグに合った `Ref`          | 計測などのために、移動先の要素を受け取ります。     |
| HTML 属性  | タグごとの `HTMLAttributes` | `className`、`id`、イベント、ARIA、data 属性など。 |

Slot は空にしておく必要があります。`children` と `dangerouslySetInnerHTML` は型エラーになり、実行時には例外を投げます。プレースホルダーは隣に置いてください。

React がレンダリングしていない要素を使うには、[自分で登録](#register-an-external-dom-destination)します。

**2 つの Slot が同じキーを使う場合**、最後に登録されたものが優先されます。それがアンマウントされると、コンテンツは 1 つ前の Slot に戻ります。そのため、退場アニメーションの間に Slot が重なっても、コンテンツは消えません。

**開発時の警告。** 開発ビルドでは、次の場合に一度だけ警告します。

- 1 つの ID に複数の Host がある
- 宣言していないスロットキーを使っている
- 1 つの ID を異なる `slots` で作っている
- マウント後に Host の `as` が変わった

## `usePortal()`

```tsx
const { slotKey, setSlotKey, targets, registerTarget } = Player.usePortal()
```

| メンバー                       | 型                                  | 動作                                                                                                                                                         |
| ------------------------------ | ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `slotKey`                      | スロットキーまたは `null`           | 現在の選択。最初は `defaultSlot` または `null`。                                                                                                             |
| `setSlotKey(key)`              | `(key: SlotKey \| null) => void`    | 移動先を選びます。`null` なら隠します。                                                                                                                      |
| `returnPath`                   | `string \| null`                    | ルーター用の任意のメモ。最初は `null`。非推奨です。[代わりの方法](./migration#from-0-6-1-to-0-6-2)をご覧ください。                                           |
| `setReturnPath(path)`          | `(string \| null) => void`          | URL を変えずにメモを設定します。非推奨です。[代わりの方法](./migration#from-0-6-1-to-0-6-2)をご覧ください。                                                  |
| `targets`                      | `ReadonlyMap<SlotKey, HTMLElement>` | 登録された移動先のスナップショット。変更しないでください。                                                                                                   |
| `registerTarget(key, element)` | `() => void` を返す                 | 移動先を手動で登録し、自分の登録だけを消すクリーンアップを返します。                                                                                         |
| `unregisterTarget(key)`        | `(key: SlotKey) => void`            | そのキーの登録をすべて取り除きます。非推奨です。[代わりの方法](./migration#from-0-6-1-to-0-6-2)をご覧ください。                                              |
| `reset()`                      | `() => void`                        | コンテンツを隠し、`returnPath` を消します。移動先とコンテンツ内の状態は残します。非推奨です。[代わりの方法](./migration#from-0-6-1-to-0-6-2)をご覧ください。 |

**コンテンツはページ上にありますか。** `slotKey` が示すのは、何が選ばれているかだけです。Slot がなかったり、隠れていたりすることもあります。選択中の Slot がマウントされているかは `slotKey !== null && targets.has(slotKey)` で確かめます。

**Effect の依存配列。** 関数は決して変わらず、返されるオブジェクトは状態が変わったときだけ変わります。どちらも依存配列に使えます。

**再レンダリング。** このフックは、Slot の登録も含めて、このポータルのあらゆる変化で更新されます。選択だけを追うには [`useSlotKey()`](#use-slot-key) を使ってください。

### 外部の DOM の移動先を登録する {#register-an-external-dom-destination}

移動先が React のレンダリングしていない要素である場合に使います。それ以外では `Slot` を使ってください。

```tsx
import { useEffect } from 'react'

function ExternalTarget({ element }: { element: HTMLElement | null }) {
  const { registerTarget } = Player.usePortal()
  useEffect(() => {
    if (!element) return
    return registerTarget('mini', element)
  }, [element, registerTarget])
  return null
}
```

Effect からクリーンアップ関数を返してください。これは自分の登録だけを取り除きます。

要素は Host と同じドキュメントにあり、ポータル自身のコンテナーの外になければなりません。そうでない場合、何も変わらないうちにエラーを投げます。

## `useSlotKey()` {#use-slot-key}

```tsx
const slotKey = Player.useSlotKey() // 'main' | 'mini' | null
```

選択中のスロットを返し、それが変わったときだけ再レンダリングします。0.6.0 から。

どのスロットが選ばれているかだけを知りたいコンポーネントでは、`usePortal()` の代わりに使ってください。行ごとに Slot をマウントするリストでは特に重要です。`usePortal()` は Slot が 1 つ増えるたびに再レンダリングするためです。コンテンツも移したい場合は [`setSlotKey`](#set-slot-key) と組み合わせます。

## `setSlotKey(key)` {#set-slot-key}

ルーターのコールバックやキーボードショートカットなど、どこからでもコンテンツを移せます。0.6.0 から。

```tsx
window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') Player.setSlotKey('mini')
})
```

- Host や Slot がマウントされる前でも呼べます。
- イベントや Effect から呼んでください。レンダリング中には呼ばないでください。
- サーバーでは呼ばないでください。リクエスト同士が同じ状態を共有します。
- `dispose()` の後も使えます。`usePortal()` から取った関数は使えません。

## `dispose(): boolean`

ポータルを動的に作るアプリで、使わなくなった ID の状態を解放します。移動、隠す操作、ルートの変更には必要ありません。

```tsx
// After all React owners of this ID have unmounted:
root.unmount()
cleanupManualTarget()
const released = Player.dispose()
```

状態がなくなったら `true` を、まだ使っているものがあれば `false` を返します。ルールは [ID を解放する](./guide/lifecycle-safety#dispose)をご覧ください。

## 公開している型 {#public-types}

`CreatePortalOptions`、`HostProps`、`PortalAnimation`、`SlotProps`、`UsePortalReturn`、`TypedPortal` を、パッケージのルートから `import type` で読み込んでください。内部のストアやコンポーネントのパスは公開 API ではありません。
