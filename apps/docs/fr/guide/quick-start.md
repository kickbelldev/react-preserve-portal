---
title: Démarrage rapide
description: Installez le paquet, puis déplacez un éditeur entre deux destinations dans un exemple React complet.
---

# Démarrage rapide

Déplacez un champ et un compteur entre deux endroits de la page. Aucun fichier vidéo, routeur ni autre bibliothèque n’est nécessaire.

## 1. Installer {#install}

::: code-group

```sh [npm]
npm install @charley-kim/react-preserve-portal
```

```sh [pnpm]
pnpm add @charley-kim/react-preserve-portal
```

```sh [yarn]
yarn add @charley-kim/react-preserve-portal
```

:::

Il vous faut une application avec React et React DOM 18 ou plus récent. Avec TypeScript, utilisez la version 5 ou plus récente.

## 2. Ajouter l’exemple {#add-the-example}

Collez ceci dans `App.tsx`. Avec Next.js, ajoutez `'use client'` en haut du fichier. Gardez `createPortal()` hors du composant ; l’appeler à l’intérieur remonterait le contenu à chaque rendu.

```tsx [App.tsx]
import { useState } from 'react'
import { createPortal } from '@charley-kim/react-preserve-portal'

const Panel = createPortal({
  id: 'editor',
  slots: ['main', 'mini'],
  defaultSlot: 'main',
})

function Editor() {
  const [count, setCount] = useState(0)
  return (
    <div>
      <input aria-label="Note" defaultValue="Edit this before moving" />
      <button onClick={() => setCount(count + 1)}>Count: {count}</button>
    </div>
  )
}

export default function App() {
  const { setSlotKey } = Panel.usePortal()

  return (
    <main>
      <Panel.Host>
        <Editor />
      </Panel.Host>

      <section>
        <h2>Main view</h2>
        <Panel.Slot slotKey="main" style={{ minHeight: 80 }} />
      </section>
      <section>
        <h2>Mini view</h2>
        <Panel.Slot slotKey="mini" style={{ minHeight: 80 }} />
      </section>

      <button onClick={() => setSlotKey('main')}>Show in main</button>
      <button onClick={() => setSlotKey('mini')}>Show in mini</button>
      <button onClick={() => setSlotKey(null)}>Hide</button>
    </main>
  )
}
```

## 3. Vérifier le résultat {#check-the-result}

1. Modifiez la note et augmentez le compteur dans la zone principale.
2. Cliquez sur **Show in mini**. Les deux valeurs doivent suivre le contenu.
3. Cliquez sur **Hide**, puis sur **Show in main**. Les valeurs doivent toujours être là.

Il n’y a qu’un seul `Editor`, dans Host. Les Slots marquent les endroits où il peut apparaître et restent vides : placez les titres et les contenus provisoires à côté.

## Bon à savoir {#good-to-know}

- **Slot de départ.** `defaultSlot: 'main'` affiche le contenu dès le début. Sans lui, le contenu est masqué jusqu’à ce que vous appeliez `setSlotKey`.
- **Durée de vie de Host.** Les valeurs durent aussi longtemps que Host reste monté.
- **Les Slots peuvent arriver plus tard.** Vous pouvez sélectionner un slot avant que son Slot soit monté. Le contenu apparaît dès qu’il l’est.
- **Un ID par portail.** Donnez à chaque portail son propre `id`.
- **Mesure ou focus automatique.** Si le contenu fait l’un ou l’autre lors de son premier rendu, ajoutez [`mountWhen="connected"`](./lifecycle-safety#mount-after-connecting) à Host.

Ensuite, créez [un mini-lecteur](./video-player), reliez-le au [routage](./routing) ou consultez l’[API](../api).
