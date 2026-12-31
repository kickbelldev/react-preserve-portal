---
title: Schnellstart
description: Installiere das Paket und verschiebe in einem vollständigen React-Beispiel einen Editor zwischen zwei Zielen.
---

# Schnellstart

Verschiebe ein Eingabefeld und einen Zähler zwischen zwei Stellen der Seite. Du brauchst keine Videodatei, keinen Router und keine weitere Bibliothek.

## 1. Installieren {#install}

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

Du brauchst eine App mit React und React DOM 18 oder neuer. Mit TypeScript verwende 5 oder neuer.

## 2. Beispiel einfügen {#add-the-example}

Füge das in `App.tsx` ein. In Next.js ergänze oben `'use client'`. Lass `createPortal()` außerhalb der Komponente; ein Aufruf darin würde den Inhalt bei jedem Rendern neu mounten.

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

## 3. Ergebnis prüfen {#check-the-result}

1. Bearbeite im Hauptbereich die Notiz und erhöhe den Zähler.
2. Klicke auf **Show in mini**. Beide Werte sollten mit dem Inhalt mitwandern.
3. Klicke auf **Hide** und dann auf **Show in main**. Die Werte sollten noch da sein.

Es gibt nur einen `Editor`, und zwar in Host. Slots markieren, wo er erscheinen kann, und bleiben leer. Setze Überschriften und Platzhalter daneben.

## Gut zu wissen {#good-to-know}

- **Start-Slot.** `defaultSlot: 'main'` zeigt den Inhalt von Anfang an. Ohne diese Option bleibt er ausgeblendet, bis du `setSlotKey` aufrufst.
- **Lebensdauer von Host.** Die Werte bleiben so lange erhalten, wie Host gemountet ist.
- **Slots dürfen später kommen.** Du kannst einen Slot wählen, bevor sein Slot-Element gemountet ist. Der Inhalt erscheint, sobald es so weit ist.
- **Eine ID pro Portal.** Gib jedem Portal eine eigene `id`.
- **Messen oder Autofokus.** Wenn der Inhalt beim ersten Rendern eines von beidem tut, ergänze [`mountWhen="connected"`](./lifecycle-safety#mount-after-connecting) an Host.

Als Nächstes kannst du [einen Miniplayer](./video-player) bauen, ihn mit dem [Routing](./routing) verbinden oder in der [API](../api) nachschlagen.
