---
title: Introduction
description: Use React Preserve Portal to move a component to another place on the page without remounting it.
---

# Introduction

React Preserve Portal **moves a React component to another place on the page without remounting it**. A video keeps playing, an input keeps its text, and the component's state stays.

## The problem

When a component moves to a different parent, React unmounts it and mounts a new one. You can lift React state into a store and restore it, but some state lives in the DOM node itself and is lost with it:

- the data a `<video>` has loaded and its playback position
- the page inside an `<iframe>`
- the WebGL context of a `<canvas>`
- DOM that a map or editor library created
- the cursor, selection and scroll position of text being edited

The way to keep all of this is to keep the node and move it.

## How it works

Render the content once in a **Host**, and put empty **Slots** where it can appear. Selecting another Slot moves the same DOM node there.

| Part                 | What it does                                                             |
| -------------------- | ------------------------------------------------------------------------ |
| `createPortal()`     | Defines the portal and its slot names. Call it once, outside components. |
| `Player.Host`        | Holds the content. Use one Host per portal.                              |
| `Player.Slot`        | Marks a place where the content can appear. Leave it empty.              |
| `Player.usePortal()` | Reads the current slot and changes it with `setSlotKey()`.               |

Two Slots are two places for one player, not two players.

## Compared with React's `createPortal`

React DOM's `createPortal(children, target)` also renders somewhere else on the page. But if you change `target`, React treats it as a different portal and mounts the content again.

This library always gives React the same container and moves that container between Slots. React sees no change, so nothing remounts.

## When to use it

- A playing video shrinks into a mini player.
- An iframe, map or WebGL canvas moves to another panel, and loading it again is slow.
- An editor moves while someone is typing in it.
- A widget stays alive across routes, but appears in different places.

You may not need it. If CSS Grid or Flex can change the layout, or if you need a modal, popover or tabs, see [browser APIs and alternatives](./web-platform).

## Before you start

- You need React and React DOM **18 or later**. With TypeScript, use **5 or later**.
- Keep Host mounted for as long as the content should live. For routing, that means a shared layout.
- Some browser state depends on the browser. Safari reloads iframes, for example. See [what is kept](./preservation#what-survives).

Next, build your first portal in the [quick start](./quick-start).
