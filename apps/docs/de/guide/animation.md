---
title: Animation
description: Animiere Verschieben und Ausblenden mit Host animate oder die ganze Seite mit einer View Transition.
---

# Animation

Host lässt den Inhalt vom alten zum neuen Slot gleiten und skaliert ihn. Das funktioniert mit jedem Inhalt und braucht keine weitere Bibliothek.

```tsx
<Player.Host animate>
  <VideoPlayer />
</Player.Host>

// Duration and easing are configurable.
<Player.Host animate={{ duration: 300, easing: 'ease-out' }}>…</Player.Host>
```

## Was man sieht {#what-you-see}

| Situation                                          | Was du siehst                                                                        |
| -------------------------------------------------- | ------------------------------------------------------------------------------------ |
| Verschieben in einen anderen Slot                  | Bewegt sich 450 ms lang mit leichtem Überschwingen, `cubic-bezier(.2,.9,.3,1.08)`    |
| Ausblenden oder erneutes Anzeigen                  | Blendet über die halbe Dauer.                                                        |
| Erneutes Verschieben vor dem Ende                  | Läuft von der momentanen Position des Inhalts weiter                                 |
| Slots unterschiedlicher Größe                      | Skaliert gleichmäßig passend zur Breite, sodass Text und Video nicht verzerrt werden |
| Der Benutzer bevorzugt reduzierte Bewegung         | Keine Animation                                                                      |
| Verschieben aus einem ausgeblendeten Elternelement | Keine Animation                                                                      |

**Während des Ausblendens** bleibt der Inhalt auf der Seite, ignoriert aber Klicks und Tastatur und verliert den Fokus, falls er ihn hatte. `slotKey` wird sofort zu `null`, Code, der ein Video bei `null` pausiert, wird also nicht verzögert. Wird der gewählte Slot selbst entfernt, verschwindet der Inhalt sofort.

**Wenn sich die Höhe des Inhalts mit seiner Breite ändert**, wird zusätzliche Höhe während des Verschiebens aufgedeckt. Wegfallende Höhe verschwindet zu Beginn des Verschiebens.

**Während des Verschiebens wird der Inhalt über der Seite gezeichnet**, sodass Elemente weiter hinten im Dokument ihn unterwegs nicht verdecken. Um die Ebene selbst zu wählen, setze `zIndex` im `style` von Host. Liegt der neue Slot in einem Element mit `overflow: hidden` oder mit eigenem Stapelkontext (etwa durch `position: fixed` oder einen `z-index`), bleibt der Inhalt innerhalb dieses Elements. Verwende eine [View Transition](#view-transition), wenn er eine solche Grenze überqueren muss.

**Leistung.** Die Bibliothek misst einmal vor und einmal nach einem Verschieben, nicht in jedem Frame. Die Animation ändert nur `transform`, `opacity` und `clip-path` und löst daher keine Layout-Berechnung aus, während sie läuft. Ohne `animate` wird nichts gemessen.

## View Transition {#view-transition}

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
