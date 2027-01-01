---
title: Roteamento
description: Mantenha o player em um layout compartilhado e escolha seu destino a partir da rota atual.
---

# Roteamento

Coloque o Host em um layout que permaneça montado entre as rotas e deixe cada rota escolher um Slot. Se você ainda não criou um player, comece pelo [guia de vídeo](./video-player).

## Conecte seu roteador a um layout compartilhado {#connect-your-router-to-a-shared-layout}

Este layout funciona com qualquer roteador. Ele precisa do caminho atual, de uma função para navegar e da página a mostrar. No React Router, são `useLocation().pathname`, `useNavigate()` e `<Outlet />`.

As páginas em `/watch/` mostram o player completo. Ao sair delas, o vídeo vai para o miniplayer.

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

## Confira cada transição {#check-each-transition}

| Ação                                                   | Resultado                                                   |
| ------------------------------------------------------ | ----------------------------------------------------------- |
| Abrir primeiro a página inicial                        | Nenhum Slot está selecionado; o player fica oculto.         |
| Visitar `/watch/1`                                     | Seleciona `main` e guarda `/watch/1` como `returnPath`.     |
| Navegar de `/watch/1` para outra rota                  | Seleciona `mini`; o mesmo vídeo vai para o miniplayer.      |
| Fechar o miniplayer e visitar outra rota fora de watch | Continua oculto. Só mudar de rota não o reabre.             |
| Visitar uma rota watch de novo                         | Mostra o player principal; o usuário controla a reprodução. |

Aqui, `returnPath` é um estado comum deste layout. Quem navega é o seu roteador; mover ou ocultar o player nunca muda a URL.

## Mantenha os dois Slots no layout {#keep-both-slots-in-the-layout}

Aqui os dois Slots continuam montados, e `hidden` muda apenas se eles estão visíveis. Se cada página tivesse seu próprio Slot, o antigo poderia sumir antes de o novo existir. O estado sobreviveria, mas os iframes seriam recarregados e o foco poderia se perder.

Ocultar pode interromper a reprodução, e navegadores mais antigos podem interrompê-la durante um movimento. Mantenha os controles do vídeo disponíveis.

## Quando o conteúdo recomeça do zero {#when-the-content-starts-over}

- O layout compartilhado é desmontado.
- O Host recebe uma key que muda, como `key={pathname}`.
- O navegador carrega uma página nova em vez de navegar dentro do app.

Veja [como o estado é preservado](./preservation) para mais detalhes.
