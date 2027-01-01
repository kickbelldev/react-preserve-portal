---
title: 瀏覽器 API 與替代方案
description: 不需要移動正在執行的元件時，可以使用 CSS、React Portal、彈出層、dialog 或 Activity。
---

# 瀏覽器 API 與替代方案

本函式庫只解決一個問題：把正在執行的元件移到另一個父節點下。如果你只需要改變外觀或顯示位置，瀏覽器或 React 可能已經提供了所需的功能。

## 按任務選擇 {#choose-by-task}

| 任務                               | 優先考慮                                                                                                   |
| ---------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| 在響應式版面配置中改變位置或順序   | CSS Grid / Flex；先確認是否真的需要移動 DOM                                                                |
| 在其他元素上方顯示選單或彈出層     | 原生 [Popover API](https://developer.mozilla.org/en-US/docs/Web/API/Popover_API) 和 CSS 定位               |
| 開啟帶焦點管理的對話方塊           | [`<dialog>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog) 和 `showModal()` |
| 在同一位置隱藏和恢復分頁           | React 19.2 或更高版本的 [`Activity`](https://react.dev/reference/react/Activity)                           |
| 把內容渲染到另一個固定的 DOM 位置  | React DOM 的 [`createPortal`](https://react.dev/reference/react-dom/createPortal)                          |
| 在不同位置之間移動同一個元件和 DOM | React Preserve Portal                                                                                      |

如果用 CSS 改變順序，請確認鍵盤和螢幕閱讀器的順序依然合理。
