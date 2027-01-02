---
title: React DOM과 비교
description: React DOM과 Preserve Portal로 같은 컴포넌트를 옮기면서 입력값, React 상태, 영상 재생이 어떻게 달라지는지 비교합니다.
---

# React DOM과 비교

한쪽에 메모를 입력하면 양쪽에 똑같이 적힙니다. 두 카운터를 올리고 영상을 재생한 뒤, 두 카드를 A에서 B로 함께 옮겨 보세요.

<PortalPlayground compare />

## 어떤 차이가 있나요? {#what-changed}

두 카드는 같은 컴포넌트를 사용합니다. 카드 위에는 이동 전후의 입력창이 같은 DOM 노드인지 표시됩니다.

[React DOM](https://react.dev/reference/react-dom/createPortal)은 목적지가 바뀌면 포털 콘텐츠를 새로 만듭니다. 메모가 지워지고 카운터는 0으로, 영상은 처음으로 돌아갑니다.

Preserve Portal은 기존 컨테이너를 옮깁니다. 입력값과 React 상태가 그대로 남습니다. [영상 재생은 브라우저에 따라 달라집니다](./guide/preservation#what-survives).
