---
title: Lebenszyklus und Zuständigkeit
description: Regeln für erste Messungen, Suspense und Activity, manuelle Ziele und das Freigeben von Portal-IDs.
---

# Lebenszyklus und Zuständigkeit

Für gewöhnliches Verschieben brauchst du diese Seite nicht. Lies sie, wenn du Inhalt beim ersten Rendern misst, Suspense oder Activity verwendest, eigene DOM-Elemente registrierst oder Portal-IDs dynamisch erzeugst.

Eine Regel erklärt das meiste: React ist dafür zuständig, was **im** Container von Host ist, und die Bibliothek dafür, **wo** der Container ist.

## Slots leer lassen {#keep-slots-empty}

Ein Slot akzeptiert weder `children` noch `dangerouslySetInnerHTML`; beides sind Typfehler und lösen zur Laufzeit einen Fehler aus. React würde beim Aktualisieren den Portal-Inhalt überschreiben. Setze Ladeanzeigen und Platzhalter neben den Slot. Auch Code außerhalb von React darf `textContent` oder `innerHTML` eines Slots nicht ändern.

## Warten, bis der Inhalt auf der Seite ist {#mount-after-connecting}

```tsx
<Panel.Host mountWhen="connected">
  <Editor />
</Panel.Host>
```

Standardmäßig (`"immediate"`) kann der Inhalt gemountet werden, bevor sein Container auf der Seite ist. Mit `"connected"` wartet das erste Mounten, sodass Messungen in einem Layout-Effekt und `autoFocus` funktionieren. Das betrifft nur das erste Mounten. Späteres Verschieben und Ausblenden mountet den Inhalt nie neu.

- Auch Inhalt auf der Seite kann die Größe null haben, etwa in einem ausgeblendeten Elternelement. Verwende `ResizeObserver` für spätere Größenänderungen.
- Füge eigene Zielelemente zur Seite hinzu, bevor du sie registrierst. Die Bibliothek beobachtet das Dokument nur bis zur ersten Verbindung, und sie beobachtet nicht das Innere eines Shadow DOM.

## Suspense und Activity {#suspense-and-activity}

Was passiert, hängt davon ab, welcher Teil in der ausgeblendeten Grenze liegt:

| In der Grenze                  | Ergebnis                                                                                       |
| ------------------------------ | ---------------------------------------------------------------------------------------------- |
| Host, der Slot liegt außerhalb | Der Container bleibt in seinem Slot. React blendet den Inhalt aus und räumt seine Effekte auf. |
| Der gewählte Slot              | Der Slot kann sich abmelden, wodurch der Inhalt von der Seite entfernt wird.                   |

`setSlotKey(null)` und `reset()` entfernen den Inhalt ebenfalls von der Seite. Wenn ein iframe nicht neu laden darf, lass seinen Slot gemountet und registriert.

`Activity` braucht React 19.2 oder neuer. Mit React 19.0 oder 19.1 verwende Version 0.4.1 oder neuer dieser Bibliothek. Sie behebt das Entfernen eines ausgeblendeten Hosts.

## Eigene Elemente registrieren {#registering-your-own-elements}

Jede Registrierung ist eigenständig, auch bei gleichem Element und gleichem Schlüssel. Die Aufräumfunktion entfernt nur ihre eigene Registrierung, ein altes Aufräumen entfernt also nie eine neuere. `targets` ist ein schreibgeschützter Snapshot und ändert sich nur, wenn sich ein Zielelement ändert.

## Eine ID freigeben {#dispose}

Der Zustand wird pro ID gespeichert, bis die Seite geschlossen wird. Wenn deine App IDs dynamisch erzeugt, gib nicht mehr benötigte frei:

```tsx
// After every React owner of this ID has unmounted:
root.unmount()
cleanupManualTarget()
const released = Panel.dispose()
```

- `dispose()` gibt `true` zurück, wenn der Zustand weg ist, auch wenn es keinen gab.
- Es gibt `false` zurück und tut nichts, solange ein Host, Slot, Hook, Abonnent oder eine manuelle Registrierung übrig ist, auch wenn Activity sie ausgeblendet hat.
- Rufe es nicht während des Renderns auf und auch nicht, während Komponenten mit derselben ID gemountet werden.
- Aktionen, die du aus `usePortal()` aufbewahrt hast, lösen danach einen Fehler aus. Alte Aufräumfunktionen tun nichts. Mountest du das Portal erneut, beginnt es mit frischem Zustand.

Um ein noch verwendetes Portal auszublenden, rufe stattdessen `reset()` auf.

## Was nicht unterstützt wird {#what-is-not-supported}

- **Andere Dokumente.** Ein Ziel muss im selben Dokument wie Host liegen. Fenster mit Document Picture-in-Picture und iframe-Dokumente funktionieren daher nicht. Die Event-Listener von React würden nicht mit dem Inhalt umziehen.
- **Der eigene Inhalt.** Ein Ziel darf weder der Portal-Container noch etwas darin sein.
- **Getrennte Ereignisse zwischen React-Roots.** Gehört ein Slot zu einer anderen Root, können auch die Event-Handler dieser Root ausgeführt werden.
- **Texteingabe im Shadow DOM.** Auswahl und IME-Eingabe werden dort nicht garantiert.

Die ersten beiden Fälle werden geprüft, bevor sich etwas bewegt, und lösen einen Fehler aus.
