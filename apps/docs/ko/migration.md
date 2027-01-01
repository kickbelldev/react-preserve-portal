---
title: 1.0 마이그레이션
description: 0.7.0에서 제거된 API를 무엇으로 바꾸는지 확인하고, 이전 버전의 마이그레이션 안내를 찾아봅니다.
---

# 1.0 마이그레이션

최신 버전으로 한 번에 올려도 됩니다. 위에서부터 지금 쓰는 버전까지 읽으세요. 각 항목에는 고쳐야 할 것만 적었습니다.

## 0.7.x에서 1.0.0으로 {#from-0-7-x-to-1-0-0}

고칠 것이 없습니다. API는 0.7.0과 같습니다.

## 0.6.x에서 0.7.0으로 {#from-0-6-x-to-0-7-0}

0.6.2에서 사용 중단으로 표시한 API 다섯 개를 제거했습니다. 나머지는 그대로 동작하고, 필요한 React와 TypeScript 버전도 같습니다.

| 제거됨                        | 대신 쓸 것                                                                          |
| ----------------------------- | ----------------------------------------------------------------------------------- |
| `returnPath`, `setReturnPath` | 앱의 상태. [라우팅 가이드](./guide/routing)의 예제를 참고하세요                     |
| `unregisterTarget(key)`       | [`registerTarget`](./api#register-an-external-dom-destination)이 반환하는 정리 함수 |
| `<Player.Host node={…} />`    | `<Player.Host>…</Player.Host>`                                                      |
| `reset()`                     | `setSlotKey(null)`                                                                  |

TypeScript를 쓰면 남아 있는 코드가 모두 오류로 표시됩니다. JavaScript만 쓰면 `<Player.Host node={…} />`가 오류 없이 아무것도 보여 주지 않으니, 코드에서 `node=`를 찾아보세요.

## 0.5.x에서 0.6.0으로 {#from-0-5-x-to-0-6-0}

**`animate`를 켜면 숨길 때 페이드아웃합니다.** 지금까지는 `setSlotKey(null)`이 콘텐츠를 바로 제거했습니다. 이제는 설정한 시간의 절반 동안 페이드아웃하고, 끝날 때까지 문서에 남아 있습니다. `slotKey`는 전처럼 바로 `null`이 됩니다. 요소가 바로 사라진다고 가정한 코드나 테스트가 있다면 페이드가 끝나기를 기다리거나 `animate`를 끄세요. `animate`가 없으면 달라지지 않습니다.

`moveBefore`가 없는 브라우저에서는 포커스된 요소가 `focus` 이벤트를 다시 받을 수 있습니다.

## 0.4.x에서 0.5.0으로 {#from-0-4-x-to-0-5-0}

**겹친 슬롯의 제거 동작이 바뀝니다.** 같은 키의 목적지가 여러 개 등록됐다면 최신 등록이 우선합니다. 최신 목적지를 먼저 제거하면 남아 있는 이전 등록으로 돌아갑니다. 이전처럼 숨기려면 `setSlotKey(null)`을 명시적으로 호출하세요.

## 0.3.x에서 0.4.0으로 {#from-0-3-x-to-0-4-0}

- Slot은 비워 두세요. 자식과 HTML 플레이스홀더를 형제 요소로 옮기세요. `children`과 `dangerouslySetInnerHTML`은 이제 타입 검사와 런타임에서 거부됩니다.
- `targets`는 `ReadonlyMap`입니다. 스냅샷 수정 대신 등록 액션을 사용하세요.
- 목적지는 Host와 같은 문서에 있고 컨테이너 바깥에 있어야 합니다. 다른 문서나 순환 구조로의 이동은 DOM 변경 전에 거부됩니다.

## 0.2.x에서 업그레이드 {#from-0-2-x}

- TypeScript를 쓴다면 **5 이상**이 필요합니다.
- 수동 등록을 지우기 위해 `reset()`을 사용했다면 `registerTarget()`이 반환하는 정리 함수를 호출하는 방식으로 변경하세요.
- Host는 서버 렌더에서 콘텐츠를 출력하지 않고 하이드레이션 후에 마운트합니다. [SSR 가이드](./guide/ssr)를 확인하세요.

전체 이력은 [CHANGELOG](https://github.com/kickbelldev/react-preserve-portal/blob/main/packages/react-preserve-portal/CHANGELOG.md)를 참고하세요.
