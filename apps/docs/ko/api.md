---
title: API 레퍼런스
description: createPortal, Host, Slot, usePortal, useSlotKey, setSlotKey, dispose의 타입과 동작을 찾아봅니다.
---

# API 레퍼런스

모든 옵션과 동작을 찾아보는 페이지입니다. 처음이라면 [빠르게 시작하기](./guide/quick-start)부터 읽으세요.

## `createPortal({ id, slots, defaultSlot })` {#createportal-id-slots}

```tsx
import { createPortal } from '@charley-kim/react-preserve-portal'

export const Player = createPortal({ id: 'player', slots: ['main', 'mini'] })
// 반환값: { id, slots, Host, Slot, usePortal, useSlotKey, setSlotKey, dispose }
// Player.Slot의 slotKey: 'main' | 'mini'
```

| 옵션          | 타입                  | 의미                                                                                       |
| ------------- | --------------------- | ------------------------------------------------------------------------------------------ |
| `id`          | `string`              | 같은 라이브러리 인스턴스 안에서 상태를 공유하는 키. 독립적인 포털마다 고유하게 지정합니다. |
| `slots`       | `readonly string[]`   | 허용할 슬롯 키. 리터럴은 TypeScript 5+에서 자동 추론합니다.                                |
| `defaultSlot` | 정의한 슬롯 키 / 없음 | 처음에 선택할 슬롯. 없으면 숨긴 채로 시작합니다. 0.6.0부터.                                |

컴포넌트 바깥에서 한 번만 호출하세요. 렌더링 중에 호출하면 컴포넌트 타입이 새로 만들어져 콘텐츠가 다시 마운트됩니다. 슬롯 이름은 TypeScript가 검사하며, JavaScript에서 넘긴 값은 검사하지 않습니다.

### 처음 보일 슬롯 정하기 {#default-slot}

`setSlotKey`를 호출하지 않아도 처음부터 콘텐츠를 표시합니다. 0.6.0부터 쓸 수 있습니다.

```tsx
const Player = createPortal({
  id: 'player',
  slots: ['main', 'mini'],
  defaultSlot: 'main',
})
```

- 포털의 상태를 처음 만들 때 한 번만 적용합니다. Host를 다시 마운트해도 현재 슬롯을 유지합니다.
- 마운트하기 전에 `setSlotKey`를 호출했다면 그 슬롯을 사용합니다.
- 서버도 같은 슬롯으로 시작하므로 하이드레이션 결과가 일치합니다.
- `animate`를 켜도 처음 나타날 때는 페이드인하지 않습니다.
- 여러 `createPortal` 호출이 같은 ID를 쓴다면 `defaultSlot`도 같게 지정하세요.

## `Host`

```tsx
<Player.Host>
  <VideoPlayer />
</Player.Host>
```

| Prop        | 타입 / 기본값                                | 의미                                                                                              |
| ----------- | -------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `children`  | `ReactNode`                                  | 보존할 콘텐츠. `node`와 둘 중 하나만 전달합니다.                                                  |
| `node`      | `ReactNode`                                  | 이전 API와의 호환을 위한 콘텐츠 prop. 사용 중단. [대신 쓸 방법](./migration#from-0-6-1-to-0-6-2). |
| `as`        | HTML 태그 / `'div'`                          | 컨테이너 태그. 최초 생성 시 결정되므로 마운트 중 변경하지 않습니다.                               |
| `className` | `string`                                     | 콘텐츠를 감싸는 컨테이너의 클래스. 0.6.0부터.                                                     |
| `style`     | `CSSProperties`                              | 그 컨테이너의 인라인 스타일. 0.6.0부터.                                                           |
| `mountWhen` | `'immediate' \| 'connected'` / `'immediate'` | 즉시 마운트하거나 최초 문서 연결을 기다립니다.                                                    |
| `animate`   | `boolean \| { duration, easing }` / `false`  | 슬롯을 옮길 때 이전 위치에서 새 위치로 애니메이션합니다. [아래](#animate) 참고.                   |

`mountWhen="connected"`는 콘텐츠가 처음 렌더링될 때 크기를 재거나 `autoFocus`를 쓸 때 필요합니다. [자세히 보기](./guide/lifecycle-safety#mount-after-connecting).

Host는 다른 HTML 속성이나 ref를 받지 않습니다. 이벤트와 ARIA 속성은 콘텐츠나 Slot에 지정하세요. 서버에서는 아무것도 렌더링하지 않습니다.

### 슬롯에 꽉 채우기 {#fill-slot}

Slot과 콘텐츠 사이에는 Host의 컨테이너가 있습니다. 콘텐츠에 `height: 100%`를 쓰려면 이 컨테이너에도 높이가 필요합니다.

```tsx
<Player.Host style={{ height: '100%' }}>
  <video src="/video.mp4" style={{ width: '100%', height: '100%' }} />
</Player.Host>
<Player.Slot slotKey="main" style={{ height: 360 }} />
```

`style`은 일반 React 요소와 똑같이 동작합니다. 값을 바꿔도 콘텐츠를 다시 마운트하지 않습니다.

`animate`를 함께 쓸 때는 여기에 `transform`, `opacity`, `clip-path`를 지정하지 마세요. 애니메이션이 사용하는 속성이므로 콘텐츠에 지정해야 합니다.

### 이동 애니메이션 {#animate}

콘텐츠가 이전 Slot에서 새 Slot으로 움직이며 크기를 맞춥니다. 어떤 콘텐츠에든 쓸 수 있고 다른 라이브러리는 필요 없습니다. 0.5.0부터 쓸 수 있습니다.

```tsx
<Player.Host animate>
  <VideoPlayer />
</Player.Host>

// 시간과 easing을 바꿀 수 있습니다.
<Player.Host animate={{ duration: 300, easing: 'ease-out' }}>…</Player.Host>
```

| 상황                      | 보이는 모습                                                                        |
| ------------------------- | ---------------------------------------------------------------------------------- |
| 다른 Slot으로 이동        | 450ms 동안 움직이고 끝에서 살짝 넘어갔다 돌아옵니다. `cubic-bezier(.2,.9,.3,1.08)` |
| 숨기기, 다시 표시하기     | 설정한 시간의 절반 동안 페이드합니다. 숨길 때의 페이드는 0.6.0부터입니다.          |
| 끝나기 전에 다시 이동     | 지금 보이는 위치에서 이어서 움직입니다.                                            |
| 크기가 다른 Slot          | 너비에 맞춰 같은 비율로 커지거나 작아집니다. 글자와 영상이 찌그러지지 않습니다.    |
| 사용자가 모션 줄이기를 켬 | 애니메이션하지 않습니다.                                                           |
| 숨겨진 부모 안에서 이동   | 애니메이션하지 않습니다.                                                           |

**페이드아웃하는 동안** 콘텐츠는 화면에 남아 있지만 클릭과 키보드 입력을 받지 않으며, 안에 있던 포커스는 사라집니다. `slotKey`는 바로 `null`이 되므로 `null`일 때 영상을 멈추는 코드는 늦어지지 않습니다. 선택한 Slot 자체가 언마운트되면 콘텐츠를 바로 제거합니다.

**너비에 따라 콘텐츠의 높이가 달라진다면**, 늘어난 높이는 움직이는 동안 드러납니다(0.6.0부터). 줄어든 높이는 이동을 시작할 때 바로 반영됩니다.

**움직이는 동안에는 콘텐츠가 페이지의 다른 요소보다 위에 그려집니다.** 문서에서 뒤에 있는 요소가 지나가는 콘텐츠를 가리지 않습니다. 높이를 직접 정하려면 Host의 `style`에 `zIndex`를 지정하세요. 새 슬롯이 `overflow: hidden`이거나 별도의 쌓임 맥락(`position: fixed`, `z-index` 등)을 만드는 요소 안에 있으면 콘텐츠도 그 안에 머뭅니다. 이런 경계를 넘어야 한다면 [View Transition](./guide/web-platform)을 사용하세요.

**성능.** 위치는 옮기기 전과 후에 한 번씩만 재고, 프레임마다 재지 않습니다. `transform`, `opacity`, `clip-path`만 바꾸므로 움직이는 동안 레이아웃을 다시 계산하지 않습니다. `animate`가 없으면 위치를 재지 않습니다.

## `Slot`

```tsx
<Player.Slot
  slotKey="main"
  as="section"
  className="player-area"
  aria-label="플레이어"
/>
```

| Prop      | 타입 / 기본값                | 의미                                                |
| --------- | ---------------------------- | --------------------------------------------------- |
| `slotKey` | 선언한 슬롯 키               | 이 목적지의 키.                                     |
| `as`      | HTML 태그 / `'div'`          | 목적지 태그. 자식을 담을 수 있는 요소를 사용하세요. |
| `ref`     | 해당 태그의 `Ref`            | 목적지 요소를 받습니다. 크기 측정 등에 사용합니다.  |
| HTML 속성 | 해당 태그의 `HTMLAttributes` | `className`, `id`, 이벤트, ARIA, data 속성 등.      |

Slot은 비워 두어야 합니다. `children`과 `dangerouslySetInnerHTML`은 타입 오류가 나고, 실행할 때도 오류가 발생합니다. 안내 문구는 Slot 옆에 두세요.

React가 렌더링하지 않은 요소를 쓰려면 [직접 등록](#register-an-external-dom-destination)하세요.

**두 Slot의 키가 같으면** 마지막에 등록한 Slot이 우선입니다. 그 Slot이 언마운트되면 이전 Slot으로 돌아갑니다. 그래서 사라지는 애니메이션 중에 두 Slot이 겹쳐도 콘텐츠가 없어지지 않습니다.

**개발 중 경고.** 개발 빌드는 다음 경우에 한 번씩 경고합니다.

- 한 ID에 Host가 둘 이상일 때
- 선언하지 않은 슬롯 키를 쓸 때
- 같은 ID를 다른 `slots`로 만들 때
- 마운트한 뒤 Host의 `as`가 바뀔 때

## `usePortal()`

```tsx
const { slotKey, setSlotKey, targets, registerTarget } = Player.usePortal()
```

| 멤버                           | 타입                                | 동작                                                                                                                                     |
| ------------------------------ | ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `slotKey`                      | 슬롯 키 또는 `null`                 | 현재 선택. 초기값은 `defaultSlot` 또는 `null`.                                                                                           |
| `setSlotKey(key)`              | `(key: SlotKey \| null) => void`    | 목적지를 선택합니다. `null`은 숨기기.                                                                                                    |
| `returnPath`                   | `string \| null`                    | 라우터를 위한 선택적 메타데이터. 초기값 `null`. 사용 중단. [대신 쓸 방법](./migration#from-0-6-1-to-0-6-2).                              |
| `setReturnPath(path)`          | `(string \| null) => void`          | 메타데이터만 변경하며 URL은 바꾸지 않습니다. 사용 중단. [대신 쓸 방법](./migration#from-0-6-1-to-0-6-2).                                 |
| `targets`                      | `ReadonlyMap<SlotKey, HTMLElement>` | 등록된 목적지 스냅샷. 직접 수정하지 마세요.                                                                                              |
| `registerTarget(key, element)` | `() => void` 반환                   | 수동 목적지를 등록하고 안전한 정리 함수를 반환합니다.                                                                                    |
| `unregisterTarget(key)`        | `(key: SlotKey) => void`            | 해당 키의 등록을 모두 해제합니다. 사용 중단. [대신 쓸 방법](./migration#from-0-6-1-to-0-6-2).                                            |
| `reset()`                      | `() => void`                        | 숨기고 `returnPath`를 비웁니다. 목적지 등록과 콘텐츠 내부 상태는 유지합니다. 사용 중단. [대신 쓸 방법](./migration#from-0-6-1-to-0-6-2). |

**콘텐츠가 화면에 있나요?** `slotKey`는 무엇을 선택했는지만 알려 줍니다. Slot이 없거나 숨겨져 있을 수 있습니다. 선택한 Slot이 마운트됐는지는 `slotKey !== null && targets.has(slotKey)`로 확인하세요.

**Effect 의존성.** 함수는 바뀌지 않고, 반환 객체는 상태가 바뀔 때만 바뀝니다. 어느 쪽이든 의존성에 넣어도 됩니다.

**다시 렌더링되는 시점.** Slot이 등록될 때를 포함해 이 포털의 상태가 바뀔 때마다 갱신됩니다. 선택한 슬롯만 필요하면 [`useSlotKey()`](#use-slot-key)를 쓰세요.

### 외부 DOM 목적지 등록 {#register-an-external-dom-destination}

React가 렌더링하지 않은 요소를 목적지로 쓸 때 사용합니다. 그 밖에는 `Slot`을 쓰세요.

```tsx
import { useEffect } from 'react'

function ExternalTarget({ element }: { element: HTMLElement | null }) {
  const { registerTarget } = Player.usePortal()
  useEffect(() => {
    if (!element) return
    return registerTarget('mini', element)
  }, [element, registerTarget])
  return null
}
```

반환된 정리 함수를 Effect에서 반환하세요. 정리 함수는 자신이 만든 등록만 제거합니다.

요소는 Host와 같은 문서에 있어야 하고, 포털 컨테이너 안에 있으면 안 됩니다. 그렇지 않으면 아무것도 바꾸기 전에 오류가 발생합니다.

## `useSlotKey()` {#use-slot-key}

```tsx
const slotKey = Player.useSlotKey() // 'main' | 'mini' | null
```

선택한 슬롯을 반환하고, 선택이 바뀔 때만 다시 렌더링합니다. 0.6.0부터 쓸 수 있습니다.

어떤 슬롯이 선택됐는지만 필요한 컴포넌트에서 `usePortal()` 대신 사용하세요. 줄마다 Slot을 마운트하는 목록에서 차이가 큽니다. `usePortal()`은 Slot이 등록될 때마다 다시 렌더링하기 때문입니다. 콘텐츠를 옮기기도 한다면 [`setSlotKey`](#set-slot-key)와 함께 쓰세요.

## `setSlotKey(key)` {#set-slot-key}

라우터 콜백이나 단축키처럼 컴포넌트 바깥에서도 콘텐츠를 옮길 수 있습니다. 0.6.0부터 쓸 수 있습니다.

```tsx
window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') Player.setSlotKey('mini')
})
```

- Host나 Slot이 마운트되기 전에 호출해도 됩니다.
- 이벤트나 Effect에서 호출하고, 렌더링 중에는 호출하지 마세요.
- 서버에서는 호출하지 마세요. 여러 요청이 같은 상태를 공유합니다.
- `dispose()` 뒤에도 동작합니다. `usePortal()`에서 꺼낸 액션은 동작하지 않습니다.

## `dispose(): boolean`

포털을 동적으로 만드는 앱에서 더 쓰지 않는 ID의 상태를 해제합니다. 옮기거나 숨기거나 라우트를 바꿀 때는 필요하지 않습니다.

```tsx
// 해당 ID의 모든 React 소유자를 언마운트한 뒤:
root.unmount()
cleanupManualTarget()
const released = Player.dispose()
```

상태가 제거됐으면 `true`, 아직 쓰는 곳이 있으면 `false`를 반환합니다. 자세한 규칙은 [ID 해제하기](./guide/lifecycle-safety#dispose)를 참고하세요.

## 공개 타입 {#public-types}

`CreatePortalOptions`, `HostProps`, `PortalAnimation`, `SlotProps`, `UsePortalReturn`, `TypedPortal`을 패키지 루트에서 `import type`으로 가져올 수 있습니다. 내부 저장소·컴포넌트 경로는 공개 API가 아닙니다.
