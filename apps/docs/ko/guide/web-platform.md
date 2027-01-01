---
title: 브라우저 API와 대안
description: 살아 있는 컴포넌트를 옮길 필요가 없을 때 쓸 수 있는 CSS, React 포털, 팝오버, dialog, Activity를 소개합니다.
---

# 브라우저 API와 대안

이 라이브러리는 살아 있는 컴포넌트를 다른 부모로 옮기는 문제 하나를 해결합니다. 모양이나 표시 위치만 바꾸면 된다면 브라우저나 React에 이미 있는 기능으로 충분할 수 있습니다.

## 필요한 동작으로 선택하기 {#choose-by-task}

| 필요한 동작                                       | 먼저 검토할 방법                                                                                          |
| ------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| 반응형 레이아웃에서 위치나 순서만 바꾸기          | CSS Grid / Flex. DOM을 옮기지 않아도 되는지 확인하세요.                                                   |
| 메뉴나 팝오버를 다른 요소 위에 띄우기             | 네이티브 [Popover API](https://developer.mozilla.org/en-US/docs/Web/API/Popover_API)와 CSS 위치 지정      |
| 모달을 열고 포커스 관리하기                       | [`<dialog>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog)와 `showModal()` |
| 같은 위치의 탭을 숨겼다가 다시 표시하기           | React 19.2 이상의 [`Activity`](https://react.dev/reference/react/Activity)                                |
| 콘텐츠를 고정된 다른 DOM 위치에 렌더링하기        | React DOM의 [`createPortal`](https://react.dev/reference/react-dom/createPortal)                          |
| 같은 컴포넌트와 DOM을 여러 목적지 사이에서 옮기기 | React Preserve Portal                                                                                     |

CSS로 순서를 바꾼다면 키보드와 스크린리더가 읽는 순서도 자연스러운지 확인하세요.
