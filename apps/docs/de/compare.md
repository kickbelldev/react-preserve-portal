---
title: Portale und ViewTransition
description: Vergleiche createPortal, ViewTransition in React 19.3 und Preserve Portal anhand von Mounts, Eingaben, Zählerstand und Videowiedergabe.
---

# Portale und ViewTransition

Schreibe eine Notiz in eine Karte, erhöhe die Zähler und starte die Videos. Verschiebe alle drei von A nach B. Beobachte die mittlere Karte und prüfe dann die Anzahl der Mounts.

<PortalPlayground compare />

## Was hat sich geändert? {#what-changed}

Alle Karten verwenden dieselbe Komponente. Die Anzeige vergleicht den DOM-Knoten des Eingabefelds vor und nach dem Verschieben. Der Mount-Zähler beginnt bei eins und steigt mit jeder neuen Instanz.

Wenn das Ziel von [createPortal](https://react.dev/reference/react-dom/createPortal) wechselt, erstellt React den Inhalt neu. Die Notiz verschwindet, der Zähler steht auf null und das neue Video ist bei null Sekunden pausiert.

In der Mitte verbindet [ViewTransition](https://react.dev/reference/react/ViewTransition#animating-a-shared-element) aus React 19.3 die ausgehende und eingehende Karte über denselben Namen. Es sieht aus wie eine einzige Bewegung, obwohl eine neue Instanz gemountet wird. Ändert sich nur das Layout derselben Instanz, kann ihr Zustand erhalten bleiben.

Preserve Portal verschiebt denselben Container zwischen zwei Slots. Eingabefeld und Zähler bleiben erhalten. `Host animate` animiert die Bewegung. [Die Wiedergabe hängt vom Browser ab](./guide/preservation#what-survives).
