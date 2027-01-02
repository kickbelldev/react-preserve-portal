---
layout: home
title: Dasselbe DOM. Ein neuer Ort
hero:
  name: React Preserve Portal
  text: Verschiebe deine UI. Behalte ihren Zustand.
  tagline: Verschiebe eine React-Komponente an eine andere Stelle der Seite, ohne sie neu zu mounten. Das Video läuft weiter, und das Eingabefeld behält seinen Text.
  image:
    src: /hero.svg
    alt: Ein laufendes Video wandert ohne Unterbrechung von der Hauptansicht in einen Miniplayer
  actions:
    - theme: brand
      text: Loslegen
      link: /de/guide/quick-start
    - theme: alt
      text: Ausprobieren
      link: '#compare'
    - theme: alt
      text: API
      link: /de/api
comparison:
  title: Sieht gleich aus. Ist es das auch?
  details: Vergleiche, was mit DOM, Zustand und Videowiedergabe passiert, wenn eine Komponente den Ort wechselt.
  link: /de/compare.html
  linkText: Zum ausführlichen Vergleich
features:
  - icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="3.5" width="13" height="10" rx="2"/><rect x="11.5" y="12.5" width="10" height="8" rx="2" fill="currentColor" fill-opacity=".18"/><path d="M6 17.5h3.5M7.5 15.5l2 2-2 2"/></svg>
    title: Inhalt in Host rendern
    details: Setze deinen Player oder Editor einmal in Host. Er behält seinen State und seine DOM-Knoten, wohin du ihn auch verschiebst.
    link: /de/guide/preservation
    linkText: So funktioniert es
  - icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 4.5H6.5a2 2 0 0 0-2 2v3.2a2.3 2.3 0 0 1-1.5 2.3 2.3 2.3 0 0 1 1.5 2.3v3.2a2 2 0 0 0 2 2H8M16 4.5h1.5a2 2 0 0 1 2 2v3.2a2.3 2.3 0 0 0 1.5 2.3 2.3 2.3 0 0 0-1.5 2.3v3.2a2 2 0 0 1-2 2H16"/><path d="m9 12 2 2 4-4"/></svg>
    title: Ziele mit Slot festlegen
    details: Setze überall dort einen leeren Slot, wo der Inhalt erscheinen kann, zum Beispiel in der Hauptansicht und in einem Miniplayer.
    link: /de/api
    linkText: API-Referenz
  - icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="3.5" width="19" height="17" rx="2.5"/><path d="M2.5 8h19"/><circle cx="5.5" cy="5.8" r=".5" fill="currentColor"/><circle cx="7.8" cy="5.8" r=".5" fill="currentColor"/><path d="m12.8 10.5-3 4.5h4l-1 3.5 3.2-4.8h-4z"/></svg>
    title: Mit usePortal einen Slot wählen
    details: Rufe setSlotKey mit einem Slot-Namen auf, um den Inhalt zu verschieben, oder mit null, um ihn auszublenden. TypeScript prüft die Namen.
    link: /de/guide/quick-start
    linkText: Dein erstes Portal bauen
---

<div class="home-lab" id="playground">
  <span class="section-kicker">AUSPROBIEREN</span>
  <h2>Verschiebe es, während es läuft.</h2>
  <p>Bearbeite die Notiz, klicke auf den Zähler und wähle dann „Zum Miniplayer“. Alles wandert gemeinsam, und nichts wird zurückgesetzt.</p>
  <PortalPlayground />
  <p class="home-note">Manche Browser erhalten weniger, und das Ausblenden kann die Wiedergabe unterbrechen. Sieh nach, <a href="./guide/preservation.html">was in welchem Browser erhalten bleibt</a>.</p>
</div>

<div class="home-lab" id="quick-start">
  <h2>Nutze es in deiner App.</h2>

```sh
npm install @charley-kim/react-preserve-portal
```

  <nav class="home-next" aria-label="Nächste Schritte">
    <a href="./guide/quick-start.html"><strong>Dein erstes Portal bauen</strong><span>Host, Slot und usePortal in fünf Minuten</span></a>
    <a href="./guide/video-player.html"><strong>Einen Miniplayer hinzufügen</strong><span>Ein laufendes Video verschieben, von Anfang bis Ende</span></a>
    <a href="./guide/routing.html"><strong>Über Routen hinweg behalten</strong><span>Übersteht den Seitenwechsel</span></a>
  </nav>
</div>
