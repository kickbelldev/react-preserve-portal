---
title: API 參考
description: createPortal、Host、Slot、usePortal、useSlotKey、setSlotKey 和 dispose 的型別、預設值與行為。
---

# API 參考

如果你是第一次來，請從[快速開始](./guide/quick-start)看起。

## `createPortal({ id, slots, defaultSlot })` {#createportal-id-slots}

```tsx
import { createPortal } from '@charley-kim/react-preserve-portal'

export const Player = createPortal({ id: 'player', slots: ['main', 'mini'] })
// Returns { id, slots, Host, Slot, usePortal, useSlotKey, setSlotKey, dispose }
// Player.Slot's slotKey: 'main' | 'mini'
```

| 選項          | 型別                | 含義                                                                        |
| ------------- | ------------------- | --------------------------------------------------------------------------- |
| `id`          | `string`            | 在同一個已載入的函式庫實例中共用狀態的鍵。每個獨立的 Portal 使用不同的 ID。 |
| `slots`       | `readonly string[]` | 允許使用的插槽鍵。TypeScript 5+ 會自動推斷字面值型別。                      |
| `defaultSlot` | 已宣告的插槽鍵 / 無 | 開始時選中的插槽。不設定時，內容一開始是隱藏的。                            |

在元件外呼叫一次。在渲染期間呼叫會建立新的元件型別，並重新掛載內容。TypeScript 會檢查插槽名稱；純 JavaScript 的值不會被檢查。

### 從某個插槽開始 {#default-slot}

不呼叫 `setSlotKey`，從一開始就顯示內容。

```tsx
const Player = createPortal({
  id: 'player',
  slots: ['main', 'mini'],
  defaultSlot: 'main',
})
```

- 它只在 Portal 的狀態首次建立時套用一次。再次掛載 Host 時，會保持目前插槽。
- 如果在掛載前呼叫了 `setSlotKey`，則使用那個插槽。
- 伺服器也從同一個插槽開始，因此 hydration 結果一致。
- 使用 `animate` 時，這次首次出現不會淡入。
- 如果多個 `createPortal` 呼叫共用一個 ID，請給它們相同的 `defaultSlot`。

## `Host`

```tsx
<Player.Host>
  <VideoPlayer />
</Player.Host>
```

| 屬性        | 型別 / 預設值                                | 含義                                                                             |
| ----------- | -------------------------------------------- | -------------------------------------------------------------------------------- |
| `children`  | `ReactNode`                                  | 要保留的內容。                                                                   |
| `as`        | HTML 標籤 / `'div'`                          | 容器標籤。掛載期間不要更改。要更改它，請給 Host 一個新的 `key`，內容會隨之重設。 |
| `className` | `string`                                     | 包裹內容的容器的類名。                                                           |
| `style`     | `CSSProperties`                              | 該容器的行內樣式。                                                               |
| `mountWhen` | `'immediate' \| 'connected'` / `'immediate'` | 立即掛載內容，或等到首次連接到文件時再掛載。                                     |
| `animate`   | `boolean \| { duration, easing }` / `false`  | 插槽變化時，從舊位置到新位置播放動畫。請看[下文](#animate)。                     |

當內容在首次渲染時測量自身或使用 `autoFocus` 時，`mountWhen="connected"` 會有幫助。[詳細說明](./guide/lifecycle-safety#mount-after-connecting)。

Host 不接受其他 HTML 屬性或 ref。請把事件和 ARIA 屬性放在你的內容或 Slot 上。在伺服器上，Host 什麼都不渲染。

### 填滿插槽 {#fill-slot}

Host 的容器位於 Slot 和你的內容之間。使用 `height: 100%` 的內容，需要這個容器也有高度：

```tsx
<Player.Host style={{ height: '100%' }}>
  <video src="/video.mp4" style={{ width: '100%', height: '100%' }} />
</Player.Host>
<Player.Slot slotKey="main" style={{ height: 360 }} />
```

`style` 的用法與任何 React 元素相同。更改它不會重新掛載內容。

使用 `animate` 時，不要在這裡設定 `transform`、`opacity` 或 `clip-path`，因為動畫會用到它們。請改為設定在你的內容上。

### 移動動畫 {#animate}

為 Slot 之間的移動加入動畫，並在隱藏時淡出內容。設為 `true` 時使用 450 ms 和 `cubic-bezier(.2,.9,.3,1.08)`。各種情況下的表現請看[動畫](./guide/animation)。

```tsx
<Player.Host animate={{ duration: 300, easing: 'ease-out' }}>…</Player.Host>
```

## `Slot`

```tsx
<Player.Slot
  slotKey="main"
  as="section"
  className="player-area"
  aria-label="Player"
/>
```

| 屬性      | 型別 / 預設值               | 含義                                         |
| --------- | --------------------------- | -------------------------------------------- |
| `slotKey` | 已宣告的插槽鍵              | 標識這個目標位置。                           |
| `as`      | HTML 標籤 / `'div'`         | 目標位置的標籤。請使用可以包含子元素的元素。 |
| `ref`     | 對應標籤的 `Ref`            | 接收目標元素，例如用於測量。                 |
| HTML 屬性 | 對應標籤的 `HTMLAttributes` | `className`、`id`、事件、ARIA、data 屬性等。 |

Slot 必須保持為空。`children` 和 `dangerouslySetInnerHTML` 是型別錯誤，並會在執行時擲出例外。請把預留內容放在它旁邊。React 之外的程式碼也不能更改 Slot 的 `textContent` 或 `innerHTML`。

要使用不是由 React 渲染的元素，請[自己註冊它](#register-an-external-dom-destination)。

**當兩個 Slot 使用同一個鍵時**，最後註冊的優先。它卸載後，內容會回到前一個，因此退場動畫期間 Slot 重疊也不會遺失內容。

**開發警告。** 開發版組建會對以下情況各警告一次：

- 一個 ID 有多個 Host；它們各自渲染內容，但共用一個選中的插槽
- 使用了未宣告的插槽鍵
- 用不同的 `slots` 建立同一個 ID
- Host 的 `as` 在掛載後改變

## `usePortal()`

```tsx
const { slotKey, setSlotKey, targets, registerTarget } = Player.usePortal()
```

| 成員                           | 型別                                | 行為                                               |
| ------------------------------ | ----------------------------------- | -------------------------------------------------- |
| `slotKey`                      | 插槽鍵或 `null`                     | 目前選擇；初始為 `defaultSlot` 或 `null`。         |
| `setSlotKey(key)`              | `(key: SlotKey \| null) => void`    | 選擇目標位置，或用 `null` 隱藏。                   |
| `targets`                      | `ReadonlyMap<SlotKey, HTMLElement>` | 已註冊目標位置的快照。請勿修改。                   |
| `registerTarget(key, element)` | 回傳 `() => void`                   | 手動註冊目標位置，並回傳只清除自身註冊的清理函式。 |

**內容在頁面上嗎？** `slotKey` 只說明選中了什麼。Slot 可能不存在，也可能是隱藏的。用 `slotKey !== null && targets.has(slotKey)` 檢查選中的 Slot 是否已掛載。

**Effect 依賴項。** 這些函式永遠不變，回傳的物件只在狀態變化時改變。兩者都可以用作依賴項。

**重新渲染。** 這個 Hook 會在該 Portal 發生任何變化時更新，包括 Slot 註冊。如果只關心選擇，請使用 [`useSlotKey()`](#use-slot-key)。

### 註冊外部 DOM 目標位置 {#register-an-external-dom-destination}

當目標位置是一個不由 React 渲染的元素時使用。其他情況請使用 `Slot`。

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

請從 Effect 回傳清理函式。它只移除自己的註冊。

元素必須與 Host 在同一個文件中，並且不在 Portal 自己的容器裡。否則，移動會在任何改變發生之前擲出錯誤。

## `useSlotKey()` {#use-slot-key}

```tsx
const slotKey = Player.useSlotKey() // 'main' | 'mini' | null
```

回傳選中的插槽，並且只在它改變時重新渲染。

如果元件只需要知道選中了哪個插槽，請用它代替 `usePortal()`。對每行都掛載一個 Slot 的清單來說，這一點很重要，因為 `usePortal()` 會為每個 Slot 重新渲染一次。如果還要移動內容，請與 [`setSlotKey`](#set-slot-key) 結合使用。

## `setSlotKey(key)` {#set-slot-key}

從任何地方移動內容，例如路由器回呼或鍵盤快捷鍵。

```tsx
window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') Player.setSlotKey('mini')
})
```

- 可以在 Host 或 Slot 掛載之前呼叫。
- 請在事件或 Effect 中呼叫，不要在渲染期間呼叫。
- 不要在伺服器上呼叫，因為各個請求共用同一份狀態。
- `dispose()` 之後它仍然有效，而從 `usePortal()` 獲得的函式則不行。

## `dispose(): boolean`

在動態建立 Portal 的應用程式中，釋放不再使用的 ID 的狀態。移動、隱藏和切換路由都不需要它。

狀態已清除時回傳 `true`，仍有東西在使用時回傳 `false`。規則請看[釋放 ID](./guide/lifecycle-safety#dispose)。

## 公開型別 {#public-types}

請用 `import type` 從套件的根路徑匯入 `CreatePortalOptions`、`HostProps`、`PortalAnimation`、`SlotProps`、`UsePortalReturn` 和 `TypedPortal`。內部的 store 和元件路徑不屬於公開 API。
