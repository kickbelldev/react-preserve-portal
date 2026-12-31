---
title: Browser-APIs und Alternativen
description: Wähle CSS, React-Portale, moveBefore, View Transition oder Activity, je nach gewünschtem Verhalten.
---

# Browser-APIs und Alternativen

Diese Bibliothek löst ein Problem: Sie verschiebt eine laufende Komponente zu einem anderen Elternelement. Wenn du nur ändern willst, wie etwas aussieht oder wo es erscheint, haben Browser oder React vielleicht schon, was du brauchst.

## Nach Aufgabe wählen {#choose-by-task}

| Aufgabe                                                      | Beginne mit                                                           |
| ------------------------------------------------------------ | --------------------------------------------------------------------- |
| Position oder Reihenfolge in einem responsiven Layout ändern | CSS Grid / Flex; prüfe, ob ein Verschieben im DOM überhaupt nötig ist |
| Ein Menü oder Popover über anderen Elementen anzeigen        | Native Popover API und CSS-Positionierung                             |
| Ein Modal mit Fokusverwaltung öffnen                         | `<dialog>` und `showModal()`                                          |
| Tabs an derselben Stelle aus- und wieder einblenden          | `Activity` in React 19.2 oder neuer                                   |
| Inhalt an einer anderen, festen Stelle im DOM rendern        | `createPortal` von React DOM                                          |
| Dieselbe Komponente samt DOM zwischen Zielen verschieben     | React Preserve Portal                                                 |

Wenn du die Reihenfolge mit CSS änderst, prüfe, ob die Reihenfolge für Tastatur und Screenreader noch sinnvoll ist.

## Wie die Bibliothek `moveBefore` verwendet {#how-the-library-uses-movebefore}

`moveBefore` ist eine Browser-Methode, die ein Element verschiebt, ohne es zurückzusetzen. Die Bibliothek verwendet sie automatisch, wenn beide Slots auf der Seite sind, und weicht sonst auf `appendChild` aus. Ob dein Browser sie unterstützt, prüfst du so:

```ts
const supportsMoveBefore = typeof Element.prototype.moveBefore === 'function'
```

Sieh dir die [Browser-Unterstützung auf MDN](https://developer.mozilla.org/en-US/docs/Web/API/Element/moveBefore#browser_compatibility) an und [was ein Verschieben übersteht](./preservation#what-survives), mit und ohne diese Methode.

## Ein Verschieben animieren {#animate-a-move}

Verwende in den meisten Fällen [`<Host animate>`](../api#animate). Es funktioniert in jedem Browser.

Verwende stattdessen die View Transition des Browsers, wenn andere Teile der Seite mit animiert werden sollen. Rufe dies in einem Klick-Handler mit dem `setSlotKey` aus `Player.usePortal()` auf:

```tsx
import { flushSync } from 'react-dom'

export function moveToMini(setSlotKey: (slot: 'mini') => void) {
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!document.startViewTransition || reduceMotion) {
    setSlotKey('mini')
    return
  }
  const transition = document.startViewTransition(() => {
    flushSync(() => setSlotKey('mini'))
  })
  void transition.ready.catch(() => {})
}
```

`flushSync` sorgt dafür, dass React aktualisiert, bevor der Browser seinen Snapshot macht. Gewöhnliches Verschieben braucht das nicht. In Browsern ohne View Transition oder bei reduzierter Bewegung wandert der Inhalt ohne Animation. In der [Demo](../playground) kannst du es ausprobieren.

## Mit Activity kombinieren {#combining-with-activity}

`Activity` (React 19.2) blendet Inhalt an Ort und Stelle aus. State und DOM bleiben erhalten, Effekte werden aufgeräumt. Zu einem anderen Elternelement verschiebt es den Inhalt nicht.

Ausblenden mit `setSlotKey(null)` ist etwas anderes: Es nimmt den Inhalt von der Seite, lässt aber seine Effekte weiterlaufen. Wenn du beides verwendest, lies [Suspense und Activity](./lifecycle-safety#suspense-and-activity).

## Quellen {#references}

- [MDN: Element.moveBefore](https://developer.mozilla.org/en-US/docs/Web/API/Element/moveBefore)
- [MDN: startViewTransition](https://developer.mozilla.org/en-US/docs/Web/API/Document/startViewTransition)
- [MDN: Popover API](https://developer.mozilla.org/en-US/docs/Web/API/Popover_API)
- [React: Activity](https://react.dev/reference/react/Activity)
- [React: createPortal](https://react.dev/reference/react-dom/createPortal)
