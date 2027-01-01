---
title: 故障排查
description: 解决内容不显示、状态重置、焦点丢失和 iframe 重新加载的问题。
---

# 故障排查

## 什么都没有显示 {#nothing-appears}

请按顺序检查：

1. **选中插槽了吗？** 没有 [`defaultSlot`](../api#default-slot) 时，内容会一直隐藏，直到你调用 `setSlotKey('main')`。
2. **对应键的 Slot 挂载了吗？** 你可以在 Slot 存在之前选择插槽，但只有 Slot 出现之后内容才会显示。
3. **Slot 可见吗？** 检查 Slot 及其父元素是否有 `display: none` 或尺寸为零。

下面的代码可以告诉你是哪一种：

```tsx
const { slotKey, targets } = Player.usePortal()
const target = slotKey === null ? undefined : targets.get(slotKey)
// slotKey is null: nothing is selected.
// target is undefined: no Slot is registered for that key.
// target.isConnected is false: the Slot is not on the page.
```

不要在开发者工具中拖动 Portal 容器。本库不会察觉，它的状态就会与页面不一致。

## 移动内容时状态被重置 {#state-resets-when-the-content-moves}

有什么东西在重新挂载内容。常见原因：

- 在组件内调用了 `createPortal()`。请移到外面。
- Host 是有条件渲染的，或它的 `key` 会改变。
- 内容自身的组件类型或 `key` 会改变。
- 路由器替换了包含 Host 的布局。

开发时，Strict Mode 会多运行一次 Effect。这不是重新挂载。要确认的话，可以看非受控的 input 是否保留了文字。

## iframe 重新加载或焦点丢失 {#an-iframe-reloads-or-focus-is-lost}

只有同时满足以下条件，iframe 才会保留其中的页面：

- 浏览器支持 `moveBefore`（Safari 不支持）
- 移动的那一刻，两个 Slot 都在页面上
- 中间没有隐藏过内容

因此请让两个 Slot 都保持挂载，不要先移除旧的。从 0.6.0 起，焦点[在 Safari 中也会恢复](./preservation#without-movebefore)，但 iframe 在 Safari 中仍会重新加载。

## 隐藏后视频或定时器仍在运行 {#a-video-or-timer-keeps-running-while-hidden}

隐藏不会卸载内容。当 `slotKey` 变为 `null` 时，请自己停止这些工作。[视频指南](./video-player)中有完整示例。

插槽被选中时，它的 Slot 也可能不可见，所以 `slotKey !== null` 并不表示用户能看到内容。

## 隐藏之后再次显示内容 {#showing-content-again-after-reset}

调用 `setSlotKey('main')`。`setSlotKey(null)` 之后，Slot 仍保持注册。

`setSlotKey(null)` 不会清除内容内部的状态。如需清除，请给内容添加重置操作，或更改它的 `key`。

## 内容出现在错误的 Slot 中 {#content-appears-in-the-wrong-slot}

检查是否有两个已挂载的 Slot 使用了相同的 Portal ID 和插槽键。最后注册的那个优先。它卸载后，内容会回到前一个。对于未声明的插槽键，以及一个 ID 有多个 Host 的情况，开发版本会输出警告。

如果你自己注册元素，请使用 [`registerTarget` 返回的清理函数](../api#register-an-external-dom-destination)，不要直接更改 `targets` 映射。

## 播放控件与视频状态不一致 {#playback-controls-disagree-with-the-video}

- 请从视频的 `play`、`pause` 和 `ended` 事件获取状态，不要在点击时翻转布尔值。
- 处理 `play()` 返回的 Promise。自动播放规则、更换源或网络错误都可能使它被拒绝。
- 关闭播放器之前先暂停。浏览器可能会自行暂停隐藏的视频。
- 源改变之后，忽略旧的 `play()` 调用的结果。

[视频指南](./video-player)使用浏览器自带的控件，避开了其中大部分问题。

## 使用 NodeNext 时的 CommonJS 类型错误 {#commonjs-type-errors-with-nodenext}

请升级到 0.4.1 或更高版本。0.4.0 为 `require` 提供的声明格式有误。请看[迁移说明](../migration)。

## 报告 bug {#report-a-bug}

在 [GitHub 上提交 issue](https://github.com/kickbelldev/react-preserve-portal/issues)，并附上：

- 本库、React 和浏览器的版本
- 能重现问题的代码
- 移动前后分别挂载了哪些 Host 和 Slot

请不要包含私人数据和凭据。
