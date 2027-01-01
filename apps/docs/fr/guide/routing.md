---
title: Routage
description: Gardez le lecteur dans un layout partagé et choisissez sa destination selon la route actuelle.
---

# Routage

Placez Host dans un layout qui reste monté d’une route à l’autre, et laissez chaque route choisir un Slot. Si vous n’avez pas encore créé de lecteur, commencez par [le guide vidéo](./video-player).

## Reliez votre routeur à un layout partagé {#connect-your-router-to-a-shared-layout}

Ce layout fonctionne avec n’importe quel routeur. Il lui faut le chemin actuel, une fonction de navigation et la page à afficher. Avec React Router, ce sont `useLocation().pathname`, `useNavigate()` et `<Outlet />`.

Les pages sous `/watch/` affichent le lecteur complet. Quand on les quitte, la vidéo passe dans le mini-lecteur.

```tsx [PlayerLayout.tsx]
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from '@charley-kim/react-preserve-portal'

const Player = createPortal({ id: 'routed-player', slots: ['main', 'mini'] })

type Props = {
  pathname: string
  navigate: (path: string) => void
  children: ReactNode
}

export function PlayerLayout({ pathname, navigate, children }: Props) {
  const { slotKey, setSlotKey } = Player.usePortal()
  const [returnPath, setReturnPath] = useState<string | null>(null)
  const watching = pathname.startsWith('/watch/')
  const wasWatching = useRef(false)
  const video = useRef<HTMLVideoElement>(null)

  if (watching && returnPath !== pathname) setReturnPath(pathname)

  useEffect(() => {
    if (watching) {
      setSlotKey('main')
    } else if (wasWatching.current) {
      setSlotKey('mini')
    }
    wasWatching.current = watching
  }, [pathname, watching, setSlotKey])

  useEffect(() => {
    if (slotKey === null) video.current?.pause()
  }, [slotKey])

  return (
    <>
      <Player.Host mountWhen="connected">
        <video
          ref={video}
          src="/video.mp4"
          controls
          playsInline
          style={{ width: '100%' }}
        />
      </Player.Host>
      {children}
      <section hidden={!watching} aria-label="Full player">
        <Player.Slot slotKey="main" />
      </section>
      <aside
        hidden={slotKey !== 'mini'}
        aria-label="Mini player"
        style={{
          position: 'fixed',
          right: 16,
          bottom: 16,
          width: 'min(320px, 90vw)',
        }}
      >
        <Player.Slot slotKey="mini" />
        {returnPath && (
          <button onClick={() => navigate(returnPath)}>Return to video</button>
        )}
        <button onClick={() => setSlotKey(null)}>Close player</button>
      </aside>
    </>
  )
}
```

## Vérifiez chaque transition {#check-each-transition}

| Action                                                          | Résultat                                                                   |
| --------------------------------------------------------------- | -------------------------------------------------------------------------- |
| Ouvrir d’abord la page d’accueil                                | Aucun Slot n’est sélectionné ; le lecteur est masqué.                      |
| Visiter `/watch/1`                                              | Sélectionne `main` et retient `/watch/1` comme `returnPath`.               |
| Aller de `/watch/1` à une autre route                           | Sélectionne `mini` ; la même vidéo passe dans le mini-lecteur.             |
| Fermer le mini-lecteur, puis visiter une autre route hors watch | Il reste masqué. Changer de route ne suffit pas à le rouvrir.              |
| Visiter à nouveau une route watch                               | Affiche le lecteur principal ; la lecture est contrôlée par l’utilisateur. |

Ici, `returnPath` est un état ordinaire de ce layout. C’est votre routeur qui navigue ; déplacer ou masquer le lecteur ne change jamais l’URL.

## Gardez les deux Slots dans le layout {#keep-both-slots-in-the-layout}

Ici, les deux Slots restent montés, et `hidden` change seulement leur visibilité. Si chaque page avait son propre Slot, l’ancien pourrait disparaître avant que le nouveau existe. L’état serait conservé, mais les iframes se rechargeraient et le focus pourrait être perdu.

Masquer peut interrompre la lecture, et les navigateurs plus anciens peuvent l’interrompre pendant un déplacement. Gardez les commandes de la vidéo accessibles.

## Quand le contenu repart de zéro {#when-the-content-starts-over}

- Le layout partagé est démonté.
- Host reçoit une key qui change, comme `key={pathname}`.
- Le navigateur charge une nouvelle page au lieu de naviguer dans l’application.

Voyez [comment l’état est conservé](./preservation) pour plus de détails.
