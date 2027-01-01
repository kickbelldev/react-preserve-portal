## 1.0.0 (2027-01-02)

The first stable release. The API is the same as in 0.7.0, so there is nothing to change when you upgrade.

- In development, `dispose()` now also forgets the slots declared for the ID. Apps that create many IDs kept one small record for each until the page closed. Production builds never kept them.

## 0.7.0 (2027-01-01)

- **Breaking:** remove `returnPath`, `setReturnPath`, `unregisterTarget`, `reset` and `Host node`, which 0.6.2 deprecated. Keep the return path in your own state, call the cleanup that `registerTarget` returns, call `setSlotKey(null)`, and pass the content as `children`. Without TypeScript, `Host node` now shows nothing, so search your code for it. See the [migration guide](https://kickbelldev.github.io/react-preserve-portal/migration#from-0-6-x-to-0-7-0).
- State [what a move keeps](https://kickbelldev.github.io/react-preserve-portal/guide/preservation#what-survives) in the documentation, now including canvas, fullscreen and text being composed, with the known exceptions.

## 0.6.2 (2027-01-01)

- With `animate`, remove hidden content when code outside the library cancels the fade-out, for example through `getAnimations()`. The content used to come back at full opacity and stay, even after hiding it again.
- With `animate`, keep the keyboard out of content that is fading out. Tab could still enter it, and a focused button or input in it kept working. The container is now `inert` until it is shown again, so content that had focus loses it, as it does when hiding without `animate`.
- Deprecate `returnPath`, `setReturnPath`, `unregisterTarget`, `reset` and `Host node`. They keep working and will be removed in 0.7.0. Keep the return path in your own state, call the cleanup function that `registerTarget` returns, hide with `setSlotKey(null)`, and pass the content as `children`.

## 0.6.1 (2027-01-01)

- With `animate`, paint the content over the page while it moves. Elements later in the document, such as the Slot it is leaving, used to cover it on the way. Set `zIndex` in the `style` of `Host` to choose the level yourself. An ancestor of the new Slot that clips or has its own stacking context still limits it.

## 0.6.0 (2027-01-01)

- Add `createPortal({ defaultSlot })` to show content in a slot from the start, without an Effect that calls `setSlotKey`. Without it, content still starts hidden. `reset()` still hides the content.
- Accept `className` and `style` on `Host` for the container around the content, for example `style={{ height: '100%' }}` to fill a Slot.
- Add `Portal.setSlotKey(key)` to move or hide content outside React components, such as in router callbacks and keyboard shortcuts.
- Restore focus and scroll positions inside the content after a move in browsers without `Element.moveBefore`, such as Safari. Iframes still reload there.
- Keep the sound of a playing video from skipping or stalling when it moves in Safari, including when a route change replaces the Slot. Safari could rebuild the video output during the move.
- Restore scroll positions in Firefox versions whose `moveBefore` resets them, such as 153 ESR.
- Keep the text selection of a focused `contenteditable` editor when it moves, in every browser. `moveBefore` alone collapses it.
- With `animate`, fade content out over half the duration when `setSlotKey(null)` or `reset()` hides it. It stays connected until the fade ends and ignores pointer input meanwhile. Showing it again continues from the current opacity.
- With `animate`, clip content that becomes taller for its width to the old box at the start of a move, instead of letting it spill over the page.
- Add `Portal.useSlotKey()` to read only the selected slot, without re-rendering when destinations register or `returnPath` changes. Host no longer re-renders when Slots for other keys register.

Existing 0.5.x calls remain supported, with the same React 18+ and TypeScript 5+
requirements. The one behavior change is opt-in: Hosts with `animate` keep hidden
content connected until its fade ends.

## 0.5.1 (2026-10-29)

This version was not published to npm. Its fixes first ship in 0.6.0.

- Honor returned Slot ref cleanup functions, including ref replacement, StrictMode and Activity hiding; legacy callback and object refs retain their behavior.
- Preserve the portal content when the browser rejects optional animation timing or easing. Development builds warn and the move completes without animation.
- Cancel running animations when `animate` becomes `false` or Host unmounts.

## 0.5.0 (2026-10-26)

- Add `Host animate` and the `PortalAnimation` type: animate slot moves with transform/opacity through the Web Animations API, measure at move boundaries rather than every frame, and continue from the current position when interrupted. The default is 450 ms with a slight-overshoot `cubic-bezier(.2,.9,.3,1.08)` easing. Reduced motion is respected; animation is off by default with no measurement cost.
- When the newest Slot (or manual registration) for a key is removed, return the content to the most recent registration that is still mounted instead of hiding it. Overlapping Slots during exit animations no longer drop the content.
- Fall back to `appendChild` if `Element.moveBefore` throws for a connected move.
- Accept a `ref` on `Slot` (React 18 and 19). Inline ref functions do not re-register the destination.
- Keep Slot ref effects client-only so React 18 server rendering stays free of layout-effect warnings.
- Return the same `usePortal()` object until the portal state changes, so it is safe in effect dependencies.
- With `mountWhen="connected"`, observe the document only while the selected destination sits in a detached tree.
- Add development-only warnings for multiple Hosts per portal, undeclared slot keys, one ID created with different slots, and a Host `as` change after mount. Production builds strip them.
- Point the npm homepage at the bilingual documentation site.

Existing 0.4.x calls remain supported, with the same React 18+ and TypeScript 5+
requirements. When same-key destinations overlap, removing the newest one now
restores the previous registration; call `setSlotKey(null)` or `reset()` if the
application intends to hide the content instead. `unregisterTarget(key)` still
clears all registrations for that key. Animation and Slot refs are opt-in.

## 0.4.1 (2026-10-25)

- Fix CommonJS TypeScript consumers by publishing a matching `.d.cts` declaration entry.
- Fix hidden Suspense deletion in React 19.0/19.1 by selecting lifetime cleanup based on Activity support.
- Expand browser coverage to Chromium, Firefox and WebKit, and test the supported React minimum and earlier React 19 releases.
- Verify self-hosted MP4/WebM documentation and routing demos, including playback failures, hide/resume, and reduced motion.
- Prepare verified GitHub OIDC publishing with registry integrity checks.

This patch preserves the 0.4.0 API and peer requirements. Upgrade especially when
using CommonJS with NodeNext resolution or React 19.0/19.1 Suspense.

## 0.4.0 (2026-10-25)

- Reject Slot children/HTML that could overwrite the portal container.
- Give each target registration an identity, including repeated registrations of the same element.
- Add `Host mountWhen="connected"` for initial measurement and autofocus after attachment.
- Keep Host containers connected when Suspense/Activity cleans up layout effects; remove them on final deletion.
- Add `Portal.dispose()` for unused IDs, with protection for mounted/hidden owners and manual targets.
- Expose targets as a `ReadonlyMap` and reject cross-document or cyclic destinations.

### Compatibility and migration

This pre-1.0 minor release tightens the destination contract: Slots must be empty,
`targets` is now typed as `ReadonlyMap`, and cross-document/cyclic destinations
are rejected. Move placeholders beside Slots, use registration actions instead of
mutating the snapshot, and keep destinations in Host's document. The default
immediate mount, `Host node`, and existing hook actions remain supported.

`mountWhen="connected"` is opt-in. `dispose()` only releases an unused ID after
its React owners and manual registrations are gone; stale actions throw after
successful disposal. Explicit hide/reset still detach content.

### Validation and documentation

- Add React 18/19 browser regressions for native/fallback moves, iframe lifetimes,
  hidden deletion, connected mounting and disposal.
- Keep both demo destinations mounted across routes and synchronize playback
  with media events, rejected play promises and explicit pause on close.
- Update the bilingual API, migration and lifecycle guides for 0.4.0.

## 0.3.0 (2026-10-24)

### API

- Accept JSX children in `Host`; retain the `node` prop for existing consumers.
- Infer literal portal IDs and slot keys without `as const` (TypeScript 5+).
- Return an ownership-safe cleanup function from `registerTarget`.

### Fixes and performance

- Subscribe to each portal independently and ignore unchanged state updates.
- Keep mounted destinations registered after `reset()` so content can be shown again.
- Prevent an old Slot cleanup from removing a newer destination with the same key.
- Register replacement Slot elements when their `as` tag changes.
- Render safely on the server and hydrate without creating server-side DOM nodes.
- Allocate one unmanaged container per mounted Host and preserve React state through moves.
- Prefer native `moveBefore` for connected moves where supported, falling back to `appendChild`.
- Treat an empty slot key separately from the hidden (`null`) state.

### Documentation and development

- Document lifecycle, SSR, browser limitations, migration, and reproducible release checks.
- Make the library watcher continuous so the documented demo command can start.
- Make lint read-only and fail test tasks if no tests are found.

### Migration

Existing `createPortal`, `Host node`, `Slot`, and hook calls remain supported. `Host`
accepts either `children` or `node`, not both. `reset()` now clears navigation state
without unregistering mounted destinations; use `unregisterTarget` for manual
registrations that must be removed. Do not mutate the `targets` snapshot.

## 0.2.5 (2026-01-04)

This was a version bump only for @charley-kim/react-preserve-portal to align it with other projects, there were no code changes.

## 0.2.4 (2026-01-02)

This was a version bump only for @charley-kim/react-preserve-portal to align it with other projects, there were no code changes.

## 0.2.3 (2026-01-02)

### Performance

- Reduce bundle size by 18% (3.38KB → 2.76KB) by reusing usePortal hook in createPortal

### Chores

- Fix react-compiler lint errors in tests using renderHook pattern
- Translate all test names and comments to English
