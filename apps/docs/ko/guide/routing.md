---
title: 라우팅
description: 공통 레이아웃에 플레이어를 유지하고 현재 경로에 따라 표시할 슬롯을 선택합니다.
---

# 라우팅

라우트가 바뀌어도 마운트된 채로 남는 레이아웃에 Host를 두고, 라우트마다 Slot을 선택하게 합니다. 아직 플레이어를 만들지 않았다면 [비디오 플레이어](./video-player)부터 읽으세요.

## 라우터와 공통 레이아웃 연결 {#connect-your-router-to-a-shared-layout}

이 레이아웃은 어떤 라우터와도 쓸 수 있습니다. 현재 경로, 이동하는 함수, 표시할 페이지만 있으면 됩니다. React Router라면 `useLocation().pathname`, `useNavigate()`, `<Outlet />`입니다.

`/watch/`로 시작하는 페이지에서는 메인 플레이어를 표시하고, 벗어나면 영상을 미니플레이어로 옮깁니다.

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
      <section hidden={!watching} aria-label="메인 플레이어">
        <Player.Slot slotKey="main" />
      </section>
      <aside
        hidden={slotKey !== 'mini'}
        aria-label="미니플레이어"
        style={{
          position: 'fixed',
          right: 16,
          bottom: 16,
          width: 'min(320px, 90vw)',
        }}
      >
        <Player.Slot slotKey="mini" />
        {returnPath && (
          <button onClick={() => navigate(returnPath)}>
            영상으로 돌아가기
          </button>
        )}
        <button onClick={() => setSlotKey(null)}>플레이어 닫기</button>
      </aside>
    </>
  )
}
```

## 전환별 결과 확인 {#check-each-transition}

| 동작                                           | 결과                                                        |
| ---------------------------------------------- | ----------------------------------------------------------- |
| 처음 홈에 방문                                 | 선택한 Slot이 없어 플레이어를 숨깁니다.                     |
| `/watch/1`에 방문                              | `main`을 선택하고 `returnPath`에 `/watch/1`을 저장합니다.   |
| `/watch/1`에서 다른 페이지로 이동              | `mini`를 선택해 같은 영상을 미니플레이어로 옮깁니다.        |
| 미니플레이어를 닫은 뒤 다른 일반 페이지로 이동 | 숨긴 상태를 유지합니다. 경로 변경만으로 다시 열지 않습니다. |
| 시청 경로에 다시 방문                          | 메인 플레이어를 보여줍니다. 재생은 사용자가 조작합니다.     |

여기서 `returnPath`는 이 레이아웃이 가진 일반 상태입니다. 실제 이동은 라우터가 하며, 플레이어를 옮기거나 숨겨도 URL은 바뀌지 않습니다.

## 두 Slot을 레이아웃에 두기 {#keep-both-slots-in-the-layout}

이 예제에서는 두 Slot이 항상 마운트되어 있고, `hidden`은 보이는지만 바꿉니다. 페이지마다 Slot을 따로 두면 새 Slot이 생기기 전에 이전 Slot이 먼저 사라질 수 있습니다. 그래도 상태는 남지만, iframe이 다시 로드되고 포커스가 사라질 수 있습니다.

숨기면 재생이 끊길 수 있고, 오래된 브라우저에서는 옮길 때도 끊길 수 있습니다. 영상 컨트롤을 남겨 두세요.

## 콘텐츠가 처음부터 다시 시작되는 경우 {#when-the-content-starts-over}

- 공통 레이아웃이 언마운트될 때
- `key={pathname}`처럼 Host의 key가 바뀔 때
- 앱 안에서 이동하지 않고 브라우저가 새 페이지를 불러올 때

자세한 내용은 [보존 원리와 수명](./preservation)을 참고하세요.
