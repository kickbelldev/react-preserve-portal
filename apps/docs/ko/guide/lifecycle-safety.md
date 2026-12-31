---
title: 수명과 소유권
description: 초기 측정, Suspense·Activity, 수동 목적지와 ID 해제를 다룰 때 필요한 규칙을 설명합니다.
---

# 수명과 소유권

콘텐츠를 옮기기만 한다면 이 문서를 읽지 않아도 됩니다. 첫 렌더링에서 크기를 재거나, Suspense나 Activity를 쓰거나, 직접 만든 DOM 요소를 등록하거나, 포털 ID를 동적으로 만들 때 읽으세요.

대부분은 규칙 하나로 설명됩니다. Host 컨테이너의 **안쪽**은 React가 관리하고, 컨테이너의 **위치**는 라이브러리가 관리합니다.

## Slot은 비워 두기 {#keep-slots-empty}

Slot에는 `children`이나 `dangerouslySetInnerHTML`을 넣을 수 없습니다. 타입 오류가 나고, 실행할 때도 오류가 발생합니다. React가 그 내용을 갱신하면서 포털 콘텐츠를 덮어쓸 수 있기 때문입니다. 로딩 표시나 빈 상태 안내는 Slot 옆에 두세요. React 밖의 코드로 Slot의 `textContent`나 `innerHTML`을 바꾸는 것도 피하세요.

## 화면에 붙은 뒤 마운트하기 {#mount-after-connecting}

```tsx
<Panel.Host mountWhen="connected">
  <Editor />
</Panel.Host>
```

기본값인 `"immediate"`에서는 컨테이너가 화면에 붙기 전에 콘텐츠가 마운트될 수 있습니다. `"connected"`를 쓰면 붙을 때까지 기다리므로 layout effect의 크기 측정과 `autoFocus`가 제대로 동작합니다. 첫 마운트에만 적용되며, 이후에는 옮기거나 숨겨도 다시 마운트하지 않습니다.

- 화면에 붙은 콘텐츠도 숨겨진 부모 안에 있으면 크기가 0일 수 있습니다. 이후의 크기 변화는 `ResizeObserver`로 확인하세요.
- 직접 만든 목적지 요소는 화면에 추가한 뒤 등록하세요. 라이브러리는 처음 연결될 때까지만 문서를 관찰하고, Shadow DOM 안은 관찰하지 않습니다.

## Suspense와 Activity {#suspense-and-activity}

숨겨진 경계 안에 무엇이 있는지에 따라 결과가 다릅니다.

| 경계 안에 있는 것       | 결과                                                                     |
| ----------------------- | ------------------------------------------------------------------------ |
| Host (Slot은 경계 바깥) | 컨테이너는 Slot에 남습니다. React가 콘텐츠를 숨기고 Effect를 정리합니다. |
| 선택한 Slot             | Slot의 등록이 해제되어 콘텐츠가 화면에서 제거될 수 있습니다.             |

`setSlotKey(null)`과 `reset()`도 콘텐츠를 화면에서 제거합니다. iframe이 다시 로드되면 안 된다면 Slot을 계속 마운트하고 등록된 상태로 두세요.

`Activity`는 React 19.2 이상에서 쓸 수 있습니다. React 19.0이나 19.1을 쓴다면 숨겨진 Host를 제거하는 문제가 수정된 0.4.1 이상을 사용하세요.

## 직접 만든 요소 등록하기 {#registering-your-own-elements}

같은 요소를 같은 키로 등록해도 매번 별개의 등록입니다. 정리 함수는 자신이 만든 등록만 제거하므로, 오래된 정리 함수가 새 등록을 지우는 일은 없습니다. `targets`는 읽기 전용이며 목적지 요소가 바뀔 때만 갱신됩니다.

## ID 해제하기 {#dispose}

상태는 페이지를 닫을 때까지 ID별로 저장됩니다. ID를 동적으로 만드는 앱이라면 더 쓰지 않는 ID를 해제하세요.

```tsx
// 해당 ID를 쓰는 React 컴포넌트를 모두 언마운트한 뒤:
root.unmount()
cleanupManualTarget()
const released = Panel.dispose()
```

- 상태가 제거됐거나 처음부터 없었다면 `true`를 반환합니다.
- Host, Slot, 훅, 구독자, 직접 등록한 목적지가 하나라도 남아 있으면 아무것도 하지 않고 `false`를 반환합니다. Activity로 숨긴 것도 포함됩니다.
- 렌더링 중이나 같은 ID의 컴포넌트가 마운트되는 동안에는 호출하지 마세요.
- 이후 `usePortal()`에서 꺼내 보관한 액션을 호출하면 오류가 발생합니다. 오래된 정리 함수는 아무 일도 하지 않습니다. 포털을 다시 마운트하면 새 상태로 시작합니다.

아직 쓰는 포털을 숨기려면 `reset()`을 사용하세요.

## 지원하지 않는 것 {#what-is-not-supported}

- **다른 문서.** 목적지는 Host와 같은 문서에 있어야 합니다. React의 이벤트 리스너가 콘텐츠를 따라가지 않기 때문에 Document Picture-in-Picture 창이나 iframe 안의 문서로는 옮길 수 없습니다.
- **콘텐츠 자신의 안쪽.** 포털 컨테이너나 그 안의 요소는 목적지가 될 수 없습니다.
- **React root 사이의 이벤트 격리.** Slot이 다른 root에 있으면 그 root의 이벤트 핸들러도 실행될 수 있습니다.
- **Shadow DOM 안의 텍스트 입력.** 텍스트 선택과 IME 입력을 보장하지 않습니다.

앞의 두 경우는 옮기기 전에 검사하고 오류를 발생시킵니다.
