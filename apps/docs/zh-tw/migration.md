---
title: 遷移到 0.7
description: 了解如何替換 0.7.0 中移除的 API，以及從更早版本遷移的說明。
---

# 遷移到 0.7

## 從 0.6.x 到 0.7.0 {#from-0-6-x-to-0-7-0}

0.6.2 中標記為棄用的五個 API 已經移除。其餘部分照常運作，對 React 和 TypeScript 的版本要求不變。

| 已移除                        | 替代方法                                                                      |
| ----------------------------- | ----------------------------------------------------------------------------- |
| `returnPath`, `setReturnPath` | 你自己的狀態，參見[路由指南](./guide/routing)中的範例                         |
| `unregisterTarget(key)`       | [`registerTarget`](./api#register-an-external-dom-destination) 回傳的清理函式 |
| `<Player.Host node={…} />`    | `<Player.Host>…</Player.Host>`                                                |
| `reset()`                     | `setSlotKey(null)`                                                            |

TypeScript 會對所有殘留的用法報錯。如果只用 JavaScript，`<Player.Host node={…} />` 不會報錯，但什麼也不顯示，所以請在程式碼中搜尋 `node=`。

下面各節描述的是各版本發布時的情況。遇到這五個 API 時，請以上表為準。

## 從 0.6.1 到 0.6.2 {#from-0-6-1-to-0-6-2}

行為沒有變化。0.7.0 中移除的五個 API 在此版本被標記為棄用，編輯器會用刪除線標出它們。請看[替代方法](#from-0-6-x-to-0-7-0)。

## 從 0.5.x 到 0.6.0 {#from-0-5-x-to-0-6-0}

現有的呼叫都能繼續運作，環境要求也沒有變化。如果你使用 `Host animate`，請查看下面關於隱藏的變化。

- [`defaultSlot`](./api#default-slot) 可以取代在掛載後呼叫 `setSlotKey('main')` 的 Effect。如果初始插槽取決於 props 或 URL，請保留該 Effect。
- [`Host className` 和 `style`](./api#fill-slot) 用來設定包裹內容的容器的樣式，例如填滿 Slot 的高度。
- [`Player.setSlotKey()`](./api#set-slot-key) 可以在 React 元件之外移動內容。[`Player.useSlotKey()`](./api#use-slot-key) 讀取目前選擇，而不會因其他變化重新渲染。
- 如果瀏覽器遺失了焦點、捲動位置或編輯器選取範圍，它們會[在移動後恢復](./guide/preservation#without-movebefore)。在沒有 `moveBefore` 的瀏覽器中，獲得焦點的元素可能會再收到一次 `focus` 事件。

**使用 `animate` 時，隱藏現在會淡出。** 過去 `setSlotKey(null)` 和 `reset()` 會立即移除內容。現在，內容會保持連接直到淡出結束，時長為所配置時長的一半。`slotKey` 仍會立即變為 `null`。如果你的程式碼或測試期望元素馬上離開文件，請等待淡出結束，或不使用 `animate`。沒有 `animate` 時，隱藏的行為不變。

## 從 0.4.x 到 0.5.0 {#from-0-4-x-to-0-5-0}

現有的工廠函式、`Host node`、`mountWhen`、Hook 函式和 `dispose()` 仍受支援。環境要求依然是 React/React DOM 18 或更高版本，以及 TypeScript 5 或更高版本。

- `Host animate` 是選用的移動動畫。預設關閉；用 `true` 或 `{ duration, easing }` 開啟。它會遵循減少動態效果的設定。
- `Slot ref` 提供目標位置的 DOM 元素。請使用與 `as` 標籤相符的 ref 型別。React 18 和 19 都受支援。
- `usePortal()` 回傳的物件現在會保持不變，直到 Portal 的快照發生變化。

**移除重疊 Slot 時的行為有變化。** 當多個目標位置使用同一個鍵時，最新的註冊優先。現在先移除它時，會恢復到剩餘註冊中最近的一個。如果想改為隱藏內容，請明確呼叫 `setSlotKey(null)` 或 `reset()`。`unregisterTarget(key)` 仍會清除該鍵的所有註冊。

如果 `moveBefore` 在已連接的移動中失敗，本函式庫會改用 `appendChild`。DOM 節點和 React 狀態會保留，但不保證焦點、iframe 和媒體狀態。新選項和預設值請看 [API 參考](./api)。

## 從 0.3.x 到 0.4.0 {#from-0-3-x-to-0-4-0}

現有的工廠函式呼叫、`node` 屬性和 Hook 函式仍受支援。這個 1.0 之前的次要版本收緊了幾種不安全的用法：

- 讓 Slot 保持為空。把 `children` 和 HTML 預留內容移到旁邊；`children` 和 `dangerouslySetInnerHTML` 現在無法通過型別檢查，並會在執行時擲出例外。
- 把 `targets` 當作 `ReadonlyMap`；請使用註冊函式，而不是修改快照。
- 目標位置要在 Host 的文件中，並且在它自己的容器之外。跨文件和循環的移動會在改動之前被拒絕。

預設仍然是立即掛載。當首次測量或自動聚焦需要先連接時，請選擇 `mountWhen="connected"`。現在，外層 Suspense/Activity 隱藏時 Host 容器會保留下來，包括 React 18 中的最終清理。明確隱藏、reset 以及移除 Slot 時，內容仍會脫離頁面。

在所有 React 所有者和手動註冊都消失之後，`Player.dispose()` 可以釋放不再使用的 ID。只要還有所有者存在（包括隱藏的），它就會拒絕釋放。成功釋放之後，再呼叫保留下來的函式會擲出例外；重新掛載會使用新的 store。請看[生命週期指南](./guide/lifecycle-safety)和 [API 參考](./api)。

## 從 0.2.x 升級 {#from-0-2-x}

現有的工廠函式、插槽鍵、`node` 和 Hook 方法仍然可用。請查看以下行為和型別要求。

### JSX children

```tsx
// The 0.2.x syntax remains supported.
<Player.Host node={<VideoPlayer />} />

// In 0.3.0, you can also use ordinary JSX children.
<Player.Host><VideoPlayer /></Player.Host>
```

不要同時提供 `node` 和 `children`。插槽名稱的字面值型別無需 `as const` 即可推斷，發布的型別宣告檔需要 **TypeScript 5 或更高版本**。

### `reset()` 會保留目標位置 {#reset-keeps-destinations}

以前，`reset()` 還會清除目標位置的註冊。0.3.0 版本**隱藏內容並清除 `returnPath`**，已掛載的目標位置則保持註冊。你可以立即再次選擇插槽。

如果你用 `reset()` 來移除手動註冊，請改為呼叫 `registerTarget()` 回傳的清理函式。

### 註冊清理與 SSR {#registration-cleanup-and-ssr}

`registerTarget()` 現在回傳清理函式。現有程式碼可以忽略回傳值，但從 Effect 中回傳它，可以避免過期的清理影響更新的註冊。

Host 在伺服器渲染期間不輸出內容，而是在 hydration 之後掛載。請看 [SSR 指南](./guide/ssr)。React context 和事件仍跟隨 Host 的 React 樹。

### 移動與訂閱 {#moves-and-subscriptions}

已連接的移動在支援的瀏覽器中使用 `moveBefore`，否則改用 `appendChild`。store 訂閱按 Portal ID 隔離，減少來自無關 Portal 的通知。

完整歷史請看 [CHANGELOG](https://github.com/kickbelldev/react-preserve-portal/blob/main/packages/react-preserve-portal/CHANGELOG.md)。
