---
layout: home
title: DOM 不变，位置焕新
hero:
  name: React Preserve Portal
  text: 移动 UI，保留状态。
  tagline: 把 React 组件移到页面的另一处，而不重新挂载。视频继续播放，输入框里的文字也还在。
  image:
    src: /hero.svg
    alt: 正在播放的视频从主视图移入迷你播放器，播放没有中断
  actions:
    - theme: brand
      text: 开始使用
      link: /zh-cn/guide/quick-start
    - theme: alt
      text: 在线体验
      link: '#compare'
    - theme: alt
      text: API
      link: /zh-cn/api
comparison:
  title: 看起来一样，真的一样吗？
  details: 比较移动组件时，DOM、状态和视频播放会发生什么。
  link: /zh-cn/compare.html
  linkText: 查看详细对比
features:
  - icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="3.5" width="13" height="10" rx="2"/><rect x="11.5" y="12.5" width="10" height="8" rx="2" fill="currentColor" fill-opacity=".18"/><path d="M6 17.5h3.5M7.5 15.5l2 2-2 2"/></svg>
    title: 在 Host 中渲染内容
    details: 把播放器或编辑器放进 Host 一次即可。无论移到哪里，它的状态和 DOM 节点都会保留。
    link: /zh-cn/guide/preservation
    linkText: 了解原理
  - icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 4.5H6.5a2 2 0 0 0-2 2v3.2a2.3 2.3 0 0 1-1.5 2.3 2.3 2.3 0 0 1 1.5 2.3v3.2a2 2 0 0 0 2 2H8M16 4.5h1.5a2 2 0 0 1 2 2v3.2a2.3 2.3 0 0 0 1.5 2.3 2.3 2.3 0 0 0-1.5 2.3v3.2a2 2 0 0 1-2 2H16"/><path d="m9 12 2 2 4-4"/></svg>
    title: 用 Slot 定义目标位置
    details: 在内容可能出现的每个位置放一个空的 Slot，例如主视图和迷你播放器。
    link: /zh-cn/api
    linkText: API 参考
  - icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="3.5" width="19" height="17" rx="2.5"/><path d="M2.5 8h19"/><circle cx="5.5" cy="5.8" r=".5" fill="currentColor"/><circle cx="7.8" cy="5.8" r=".5" fill="currentColor"/><path d="m12.8 10.5-3 4.5h4l-1 3.5 3.2-4.8h-4z"/></svg>
    title: 用 usePortal 选择插槽
    details: 向 setSlotKey 传入插槽名称即可移动内容，传入 null 则隐藏。名称由 TypeScript 检查。
    link: /zh-cn/guide/quick-start
    linkText: 创建你的第一个 Portal
---

<div class="home-lab" id="playground">
  <span class="section-kicker">动手试试</span>
  <h2>边播放，边移动。</h2>
  <p>修改备注，点击计数器，然后选择“移到迷你”。所有内容一起移动，什么都不会重置。</p>
  <PortalPlayground />
  <p class="home-note">有些浏览器保留得较少，隐藏也可能打断播放。请查看<a href="./guide/preservation.html">各浏览器会保留什么</a>。</p>
</div>

<div class="home-lab" id="quick-start">
  <h2>用到你的应用里。</h2>

```sh
npm install @charley-kim/react-preserve-portal
```

  <nav class="home-next" aria-label="下一步">
    <a href="./guide/quick-start.html"><strong>创建你的第一个 Portal</strong><span>五分钟了解 Host、Slot 和 usePortal</span></a>
    <a href="./guide/video-player.html"><strong>添加迷你播放器</strong><span>完整演示如何移动正在播放的视频</span></a>
    <a href="./guide/routing.html"><strong>跨路由保留</strong><span>切换页面也不会丢失</span></a>
  </nav>
</div>
