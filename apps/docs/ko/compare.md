---
title: 포털과 ViewTransition 비교
description: createPortal, React 19.3의 ViewTransition, Preserve Portal로 카드를 옮기며 마운트 횟수, 입력값, 카운터, 영상 재생을 비교합니다.
---

# 포털과 ViewTransition 비교

아무 카드에나 메모를 입력하고 카운터를 올린 뒤 영상을 재생하세요. 세 카드를 A에서 B로 옮기면서 가운데 카드의 움직임을 보고, 마운트 횟수가 바뀌었는지 확인해 보세요.

<PortalPlayground compare />

## 어떤 차이가 있나요? {#what-changed}

세 카드 모두 같은 컴포넌트로 만들었습니다. 카드 위에는 이동 전후의 입력창이 같은 DOM 노드인지 표시합니다. 마운트 횟수는 1부터 시작해 새 컴포넌트 인스턴스가 생길 때마다 올라갑니다.

[createPortal](https://react.dev/reference/react-dom/createPortal)은 목적지 DOM이 바뀌면 내용을 새로 만듭니다. 메모가 지워지고 카운터는 0으로 돌아갑니다. 새 영상은 0초에서 멈춰 있습니다.

가운데 카드는 React 19.3의 [ViewTransition](https://react.dev/reference/react/ViewTransition#animating-a-shared-element)을 사용합니다. 사라지는 카드와 나타나는 카드에 같은 이름을 주면 하나의 카드가 움직이는 것처럼 보입니다. 이 예제에서는 새 카드가 마운트됩니다. 같은 인스턴스를 두고 레이아웃만 바꾸는 전환이라면 상태를 유지할 수 있습니다.

Preserve Portal은 하나의 컨테이너를 두 Slot 사이에서 옮깁니다. 입력창과 카운터가 그대로 유지되고, `Host animate`가 이동을 애니메이션으로 보여 줍니다. [영상 재생은 브라우저에 따라 달라집니다](./guide/preservation#what-survives).
