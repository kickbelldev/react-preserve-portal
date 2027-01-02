---
layout: home
title: Le même DOM. Une nouvelle destination
hero:
  name: React Preserve Portal
  text: Déplacez votre interface. Gardez son état.
  tagline: Déplacez un composant React ailleurs dans la page sans le remonter. La vidéo continue, et le champ garde son texte.
  image:
    src: /hero.svg
    alt: Une vidéo en cours de lecture passe de la vue principale à un mini-lecteur sans s’arrêter
  actions:
    - theme: brand
      text: Commencer
      link: /fr/guide/quick-start
    - theme: alt
      text: Essayer
      link: '#compare'
    - theme: alt
      text: API
      link: /fr/api
comparison:
  title: L’apparence est la même. Et le reste ?
  details: Comparez ce que deviennent le DOM, l’état et la lecture vidéo quand un composant se déplace.
  link: /fr/compare.html
  linkText: Voir la comparaison détaillée
features:
  - icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="3.5" width="13" height="10" rx="2"/><rect x="11.5" y="12.5" width="10" height="8" rx="2" fill="currentColor" fill-opacity=".18"/><path d="M6 17.5h3.5M7.5 15.5l2 2-2 2"/></svg>
    title: Affichez le contenu dans Host
    details: Placez votre lecteur ou votre éditeur une seule fois dans Host. Il garde son état et ses nœuds DOM, où que vous le déplaciez.
    link: /fr/guide/preservation
    linkText: Comment ça marche
  - icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 4.5H6.5a2 2 0 0 0-2 2v3.2a2.3 2.3 0 0 1-1.5 2.3 2.3 2.3 0 0 1 1.5 2.3v3.2a2 2 0 0 0 2 2H8M16 4.5h1.5a2 2 0 0 1 2 2v3.2a2.3 2.3 0 0 0 1.5 2.3 2.3 2.3 0 0 0-1.5 2.3v3.2a2 2 0 0 1-2 2H16"/><path d="m9 12 2 2 4-4"/></svg>
    title: Définissez les destinations avec Slot
    details: Placez un Slot vide à chaque endroit où le contenu peut apparaître, comme la vue principale et un mini-lecteur.
    link: /fr/api
    linkText: Référence de l’API
  - icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="3.5" width="19" height="17" rx="2.5"/><path d="M2.5 8h19"/><circle cx="5.5" cy="5.8" r=".5" fill="currentColor"/><circle cx="7.8" cy="5.8" r=".5" fill="currentColor"/><path d="m12.8 10.5-3 4.5h4l-1 3.5 3.2-4.8h-4z"/></svg>
    title: Choisissez un slot avec usePortal
    details: Appelez setSlotKey avec le nom d’un slot pour déplacer le contenu, ou avec null pour le masquer. TypeScript vérifie les noms.
    link: /fr/guide/quick-start
    linkText: Créer votre premier portail
---

<div class="home-lab" id="playground">
  <span class="section-kicker">À VOUS DE JOUER</span>
  <h2>Déplacez-le pendant la lecture.</h2>
  <p>Modifiez la note, cliquez sur le compteur, puis choisissez « Vers mini ». Tout se déplace ensemble et rien n’est réinitialisé.</p>
  <PortalPlayground />
  <p class="home-note">Certains navigateurs conservent moins de choses, et masquer peut interrompre la lecture. Voyez <a href="./guide/preservation.html">ce qui est conservé dans chaque navigateur</a>.</p>
</div>

<div class="home-lab" id="quick-start">
  <h2>Ajoutez-le à votre application.</h2>

```sh
npm install @charley-kim/react-preserve-portal
```

  <nav class="home-next" aria-label="Étapes suivantes">
    <a href="./guide/quick-start.html"><strong>Créer votre premier portail</strong><span>Host, Slot et usePortal en cinq minutes</span></a>
    <a href="./guide/video-player.html"><strong>Ajouter un mini-lecteur</strong><span>Déplacer une vidéo en lecture, de bout en bout</span></a>
    <a href="./guide/routing.html"><strong>Le garder entre les routes</strong><span>Survivre à la navigation entre les pages</span></a>
  </nav>
</div>
