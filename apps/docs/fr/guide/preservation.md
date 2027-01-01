---
title: Comment l’état est conservé
description: Voyez ce qui survit à un déplacement dans chaque navigateur, ce que fait le masquage et combien de temps vit le contenu.
---

# Comment l’état est conservé

`Host` crée un élément conteneur et y affiche toujours votre contenu. Sélectionner un autre Slot déplace le conteneur. React continue de rendre dans le même élément, il n’a donc aucune raison de remonter quoi que ce soit.

## Qu’est-ce qui est conservé ? {#what-survives}

Pour un déplacement entre deux Slots présents dans la page :

|                                                               | Chrome et Edge 133+, Firefox 144+           | Safari et versions plus anciennes                        |
| ------------------------------------------------------------- | ------------------------------------------- | -------------------------------------------------------- |
| Nœuds DOM, état React, valeurs des champs, canvas et WebGL    | Conservés                                   | Conservés                                                |
| Focus, position de défilement, curseur de l’éditeur           | Conservés                                   | [Restaurés](#without-movebefore)                         |
| Lecture vidéo                                                 | Conservée                                   | [Conservée dans la plupart des cas](#without-movebefore) |
| Contenu des iframes, animations CSS                           | Conservés                                   | Repartent de zéro                                        |
| Plein écran                                                   | Conservé                                    | Se termine                                               |
| Texte en cours de composition, comme en coréen ou en japonais | Peut être [dupliqué ou coupé](#composition) | Peut être interrompu                                     |

D’autres changements conservent moins de choses :

| Ce qui se passe                                 | Nœuds DOM, état React, canvas | Focus, lecture, iframes |
| ----------------------------------------------- | ----------------------------- | ----------------------- |
| Vous masquez le contenu avec `setSlotKey(null)` | Conservés                     | Peuvent être perdus     |
| Le Slot sélectionné est retiré de la page       | Conservés                     | Peuvent être perdus     |
| `Host` est démonté, ou sa `key` change          | Perdus                        | Perdus                  |

**Ce sur quoi vous pouvez compter.** « Conservé » et « Restauré » sont des promesses : des tests automatiques les vérifient dans de vrais navigateurs, et nous traitons tout manquement comme un bug. « Dans la plupart des cas » et « peut » n’en sont pas : prévoyez ces cas dans votre application.

**Une exception dans Firefox.** Les animations CSS repartent de zéro si le contenu comporte à la fois une `<iframe>` et le `<style>` qui définit leurs `@keyframes`. Firefox se comporte ainsi même avec `moveBefore` seul. Placez ce `<style>` en dehors de `Host`.

::: warning Masquer n’est pas mettre en pause
Le contenu masqué reste monté. Ses effets, ses minuteurs et ses abonnements continuent. Pour arrêter une vidéo, appelez vous-même `pause()`.
:::

### Texte en cours de composition {#composition}

Les méthodes de saisie du coréen, du japonais et du chinois forment une lettre en plusieurs frappes. Évitez de déplacer un éditeur pendant ce temps.

- **Chromium** peut laisser des lettres inachevées dans un éditeur `contenteditable`, comme TipTap ou Quill. En déplaçant à chaque touche pendant la saisie de `안`, nous avons obtenu `ㅇ아안`. Un simple `<input>` est resté correct.
- **Firefox** peut couper la lettre, comme dans `ㅇㅏㄴ`.
- **Safari** sur macOS et la vue web d’une application sur un iPhone ont gardé un texte correct dans nos tests en coréen.

Les navigateurs font de même avec `moveBefore` seul. Si un déplacement peut survenir pendant la saisie, attendez que la lettre soit terminée :

```tsx
import { useEffect } from 'react'

let composing = false
let next: 'page' | 'dock' | null = null
let timer = 0

// À utiliser à la place de Notes.setSlotKey, aussi pour masquer.
export function moveNotes(slot: 'page' | 'dock' | null) {
  if (composing && slot) {
    next = slot
    return
  }
  stopWaiting() // Masquer n’attend pas.
  Notes.setSlotKey(slot)
}

function stopWaiting() {
  clearTimeout(timer)
  composing = false
  next = null
}

export function NotesHost() {
  useEffect(() => stopWaiting, []) // Annule l’attente au démontage.
  return (
    <Notes.Host>
      <div
        onCompositionStart={() => {
          clearTimeout(timer)
          composing = true
        }}
        onCompositionEnd={() => {
          clearTimeout(timer)
          timer = window.setTimeout(() => {
            composing = false
            if (next) moveNotes(next)
          }, 100)
        }}
      >
        <Editor />
      </div>
    </Notes.Host>
  )
}
```

Gardez cette courte attente. Firefox peut signaler `compositionend` un peu avant l’arrivée de la lettre, et un déplacement à cet instant la fait disparaître.

### Navigateurs sans `moveBefore` {#without-movebefore}

Les navigateurs récents disposent de [`moveBefore`](https://developer.mozilla.org/en-US/docs/Web/API/Element/moveBefore), qui déplace un élément sans le réinitialiser. La bibliothèque l’utilise quand c’est possible. En décembre 2026, Safari ne le prend pas en charge : la bibliothèque y réinsère donc le conteneur avec `appendChild`, puis répare ce que le navigateur a perdu.

- **Le focus** revient à l’élément qui l’avait. Cet élément reçoit un nouvel événement `focus`.
- **Les positions de défilement** à l’intérieur du contenu reviennent sans animation, sauf dans un Shadow DOM.
- **La vidéo** continue dans la plupart des cas. La bibliothèque recalcule la mise en page du contenu juste après le déplacement, car sinon Safari peut reconstruire la sortie vidéo et faire sauter ou couper le son pendant environ une seconde. Cela a été testé dans Safari sur macOS, dans le simulateur iOS 27.3 et dans la vue web d’une application sur un iPhone.

Les iframes se rechargent, les animations CSS redémarrent et le plein écran se termine. La bibliothèque n’appelle jamais `play()` ni `pause()` à votre place.

Deux réparations s’appliquent aussi aux navigateurs qui ont `moveBefore` : la sélection de texte dans un éditeur `contenteditable` qui a le focus, et les positions de défilement dans les versions de Firefox qui les réinitialisent, comme la 153 ESR.

## Quand un déplacement n’est pas un simple déplacement {#when-a-move-is-not-a-plain-move}

`moveBefore` ne fonctionne que si le conteneur et le nouveau Slot sont tous deux dans le même document. La première apparition, le masquage et le retour après un masquage utilisent toujours `appendChild`. Le déplacement vers un autre document n’est pas pris en charge.

Déplacer un contenu très volumineux prend du temps quelle que soit la méthode, car le navigateur recalcule sa mise en page. Dans notre test sous Chromium, environ 10 000 éléments ont pris à peu près 90 ms.

## Arbre React et arbre DOM {#react-tree-and-dom-tree}

Le contenu appartient à deux arbres à la fois :

- **Le contexte et les événements React** suivent `Host`. Un Provider placé uniquement autour d’un Slot n’atteint pas le contenu.
- **L’héritage CSS et les événements DOM natifs** suivent le Slot, là où se trouve réellement le contenu.

## Accessibilité {#accessibility}

- Placez les Slots de sorte que l’ordre de lecture reste cohérent après un déplacement.
- Masquer retire de la page l’élément qui a le focus. Déplacez le focus à un endroit utile, comme le bouton qui a masqué le contenu.
- La bibliothèque n’ajoute ni piège à focus ni rôles ARIA.
