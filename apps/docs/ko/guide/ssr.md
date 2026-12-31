---
title: SSR과 하이드레이션
description: 서버 HTML, 클라이언트 경계와 하이드레이션 시점의 동작을 알아봅니다.
---

# SSR과 하이드레이션

`Host` 안의 콘텐츠는 하이드레이션이 끝난 뒤 브라우저에서만 렌더링됩니다. 서버에서 `Host`는 아무것도 렌더링하지 않고, `Slot`은 빈 요소를 렌더링합니다.

## 클라이언트 경계 {#client-boundaries}

Next.js처럼 React Server Component를 쓰는 프레임워크에서는 `createPortal()`과 이를 사용하는 코드를 `'use client'`가 있는 파일에 두세요.

```tsx [ClientPanel.tsx]
'use client'

import { createPortal } from '@charley-kim/react-preserve-portal'

const Panel = createPortal({
  id: 'persistent-panel',
  slots: ['main'],
  defaultSlot: 'main',
})

export function ClientPanel() {
  return (
    <>
      <Panel.Host>
        <input aria-label="메모" />
      </Panel.Host>
      <Panel.Slot slotKey="main" style={{ minHeight: 120 }} />
    </>
  )
}
```

- 검색 엔진이 읽어야 하는 글은 Host 밖에 두세요.
- Slot에 크기를 지정하면 콘텐츠가 나타날 때 화면이 밀리지 않습니다.

## 서버의 데이터 {#data-on-the-server}

서버는 항상 초기 상태에서 시작합니다. 등록된 Slot은 없고, 선택한 슬롯은 [`defaultSlot`](../api#default-slot) 또는 `null`입니다. 요청끼리 상태가 섞이지 않습니다.

사용자나 요청별 데이터를 포털 ID에 저장하지 말고, 서버에서 `Player.setSlotKey()`를 호출하지 마세요. 데이터는 평소처럼 props로 전달하세요.

## 브라우저에서만 동작하는 라이브러리 {#browser-only-libraries}

서버에서 Host가 콘텐츠를 렌더링하지 않아도 콘텐츠 파일은 import됩니다. 에디터나 지도 라이브러리가 import되자마자 `window`를 읽는다면, `ssr: false`를 지정한 `next/dynamic`처럼 프레임워크가 제공하는 브라우저 전용 import로 불러오세요.
