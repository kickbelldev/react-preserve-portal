# Contributing

Run all commands from the repository root using the pinned `corepack pnpm`.
Node 22.12+ or Node 24 is recommended. Install with `--frozen-lockfile`.

## Architecture

- `core/createPortal.tsx` binds the public typed components and hook to an ID.
- `core/types.ts` defines the public API; `Host node` is deprecated but works until 0.7.0.
- `model/store.ts` owns per-ID snapshots, subscriptions, and stable actions. It has no React dependency.
- `model/usePortal.ts` connects a store to React through `useSyncExternalStore`.
- `model/useCommittedEffect.ts` handles final cleanup across React 18 Suspense and React 19 Activity.
- `model/moveNode.ts` moves the container and restores what the browser drops.
- `components/InternalPortalHost.tsx` owns one stable DOM container, hydration, and movement.
- `components/InternalPortalSlot.tsx` registers destinations with an ownership-safe callback ref.

Preserve the same unmanaged container and React subtree when moving or hiding
content. Keep server rendering DOM-free and hydration deterministic. Never mutate
a published snapshot in place. Portal IDs retain sharing semantics within one
loaded module; use different IDs for independent portals.

## Validation

```bash
corepack pnpm test
corepack pnpm build
corepack pnpm exec nx run-many --target=typecheck --all
corepack pnpm lint
corepack pnpm dev
```

Regression tests cover StrictMode, DOM identity and React state, hide/show, late
and replaced slots, stale cleanup, independent subscriptions, type inference,
server rendering, and hydration. Use the demo to verify routing and main/mini
player transitions in a real browser. Browser-managed state can behave
differently with `moveBefore` and the `appendChild` fallback; do not claim
universal iframe or uninterrupted-media preservation.

Run `python scripts/lifecycle-smoke.py` with Python Playwright and a browser
installed for real-browser connection, focus, iframe, hidden-deletion, and
disposal regressions. `REACT_MODULES` can point to a separate `node_modules`
containing React and React DOM. Set `PORTAL_BROWSER` to `chromium` (default),
`firefox`, or `webkit`. Firefox also needs `Xvfb` on Linux without a display,
because it has no WebGL when headless. CI tests React 18.3.1 and 19.2.3 on all three engines,
plus React 18.0.0, 18.2.0, 19.0.0 and 19.1.0 on Chromium. Each engine runs its
native capability path and a forced `appendChild` fallback. Activity is tested
on React 19.2. WebKit coverage is engine coverage, not a claim of testing every
Safari/iOS device. Do not replace this matrix with jsdom alone: React 18
and React 19.0/19.1 skip insertion cleanup when deleting a suspended tree, while Activity-capable React
disconnects passive effects when hiding it.

After building the demo, `python scripts/demo-smoke.py` serves the production
output and tests persistent main/mini Slots, real media events, close/reopen,
and rejected play requests. It loads the shared, self-hosted timecode clip and checks source replacement.
CI runs native and fallback routing checks on Chromium, Firefox, and WebKit.

Lint does not rewrite source. To autofix intentionally, pass `--fix=true` to the
Nx lint task. In a container that cannot create Nx plugin sockets, use
`NX_DAEMON=false NX_ISOLATE_PLUGINS=false`; run browser/server checks in an
execution context that permits local sockets.

## Documentation website

The VitePress site lives in `apps/docs`. English pages are at the top, and each
translation has a folder with the same pages: `ko`, `ja`, `zh-cn`, `zh-tw`, `es`,
`fr`, `de` and `pt-br`. When you change an English page, change the others in the
same pull request. Give a translated heading the English section ID, such as
`## 설치 {#install}`; the output check fails if a page or section is missing in any
language. Menu, search and playground text is in `.vitepress/locales.ts`,
`.vitepress/theme/messages.ts` and `.vitepress/theme/playground-messages.ts`.

English pages used to live under `/en/`, and published READMEs still link there.
The build writes a forwarding page at each old address; do not remove them.

Document actual guarantees separately from proposals.
The playground dynamically mounts the real React library after hydration; React
and the interactive example are not required to read the static documentation.

```bash
corepack pnpm docs:dev
corepack pnpm docs:build
corepack pnpm docs:preview
```

Filename-labelled TSX blocks (for example `tsx [App.tsx]`) must be complete,
copyable modules. The docs typecheck task compiles them against the public package
in every language; leave partial API fragments unlabelled and explain their inputs.

The production build writes `dist/apps/docs` and fails on broken internal page
links. The site base is `/react-preserve-portal/`; use VitePress-relative links so
assets, search, and navigation work under that subpath. Validate translations,
mobile layouts, local search, dark mode, and preservation in the real playground.
With Python Playwright and the selected browser installed,
`python scripts/docs-smoke.py --local` starts a preview and checks these flows,
real video playback, play rejection/retry, and live reduced-motion changes.
Set `PORTAL_BROWSER` as above; pass a site base URL to check a deployment.
Set `CHROMIUM_PATH` if the browser is not at `/usr/bin/chromium`. Restart the preview
after rebuilding so its static-file cache matches the new assets.

`corepack pnpm exec nx run docs:check-output` uses Python 3's standard library to
check built metadata, translations, sitemap, share image and internal links before
deployment. To regenerate the share PNG from `.vitepress/social-card.html` and the
existing illustration, run `python scripts/render-docs-social-card.py` with the
same Playwright setup; the generated PNG is committed and needs no runtime service.

GitHub Pages uses **GitHub Actions** as its build source. The Documentation
workflow builds and uploads the static artifact, then deploys from `main` using
the `github-pages` environment. It can also be dispatched manually from `main`.
No npm token or third-party hosting account is needed. In repository Settings →
Pages, choose GitHub Actions when setting this up in a fork. The expected URL is
https://kickbelldev.github.io/react-preserve-portal/.

## Release

See [RELEASING.md](./RELEASING.md) for the tag-triggered npm OIDC workflow,
its manual rehearsal, one-time npm configuration, and recovery checks. Release
preparation still goes through a reviewed PR and the full compatibility CI.
