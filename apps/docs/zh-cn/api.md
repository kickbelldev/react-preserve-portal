---
title: API 参考
description: createPortal、Host、Slot、usePortal、useSlotKey、setSlotKey 和 dispose 的类型、默认值与行为。
---

# API 参考

如果你是第一次来，请从[快速开始](./guide/quick-start)看起。

## `createPortal({ id, slots, defaultSlot })` {#createportal-id-slots}

```tsx
import { createPortal } from '@charley-kim/react-preserve-portal'

export const Player = createPortal({ id: 'player', slots: ['main', 'mini'] })
// Returns { id, slots, Host, Slot, usePortal, useSlotKey, setSlotKey, dispose }
// Player.Slot's slotKey: 'main' | 'mini'
```

| 选项          | 类型                | 含义                                                                    |
| ------------- | ------------------- | ----------------------------------------------------------------------- |
| `id`          | `string`            | 在同一个已加载的库实例中共享状态的键。每个独立的 Portal 使用不同的 ID。 |
| `slots`       | `readonly string[]` | 允许使用的插槽键。TypeScript 5+ 会自动推断字面量类型。                  |
| `defaultSlot` | 已声明的插槽键 / 无 | 开始时选中的插槽。不设置时，内容一开始是隐藏的。                        |

在组件外调用一次。在渲染期间调用会创建新的组件类型，并重新挂载内容。TypeScript 会检查插槽名称；纯 JavaScript 的值不会被检查。

### 从某个插槽开始 {#default-slot}

不调用 `setSlotKey`，从一开始就显示内容。

```tsx
const Player = createPortal({
  id: 'player',
  slots: ['main', 'mini'],
  defaultSlot: 'main',
})
```

- 它只在 Portal 的状态首次创建时应用一次。再次挂载 Host 时，会保持当前插槽。
- 如果在挂载前调用了 `setSlotKey`，则使用那个插槽。
- 服务器也从同一个插槽开始，因此水合结果一致。
- 使用 `animate` 时，这次首次出现不会淡入。
- 如果多个 `createPortal` 调用共用一个 ID，请给它们相同的 `defaultSlot`。

## `Host`

```tsx
<Player.Host>
  <VideoPlayer />
</Player.Host>
```

| 属性        | 类型 / 默认值                                | 含义                                                                             |
| ----------- | -------------------------------------------- | -------------------------------------------------------------------------------- |
| `children`  | `ReactNode`                                  | 要保留的内容。                                                                   |
| `as`        | HTML 标签 / `'div'`                          | 容器标签。挂载期间不要更改。要更改它，请给 Host 一个新的 `key`，内容会随之重置。 |
| `className` | `string`                                     | 包裹内容的容器的类名。                                                           |
| `style`     | `CSSProperties`                              | 该容器的内联样式。                                                               |
| `mountWhen` | `'immediate' \| 'connected'` / `'immediate'` | 立即挂载内容，或等到首次连接到文档时再挂载。                                     |
| `animate`   | `boolean \| { duration, easing }` / `false`  | 插槽变化时，从旧位置到新位置播放动画。请看[下文](#animate)。                     |

当内容在首次渲染时测量自身或使用 `autoFocus` 时，`mountWhen="connected"` 会有帮助。[详细说明](./guide/lifecycle-safety#mount-after-connecting)。

Host 不接受其他 HTML 属性或 ref。请把事件和 ARIA 属性放在你的内容或 Slot 上。在服务器上，Host 什么都不渲染。

### 填满插槽 {#fill-slot}

Host 的容器位于 Slot 和你的内容之间。使用 `height: 100%` 的内容，需要这个容器也有高度：

```tsx
<Player.Host style={{ height: '100%' }}>
  <video src="/video.mp4" style={{ width: '100%', height: '100%' }} />
</Player.Host>
<Player.Slot slotKey="main" style={{ height: 360 }} />
```

`style` 的用法与任何 React 元素相同。更改它不会重新挂载内容。

使用 `animate` 时，不要在这里设置 `transform`、`opacity` 或 `clip-path`，因为动画会用到它们。请改为设置在你的内容上。

### 移动动画 {#animate}

为 Slot 之间的移动添加动画，并在隐藏时淡出内容。设为 `true` 时使用 450 ms 和 `cubic-bezier(.2,.9,.3,1.08)`。各种情况下的表现请看[动画](./guide/animation)。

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

| 属性      | 类型 / 默认值               | 含义                                         |
| --------- | --------------------------- | -------------------------------------------- |
| `slotKey` | 已声明的插槽键              | 标识这个目标位置。                           |
| `as`      | HTML 标签 / `'div'`         | 目标位置的标签。请使用可以包含子元素的元素。 |
| `ref`     | 对应标签的 `Ref`            | 接收目标元素，例如用于测量。                 |
| HTML 属性 | 对应标签的 `HTMLAttributes` | `className`、`id`、事件、ARIA、data 属性等。 |

Slot 必须保持为空。`children` 和 `dangerouslySetInnerHTML` 是类型错误，并会在运行时抛出异常。请把占位内容放在它旁边。React 之外的代码也不能更改 Slot 的 `textContent` 或 `innerHTML`。

要使用不是由 React 渲染的元素，请[自己注册它](#register-an-external-dom-destination)。

**当两个 Slot 使用同一个键时**，最后注册的优先。它卸载后，内容会回到前一个，因此退场动画期间 Slot 重叠也不会丢失内容。

**开发警告。** 开发版本会对以下情况各警告一次：

- 一个 ID 有多个 Host；它们各自渲染内容，但共用一个选中的插槽
- 使用了未声明的插槽键
- 用不同的 `slots` 创建同一个 ID
- Host 的 `as` 在挂载后改变

## `usePortal()`

```tsx
const { slotKey, setSlotKey, targets, registerTarget } = Player.usePortal()
```

| 成员                           | 类型                                | 行为                                               |
| ------------------------------ | ----------------------------------- | -------------------------------------------------- |
| `slotKey`                      | 插槽键或 `null`                     | 当前选择；初始为 `defaultSlot` 或 `null`。         |
| `setSlotKey(key)`              | `(key: SlotKey \| null) => void`    | 选择目标位置，或用 `null` 隐藏。                   |
| `targets`                      | `ReadonlyMap<SlotKey, HTMLElement>` | 已注册目标位置的快照。请勿修改。                   |
| `registerTarget(key, element)` | 返回 `() => void`                   | 手动注册目标位置，并返回只清除自身注册的清理函数。 |

**内容在页面上吗？** `slotKey` 只说明选中了什么。Slot 可能不存在，也可能是隐藏的。用 `slotKey !== null && targets.has(slotKey)` 检查选中的 Slot 是否已挂载。

**Effect 依赖项。** 这些函数永远不变，返回的对象只在状态变化时改变。两者都可以用作依赖项。

**重新渲染。** 这个 Hook 会在该 Portal 发生任何变化时更新，包括 Slot 注册。如果只关心选择，请使用 [`useSlotKey()`](#use-slot-key)。

### 注册外部 DOM 目标位置 {#register-an-external-dom-destination}

当目标位置是一个不由 React 渲染的元素时使用。其他情况请使用 `Slot`。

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

请从 Effect 返回清理函数。它只移除自己的注册。

元素必须与 Host 在同一个文档中，并且不在 Portal 自己的容器里。否则，移动会在任何改变发生之前抛出错误。

## `useSlotKey()` {#use-slot-key}

```tsx
const slotKey = Player.useSlotKey() // 'main' | 'mini' | null
```

返回选中的插槽，并且只在它改变时重新渲染。

如果组件只需要知道选中了哪个插槽，请用它代替 `usePortal()`。对每行都挂载一个 Slot 的列表来说，这一点很重要，因为 `usePortal()` 会为每个 Slot 重新渲染一次。如果还要移动内容，请与 [`setSlotKey`](#set-slot-key) 结合使用。

## `setSlotKey(key)` {#set-slot-key}

从任何地方移动内容，例如路由器回调或键盘快捷键。

```tsx
window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') Player.setSlotKey('mini')
})
```

- 可以在 Host 或 Slot 挂载之前调用。
- 请在事件或 Effect 中调用，不要在渲染期间调用。
- 不要在服务器上调用，因为各个请求共用同一份状态。
- `dispose()` 之后它仍然有效，而从 `usePortal()` 获得的函数则不行。

## `dispose(): boolean`

在动态创建 Portal 的应用中，释放不再使用的 ID 的状态。移动、隐藏和切换路由都不需要它。

状态已清除时返回 `true`，仍有东西在使用时返回 `false`。规则请看[释放 ID](./guide/lifecycle-safety#dispose)。

## 公开类型 {#public-types}

请用 `import type` 从包的根路径导入 `CreatePortalOptions`、`HostProps`、`PortalAnimation`、`SlotProps`、`UsePortalReturn` 和 `TypedPortal`。内部的 store 和组件路径不属于公开 API。
