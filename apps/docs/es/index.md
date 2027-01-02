---
layout: home
title: El mismo DOM. Un nuevo destino
hero:
  name: React Preserve Portal
  text: Mueve tu interfaz. Conserva su estado.
  tagline: Mueve un componente de React a otro lugar de la página sin volver a montarlo. El vídeo sigue reproduciéndose y el campo conserva su texto.
  image:
    src: /hero.svg
    alt: Un vídeo en reproducción pasa de la vista principal a un minirreproductor sin detenerse
  actions:
    - theme: brand
      text: Empezar
      link: /es/guide/quick-start
    - theme: alt
      text: Pruébalo
      link: '#compare'
    - theme: alt
      text: API
      link: /es/api
comparison:
  title: Parece igual. ¿Lo es?
  details: Compara qué pasa con el DOM, el estado y la reproducción del vídeo cuando se mueve un componente.
  link: /es/compare.html
  linkText: Ver la comparación detallada
features:
  - icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="3.5" width="13" height="10" rx="2"/><rect x="11.5" y="12.5" width="10" height="8" rx="2" fill="currentColor" fill-opacity=".18"/><path d="M6 17.5h3.5M7.5 15.5l2 2-2 2"/></svg>
    title: Renderiza el contenido en Host
    details: Coloca tu reproductor o editor en Host una sola vez. Conserva su estado y sus nodos del DOM dondequiera que lo muevas.
    link: /es/guide/preservation
    linkText: Cómo funciona
  - icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 4.5H6.5a2 2 0 0 0-2 2v3.2a2.3 2.3 0 0 1-1.5 2.3 2.3 2.3 0 0 1 1.5 2.3v3.2a2 2 0 0 0 2 2H8M16 4.5h1.5a2 2 0 0 1 2 2v3.2a2.3 2.3 0 0 0 1.5 2.3 2.3 2.3 0 0 0-1.5 2.3v3.2a2 2 0 0 1-2 2H16"/><path d="m9 12 2 2 4-4"/></svg>
    title: Define destinos con Slot
    details: Pon un Slot vacío en cada lugar donde pueda aparecer el contenido, como la vista principal y un minirreproductor.
    link: /es/api
    linkText: Referencia de la API
  - icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="3.5" width="19" height="17" rx="2.5"/><path d="M2.5 8h19"/><circle cx="5.5" cy="5.8" r=".5" fill="currentColor"/><circle cx="7.8" cy="5.8" r=".5" fill="currentColor"/><path d="m12.8 10.5-3 4.5h4l-1 3.5 3.2-4.8h-4z"/></svg>
    title: Elige un slot con usePortal
    details: Llama a setSlotKey con el nombre de un slot para mover el contenido, o con null para ocultarlo. TypeScript comprueba los nombres.
    link: /es/guide/quick-start
    linkText: Crea tu primer portal
---

<div class="home-lab" id="playground">
  <span class="section-kicker">PRUÉBALO</span>
  <h2>Muévelo mientras se reproduce.</h2>
  <p>Edita la nota, pulsa el contador y elige «A mini». Todo se mueve junto y nada se reinicia.</p>
  <PortalPlayground />
  <p class="home-note">Algunos navegadores conservan menos, y ocultar puede interrumpir la reproducción. Consulta <a href="./guide/preservation.html">qué se conserva en cada navegador</a>.</p>
</div>

<div class="home-lab" id="quick-start">
  <h2>Añádelo a tu aplicación.</h2>

```sh
npm install @charley-kim/react-preserve-portal
```

  <nav class="home-next" aria-label="Siguientes pasos">
    <a href="./guide/quick-start.html"><strong>Crea tu primer portal</strong><span>Host, Slot y usePortal en cinco minutos</span></a>
    <a href="./guide/video-player.html"><strong>Añade un minirreproductor</strong><span>Mueve un vídeo en reproducción, de principio a fin</span></a>
    <a href="./guide/routing.html"><strong>Consérvalo entre rutas</strong><span>Sobrevive al cambio de página</span></a>
  </nav>
</div>
