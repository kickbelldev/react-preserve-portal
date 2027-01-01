---
title: 비디오 플레이어
description: 본문과 미니플레이어가 하나의 video 요소를 공유하고, 닫을 때 명시적으로 일시정지합니다.
---

# 비디오 플레이어

Host에 `<video>` 하나를 넣고, 메인 화면과 미니플레이어에 Slot을 하나씩 둡니다. 라이브러리는 플레이어를 옮기기만 합니다. 재생, 일시정지, 닫기는 앱에서 정합니다.

## 전체 예제 {#a-complete-example}

[패키지를 설치](./quick-start)하고, `/video.mp4`에 영상을 두거나 `src`를 원하는 URL로 바꾸세요. Vite 앱이라면 `public/video.mp4`에 파일을 두면 됩니다.

영상을 재생한 뒤 **미니로**를 눌러 보세요.

```tsx [App.tsx]
import { useEffect, useRef } from 'react'
import { createPortal } from '@charley-kim/react-preserve-portal'

const Player = createPortal({
  id: 'video-player',
  slots: ['main', 'mini'],
  defaultSlot: 'main',
})

function Video({ src }: { src: string }) {
  const video = useRef<HTMLVideoElement>(null)
  const slotKey = Player.useSlotKey()

  useEffect(() => {
    if (slotKey === null) video.current?.pause()
  }, [slotKey])

  return (
    <video
      ref={video}
      src={src}
      controls
      playsInline
      preload="metadata"
      aria-label="예제 영상"
      style={{ display: 'block', width: '100%' }}
    />
  )
}

export default function App() {
  const { slotKey, setSlotKey } = Player.usePortal()

  return (
    <main>
      <Player.Host mountWhen="connected">
        <Video src="/video.mp4" />
      </Player.Host>

      <h1>영상 보기</h1>
      <Player.Slot slotKey="main" style={{ maxWidth: 720, minHeight: 180 }} />
      <button onClick={() => setSlotKey('main')}>메인으로</button>
      <button onClick={() => setSlotKey('mini')}>미니로</button>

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
        <button onClick={() => setSlotKey('main')}>메인으로 돌아가기</button>
        <button onClick={() => setSlotKey(null)}>플레이어 닫기</button>
      </aside>
    </main>
  )
}
```

## 두 Slot을 모두 마운트해 두기 {#keep-both-slots-mounted}

미니플레이어는 `hidden`으로 숨기므로 Slot이 화면에서 제거되지 않습니다. 메인 Slot도 그대로 있습니다. 화면에 있는 두 Slot 사이로 옮길 때 재생을 포함해 가장 많은 것이 유지됩니다.

`mountWhen="connected"`는 첫 Slot이 화면에 붙은 뒤 영상을 마운트합니다. 이후의 이동에는 영향이 없습니다.

## 닫았다가 다시 열기 {#closing-and-reopening}

닫기 버튼은 `setSlotKey(null)`을 호출해 영상을 숨깁니다. `Video` 컴포넌트는 `slotKey === null`을 보고 일시정지합니다. **메인으로**를 누르면 같은 영상이 멈춘 위치 그대로 다시 나타나고, 재생 버튼을 누르면 이어집니다.

라이브러리가 대신 일시정지하지는 않습니다. 이 Effect가 없으면 닫은 영상의 소리가 계속 날 수 있습니다.

## 컨트롤을 직접 만든다면 {#if-you-build-your-own-controls}

영상의 `play`, `pause`, `ended` 이벤트를 기준으로 상태를 표시하고, `play()`가 거부되는 경우를 처리하세요. [문제 해결](./troubleshooting#playback-controls-disagree-with-the-video)에서 설명합니다.

## 알아둘 점 {#what-to-expect}

- **옮겨도** 영상은 계속 재생됩니다. 오래된 브라우저에서는 끊길 수 있으니 재생 버튼을 항상 남겨 두세요. [무엇이 유지되나요?](./preservation#what-survives)를 참고하세요.
- **숨기면** 재생이 끊길 수 있습니다.
- **`src`를 바꾸면** 같은 요소여도 다른 영상을 불러옵니다.

[인터랙티브 예제](../playground)에서 직접 옮겨 보거나, [라우팅](./routing)에서 URL에 따라 슬롯을 정하는 방법을 읽어보세요.
