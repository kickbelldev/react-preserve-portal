---
title: Démo interactive
description: Déplacez une note, un compteur et une vidéo pour voir quel état est conservé et ce qui se passe quand on les masque.
---

# Démo interactive

Modifiez la note, cliquez sur le compteur, puis choisissez **Vers mini**. C’est la même carte qui se déplace, et rien de ce qu’elle contient n’est réinitialisé.

<PortalPlayground />

## À essayer {#what-to-try}

- **Déplacez-la.** La note, le compteur et le nombre de déplacements restent. La note est un simple input, et les deux autres sont de l’état React.
- **Masquez-la, puis déplacez-la vers la vue principale.** Tout revient. Masquer retire seulement la carte de la page ; son contenu n’est pas effacé.
- **Lancez la vidéo, puis déplacez-la.** La lecture continue. Quand vous masquez la carte, c’est cette démo qui met la vidéo en pause : appuyez sur Lire pour reprendre.

## L’étiquette en haut {#the-label-at-the-top}

Elle indique si votre navigateur prend en charge `moveBefore`, qui conserve le plus de choses pendant un déplacement. Sans lui, les iframes se rechargent. Voyez [ce qui est conservé](./guide/preservation#what-survives) dans chaque navigateur.

## Les interrupteurs d’animation {#the-animation-switches}

- **Animation de déplacement (FLIP)** est le [`<Host animate>`](./guide/animation) de la bibliothèque. Il fonctionne dans tous les navigateurs.
- **View Transition** est l’effet propre au navigateur, disponible uniquement là où il est pris en charge.

Vous ne pouvez en activer qu’un à la fois. Aucun des deux n’est nécessaire pour garder l’état. Si votre système demande de réduire les animations, l’animation et la lecture automatique sont désactivées, et une vidéo en cours de lecture se met en pause.

## L’utiliser dans votre application {#use-it-in-your-app}

Commencez par le [démarrage rapide](./guide/quick-start), ou suivez le [guide vidéo](./guide/video-player) pour un mini-lecteur. Le code de cette page se trouve dans [playground.tsx](https://github.com/kickbelldev/react-preserve-portal/blob/main/apps/docs/.vitepress/theme/playground.tsx).
