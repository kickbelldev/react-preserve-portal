---
title: Dépannage
description: Corrigez un contenu absent, un état réinitialisé, un focus perdu ou des iframes qui se rechargent.
---

# Dépannage

## Rien n’apparaît {#nothing-appears}

Vérifiez dans cet ordre :

1. **Un slot est-il sélectionné ?** Sans [`defaultSlot`](../api#default-slot), le contenu reste masqué jusqu’à ce que vous appeliez `setSlotKey('main')`.
2. **Un Slot avec cette clé est-il monté ?** Vous pouvez sélectionner un slot avant qu’il existe, mais le contenu n’apparaît qu’une fois le Slot présent.
3. **Le Slot est-il visible ?** Cherchez `display: none` ou une taille nulle sur le Slot et ses parents.

Ce code vous indique de quel cas il s’agit :

```tsx
const { slotKey, targets } = Player.usePortal()
const target = slotKey === null ? undefined : targets.get(slotKey)
// slotKey is null: nothing is selected.
// target is undefined: no Slot is registered for that key.
// target.isConnected is false: the Slot is not on the page.
```

Ne faites pas glisser le conteneur du portail dans les outils de développement. La bibliothèque ne le remarque pas, et son état ne correspond plus à la page.

## L’état est réinitialisé quand le contenu se déplace {#state-resets-when-the-content-moves}

Quelque chose remonte le contenu. Causes fréquentes :

- `createPortal()` est appelé dans un composant. Sortez-le.
- Host est rendu sous condition, ou sa `key` change.
- Le type de composant ou la `key` du contenu lui-même change.
- Le routeur remplace le layout qui contient Host.

En développement, Strict Mode exécute les effets une fois de plus. Ce n’est pas un remontage. Pour en être sûr, regardez si un input non contrôlé garde son texte.

## Une iframe se recharge ou le focus est perdu {#an-iframe-reloads-or-focus-is-lost}

Les iframes ne gardent leur page que si toutes ces conditions sont réunies :

- le navigateur prend en charge `moveBefore` (ce n’est pas le cas de Safari)
- les deux Slots sont dans la page au moment du déplacement
- le contenu n’est pas masqué entre-temps

Gardez donc les deux Slots montés, et ne retirez pas l’ancien en premier. Depuis la 0.6.0, le focus est [aussi restauré dans Safari](./preservation#without-movebefore), mais les iframes s’y rechargent toujours.

## Une vidéo ou un minuteur continue une fois masqué {#a-video-or-timer-keeps-running-while-hidden}

Masquer ne démonte pas le contenu. Arrêtez vous-même le travail quand `slotKey` devient `null`. Le [guide vidéo](./video-player) contient un exemple complet.

Un slot peut aussi être sélectionné alors que son Slot n’est pas visible : `slotKey !== null` ne veut donc pas dire que le contenu est visible.

## Réafficher le contenu après l’avoir masqué {#showing-content-again-after-reset}

Appelez `setSlotKey('main')`. Les Slots restent enregistrés après `setSlotKey(null)`.

`setSlotKey(null)` n’efface pas l’état interne de votre contenu. Pour cela, ajoutez au contenu une action de réinitialisation ou changez sa `key`.

## Le contenu apparaît dans le mauvais Slot {#content-appears-in-the-wrong-slot}

Vérifiez si deux Slots montés utilisent le même ID de portail et la même clé. Le dernier enregistré l’emporte. Quand il est démonté, le contenu revient au précédent. Les builds de développement affichent un avertissement pour les clés non déclarées et pour plusieurs Hosts avec un même ID.

Si vous enregistrez vous-même des éléments, utilisez [la fonction de nettoyage renvoyée par `registerTarget`](../api#register-an-external-dom-destination), et ne modifiez jamais directement la map `targets`.

## Les commandes ne correspondent pas à l’état de la vidéo {#playback-controls-disagree-with-the-video}

- Prenez l’état dans les événements `play`, `pause` et `ended` de la vidéo. N’inversez pas un booléen au clic.
- Gérez la promesse renvoyée par `play()`. Les règles de lecture automatique, une nouvelle source ou une erreur réseau peuvent la rejeter.
- Mettez en pause avant de fermer le lecteur. Le navigateur peut mettre de lui-même en pause une vidéo masquée.
- Ignorez le résultat d’un ancien appel à `play()` une fois la source changée.

Le [guide vidéo](./video-player) évite la plupart de ces problèmes en utilisant les commandes du navigateur.

## Erreurs de types CommonJS avec NodeNext {#commonjs-type-errors-with-nodenext}

Passez à la version 0.4.1 ou plus récente. La version 0.4.0 fournissait un mauvais format de déclaration pour `require`. Voyez les [notes de migration](../migration).

## Signaler un bug {#report-a-bug}

Ouvrez une [issue GitHub](https://github.com/kickbelldev/react-preserve-portal/issues) avec :

- les versions de la bibliothèque, de React et du navigateur
- du code qui reproduit le problème
- le Host et les Slots montés avant et après le déplacement

N’incluez ni données privées ni identifiants.
