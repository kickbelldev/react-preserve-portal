---
layout: home
title: O mesmo DOM. Um novo destino
hero:
  name: React Preserve Portal
  text: Mova sua interface. Mantenha o estado.
  tagline: Mova um componente React para outro lugar da página sem remontá-lo. O vídeo continua tocando e o campo mantém o texto.
  image:
    src: /hero.svg
    alt: Um vídeo em reprodução passa da visão principal para um miniplayer sem parar
  actions:
    - theme: brand
      text: Começar
      link: /pt-br/guide/quick-start
    - theme: alt
      text: Experimente
      link: '#compare'
    - theme: alt
      text: API
      link: /pt-br/api
comparison:
  title: Parece igual. Será que é?
  details: Compare o que acontece com o DOM, o estado e a reprodução do vídeo quando um componente se move.
  link: /pt-br/compare.html
  linkText: Ver a comparação detalhada
features:
  - icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="3.5" width="13" height="10" rx="2"/><rect x="11.5" y="12.5" width="10" height="8" rx="2" fill="currentColor" fill-opacity=".18"/><path d="M6 17.5h3.5M7.5 15.5l2 2-2 2"/></svg>
    title: Renderize o conteúdo no Host
    details: Coloque seu player ou editor no Host uma única vez. Ele mantém o estado e os nós do DOM para onde quer que você o mova.
    link: /pt-br/guide/preservation
    linkText: Como funciona
  - icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 4.5H6.5a2 2 0 0 0-2 2v3.2a2.3 2.3 0 0 1-1.5 2.3 2.3 2.3 0 0 1 1.5 2.3v3.2a2 2 0 0 0 2 2H8M16 4.5h1.5a2 2 0 0 1 2 2v3.2a2.3 2.3 0 0 0 1.5 2.3 2.3 2.3 0 0 0-1.5 2.3v3.2a2 2 0 0 1-2 2H16"/><path d="m9 12 2 2 4-4"/></svg>
    title: Defina destinos com Slot
    details: Coloque um Slot vazio em cada lugar onde o conteúdo pode aparecer, como a visão principal e um miniplayer.
    link: /pt-br/api
    linkText: Referência da API
  - icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="3.5" width="19" height="17" rx="2.5"/><path d="M2.5 8h19"/><circle cx="5.5" cy="5.8" r=".5" fill="currentColor"/><circle cx="7.8" cy="5.8" r=".5" fill="currentColor"/><path d="m12.8 10.5-3 4.5h4l-1 3.5 3.2-4.8h-4z"/></svg>
    title: Escolha um slot com usePortal
    details: Chame setSlotKey com o nome de um slot para mover o conteúdo, ou com null para ocultá-lo. O TypeScript confere os nomes.
    link: /pt-br/guide/quick-start
    linkText: Crie seu primeiro portal
---

<div class="home-lab" id="playground">
  <span class="section-kicker">EXPERIMENTE</span>
  <h2>Mova enquanto toca.</h2>
  <p>Edite a nota, clique no contador e escolha “Para o mini”. Tudo se move junto, e nada é reiniciado.</p>
  <PortalPlayground />
  <p class="home-note">Alguns navegadores preservam menos, e ocultar pode interromper a reprodução. Veja <a href="./guide/preservation.html">o que é preservado em cada navegador</a>.</p>
</div>

<div class="home-lab" id="quick-start">
  <h2>Adicione ao seu app.</h2>

```sh
npm install @charley-kim/react-preserve-portal
```

  <nav class="home-next" aria-label="Próximos passos">
    <a href="./guide/quick-start.html"><strong>Crie seu primeiro portal</strong><span>Host, Slot e usePortal em cinco minutos</span></a>
    <a href="./guide/video-player.html"><strong>Adicione um miniplayer</strong><span>Mova um vídeo em reprodução, do início ao fim</span></a>
    <a href="./guide/routing.html"><strong>Mantenha entre rotas</strong><span>Sobreviva à navegação entre páginas</span></a>
  </nav>
</div>
