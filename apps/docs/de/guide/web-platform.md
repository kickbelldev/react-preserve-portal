---
title: Browser-APIs und Alternativen
description: Verwende CSS, ein React-Portal, ein Popover, ein Dialog-Element oder Activity, wenn du keine laufende Komponente verschieben musst.
---

# Browser-APIs und Alternativen

Diese Bibliothek löst ein Problem: Sie verschiebt eine laufende Komponente zu einem anderen Elternelement. Wenn du nur ändern willst, wie etwas aussieht oder wo es erscheint, haben Browser oder React vielleicht schon, was du brauchst.

## Nach Aufgabe wählen {#choose-by-task}

| Aufgabe                                                      | Beginne mit                                                                                                 |
| ------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------- |
| Position oder Reihenfolge in einem responsiven Layout ändern | CSS Grid / Flex; prüfe, ob ein Verschieben im DOM überhaupt nötig ist                                       |
| Ein Menü oder Popover über anderen Elementen anzeigen        | Native [Popover API](https://developer.mozilla.org/en-US/docs/Web/API/Popover_API) und CSS-Positionierung   |
| Ein Modal mit Fokusverwaltung öffnen                         | [`<dialog>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog) und `showModal()` |
| Tabs an derselben Stelle aus- und wieder einblenden          | [`Activity`](https://react.dev/reference/react/Activity) in React 19.2 oder neuer                           |
| Inhalt an einer anderen, festen Stelle im DOM rendern        | [`createPortal`](https://react.dev/reference/react-dom/createPortal) von React DOM                          |
| Dieselbe Komponente samt DOM zwischen Zielen verschieben     | React Preserve Portal                                                                                       |

Wenn du die Reihenfolge mit CSS änderst, prüfe, ob die Reihenfolge für Tastatur und Screenreader noch sinnvoll ist.
