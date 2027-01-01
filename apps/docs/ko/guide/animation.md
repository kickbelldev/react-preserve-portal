---
title: 애니메이션
description: Host animate로 이동과 숨기기에 애니메이션을 넣거나, View Transition으로 화면 전체를 함께 움직입니다.
---

# 애니메이션

콘텐츠가 이전 Slot에서 새 Slot으로 움직이며 크기를 맞춥니다. 어떤 콘텐츠에든 쓸 수 있고 다른 라이브러리는 필요 없습니다.

```tsx
<Player.Host animate>
  <VideoPlayer />
</Player.Host>

// 시간과 easing을 바꿀 수 있습니다.
<Player.Host animate={{ duration: 300, easing: 'ease-out' }}>…</Player.Host>
```

## 어떻게 움직이나요? {#what-you-see}

| 상황                      | 보이는 모습                                                                        |
| ------------------------- | ---------------------------------------------------------------------------------- |
| 다른 Slot으로 이동        | 450ms 동안 움직이고 끝에서 살짝 넘어갔다 돌아옵니다. `cubic-bezier(.2,.9,.3,1.08)` |
| 숨기기, 다시 표시하기     | 설정한 시간의 절반 동안 페이드합니다.                                              |
| 끝나기 전에 다시 이동     | 지금 보이는 위치에서 이어서 움직입니다.                                            |
| 크기가 다른 Slot          | 너비에 맞춰 같은 비율로 커지거나 작아집니다. 글자와 영상이 찌그러지지 않습니다.    |
| 사용자가 모션 줄이기를 켬 | 애니메이션하지 않습니다.                                                           |
| 숨겨진 부모 안에서 이동   | 애니메이션하지 않습니다.                                                           |

**페이드아웃하는 동안** 콘텐츠는 화면에 남아 있지만 클릭과 키보드 입력을 받지 않으며, 안에 있던 포커스는 사라집니다. `slotKey`는 바로 `null`이 되므로 `null`일 때 영상을 멈추는 코드는 늦어지지 않습니다. 선택한 Slot 자체가 언마운트되면 콘텐츠를 바로 제거합니다.

**너비에 따라 콘텐츠의 높이가 달라진다면**, 늘어난 높이는 움직이는 동안 드러납니다. 줄어든 높이는 이동을 시작할 때 바로 반영됩니다.

**움직이는 동안에는 콘텐츠가 페이지의 다른 요소보다 위에 그려집니다.** 문서에서 뒤에 있는 요소가 지나가는 콘텐츠를 가리지 않습니다. 높이를 직접 정하려면 Host의 `style`에 `zIndex`를 지정하세요. 새 슬롯이 `overflow: hidden`이거나 별도의 쌓임 맥락(`position: fixed`, `z-index` 등)을 만드는 요소 안에 있으면 콘텐츠도 그 안에 머뭅니다. 이런 경계를 넘어야 한다면 [View Transition](#view-transition)을 사용하세요.

**성능.** 위치는 옮기기 전과 후에 한 번씩만 재고, 프레임마다 재지 않습니다. `transform`, `opacity`, `clip-path`만 바꾸므로 움직이는 동안 레이아웃을 다시 계산하지 않습니다. `animate`가 없으면 위치를 재지 않습니다.

## View Transition {#view-transition}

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
