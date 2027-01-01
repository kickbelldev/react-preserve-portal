---
title: 疑難排解
description: 解決內容不顯示、狀態重置、焦點遺失和 iframe 重新載入的問題。
---

# 疑難排解

## 什麼都沒有顯示 {#nothing-appears}

請按順序檢查：

1. **選中插槽了嗎？** 沒有 [`defaultSlot`](../api#default-slot) 時，內容會一直隱藏，直到你呼叫 `setSlotKey('main')`。
2. **對應鍵的 Slot 掛載了嗎？** 你可以在 Slot 存在之前選擇插槽，但只有 Slot 出現之後內容才會顯示。
3. **Slot 可見嗎？** 檢查 Slot 及其父元素是否有 `display: none` 或尺寸為零。

下面的程式碼可以告訴你是哪一種：

```tsx
const { slotKey, targets } = Player.usePortal()
const target = slotKey === null ? undefined : targets.get(slotKey)
// slotKey is null: nothing is selected.
// target is undefined: no Slot is registered for that key.
// target.isConnected is false: the Slot is not on the page.
```

不要在開發者工具中拖曳 Portal 容器。本函式庫不會察覺，它的狀態就會與頁面不一致。

## 移動內容時狀態被重置 {#state-resets-when-the-content-moves}

有什麼東西在重新掛載內容。常見原因：

- 在元件內呼叫了 `createPortal()`。請移到外面。
- Host 是有條件渲染的，或它的 `key` 會改變。
- 內容自身的元件型別或 `key` 會改變。
- 路由器替換了包含 Host 的版面配置。

開發時，Strict Mode 會多執行一次 Effect。這不是重新掛載。要確認的話，可以看非受控的 input 是否保留了文字。

## iframe 重新載入或焦點遺失 {#an-iframe-reloads-or-focus-is-lost}

只有同時滿足以下條件，iframe 才會保留其中的頁面：

- 瀏覽器支援 `moveBefore`（Safari 不支援）
- 移動的那一刻，兩個 Slot 都在頁面上
- 中間沒有隱藏過內容

因此請讓兩個 Slot 都保持掛載，不要先移除舊的。從 0.6.0 起，焦點[在 Safari 中也會恢復](./preservation#without-movebefore)，但 iframe 在 Safari 中仍會重新載入。

## 隱藏後影片或計時器仍在執行 {#a-video-or-timer-keeps-running-while-hidden}

隱藏不會卸載內容。當 `slotKey` 變為 `null` 時，請自己停止這些工作。[影片指南](./video-player)中有完整範例。

插槽被選中時，它的 Slot 也可能不可見，所以 `slotKey !== null` 並不表示使用者能看到內容。

## 隱藏之後再次顯示內容 {#showing-content-again-after-reset}

呼叫 `setSlotKey('main')`。`setSlotKey(null)` 之後，Slot 仍保持註冊。

`setSlotKey(null)` 不會清除內容內部的狀態。如需清除，請給內容加入重置操作，或更改它的 `key`。

## 內容出現在錯誤的 Slot 中 {#content-appears-in-the-wrong-slot}

檢查是否有兩個已掛載的 Slot 使用了相同的 Portal ID 和插槽鍵。最後註冊的那個優先。它卸載後，內容會回到前一個。對於未宣告的插槽鍵，以及一個 ID 有多個 Host 的情況，開發版組建會輸出警告。

如果你自己註冊元素，請使用 [`registerTarget` 回傳的清理函式](../api#register-an-external-dom-destination)，不要直接更改 `targets` Map。

## 播放控制項與影片狀態不一致 {#playback-controls-disagree-with-the-video}

- 請從影片的 `play`、`pause` 和 `ended` 事件取得狀態，不要在點擊時翻轉布林值。
- 處理 `play()` 回傳的 Promise。自動播放規則、更換來源或網路錯誤都可能使它被拒絕。
- 關閉播放器之前先暫停。瀏覽器可能會自行暫停隱藏的影片。
- 來源改變之後，忽略舊的 `play()` 呼叫的結果。

[影片指南](./video-player)使用瀏覽器自帶的控制項，避開了其中大部分問題。

## 使用 NodeNext 時的 CommonJS 型別錯誤 {#commonjs-type-errors-with-nodenext}

請升級到 0.4.1 或更高版本。0.4.0 為 `require` 提供的宣告格式有誤。請看[遷移說明](../migration)。

## 回報 bug {#report-a-bug}

在 [GitHub 上提交 issue](https://github.com/kickbelldev/react-preserve-portal/issues)，並附上：

- 本函式庫、React 和瀏覽器的版本
- 能重現問題的程式碼
- 移動前後分別掛載了哪些 Host 和 Slot

請不要包含私人資料和憑證。
