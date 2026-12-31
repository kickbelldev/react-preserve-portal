---
title: 빠르게 시작하기
description: 패키지를 설치하고, 입력창 하나를 두 위치로 옮기는 완전한 React 예제를 실행합니다.
---

# 빠르게 시작하기

입력창과 카운터를 화면의 두 자리 사이로 옮겨 봅니다. 영상 파일, 라우터, 다른 라이브러리는 필요 없습니다.

## 1. 설치 {#install}

::: code-group

```sh [npm]
npm install @charley-kim/react-preserve-portal
```

```sh [pnpm]
pnpm add @charley-kim/react-preserve-portal
```

```sh [yarn]
yarn add @charley-kim/react-preserve-portal
```

:::

React와 React DOM 18 이상을 쓰는 앱이 필요합니다. TypeScript를 쓴다면 5 이상이어야 합니다.

## 2. 예제 붙여 넣기 {#add-the-example}

아래 코드를 `App.tsx`에 붙여 넣으세요. Next.js라면 맨 위에 `'use client'`를 추가합니다. `createPortal()`은 컴포넌트 바깥에 두세요. 안에서 호출하면 렌더링할 때마다 콘텐츠가 다시 마운트됩니다.

```tsx [App.tsx]
import { useState } from 'react'
import { createPortal } from '@charley-kim/react-preserve-portal'

const Panel = createPortal({
  id: 'editor',
  slots: ['main', 'mini'],
  defaultSlot: 'main',
})

function Editor() {
  const [count, setCount] = useState(0)
  return (
    <div>
      <input aria-label="메모" defaultValue="메모를 바꾸고 이동해 보세요" />
      <button onClick={() => setCount(count + 1)}>횟수: {count}</button>
    </div>
  )
}

export default function App() {
  const { setSlotKey } = Panel.usePortal()

  return (
    <main>
      <Panel.Host>
        <Editor />
      </Panel.Host>

      <section>
        <h2>메인 영역</h2>
        <Panel.Slot slotKey="main" style={{ minHeight: 80 }} />
      </section>
      <section>
        <h2>미니 영역</h2>
        <Panel.Slot slotKey="mini" style={{ minHeight: 80 }} />
      </section>

      <button onClick={() => setSlotKey('main')}>메인으로</button>
      <button onClick={() => setSlotKey('mini')}>미니로</button>
      <button onClick={() => setSlotKey(null)}>숨기기</button>
    </main>
  )
}
```

## 3. 결과 확인 {#check-the-result}

1. 메인 영역에서 메모를 바꾸고 카운터 버튼을 누르세요.
2. **미니로**를 누르면 입력값과 숫자가 함께 이동합니다.
3. **숨기기**를 누른 뒤 **메인으로**를 누르면 이전 값이 다시 나타납니다.

`Editor`는 Host 안에 하나만 있습니다. Slot은 콘텐츠가 나타날 자리이고 비워 두므로, 제목이나 안내 문구는 Slot 옆에 둡니다.

## 알아두면 좋은 것 {#good-to-know}

- **처음 보일 자리.** `defaultSlot: 'main'`을 지정하면 처음부터 콘텐츠가 보입니다. 없으면 `setSlotKey`를 호출할 때까지 숨겨져 있습니다.
- **Host의 수명.** 값은 Host가 마운트된 동안 유지됩니다.
- **나중에 생기는 Slot.** Slot이 마운트되기 전에 미리 선택해도 됩니다. Slot이 생기면 콘텐츠가 나타납니다.
- **포털마다 다른 ID.** 포털마다 고유한 `id`를 지정하세요.
- **크기 측정과 자동 포커스.** 콘텐츠가 처음 렌더링될 때 크기를 재거나 자동으로 포커스한다면 Host에 [`mountWhen="connected"`](./lifecycle-safety#mount-after-connecting)를 추가하세요.

다음으로 [미니플레이어](./video-player)를 만들거나, [라우팅](./routing)에 연결하거나, [API](../api)를 찾아보세요.
