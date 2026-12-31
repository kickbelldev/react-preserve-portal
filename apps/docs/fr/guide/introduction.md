---
title: Introduction
description: Utilisez React Preserve Portal pour déplacer un composant ailleurs dans la page sans le remonter.
---

# Introduction

React Preserve Portal **déplace un composant React ailleurs dans la page sans le remonter**. Une vidéo continue, un champ garde son texte et l’état du composant est conservé.

## Le problème {#the-problem}

Quand un composant change de parent, React le démonte et en monte un nouveau. Vous pouvez remonter l’état React dans un store puis le restaurer, mais une partie de l’état se trouve dans le nœud DOM lui-même et disparaît avec lui :

- les données chargées par une `<video>` et sa position de lecture
- la page contenue dans une `<iframe>`
- le contexte WebGL d’un `<canvas>`
- le DOM créé par une bibliothèque de cartes ou d’édition
- le curseur, la sélection et la position de défilement du texte en cours de modification

Pour garder tout cela, il faut garder le nœud et le déplacer.

## Comment ça marche {#how-it-works}

Affichez le contenu une seule fois dans un **Host**, et placez des **Slots** vides là où il peut apparaître. Sélectionner un autre Slot y déplace le même nœud DOM.

| Élément              | Rôle                                                                                  |
| -------------------- | ------------------------------------------------------------------------------------- |
| `createPortal()`     | Définit le portail et les noms de ses slots. À appeler une fois, hors des composants. |
| `Player.Host`        | Contient le contenu. Utilisez un seul Host par portail.                               |
| `Player.Slot`        | Marque un endroit où le contenu peut apparaître. Laissez-le vide.                     |
| `Player.usePortal()` | Lit le slot actuel et le change avec `setSlotKey()`.                                  |

Deux Slots sont deux emplacements pour un même lecteur, pas deux lecteurs.

## Comparaison avec le `createPortal` de React {#compared-with-react-s-createportal}

`createPortal(children, target)` de React DOM affiche aussi le contenu ailleurs dans la page. Mais si vous changez `target`, React y voit un portail différent et remonte le contenu.

Cette bibliothèque donne toujours à React le même conteneur, et déplace ce conteneur entre les Slots. React ne voit aucun changement, donc rien n’est remonté.

## Quand l’utiliser {#when-to-use-it}

- Une vidéo en cours de lecture se réduit en mini-lecteur.
- Une iframe, une carte ou un canvas WebGL passe dans un autre panneau, et la recharger est lent.
- Un éditeur se déplace pendant que quelqu’un y écrit.
- Un widget reste actif d’une route à l’autre, mais apparaît à des endroits différents.

Vous n’en avez peut-être pas besoin. Si CSS Grid ou Flex suffisent pour changer la mise en page, ou s’il vous faut une fenêtre modale, un popover ou des onglets, voyez [API du navigateur et alternatives](./web-platform).

## Avant de commencer {#before-you-start}

- Il vous faut React et React DOM **18 ou plus récent**. Avec TypeScript, utilisez la version **5 ou plus récente**.
- Gardez Host monté aussi longtemps que le contenu doit vivre. Pour le routage, cela veut dire un layout partagé.
- Une partie de l’état dépend du navigateur. Safari recharge les iframes, par exemple. Voyez [ce qui est conservé](./preservation#what-survives).

Créez ensuite votre premier portail avec le [démarrage rapide](./quick-start).
