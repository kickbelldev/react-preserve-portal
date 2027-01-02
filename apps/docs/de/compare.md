---
title: Mit React DOM vergleichen
description: Verschiebe dieselbe Komponente mit React DOM und Preserve Portal und vergleiche Eingabewerte, React-State und Videowiedergabe.
---

# Mit React DOM vergleichen

Tippe in eine Karte, um beide Notizen zu ändern. Erhöhe beide Zähler, starte die Videos und verschiebe beide Karten von A nach B.

<PortalPlayground compare />

## Was hat sich geändert? {#what-changed}

Beide Karten verwenden dieselbe Komponente. Über jeder Karte siehst du, ob das Eingabefeld noch derselbe DOM-Knoten ist.

Beim Zielwechsel erstellt [React DOM](https://react.dev/reference/react-dom/createPortal) den Inhalt des Portals neu. Die Notiz verschwindet, der Zähler springt auf null und das Video auf den Anfang.

Preserve Portal verschiebt den vorhandenen Container. Eingabe und React-State bleiben erhalten. [Die Videowiedergabe hängt vom Browser ab](./guide/preservation#what-survives).
