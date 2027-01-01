---
title: 迁移到 0.7
description: 了解如何替换 0.7.0 中移除的 API，以及从更早版本迁移的说明。
---

# 迁移到 0.7

## 从 0.6.x 到 0.7.0 {#from-0-6-x-to-0-7-0}

0.6.2 中标记为弃用的五个 API 已经移除。其余部分照常工作，对 React 和 TypeScript 的版本要求不变。

| 已移除                        | 替代方法                                                                      |
| ----------------------------- | ----------------------------------------------------------------------------- |
| `returnPath`, `setReturnPath` | 你自己的状态，参见[路由指南](./guide/routing)中的示例                         |
| `unregisterTarget(key)`       | [`registerTarget`](./api#register-an-external-dom-destination) 返回的清理函数 |
| `<Player.Host node={…} />`    | `<Player.Host>…</Player.Host>`                                                |
| `reset()`                     | `setSlotKey(null)`                                                            |

TypeScript 会对所有残留的用法报错。如果只用 JavaScript，`<Player.Host node={…} />` 不会报错，但什么也不显示，所以请在代码中搜索 `node=`。

下面各节描述的是各版本发布时的情况。遇到这五个 API 时，请以上表为准。

## 从 0.6.1 到 0.6.2 {#from-0-6-1-to-0-6-2}

行为没有变化。0.7.0 中移除的五个 API 在此版本被标记为弃用，编辑器会用删除线标出它们。请看[替代方法](#from-0-6-x-to-0-7-0)。

## 从 0.5.x 到 0.6.0 {#from-0-5-x-to-0-6-0}

现有的调用都能继续工作，环境要求也没有变化。如果你使用 `Host animate`，请查看下面关于隐藏的变化。

- [`defaultSlot`](./api#default-slot) 可以取代在挂载后调用 `setSlotKey('main')` 的 Effect。如果初始插槽取决于 props 或 URL，请保留该 Effect。
- [`Host className` 和 `style`](./api#fill-slot) 用来设置包裹内容的容器的样式，例如填满 Slot 的高度。
- [`Player.setSlotKey()`](./api#set-slot-key) 可以在 React 组件之外移动内容。[`Player.useSlotKey()`](./api#use-slot-key) 读取当前选择，而不会因其他变化重新渲染。
- 如果浏览器丢失了焦点、滚动位置或编辑器选区，它们会[在移动后恢复](./guide/preservation#without-movebefore)。在没有 `moveBefore` 的浏览器中，获得焦点的元素可能会再收到一次 `focus` 事件。

**使用 `animate` 时，隐藏现在会淡出。** 过去 `setSlotKey(null)` 和 `reset()` 会立即移除内容。现在，内容会保持连接直到淡出结束，时长为所配置时长的一半。`slotKey` 仍会立即变为 `null`。如果你的代码或测试期望元素马上离开文档，请等待淡出结束，或不使用 `animate`。没有 `animate` 时，隐藏的行为不变。

## 从 0.4.x 到 0.5.0 {#from-0-4-x-to-0-5-0}

现有的工厂函数、`Host node`、`mountWhen`、Hook 函数和 `dispose()` 仍受支持。环境要求依然是 React/React DOM 18 或更高版本，以及 TypeScript 5 或更高版本。

- `Host animate` 是可选的移动动画。默认关闭；用 `true` 或 `{ duration, easing }` 开启。它会遵循减少动态效果的设置。
- `Slot ref` 提供目标位置的 DOM 元素。请使用与 `as` 标签匹配的 ref 类型。React 18 和 19 都受支持。
- `usePortal()` 返回的对象现在会保持不变，直到 Portal 的快照发生变化。

**移除重叠 Slot 时的行为有变化。** 当多个目标位置使用同一个键时，最新的注册优先。现在先移除它时，会恢复到剩余注册中最近的一个。如果想改为隐藏内容，请显式调用 `setSlotKey(null)` 或 `reset()`。`unregisterTarget(key)` 仍会清除该键的所有注册。

如果 `moveBefore` 在已连接的移动中失败，本库会回退到 `appendChild`。DOM 节点和 React 状态会保留，但不保证焦点、iframe 和媒体状态。新选项和默认值请看 [API 参考](./api)。

## 从 0.3.x 到 0.4.0 {#from-0-3-x-to-0-4-0}

现有的工厂函数调用、`node` 属性和 Hook 函数仍受支持。这个 1.0 之前的次要版本收紧了几种不安全的用法：

- 让 Slot 保持为空。把 `children` 和 HTML 占位内容移到旁边；`children` 和 `dangerouslySetInnerHTML` 现在无法通过类型检查，并会在运行时抛出异常。
- 把 `targets` 当作 `ReadonlyMap`；请使用注册函数，而不是修改快照。
- 目标位置要在 Host 的文档中，并且在它自己的容器之外。跨文档和循环的移动会在改动之前被拒绝。

默认仍然是立即挂载。当首次测量或自动聚焦需要先连接时，请选择 `mountWhen="connected"`。现在，外层 Suspense/Activity 隐藏时 Host 容器会保留下来，包括 React 18 中的最终清理。显式隐藏、reset 以及移除 Slot 时，内容仍会脱离页面。

在所有 React 所有者和手动注册都消失之后，`Player.dispose()` 可以释放不再使用的 ID。只要还有所有者存在（包括隐藏的），它就会拒绝释放。成功释放之后，再调用保留下来的函数会抛出异常；重新挂载会使用新的 store。请看[生命周期指南](./guide/lifecycle-safety)和 [API 参考](./api)。

## 从 0.2.x 升级 {#from-0-2-x}

现有的工厂函数、插槽键、`node` 和 Hook 方法仍然可用。请查看以下行为和类型要求。

### JSX children

```tsx
// The 0.2.x syntax remains supported.
<Player.Host node={<VideoPlayer />} />

// In 0.3.0, you can also use ordinary JSX children.
<Player.Host><VideoPlayer /></Player.Host>
```

不要同时提供 `node` 和 `children`。插槽名称的字面量类型无需 `as const` 即可推断，发布的声明文件需要 **TypeScript 5 或更高版本**。

### `reset()` 会保留目标位置 {#reset-keeps-destinations}

以前，`reset()` 还会清除目标位置的注册。0.3.0 版本**隐藏内容并清除 `returnPath`**，已挂载的目标位置则保持注册。你可以立即再次选择插槽。

如果你用 `reset()` 来移除手动注册，请改为调用 `registerTarget()` 返回的清理函数。

### 注册清理与 SSR {#registration-cleanup-and-ssr}

`registerTarget()` 现在返回清理函数。现有代码可以忽略返回值，但从 Effect 中返回它，可以避免过期的清理影响更新的注册。

Host 在服务器渲染期间不输出内容，而是在水合之后挂载。请看 [SSR 指南](./guide/ssr)。React 上下文和事件仍跟随 Host 的 React 树。

### 移动与订阅 {#moves-and-subscriptions}

已连接的移动在支持的浏览器中使用 `moveBefore`，否则回退到 `appendChild`。store 订阅按 Portal ID 隔离，减少来自无关 Portal 的通知。

完整历史请看 [CHANGELOG](https://github.com/kickbelldev/react-preserve-portal/blob/main/packages/react-preserve-portal/CHANGELOG.md)。
