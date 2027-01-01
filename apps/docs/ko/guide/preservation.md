---
description: 옮길 때 브라우저마다 무엇이 유지되는지, 숨기면 어떻게 되는지, 콘텐츠가 언제까지 유지되는지 설명합니다.
---

# 보존 원리

`Host`는 컨테이너 요소를 하나 만들고 콘텐츠를 항상 그 안에 렌더링합니다. 다른 Slot을 선택하면 컨테이너가 옮겨집니다. React는 계속 같은 요소에 렌더링하므로 다시 마운트할 이유가 없습니다.

## 무엇이 유지되나요? {#what-survives}

화면에 있는 두 Slot 사이로 옮길 때는 다음과 같습니다.

|                                              | Chrome·Edge 133+, Firefox 144+          | Safari와 이전 버전                 |
| -------------------------------------------- | --------------------------------------- | ---------------------------------- |
| DOM 노드, React 상태, 입력값, canvas와 WebGL | 유지                                    | 유지                               |
| 포커스, 스크롤 위치, 에디터 커서             | 유지                                    | [되살림](#without-movebefore)      |
| 영상 재생                                    | 유지                                    | [대부분 유지](#without-movebefore) |
| iframe 내용, CSS 애니메이션                  | 유지                                    | 처음부터 다시 시작                 |
| 전체 화면                                    | 유지                                    | 풀림                               |
| 한글이나 일본어처럼 아직 조합 중인 글자      | [중복되거나 나뉠 수 있음](#composition) | 끊길 수 있음                       |

다른 변경에서는 유지되는 것이 줄어듭니다.

| 상황                                 | DOM 노드, React 상태, canvas | 포커스, 재생, iframe |
| ------------------------------------ | ---------------------------- | -------------------- |
| `setSlotKey(null)`로 숨김            | 유지                         | 사라질 수 있음       |
| 선택한 Slot이 화면에서 제거됨        | 유지                         | 사라질 수 있음       |
| `Host`가 언마운트되거나 `key`가 바뀜 | 사라짐                       | 사라짐               |

**믿고 써도 되는 것.** “유지”와 “되살림”은 약속입니다. 실제 브라우저의 자동 테스트로 확인하며, 깨지면 버그로 보고 고칩니다. “대부분 유지”와 “수 있음”은 약속이 아니니 앱에서 대비하세요.

**Firefox의 예외.** 콘텐츠 안에 `<iframe>`과 `@keyframes`를 정의한 `<style>`이 함께 있으면 CSS 애니메이션이 처음부터 다시 시작합니다. 라이브러리 없이 `moveBefore`만 써도 같습니다. 그 `<style>`은 `Host` 밖에 두세요.

::: warning 숨기기는 일시정지가 아닙니다
숨긴 콘텐츠도 마운트된 상태입니다. Effect, 타이머, 구독이 계속 실행됩니다. 영상을 멈추려면 `pause()`를 직접 호출하세요.
:::

### 조합 중인 글자 {#composition}

한국어, 일본어, 중국어 입력기는 키를 여러 번 눌러 글자 하나를 만듭니다. 그동안에는 되도록 에디터를 옮기지 마세요.

- **Chromium**에서는 TipTap이나 Quill 같은 `contenteditable` 에디터에 완성되지 않은 글자가 남을 수 있습니다. `안`을 치면서 키마다 옮기면 `ㅇ아안`이 됐습니다. 일반 `<input>`은 정상이었습니다.
- **Firefox**에서는 `ㅇㅏㄴ`처럼 글자가 나뉠 수 있습니다.
- macOS의 **Safari**와 iPhone의 앱 속 웹뷰에서는 한글로 시험했을 때 글자가 그대로였습니다.

`moveBefore`만 써도 브라우저는 똑같이 동작합니다. 사용자가 글자를 치는 동안 옮길 수도 있다면, 글자가 완성될 때까지 기다리세요.

```tsx
import { useEffect } from 'react'

let composing = false
let next: 'page' | 'dock' | null = null
let timer = 0

// 숨길 때도 Notes.setSlotKey 대신 이 함수를 쓰세요.
export function moveNotes(slot: 'page' | 'dock' | null) {
  if (composing && slot) {
    next = slot
    return
  }
  stopWaiting() // 숨기기는 기다리지 않습니다.
  Notes.setSlotKey(slot)
}

function stopWaiting() {
  clearTimeout(timer)
  composing = false
  next = null
}

export function NotesHost() {
  useEffect(() => stopWaiting, []) // 언마운트되면 기다리던 이동을 취소합니다.
  return (
    <Notes.Host>
      <div
        onCompositionStart={() => {
          clearTimeout(timer)
          composing = true
        }}
        onCompositionEnd={() => {
          clearTimeout(timer)
          timer = window.setTimeout(() => {
            composing = false
            if (next) moveNotes(next)
          }, 100)
        }}
      >
        <Editor />
      </div>
    </Notes.Host>
  )
}
```

짧게 기다리는 부분은 빼지 마세요. Firefox는 글자가 들어오기 조금 전에 `compositionend`를 알릴 수 있고, 그 순간에 옮기면 글자가 사라집니다.

### `moveBefore`가 없는 브라우저 {#without-movebefore}

최신 브라우저에는 요소를 초기화하지 않고 옮기는 [`moveBefore`](https://developer.mozilla.org/en-US/docs/Web/API/Element/moveBefore)가 있고, 라이브러리는 가능하면 이 기능을 사용합니다. Safari는 2026년 12월 기준으로 지원하지 않습니다. 그래서 `appendChild`로 컨테이너를 다시 넣은 뒤, 브라우저가 잃어버린 상태를 되살립니다.

- **포커스**는 원래 있던 요소로 돌아갑니다. 그 요소는 `focus` 이벤트를 다시 받습니다.
- 콘텐츠 안의 **스크롤 위치**는 스크롤 애니메이션 없이 돌아옵니다. Shadow DOM 안은 제외됩니다.
- **영상**은 대부분 계속 재생됩니다. 옮긴 직후 레이아웃을 바로 계산하기 때문입니다. 그러지 않으면 Safari가 영상 출력을 새로 만들면서 소리가 건너뛰거나 1초쯤 끊길 수 있습니다. macOS의 Safari, iOS 27.3 시뮬레이터, 실제 iPhone의 앱 속 웹뷰에서 확인했습니다.

iframe은 다시 로드되고, CSS 애니메이션은 처음부터 시작하며, 전체 화면은 풀립니다. 라이브러리가 `play()`나 `pause()`를 대신 호출하지는 않습니다.

`moveBefore`가 있는 브라우저에서도 두 가지는 되살립니다. 포커스된 `contenteditable` 에디터의 텍스트 선택, 그리고 153 ESR처럼 스크롤을 처음으로 돌리는 Firefox 버전의 스크롤 위치입니다.

## `moveBefore`를 쓸 수 없는 이동 {#when-a-move-is-not-a-plain-move}

`moveBefore`는 컨테이너와 새 Slot이 모두 같은 문서 안에 있을 때만 동작합니다. 처음 표시할 때, 숨길 때, 숨겼다가 다시 표시할 때는 항상 `appendChild`를 사용합니다. 다른 문서로 옮기는 것은 지원하지 않습니다.

아주 큰 콘텐츠는 어떤 방법으로 옮겨도 시간이 걸립니다. 브라우저가 레이아웃을 다시 계산하기 때문입니다. Chromium에서 요소 약 1만 개를 옮기는 데 90ms쯤 걸렸습니다.

## React 트리와 DOM 트리 {#react-tree-and-dom-tree}

콘텐츠는 두 트리에 동시에 속합니다.

- **React context와 이벤트**는 `Host`를 따릅니다. Slot만 감싼 Provider는 콘텐츠에 전달되지 않습니다.
- **CSS 상속과 네이티브 DOM 이벤트**는 콘텐츠가 실제로 놓인 Slot을 따릅니다.

## 접근성 {#accessibility}

- 옮긴 뒤에도 읽는 순서가 자연스럽도록 Slot을 배치하세요.
- 숨기면 포커스가 있던 요소가 화면에서 사라집니다. 숨기기 버튼처럼 알맞은 곳으로 포커스를 옮기세요.
- 포커스 트랩이나 ARIA 역할은 추가하지 않습니다.
