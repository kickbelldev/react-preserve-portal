---
title: Interactive playground
description: Move a note, counter and video to explore preserved state and hiding.
---

# Interactive playground

Edit the note, click the counter, then select **Move to mini**. The same card moves, and nothing in it resets.

<PortalPlayground />

## What to try

- **Move it.** The note, the counter and the number of moves all stay. The note is a plain input and the other two are React state.
- **Hide it, then move it to main.** Everything comes back. Hiding only takes the card off the page; it does not clear what is inside.
- **Play the video, then move it.** It keeps playing. When you hide the card, this example pauses the video itself, so press Play to continue.

## The label at the top

It says whether your browser supports `moveBefore`, which keeps the most during a move. Without it, iframes reload. See [what survives](./guide/preservation#what-survives) for each browser.

## The animation switches

- **Move animation (FLIP)** is the library's own [`<Host animate>`](./guide/animation). It works in every browser.
- **View Transition** is the browser's own effect, and is available only where the browser supports it.

You can turn on one at a time. Neither is needed to keep the state. If your system asks for reduced motion, the animation and video autoplay are off, and a playing video pauses.

## Use it in your app

Start with the [quick start](./guide/quick-start), or follow the [video guide](./guide/video-player) for a mini player. The code of this page is in [playground.tsx](https://github.com/kickbelldev/react-preserve-portal/blob/main/apps/docs/.vitepress/theme/playground.tsx).
