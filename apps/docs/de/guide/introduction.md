---
title: Einführung
description: Mit React Preserve Portal verschiebst du eine Komponente an eine andere Stelle der Seite, ohne sie neu zu mounten.
---

# Einführung

React Preserve Portal **verschiebt eine React-Komponente an eine andere Stelle der Seite, ohne sie neu zu mounten**. Ein Video läuft weiter, ein Eingabefeld behält seinen Text, und der State der Komponente bleibt erhalten.

## Das Problem {#the-problem}

Wechselt eine Komponente zu einem anderen Elternelement, entfernt React sie und mountet eine neue. React-State kannst du in einen Store auslagern und wiederherstellen, aber ein Teil des Zustands steckt im DOM-Knoten selbst und geht mit ihm verloren:

- die geladenen Daten eines `<video>` und seine Wiedergabeposition
- die Seite in einem `<iframe>`
- der WebGL-Kontext eines `<canvas>`
- DOM, das eine Karten- oder Editor-Bibliothek erzeugt hat
- Cursor, Auswahl und Scrollposition von Text, der gerade bearbeitet wird

All das bleibt nur erhalten, wenn du den Knoten behältst und ihn verschiebst.

## So funktioniert es {#how-it-works}

Rendere den Inhalt einmal in einem **Host** und setze leere **Slots** dorthin, wo er erscheinen kann. Wählst du einen anderen Slot, wandert derselbe DOM-Knoten dorthin.

| Teil                 | Aufgabe                                                                                         |
| -------------------- | ----------------------------------------------------------------------------------------------- |
| `createPortal()`     | Legt das Portal und die Namen seiner Slots fest. Rufe es einmal auf, außerhalb von Komponenten. |
| `Player.Host`        | Enthält den Inhalt. Verwende einen Host pro Portal.                                             |
| `Player.Slot`        | Markiert eine Stelle, an der der Inhalt erscheinen kann. Lass ihn leer.                         |
| `Player.usePortal()` | Liest den aktuellen Slot und ändert ihn mit `setSlotKey()`.                                     |

Zwei Slots sind zwei Plätze für einen Player, nicht zwei Player.

## Vergleich mit `createPortal` von React {#compared-with-react-s-createportal}

Auch `createPortal(children, target)` von React DOM rendert an einer anderen Stelle der Seite. Änderst du aber `target`, behandelt React es als ein anderes Portal und mountet den Inhalt neu.

Diese Bibliothek gibt React immer denselben Container und verschiebt diesen Container zwischen den Slots. React sieht keine Änderung, also wird nichts neu gemountet.

## Wann du es brauchst {#when-to-use-it}

- Ein laufendes Video schrumpft zu einem Miniplayer.
- Ein iframe, eine Karte oder ein WebGL-Canvas wandert in ein anderes Panel, und erneutes Laden dauert lange.
- Ein Editor wandert, während jemand darin tippt.
- Ein Widget lebt über Routen hinweg weiter, erscheint aber an verschiedenen Stellen.

Vielleicht brauchst du es nicht. Wenn CSS Grid oder Flex das Layout ändern können, oder wenn du ein Modal, ein Popover oder Tabs brauchst, lies [Browser-APIs und Alternativen](./web-platform).

## Bevor du anfängst {#before-you-start}

- Du brauchst React und React DOM **18 oder neuer**. Mit TypeScript verwende **5 oder neuer**.
- Lass Host gemountet, solange der Inhalt leben soll. Beim Routing heißt das: in einem gemeinsamen Layout.
- Ein Teil des Zustands hängt vom Browser ab. Safari lädt zum Beispiel iframes neu. Sieh nach, [was erhalten bleibt](./preservation#what-survives).

Als Nächstes baust du im [Schnellstart](./quick-start) dein erstes Portal.
