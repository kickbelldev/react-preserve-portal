---
layout: home
title: DOM はそのまま、場所だけ新しく
hero:
  name: React Preserve Portal
  text: UI を動かしても、状態はそのまま。
  tagline: React コンポーネントを再マウントせずに、ページ内の別の場所へ移します。動画は再生を続け、入力した文字も残ります。
  image:
    src: /hero.svg
    alt: 再生中の動画が、止まらずにメイン表示からミニプレーヤーへ移動する様子
  actions:
    - theme: brand
      text: はじめる
      link: /ja/guide/quick-start
    - theme: alt
      text: 試してみる
      link: '#compare'
    - theme: alt
      text: API
      link: /ja/api
comparison:
  title: 見た目は同じ。中身も同じ？
  details: コンポーネントを移すと、DOM、状態、動画の再生がどうなるかを比べてみましょう。
  link: /ja/compare.html
  linkText: 詳しい比較を見る
features:
  - icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="3.5" width="13" height="10" rx="2"/><rect x="11.5" y="12.5" width="10" height="8" rx="2" fill="currentColor" fill-opacity=".18"/><path d="M6 17.5h3.5M7.5 15.5l2 2-2 2"/></svg>
    title: Host にコンテンツを置く
    details: プレーヤーやエディターを Host に一度だけ置きます。どこへ移しても、状態と DOM ノードはそのままです。
    link: /ja/guide/preservation
    linkText: 仕組みを見る
  - icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 4.5H6.5a2 2 0 0 0-2 2v3.2a2.3 2.3 0 0 1-1.5 2.3 2.3 2.3 0 0 1 1.5 2.3v3.2a2 2 0 0 0 2 2H8M16 4.5h1.5a2 2 0 0 1 2 2v3.2a2.3 2.3 0 0 0 1.5 2.3 2.3 2.3 0 0 0-1.5 2.3v3.2a2 2 0 0 1-2 2H16"/><path d="m9 12 2 2 4-4"/></svg>
    title: Slot で表示場所を決める
    details: メイン表示やミニプレーヤーなど、コンテンツが現れる場所ごとに空の Slot を置きます。
    link: /ja/api
    linkText: API リファレンス
  - icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="3.5" width="19" height="17" rx="2.5"/><path d="M2.5 8h19"/><circle cx="5.5" cy="5.8" r=".5" fill="currentColor"/><circle cx="7.8" cy="5.8" r=".5" fill="currentColor"/><path d="m12.8 10.5-3 4.5h4l-1 3.5 3.2-4.8h-4z"/></svg>
    title: usePortal で場所を選ぶ
    details: setSlotKey にスロット名を渡すと移動し、null を渡すと隠れます。名前は TypeScript がチェックします。
    link: /ja/guide/quick-start
    linkText: 最初のポータルを作る
---

<div class="home-lab" id="playground">
  <span class="section-kicker">試してみよう</span>
  <h2>再生したまま動かす。</h2>
  <p>メモを書き換え、カウンターを押してから「ミニへ」を選んでください。すべてが一緒に移動し、何もリセットされません。</p>
  <PortalPlayground />
  <p class="home-note">ブラウザによっては保たれるものが少なく、隠すと再生が途切れることがあります。<a href="./guide/preservation.html">ブラウザごとに保たれるもの</a>をご覧ください。</p>
</div>

<div class="home-lab" id="quick-start">
  <h2>自分のアプリで使ってみる。</h2>

```sh
npm install @charley-kim/react-preserve-portal
```

  <nav class="home-next" aria-label="次のステップ">
    <a href="./guide/quick-start.html"><strong>最初のポータルを作る</strong><span>Host、Slot、usePortal を 5 分で</span></a>
    <a href="./guide/video-player.html"><strong>ミニプレーヤーを追加する</strong><span>再生中の動画を移す、一通りの手順</span></a>
    <a href="./guide/routing.html"><strong>ページをまたいで保つ</strong><span>ページを移動しても消えない</span></a>
  </nav>
</div>
