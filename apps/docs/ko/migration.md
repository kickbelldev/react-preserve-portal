---
title: 0.7 마이그레이션
description: 0.7.0에서 제거된 API를 무엇으로 바꾸는지 확인하고, 이전 버전의 마이그레이션 안내를 찾아봅니다.
---

# 0.7 마이그레이션

## 0.6.x에서 0.7.0으로 {#from-0-6-x-to-0-7-0}

0.6.2에서 사용 중단으로 표시한 API 다섯 개를 제거했습니다. 나머지는 그대로 동작하고, 필요한 React와 TypeScript 버전도 같습니다.

| 제거됨                        | 대신 쓸 것                                                                          |
| ----------------------------- | ----------------------------------------------------------------------------------- |
| `returnPath`, `setReturnPath` | 앱의 상태. [라우팅 가이드](./guide/routing)의 예제를 참고하세요                     |
| `unregisterTarget(key)`       | [`registerTarget`](./api#register-an-external-dom-destination)이 반환하는 정리 함수 |
| `<Player.Host node={…} />`    | `<Player.Host>…</Player.Host>`                                                      |
| `reset()`                     | `setSlotKey(null)`                                                                  |

TypeScript를 쓰면 남아 있는 코드가 모두 오류로 표시됩니다. JavaScript만 쓰면 `<Player.Host node={…} />`가 오류 없이 아무것도 보여 주지 않으니, 코드에서 `node=`를 찾아보세요.

아래 내용은 각 버전이 나온 당시를 기준으로 합니다. 이 다섯 API가 나오면 위 표를 따르세요.

## 0.6.1에서 0.6.2로 {#from-0-6-1-to-0-6-2}

동작은 바뀌지 않았습니다. 0.7.0에서 제거된 API 다섯 개가 사용 중단으로 표시되어 편집기에서 취소선으로 보입니다. [대신 쓸 방법을 확인하세요](#from-0-6-x-to-0-7-0).

## 0.5.x에서 0.6.0으로 {#from-0-5-x-to-0-6-0}

기존 코드는 그대로 동작하고 요구 사항도 같습니다. `Host animate`를 쓴다면 아래의 숨기기 변경을 확인하세요.

- [`defaultSlot`](./api#default-slot)이 마운트 후 `setSlotKey('main')`을 부르던 Effect를 대신합니다. 처음 슬롯이 props나 URL에 따라 달라진다면 Effect를 그대로 두세요.
- [`Host className`과 `style`](./api#fill-slot)로 콘텐츠를 감싸는 컨테이너를 꾸밉니다. 슬롯의 높이를 꽉 채울 때 사용하세요.
- [`Player.setSlotKey()`](./api#set-slot-key)는 React 컴포넌트 밖에서 콘텐츠를 옮깁니다. [`Player.useSlotKey()`](./api#use-slot-key)는 다른 변경에는 다시 렌더링하지 않고 선택만 읽습니다.
- 브라우저가 잃어버리는 포커스, 스크롤 위치, 에디터의 텍스트 선택을 [이동 후 되살립니다](./guide/preservation#without-movebefore). `moveBefore`가 없는 브라우저에서는 포커스된 요소가 `focus` 이벤트를 다시 받을 수 있습니다.

**`animate`를 켜면 숨길 때 페이드아웃합니다.** 지금까지는 `setSlotKey(null)`과 `reset()`이 콘텐츠를 바로 제거했습니다. 이제는 설정한 시간의 절반 동안 페이드아웃하고, 끝날 때까지 문서에 남아 있습니다. `slotKey`는 전처럼 바로 `null`이 됩니다. 요소가 바로 사라진다고 가정한 코드나 테스트가 있다면 페이드가 끝나기를 기다리거나 `animate`를 끄세요. `animate`가 없으면 달라지지 않습니다.

## 0.4.x에서 0.5.0으로 {#from-0-4-x-to-0-5-0}

기존 팩토리, `Host node`, `mountWhen`, 훅 액션과 `dispose()`는 그대로 사용할 수 있습니다. React·React DOM 18 이상과 TypeScript 5 이상이라는 요구 사항도 같습니다.

- `Host animate`는 선택적 이동 애니메이션입니다. 기본값은 꺼짐이며, `true` 또는 `{ duration, easing }`을 전달해 켭니다. 모션 줄이기 설정을 따릅니다.
- `Slot ref`로 목적지 DOM 요소를 받을 수 있습니다. `as` 태그에 맞는 ref 타입을 사용하세요. React 18과 19 모두 지원합니다.
- `usePortal()`의 반환 객체는 포털 스냅샷이 바뀔 때만 새로 만들어집니다.

**겹친 슬롯의 제거 동작이 바뀝니다.** 같은 키의 목적지가 여러 개 등록됐다면 최신 등록이 우선합니다. 최신 목적지를 먼저 제거하면 남아 있는 이전 등록으로 돌아갑니다. 이전처럼 숨기려면 `setSlotKey(null)` 또는 `reset()`을 명시적으로 호출하세요. `unregisterTarget(key)`는 여전히 해당 키의 모든 등록을 지웁니다.

연결된 이동에서 `moveBefore`가 실패하면 `appendChild`로 폴백합니다. DOM 노드와 React 상태는 유지하지만 포커스·iframe·미디어 상태까지 보장하지는 않습니다. [API 레퍼런스](./api)에서 새 옵션의 기본값과 동작을 확인하세요.

## 0.3.x에서 0.4.0으로 {#from-0-3-x-to-0-4-0}

기존 팩토리 호출, `node` prop과 훅 액션은 계속 지원합니다. 이번 1.0 이전 마이너 릴리스에서는 안전하지 않은 사용 패턴을 제한합니다.

- Slot은 비워 두세요. 자식과 HTML 플레이스홀더를 형제 요소로 옮기세요. `children`과 `dangerouslySetInnerHTML`은 이제 타입 검사와 런타임에서 거부됩니다.
- `targets`는 `ReadonlyMap`입니다. 스냅샷 수정 대신 등록 액션을 사용하세요.
- 목적지는 Host와 같은 문서에 있고 컨테이너 바깥에 있어야 합니다. 다른 문서나 순환 구조로의 이동은 DOM 변경 전에 거부됩니다.

기본 마운트는 즉시 실행됩니다. 최초 측정이나 자동 포커스에 연결이 필요하면 `mountWhen="connected"`를 선택하세요. Host는 바깥의 Suspense/Activity에 숨겨져도 컨테이너 연결을 유지하고 React 18에서도 최종 삭제 시 정리됩니다. 명시적 숨기기·reset이나 Slot 제거는 여전히 콘텐츠를 분리합니다.

`Player.dispose()`는 모든 React 소유자와 수동 목적지가 사라진 뒤 사용하지 않는 ID를 해제하는 선택적 API입니다. 숨겨진 소유자를 포함해 사용 중이면 해제를 거부합니다. 성공 후 오래된 액션은 오류를 발생시키며 새 마운트는 빈 저장소를 사용합니다. [수명 가이드](./guide/lifecycle-safety)와 [API 레퍼런스](./api)를 참고하세요.

## 0.2.x에서 업그레이드 {#from-0-2-x}

기존 팩토리, 슬롯 키, `node`, 훅 메서드는 계속 사용할 수 있습니다. 다음 동작과 타입 요구 사항을 확인하세요.

### JSX children 지원 {#jsx-children}

```tsx
// 0.2.x 문법도 계속 지원합니다.
<Player.Host node={<VideoPlayer />} />

// 0.3.0에서는 일반 JSX로도 작성할 수 있습니다.
<Player.Host><VideoPlayer /></Player.Host>
```

`node`와 `children`을 동시에 전달하지 마세요. 슬롯 이름 리터럴은 `as const` 없이 추론되며, 공개 타입 선언은 **TypeScript 5 이상**이 필요합니다.

### `reset()`의 목적지 유지 {#reset-keeps-destinations}

기존에는 `reset()`이 목적지 등록도 비웠습니다. 0.3.0은 **콘텐츠를 숨기고 `returnPath`만 비우며**, 마운트된 목적지를 유지합니다. 따라서 바로 슬롯을 다시 선택할 수 있습니다.

수동 등록을 지우기 위해 `reset()`을 사용했다면 `registerTarget()`이 반환하는 정리 함수를 호출하는 방식으로 변경하세요.

### 등록 정리와 SSR {#registration-cleanup-and-ssr}

`registerTarget()`은 이제 정리 함수를 반환합니다. 기존 코드는 반환값을 무시해도 동작하지만, Effect에서 반환하면 대체 등록을 잘못 해제하지 않도록 보호됩니다.

Host는 서버 렌더에서 콘텐츠를 출력하지 않고 하이드레이션 후에 마운트합니다. [SSR 가이드](./guide/ssr)를 확인하세요. React context와 이벤트가 Host의 트리를 따른다는 규칙은 그대로입니다.

### 이동과 구독 {#moves-and-subscriptions}

지원 브라우저의 연결된 이동에는 `moveBefore`를 사용합니다. 미지원 환경은 `appendChild`로 동작합니다. 저장소 구독은 포털 ID별로 분리되어 다른 포털 변경으로 인한 알림을 줄였습니다.

전체 이력은 [CHANGELOG](https://github.com/kickbelldev/react-preserve-portal/blob/main/packages/react-preserve-portal/CHANGELOG.md)를 참고하세요.
