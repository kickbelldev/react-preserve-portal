---
title: Comment l’état est conservé
description: Voyez ce qui survit à un déplacement dans chaque navigateur, ce que fait le masquage et combien de temps vit le contenu.
---

# Comment l’état est conservé

`Host` crée un élément conteneur et y affiche toujours votre contenu. Sélectionner un autre Slot déplace le conteneur. React continue de rendre dans le même élément, il n’a donc aucune raison de remonter quoi que ce soit.

## Qu’est-ce qui est conservé ? {#what-survives}

Pour un déplacement entre deux Slots présents dans la page :

|                                                               | Chrome et Edge 133+, Firefox 144+ | Safari et versions plus anciennes                        |
| ------------------------------------------------------------- | --------------------------------- | -------------------------------------------------------- |
| Nœuds DOM, état React, valeurs des champs, canvas et WebGL    | Conservés                         | Conservés                                                |
| Focus, position de défilement, curseur de l’éditeur           | Conservés                         | [Restaurés](#without-movebefore)                         |
| Lecture vidéo                                                 | Conservée                         | [Conservée dans la plupart des cas](#without-movebefore) |
| Contenu des iframes, animations CSS                           | Conservés                         | Repartent de zéro                                        |
| Plein écran                                                   | Conservé                          | Se termine                                               |
| Texte en cours de composition, comme en coréen ou en japonais | Peut être interrompu              | Peut être interrompu                                     |

D’autres changements conservent moins de choses :

| Ce qui se passe                                 | Nœuds DOM, état React, canvas | Focus, lecture, iframes |
| ----------------------------------------------- | ----------------------------- | ----------------------- |
| Vous masquez le contenu avec `setSlotKey(null)` | Conservés                     | Peuvent être perdus     |
| Le Slot sélectionné est retiré de la page       | Conservés                     | Peuvent être perdus     |
| `Host` est démonté, ou sa `key` change          | Perdus                        | Perdus                  |

**Ce sur quoi vous pouvez compter.** « Conservé » et « Restauré » sont des promesses : des tests automatiques les vérifient dans de vrais navigateurs, et nous traitons tout manquement comme un bug. « Dans la plupart des cas » et « peut » n’en sont pas : prévoyez ces cas dans votre application.

**Une exception dans Firefox.** Les animations CSS repartent de zéro si le contenu comporte à la fois une `<iframe>` et le `<style>` qui définit leurs `@keyframes`. Firefox se comporte ainsi même avec `moveBefore` seul. Placez ce `<style>` en dehors de `Host`.

**Texte en cours de composition.** Si possible, déplacez le contenu après l’événement `compositionend`. Un déplacement en pleine composition peut couper la syllabe, et les navigateurs ne signalent pas toujours à l’éditeur que la composition est terminée. Dans notre test avec Chromium, Quill n’a pas vu le texte saisi ensuite avant la fin d’une autre composition.

::: warning Masquer n’est pas mettre en pause
Le contenu masqué reste monté. Ses effets, ses minuteurs et ses abonnements continuent. Pour arrêter une vidéo, appelez vous-même `pause()`.
:::

### Navigateurs sans `moveBefore` {#without-movebefore}

Les navigateurs récents disposent de `moveBefore`, qui déplace un élément sans le réinitialiser. La bibliothèque l’utilise quand c’est possible. En décembre 2026, Safari ne le prend pas en charge : la bibliothèque y réinsère donc le conteneur avec `appendChild`, puis répare ce que le navigateur a perdu. C’est une nouveauté de la version 0.6.0.

- **Le focus** revient à l’élément qui l’avait. Cet élément reçoit un nouvel événement `focus`.
- **Les positions de défilement** à l’intérieur du contenu reviennent sans animation, sauf dans un Shadow DOM.
- **La vidéo** continue dans la plupart des cas. La bibliothèque recalcule la mise en page du contenu juste après le déplacement, car sinon Safari peut reconstruire la sortie vidéo et faire sauter ou couper le son pendant environ une seconde. Cela a été testé dans Safari sur macOS et dans le simulateur iOS 27.3, pas sur un iPhone physique.

Les iframes se rechargent, les animations CSS redémarrent et le plein écran se termine. La bibliothèque n’appelle jamais `play()` ni `pause()` à votre place.

Deux réparations s’appliquent aussi aux navigateurs qui ont `moveBefore` : la sélection de texte dans un éditeur `contenteditable` qui a le focus, et les positions de défilement dans les versions de Firefox qui les réinitialisent, comme la 153 ESR.

## Quand un déplacement n’est pas un simple déplacement {#when-a-move-is-not-a-plain-move}

`moveBefore` ne fonctionne que si le conteneur et le nouveau Slot sont tous deux dans le même document. La première apparition, le masquage et le retour après un masquage utilisent toujours `appendChild`. Le déplacement vers un autre document n’est pas pris en charge.

Déplacer un contenu très volumineux prend du temps quelle que soit la méthode, car le navigateur recalcule sa mise en page. Dans notre test sous Chromium, environ 10 000 éléments ont pris à peu près 90 ms.

## Premier rendu {#first-render}

Par défaut, le contenu peut être monté avant que son conteneur soit dans la page. Une taille mesurée dans le premier effet peut alors valoir zéro, et `autoFocus` peut échouer. Utilisez `mountWhen="connected"` pour attendre que le conteneur soit dans la page. Voyez [cycle de vie et responsabilités](./lifecycle-safety#mount-after-connecting).

## Arbre React et arbre DOM {#react-tree-and-dom-tree}

Le contenu appartient à deux arbres à la fois :

- **Le contexte et les événements React** suivent `Host`. Un Provider placé uniquement autour d’un Slot n’atteint pas le contenu.
- **L’héritage CSS et les événements DOM natifs** suivent le Slot, là où se trouve réellement le contenu.

Si le Slot appartient à une autre racine React, les gestionnaires d’événements de cette racine peuvent aussi s’exécuter. La sélection de texte et la saisie IME dans un Shadow DOM ne sont pas garanties.

## Hosts et ID {#hosts-and-ids}

- Utilisez un seul Host par portail. Plusieurs Hosts rendent chacun leur propre contenu mais partagent un même slot sélectionné, et les builds de développement le signalent.
- Utilisez des ID fixes. L’état est stocké par ID jusqu’à la fermeture de la page : ne créez pas un nouvel ID à chaque rendu ni pour chaque élément d’une liste. Si vous y êtes obligé, libérez-le avec [`dispose()`](./lifecycle-safety#dispose).
- Ne changez pas la balise `as` de Host tant qu’il est monté. Pour la changer, donnez à Host une nouvelle `key`, ce qui réinitialise le contenu.

## Accessibilité {#accessibility}

- Placez les Slots de sorte que l’ordre de lecture reste cohérent après un déplacement.
- Masquer retire de la page l’élément qui a le focus. Déplacez le focus à un endroit utile, comme le bouton qui a masqué le contenu.
- La bibliothèque n’ajoute ni piège à focus ni rôles ARIA.
