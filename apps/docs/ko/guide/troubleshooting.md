---
description: 보이지 않는 콘텐츠, 초기화되는 상태, 사라지는 포커스, 다시 로드되는 iframe 문제를 해결합니다.
---

# 문제 해결

## 콘텐츠가 보이지 않아요 {#nothing-appears}

다음 순서로 확인하세요.

1. **슬롯을 선택했나요?** [`defaultSlot`](../api#default-slot)이 없으면 `setSlotKey('main')`을 호출할 때까지 콘텐츠가 숨겨져 있습니다.
2. **그 키의 Slot이 마운트됐나요?** Slot이 없을 때 미리 선택해도 되지만, 콘텐츠는 Slot이 생긴 뒤에 나타납니다.
3. **Slot이 보이는 상태인가요?** Slot과 그 부모에 `display: none`이 있거나 크기가 0인지 확인하세요.

아래 코드로 어느 경우인지 알 수 있습니다.

```tsx
const { slotKey, targets } = Player.usePortal()
const target = slotKey === null ? undefined : targets.get(slotKey)
// slotKey가 null: 선택한 슬롯이 없습니다.
// target이 undefined: 그 키로 등록된 Slot이 없습니다.
// target.isConnected가 false: Slot이 화면에 붙어 있지 않습니다.
```

개발자 도구에서 포털 컨테이너를 직접 옮기지 마세요. 라이브러리가 알 수 없어서 상태와 화면이 어긋납니다.

## 옮기면 상태가 초기화돼요 {#state-resets-when-the-content-moves}

무언가가 콘텐츠를 다시 마운트하고 있습니다. 흔한 원인은 다음과 같습니다.

- `createPortal()`을 컴포넌트 안에서 호출했습니다. 바깥으로 옮기세요.
- Host를 조건부로 렌더링하거나 `key`가 바뀝니다.
- 콘텐츠 자체의 컴포넌트 타입이나 `key`가 바뀝니다.
- 라우터가 Host가 있는 레이아웃을 새로 만듭니다.

개발 환경의 Strict Mode는 Effect를 한 번 더 실행하지만 다시 마운트하는 것은 아닙니다. 확실히 구분하려면 React state로 관리하지 않는 입력창의 글이 남는지 보세요.

## iframe이 다시 로드되거나 포커스가 사라져요 {#an-iframe-reloads-or-focus-is-lost}

iframe은 다음 조건을 모두 만족할 때만 내용을 유지합니다.

- 브라우저가 `moveBefore`를 지원합니다. Safari는 지원하지 않습니다.
- 옮기는 순간 두 Slot이 모두 화면에 있습니다.
- 도중에 콘텐츠를 숨기지 않습니다.

두 Slot을 모두 마운트해 두고, 이전 Slot을 먼저 제거하지 마세요. 0.6.0부터는 [Safari에서도 포커스를 되살리지만](./preservation#without-movebefore) iframe은 여전히 다시 로드됩니다.

## 숨겼는데 영상이나 타이머가 계속 실행돼요 {#a-video-or-timer-keeps-running-while-hidden}

숨겨도 콘텐츠는 언마운트되지 않습니다. `slotKey`가 `null`이 될 때 직접 멈추세요. [비디오 플레이어](./video-player)에 전체 예제가 있습니다.

슬롯을 선택했어도 그 Slot이 보이지 않는 상태일 수 있습니다. 그래서 `slotKey !== null`이 콘텐츠가 화면에 보인다는 뜻은 아닙니다.

## 숨긴 뒤에 다시 표시하고 싶어요 {#showing-content-again-after-reset}

`setSlotKey('main')`을 호출하세요. `setSlotKey(null)` 뒤에도 Slot은 등록된 상태로 남습니다.

`setSlotKey(null)`은 콘텐츠 안의 상태를 지우지 않습니다. 지우려면 콘텐츠에 초기화 기능을 만들거나 `key`를 바꾸세요.

## 콘텐츠가 다른 Slot에 나타나요 {#content-appears-in-the-wrong-slot}

마운트된 두 Slot이 같은 포털 ID와 슬롯 키를 쓰는지 확인하세요. 마지막에 등록한 Slot이 우선이고, 그 Slot이 언마운트되면 이전 Slot으로 돌아갑니다. 개발 빌드는 선언하지 않은 슬롯 키를 쓰거나 한 ID에 Host가 여러 개일 때 콘솔에 경고합니다.

요소를 직접 등록했다면 [`registerTarget`이 반환하는 정리 함수](../api#register-an-external-dom-destination)를 사용하고, `targets` Map을 직접 바꾸지 마세요.

## 재생 버튼과 실제 영상 상태가 달라요 {#playback-controls-disagree-with-the-video}

- 재생 상태는 영상의 `play`, `pause`, `ended` 이벤트에서 가져오세요. 클릭할 때 boolean 값을 뒤집지 마세요.
- `play()`가 반환하는 Promise를 처리하세요. 자동 재생 정책, 소스 변경, 네트워크 오류로 거부될 수 있습니다.
- 플레이어를 닫기 전에 일시정지하세요. 숨긴 영상은 브라우저가 스스로 멈추기도 합니다.
- 소스가 바뀐 뒤에는 이전 `play()` 호출의 결과를 무시하세요.

[비디오 플레이어](./video-player) 예제는 브라우저 기본 컨트롤을 써서 이런 문제를 대부분 피합니다.

## CommonJS와 NodeNext에서 타입 오류가 나요 {#commonjs-type-errors-with-nodenext}

0.4.1 이상으로 업그레이드하세요. 0.4.0에는 `require`용 타입 선언의 형식이 잘못 들어 있었습니다. [마이그레이션 안내](../migration)를 참고하세요.

## 버그 보고 {#report-a-bug}

[GitHub Issues](https://github.com/kickbelldev/react-preserve-portal/issues)에 다음 내용을 적어 주세요.

- 라이브러리, React, 브라우저 버전
- 문제를 재현하는 코드
- 옮기기 전후에 마운트된 Host와 Slot

개인정보나 인증 정보는 빼 주세요.
