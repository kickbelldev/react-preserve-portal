---
title: 遷移到 1.0
description: 了解如何替換 0.7.0 中移除的 API，以及從更早版本遷移的說明。
---

# 遷移到 1.0

你可以直接升級到最新版本。請從上往下讀，直到你目前使用的版本；每一節只列出需要修改的內容。

## 從 0.7.x 到 1.0.0 {#from-0-7-x-to-1-0-0}

無需修改。API 與 0.7.0 相同。

## 從 0.6.x 到 0.7.0 {#from-0-6-x-to-0-7-0}

0.6.2 中標記為棄用的五個 API 已經移除。其餘部分照常運作，對 React 和 TypeScript 的版本要求不變。

| 已移除                        | 替代方法                                                                      |
| ----------------------------- | ----------------------------------------------------------------------------- |
| `returnPath`, `setReturnPath` | 你自己的狀態，參見[路由指南](./guide/routing)中的範例                         |
| `unregisterTarget(key)`       | [`registerTarget`](./api#register-an-external-dom-destination) 回傳的清理函式 |
| `<Player.Host node={…} />`    | `<Player.Host>…</Player.Host>`                                                |
| `reset()`                     | `setSlotKey(null)`                                                            |

TypeScript 會對所有殘留的用法報錯。如果只用 JavaScript，`<Player.Host node={…} />` 不會報錯，但什麼也不顯示，所以請在程式碼中搜尋 `node=`。

## 從 0.5.x 到 0.6.0 {#from-0-5-x-to-0-6-0}

**使用 `animate` 時，隱藏現在會淡出。** 過去 `setSlotKey(null)` 會立即移除內容。現在，內容會保持連接直到淡出結束，時長為所配置時長的一半。`slotKey` 仍會立即變為 `null`。如果你的程式碼或測試期望元素馬上離開文件，請等待淡出結束，或不使用 `animate`。沒有 `animate` 時，隱藏的行為不變。

在沒有 `moveBefore` 的瀏覽器中，獲得焦點的元素可能會再收到一次 `focus` 事件。

## 從 0.4.x 到 0.5.0 {#from-0-4-x-to-0-5-0}

**移除重疊 Slot 時的行為有變化。** 當多個目標位置使用同一個鍵時，最新的註冊優先。現在先移除它時，會恢復到剩餘註冊中最近的一個。如果想改為隱藏內容，請明確呼叫 `setSlotKey(null)`。

## 從 0.3.x 到 0.4.0 {#from-0-3-x-to-0-4-0}

- 讓 Slot 保持為空。把 `children` 和 HTML 預留內容移到旁邊；`children` 和 `dangerouslySetInnerHTML` 現在無法通過型別檢查，並會在執行時擲出例外。
- 把 `targets` 當作 `ReadonlyMap`；請使用註冊函式，而不是修改快照。
- 目標位置要在 Host 的文件中，並且在它自己的容器之外。跨文件和循環的移動會在改動之前被拒絕。

## 從 0.2.x 升級 {#from-0-2-x}

- 使用 TypeScript 時，需要 **5 或更高版本**。
- 如果你用 `reset()` 來移除手動註冊，請改為呼叫 `registerTarget()` 回傳的清理函式。
- Host 在伺服器渲染期間不輸出內容，而是在 hydration 之後掛載。請看 [SSR 指南](./guide/ssr)。

完整歷史請看 [CHANGELOG](https://github.com/kickbelldev/react-preserve-portal/blob/main/packages/react-preserve-portal/CHANGELOG.md)。
