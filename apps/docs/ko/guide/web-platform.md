---
title: 브라우저 API와 대안
description: 필요한 동작에 맞춰 CSS, React 포털, moveBefore, View Transition과 Activity를 선택합니다.
---

# 브라우저 API와 대안

이 라이브러리는 살아 있는 컴포넌트를 다른 부모로 옮기는 문제 하나를 해결합니다. 모양이나 표시 위치만 바꾸면 된다면 브라우저나 React에 이미 있는 기능으로 충분할 수 있습니다.

## 필요한 동작으로 선택하기 {#choose-by-task}

| 필요한 동작                                       | 먼저 검토할 방법                                        |
| ------------------------------------------------- | ------------------------------------------------------- |
| 반응형 레이아웃에서 위치나 순서만 바꾸기          | CSS Grid / Flex. DOM을 옮기지 않아도 되는지 확인하세요. |
| 메뉴나 팝오버를 다른 요소 위에 띄우기             | 네이티브 Popover API와 CSS 위치 지정                    |
| 모달을 열고 포커스 관리하기                       | `<dialog>`와 `showModal()`                              |
| 같은 위치의 탭을 숨겼다가 다시 표시하기           | React 19.2 이상의 `Activity`                            |
| 콘텐츠를 고정된 다른 DOM 위치에 렌더링하기        | React DOM의 `createPortal`                              |
| 같은 컴포넌트와 DOM을 여러 목적지 사이에서 옮기기 | React Preserve Portal                                   |

CSS로 순서를 바꾼다면 키보드와 스크린리더가 읽는 순서도 자연스러운지 확인하세요.

## 라이브러리가 사용하는 `moveBefore` {#how-the-library-uses-movebefore}

`moveBefore`는 요소를 초기화하지 않고 옮기는 브라우저 메서드입니다. 두 Slot이 모두 화면에 있으면 라이브러리가 알아서 사용하고, 그렇지 않으면 `appendChild`를 사용합니다. 지원 여부는 다음과 같이 확인할 수 있습니다.

```ts
const supportsMoveBefore = typeof Element.prototype.moveBefore === 'function'
```

[MDN의 브라우저 지원 표](https://developer.mozilla.org/en-US/docs/Web/API/Element/moveBefore#browser_compatibility)와, 지원 여부에 따라 [무엇이 유지되는지](./preservation#what-survives)를 참고하세요.

## 이동에 애니메이션 더하기 {#animate-a-move}

대부분은 [`<Host animate>`](../api#animate)로 충분합니다. 모든 브라우저에서 동작합니다.

옮길 때 화면의 다른 부분도 함께 움직여야 한다면 브라우저의 View Transition을 사용하세요. 클릭 핸들러에서 `Player.usePortal()`의 `setSlotKey`를 넘겨 호출합니다.

```tsx
import { flushSync } from 'react-dom'

export function moveToMini(setSlotKey: (slot: 'mini') => void) {
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!document.startViewTransition || reduceMotion) {
    setSlotKey('mini')
    return
  }
  const transition = document.startViewTransition(() => {
    flushSync(() => setSlotKey('mini'))
  })
  void transition.ready.catch(() => {})
}
```

`flushSync`는 브라우저가 화면을 기록하기 전에 React가 갱신을 마치게 합니다. 일반적인 이동에는 필요하지 않습니다. View Transition이 없는 브라우저나 모션 줄이기를 켠 환경에서는 애니메이션 없이 옮겨집니다. [인터랙티브 예제](../playground)에서 직접 켜 볼 수 있습니다.

## Activity와 함께 사용할 때 {#combining-with-activity}

`Activity`(React 19.2)는 콘텐츠를 제자리에서 숨깁니다. 상태와 DOM은 유지하고 Effect는 정리합니다. 다른 부모로 옮기지는 않습니다.

`setSlotKey(null)`로 숨기는 것은 다릅니다. 콘텐츠를 화면에서 떼어 내지만 Effect는 계속 실행합니다. 둘을 함께 쓴다면 [Suspense와 Activity](./lifecycle-safety#suspense-and-activity)를 참고하세요.

## 관련 문서 {#references}

- [MDN: Element.moveBefore](https://developer.mozilla.org/en-US/docs/Web/API/Element/moveBefore)
- [MDN: startViewTransition](https://developer.mozilla.org/en-US/docs/Web/API/Document/startViewTransition)
- [MDN: Popover API](https://developer.mozilla.org/en-US/docs/Web/API/Popover_API)
- [React: Activity](https://react.dev/reference/react/Activity)
- [React: createPortal](https://react.dev/reference/react-dom/createPortal)
