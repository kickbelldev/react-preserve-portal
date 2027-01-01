---
title: Référence de l’API
description: Types, valeurs par défaut et comportement de createPortal, Host, Slot, usePortal, useSlotKey, setSlotKey et dispose.
---

# Référence de l’API

Cette page liste toutes les options et leur rôle. Si vous débutez ici, commencez par le [démarrage rapide](./guide/quick-start).

## `createPortal({ id, slots, defaultSlot })` {#createportal-id-slots}

```tsx
import { createPortal } from '@charley-kim/react-preserve-portal'

export const Player = createPortal({ id: 'player', slots: ['main', 'mini'] })
// Returns { id, slots, Host, Slot, usePortal, useSlotKey, setSlotKey, dispose }
// Player.Slot's slotKey: 'main' | 'mini'
```

| Option        | Type                              | Signification                                                                                                                        |
| ------------- | --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `id`          | `string`                          | Clé de partage de l’état au sein d’une instance chargée de la bibliothèque. Utilisez un ID distinct pour chaque portail indépendant. |
| `slots`       | `readonly string[]`               | Clés de slot autorisées. TypeScript 5+ infère automatiquement les littéraux.                                                         |
| `defaultSlot` | Une clé de slot déclarée / aucune | Slot sélectionné au départ. Sans lui, le contenu commence masqué. Depuis la 0.6.0.                                                   |

Appelez-la une seule fois, hors des composants. L’appeler pendant le rendu crée de nouveaux types de composants et remonte le contenu. TypeScript vérifie les noms de slots ; les valeurs en JavaScript simple ne sont pas vérifiées.

### Démarrer dans un slot {#default-slot}

Affichez le contenu dès le début, sans appeler `setSlotKey`. Depuis la 0.6.0.

```tsx
const Player = createPortal({
  id: 'player',
  slots: ['main', 'mini'],
  defaultSlot: 'main',
})
```

- L’option s’applique une fois, à la création de l’état du portail. Remonter Host garde le slot actuel.
- Si vous appelez `setSlotKey` avant le montage, c’est ce slot qui est utilisé.
- Le serveur part du même slot, donc l’hydratation correspond.
- Avec `animate`, cette première apparition ne se fait pas en fondu.
- Si plusieurs appels à `createPortal` partagent un ID, donnez-leur le même `defaultSlot`.

## `Host`

```tsx
<Player.Host>
  <VideoPlayer />
</Player.Host>
```

| Prop        | Type / défaut                                | Signification                                                                                                           |
| ----------- | -------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `children`  | `ReactNode`                                  | Contenu à conserver. Fournissez soit `children`, soit `node`.                                                           |
| `node`      | `ReactNode`                                  | Prop de contenu gardée pour la compatibilité. Obsolète ; voir [par quoi la remplacer](./migration#from-0-6-1-to-0-6-2). |
| `as`        | Balise HTML / `'div'`                        | Balise du conteneur, choisie à la création. Ne la changez pas tant qu’il est monté.                                     |
| `className` | `string`                                     | Classe du conteneur qui entoure le contenu. Depuis la 0.6.0.                                                            |
| `style`     | `CSSProperties`                              | Style en ligne de ce conteneur. Depuis la 0.6.0.                                                                        |
| `mountWhen` | `'immediate' \| 'connected'` / `'immediate'` | Monte le contenu immédiatement, ou attend la première connexion au document.                                            |
| `animate`   | `boolean \| { duration, easing }` / `false`  | Anime de l’ancienne position à la nouvelle lors d’un changement de slot. Voir [ci-dessous](#animate).                   |

`mountWhen="connected"` est utile quand le contenu se mesure ou utilise `autoFocus` à son premier rendu. [Détails](./guide/lifecycle-safety#mount-after-connecting).

Host n’accepte ni autres attributs HTML ni ref. Placez les événements et les attributs ARIA sur votre contenu ou sur le Slot. Côté serveur, Host ne rend rien.

### Remplir un slot {#fill-slot}

Le conteneur de Host se trouve entre le Slot et votre contenu. Un contenu en `height: 100%` a besoin que ce conteneur ait lui aussi une hauteur :

```tsx
<Player.Host style={{ height: '100%' }}>
  <video src="/video.mp4" style={{ width: '100%', height: '100%' }} />
</Player.Host>
<Player.Slot slotKey="main" style={{ height: 360 }} />
```

`style` fonctionne comme sur n’importe quel élément React. Le changer ne remonte pas le contenu.

Avec `animate`, ne définissez pas `transform`, `opacity` ou `clip-path` ici, car l’animation les utilise. Définissez-les plutôt sur votre contenu.

### Animation de déplacement {#animate}

Host fait glisser et redimensionne le contenu de l’ancien Slot au nouveau. Cela fonctionne avec n’importe quel contenu, sans autre bibliothèque. Depuis la 0.5.0.

```tsx
<Player.Host animate>
  <VideoPlayer />
</Player.Host>

// Duration and easing are configurable.
<Player.Host animate={{ duration: 300, easing: 'ease-out' }}>…</Player.Host>
```

| Situation                                | Ce que vous voyez                                                                      |
| ---------------------------------------- | -------------------------------------------------------------------------------------- |
| Déplacement vers un autre Slot           | Se déplace pendant 450 ms avec un léger dépassement, `cubic-bezier(.2,.9,.3,1.08)`     |
| Masquage, ou nouvel affichage            | Fondu pendant la moitié de la durée. Le fondu au masquage existe depuis la 0.6.0.      |
| Nouveau déplacement avant la fin         | Continue depuis la position actuelle du contenu                                        |
| Slots de tailles différentes             | Mise à l’échelle uniforme selon la largeur : le texte et la vidéo ne sont pas déformés |
| L’utilisateur préfère moins d’animations | Aucune animation                                                                       |
| Départ d’un parent masqué                | Aucune animation                                                                       |

**Pendant le fondu de sortie**, le contenu reste dans la page, mais ignore les clics et le clavier, et perd le focus s’il l’avait. `slotKey` devient `null` tout de suite : le code qui met une vidéo en pause sur `null` n’est donc pas retardé. Si le Slot sélectionné est lui-même démonté, le contenu est retiré immédiatement.

**Si la hauteur du contenu change avec sa largeur**, la hauteur supplémentaire se dévoile pendant le déplacement (depuis la 0.6.0). La hauteur perdue disparaît au début du déplacement.

**Le contenu est dessiné au-dessus de la page pendant son déplacement** : les éléments situés plus loin dans le document ne le recouvrent donc pas en chemin. Pour choisir vous-même le niveau, définissez `zIndex` dans le `style` de Host. Si le nouveau Slot se trouve dans un élément avec `overflow: hidden` ou avec son propre contexte d’empilement (comme `position: fixed` ou un `z-index`), le contenu reste à l’intérieur de cet élément. Utilisez une [View Transition](./guide/web-platform) s’il doit franchir une telle limite.

**Performances.** La bibliothèque mesure une fois avant et une fois après un déplacement, pas à chaque image. L’animation ne change que `transform`, `opacity` et `clip-path` : elle ne provoque donc aucun recalcul de mise en page. Sans `animate`, rien n’est mesuré.

## `Slot`

```tsx
<Player.Slot
  slotKey="main"
  as="section"
  className="player-area"
  aria-label="Player"
/>
```

| Prop           | Type / défaut                        | Signification                                                                |
| -------------- | ------------------------------------ | ---------------------------------------------------------------------------- |
| `slotKey`      | Une clé de slot déclarée             | Identifie cette destination.                                                 |
| `as`           | Balise HTML / `'div'`                | Balise de la destination. Utilisez un élément qui peut contenir des enfants. |
| `ref`          | `Ref` correspondant à la balise      | Reçoit l’élément de destination, par exemple pour le mesurer.                |
| Attributs HTML | `HTMLAttributes` propres à la balise | `className`, `id`, événements, ARIA, attributs data, etc.                    |

Un Slot doit rester vide. `children` et `dangerouslySetInnerHTML` sont des erreurs de type et lèvent une exception à l’exécution. Placez les contenus provisoires à côté.

Pour utiliser un élément que React ne rend pas, [enregistrez-le vous-même](#register-an-external-dom-destination).

**Quand deux Slots partagent une clé**, le dernier enregistré l’emporte. Quand il est démonté, le contenu revient au précédent : des Slots qui se chevauchent pendant une animation de sortie ne perdent donc pas le contenu.

**Avertissements de développement.** Les builds de développement signalent une seule fois :

- plus d’un Host pour un ID
- une clé de slot non déclarée
- un même ID créé avec des `slots` différents
- un Host dont la balise `as` change après le montage

## `usePortal()`

```tsx
const { slotKey, setSlotKey, targets, registerTarget } = Player.usePortal()
```

| Membre                         | Type                                | Comportement                                                                                                                                                             |
| ------------------------------ | ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `slotKey`                      | Clé de slot ou `null`               | Sélection actuelle ; au départ `defaultSlot` ou `null`.                                                                                                                  |
| `setSlotKey(key)`              | `(key: SlotKey \| null) => void`    | Sélectionne une destination, ou masque avec `null`.                                                                                                                      |
| `returnPath`                   | `string \| null`                    | Métadonnée facultative pour le routeur ; au départ `null`. Obsolète ; voir [par quoi la remplacer](./migration#from-0-6-1-to-0-6-2).                                     |
| `setReturnPath(path)`          | `(string \| null) => void`          | Définit la métadonnée sans changer l’URL. Obsolète ; voir [par quoi la remplacer](./migration#from-0-6-1-to-0-6-2).                                                      |
| `targets`                      | `ReadonlyMap<SlotKey, HTMLElement>` | Instantané des destinations enregistrées. Ne le modifiez pas.                                                                                                            |
| `registerTarget(key, element)` | Renvoie `() => void`                | Enregistre une destination manuelle et renvoie un nettoyage qui ne retire que cet enregistrement.                                                                        |
| `unregisterTarget(key)`        | `(key: SlotKey) => void`            | Retire tous les enregistrements d’une clé. Obsolète ; voir [par quoi la remplacer](./migration#from-0-6-1-to-0-6-2).                                                     |
| `reset()`                      | `() => void`                        | Masque le contenu et efface `returnPath`. Garde les destinations et l’état interne du contenu. Obsolète ; voir [par quoi la remplacer](./migration#from-0-6-1-to-0-6-2). |

**Le contenu est-il dans la page ?** `slotKey` dit seulement ce qui est sélectionné. Le Slot peut être absent ou masqué. Utilisez `slotKey !== null && targets.has(slotKey)` pour vérifier que le Slot sélectionné est monté.

**Dépendances d’effet.** Les fonctions ne changent jamais, et l’objet renvoyé ne change que si l’état change. Vous pouvez utiliser les unes ou l’autre comme dépendance.

**Nouveaux rendus.** Le hook se met à jour à chaque changement de ce portail, y compris l’enregistrement d’un Slot. Pour suivre uniquement la sélection, utilisez [`useSlotKey()`](#use-slot-key).

### Enregistrer une destination DOM externe {#register-an-external-dom-destination}

À utiliser quand la destination est un élément que React ne rend pas. Pour tout le reste, utilisez `Slot`.

```tsx
import { useEffect } from 'react'

function ExternalTarget({ element }: { element: HTMLElement | null }) {
  const { registerTarget } = Player.usePortal()
  useEffect(() => {
    if (!element) return
    return registerTarget('mini', element)
  }, [element, registerTarget])
  return null
}
```

Renvoyez la fonction de nettoyage depuis votre effet. Elle ne retire que son propre enregistrement.

L’élément doit être dans le même document que Host, et hors du conteneur du portail. Sinon, le déplacement lève une erreur avant tout changement.

## `useSlotKey()` {#use-slot-key}

```tsx
const slotKey = Player.useSlotKey() // 'main' | 'mini' | null
```

Renvoie le slot sélectionné et ne provoque un nouveau rendu que lorsqu’il change. Depuis la 0.6.0.

Utilisez-le à la place de `usePortal()` quand un composant a seulement besoin de savoir quel slot est sélectionné. C’est important dans les listes où chaque ligne monte un Slot, car `usePortal()` provoque un rendu pour chacun. Pour déplacer aussi le contenu, combinez-le avec [`setSlotKey`](#set-slot-key).

## `setSlotKey(key)` {#set-slot-key}

Déplace le contenu depuis n’importe où, comme un callback du routeur ou un raccourci clavier. Depuis la 0.6.0.

```tsx
window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') Player.setSlotKey('mini')
})
```

- Vous pouvez l’appeler avant le montage de Host ou d’un Slot.
- Appelez-le depuis des événements ou des effets, pas pendant le rendu.
- Ne l’appelez pas côté serveur, où les requêtes partagent le même état.
- Il fonctionne encore après `dispose()`. L’action de `usePortal()`, non.

## `dispose(): boolean`

Libère l’état d’un ID que vous n’utilisez plus, dans les applications qui créent des portails dynamiquement. Déplacer, masquer et changer de route n’en ont pas besoin.

```tsx
// After all React owners of this ID have unmounted:
root.unmount()
cleanupManualTarget()
const released = Player.dispose()
```

Renvoie `true` quand l’état a disparu, et `false` tant que quelque chose l’utilise encore. Voyez les règles dans [libérer un ID](./guide/lifecycle-safety#dispose).

## Types publics {#public-types}

Importez `CreatePortalOptions`, `HostProps`, `PortalAnimation`, `SlotProps`, `UsePortalReturn` et `TypedPortal` avec `import type` depuis la racine du paquet. Les chemins internes du store et des composants ne font pas partie de l’API publique.
