---
title: 迁移到 1.0
description: 了解如何替换 0.7.0 中移除的 API，以及从更早版本迁移的说明。
---

# 迁移到 1.0

你可以直接升级到最新版本。请从上往下读，直到你当前使用的版本；每一节只列出需要修改的内容。

## 从 0.7.x 到 1.0.0 {#from-0-7-x-to-1-0-0}

无需修改。API 与 0.7.0 相同。

## 从 0.6.x 到 0.7.0 {#from-0-6-x-to-0-7-0}

0.6.2 中标记为弃用的五个 API 已经移除。其余部分照常工作，对 React 和 TypeScript 的版本要求不变。

| 已移除                        | 替代方法                                                                      |
| ----------------------------- | ----------------------------------------------------------------------------- |
| `returnPath`, `setReturnPath` | 你自己的状态，参见[路由指南](./guide/routing)中的示例                         |
| `unregisterTarget(key)`       | [`registerTarget`](./api#register-an-external-dom-destination) 返回的清理函数 |
| `<Player.Host node={…} />`    | `<Player.Host>…</Player.Host>`                                                |
| `reset()`                     | `setSlotKey(null)`                                                            |

TypeScript 会对所有残留的用法报错。如果只用 JavaScript，`<Player.Host node={…} />` 不会报错，但什么也不显示，所以请在代码中搜索 `node=`。

## 从 0.5.x 到 0.6.0 {#from-0-5-x-to-0-6-0}

**使用 `animate` 时，隐藏现在会淡出。** 过去 `setSlotKey(null)` 会立即移除内容。现在，内容会保持连接直到淡出结束，时长为所配置时长的一半。`slotKey` 仍会立即变为 `null`。如果你的代码或测试期望元素马上离开文档，请等待淡出结束，或不使用 `animate`。没有 `animate` 时，隐藏的行为不变。

在没有 `moveBefore` 的浏览器中，获得焦点的元素可能会再收到一次 `focus` 事件。

## 从 0.4.x 到 0.5.0 {#from-0-4-x-to-0-5-0}

**移除重叠 Slot 时的行为有变化。** 当多个目标位置使用同一个键时，最新的注册优先。现在先移除它时，会恢复到剩余注册中最近的一个。如果想改为隐藏内容，请显式调用 `setSlotKey(null)`。

## 从 0.3.x 到 0.4.0 {#from-0-3-x-to-0-4-0}

- 让 Slot 保持为空。把 `children` 和 HTML 占位内容移到旁边；`children` 和 `dangerouslySetInnerHTML` 现在无法通过类型检查，并会在运行时抛出异常。
- 把 `targets` 当作 `ReadonlyMap`；请使用注册函数，而不是修改快照。
- 目标位置要在 Host 的文档中，并且在它自己的容器之外。跨文档和循环的移动会在改动之前被拒绝。

## 从 0.2.x 升级 {#from-0-2-x}

- 使用 TypeScript 时，需要 **5 或更高版本**。
- 如果你用 `reset()` 来移除手动注册，请改为调用 `registerTarget()` 返回的清理函数。
- Host 在服务器渲染期间不输出内容，而是在水合之后挂载。请看 [SSR 指南](./guide/ssr)。

完整历史请看 [CHANGELOG](https://github.com/kickbelldev/react-preserve-portal/blob/main/packages/react-preserve-portal/CHANGELOG.md)。
