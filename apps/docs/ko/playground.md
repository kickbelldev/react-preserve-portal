---
title: 인터랙티브 예제
description: 메모, 카운터, 비디오를 직접 옮기며 유지되는 상태와 숨김 동작을 확인합니다.
---

# 인터랙티브 예제

메모를 바꾸고 카운터를 누른 뒤 **미니로**를 눌러 보세요. 같은 카드가 그대로 옮겨지고, 안의 내용은 초기화되지 않습니다.

<PortalPlayground />

## 이렇게 해 보세요 {#what-to-try}

- **옮기기.** 메모, 카운터, 이동 횟수가 모두 남습니다. 메모는 일반 입력창이고 나머지 둘은 React state입니다.
- **숨긴 뒤 메인으로 옮기기.** 모두 그대로 돌아옵니다. 숨기기는 카드를 화면에서 떼어 내기만 하고 안의 내용은 지우지 않습니다.
- **영상을 재생하고 옮기기.** 계속 재생됩니다. 숨길 때는 이 예제가 직접 영상을 멈추므로, 재생 버튼을 눌러 이어 보세요.

## 위쪽 표시의 뜻 {#the-label-at-the-top}

사용 중인 브라우저가 `moveBefore`를 지원하는지 알려 줍니다. 지원하면 옮길 때 가장 많은 것이 유지되고, 지원하지 않으면 iframe이 다시 로드됩니다. 브라우저별 차이는 [무엇이 유지되나요?](./guide/preservation#what-survives)에 있습니다.

## 애니메이션 스위치 {#the-animation-switches}

- **이동 애니메이션 (FLIP)** 은 라이브러리의 [`<Host animate>`](./guide/animation)입니다. 모든 브라우저에서 동작합니다.
- **View Transition**은 브라우저가 제공하는 효과이며, 지원하는 브라우저에서만 켤 수 있습니다.

한 번에 하나만 켤 수 있고, 상태를 유지하는 데는 둘 다 필요하지 않습니다. 시스템에서 모션 줄이기를 켜면 애니메이션과 영상 자동 재생을 사용하지 않고, 재생 중인 영상도 멈춥니다.

## 앱에 적용하기 {#use-it-in-your-app}

[빠르게 시작하기](./guide/quick-start)로 시작하거나, 미니플레이어를 만든다면 [비디오 플레이어](./guide/video-player)를 따라 해 보세요. 이 페이지의 코드는 [playground.tsx](https://github.com/kickbelldev/react-preserve-portal/blob/main/apps/docs/.vitepress/theme/playground.tsx)에 있습니다.
