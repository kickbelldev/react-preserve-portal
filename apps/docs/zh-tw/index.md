---
layout: home
title: DOM 不變，位置煥新
hero:
  name: React Preserve Portal
  text: 移動 UI，保留狀態。
  tagline: 把 React 元件移到頁面的另一處，而不重新掛載。影片繼續播放，輸入框裡的文字也還在。
  image:
    src: /hero.svg
    alt: 正在播放的影片從主畫面移入迷你播放器，播放沒有中斷
  actions:
    - theme: brand
      text: 開始使用
      link: /zh-tw/guide/quick-start
    - theme: alt
      text: 線上體驗
      link: '#compare'
    - theme: alt
      text: API
      link: /zh-tw/api
comparison:
  title: 看起來一樣，真的一樣嗎？
  details: 比較移動元件時，DOM、狀態和影片播放會發生什麼。
  link: /zh-tw/compare.html
  linkText: 查看詳細比較
features:
  - icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="3.5" width="13" height="10" rx="2"/><rect x="11.5" y="12.5" width="10" height="8" rx="2" fill="currentColor" fill-opacity=".18"/><path d="M6 17.5h3.5M7.5 15.5l2 2-2 2"/></svg>
    title: 在 Host 中渲染內容
    details: 把播放器或編輯器放進 Host 一次即可。無論移到哪裡，它的狀態和 DOM 節點都會保留。
    link: /zh-tw/guide/preservation
    linkText: 了解原理
  - icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 4.5H6.5a2 2 0 0 0-2 2v3.2a2.3 2.3 0 0 1-1.5 2.3 2.3 2.3 0 0 1 1.5 2.3v3.2a2 2 0 0 0 2 2H8M16 4.5h1.5a2 2 0 0 1 2 2v3.2a2.3 2.3 0 0 0 1.5 2.3 2.3 2.3 0 0 0-1.5 2.3v3.2a2 2 0 0 1-2 2H16"/><path d="m9 12 2 2 4-4"/></svg>
    title: 用 Slot 定義目標位置
    details: 在內容可能出現的每個位置放一個空的 Slot，例如主畫面和迷你播放器。
    link: /zh-tw/api
    linkText: API 參考
  - icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="3.5" width="19" height="17" rx="2.5"/><path d="M2.5 8h19"/><circle cx="5.5" cy="5.8" r=".5" fill="currentColor"/><circle cx="7.8" cy="5.8" r=".5" fill="currentColor"/><path d="m12.8 10.5-3 4.5h4l-1 3.5 3.2-4.8h-4z"/></svg>
    title: 用 usePortal 選擇插槽
    details: 向 setSlotKey 傳入插槽名稱即可移動內容，傳入 null 則隱藏。名稱由 TypeScript 檢查。
    link: /zh-tw/guide/quick-start
    linkText: 建立你的第一個 Portal
---

<div class="home-lab" id="playground">
  <span class="section-kicker">動手試試</span>
  <h2>邊播放，邊移動。</h2>
  <p>修改備註，點選計數器，然後選擇「移到迷你」。所有內容一起移動，什麼都不會重置。</p>
  <PortalPlayground />
  <p class="home-note">有些瀏覽器保留得較少，隱藏也可能打斷播放。請查看<a href="./guide/preservation.html">各瀏覽器會保留什麼</a>。</p>
</div>

<div class="home-lab" id="quick-start">
  <h2>用到你的應用程式裡。</h2>

```sh
npm install @charley-kim/react-preserve-portal
```

  <nav class="home-next" aria-label="下一步">
    <a href="./guide/quick-start.html"><strong>建立你的第一個 Portal</strong><span>五分鐘了解 Host、Slot 和 usePortal</span></a>
    <a href="./guide/video-player.html"><strong>加入迷你播放器</strong><span>完整展示如何移動正在播放的影片</span></a>
    <a href="./guide/routing.html"><strong>跨路由保留</strong><span>切換頁面也不會遺失</span></a>
  </nav>
</div>
