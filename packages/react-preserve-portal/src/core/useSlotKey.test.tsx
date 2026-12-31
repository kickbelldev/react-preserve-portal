import { act, render, renderHook } from '@testing-library/react'
import { Profiler } from 'react'
import { expect, expectTypeOf, it } from 'vitest'

import { createPortal } from './createPortal'

it('re-renders only when the selection changes', () => {
  const Portal = createPortal({
    id: 'slot-key-renders',
    slots: ['main', 'mini'],
    defaultSlot: 'main',
  })
  let renders = 0
  const { result } = renderHook(() => {
    renders++
    return Portal.useSlotKey()
  })
  const all = renderHook(() => Portal.usePortal())
  expectTypeOf(result.current).toEqualTypeOf<'main' | 'mini' | null>()
  expect(result.current).toBe('main')

  const initial = renders
  act(() => {
    all.result.current.registerTarget('mini', document.createElement('div'))
    all.result.current.setReturnPath('/watch')
  })
  expect(renders).toBe(initial)

  act(() => Portal.setSlotKey('mini'))
  expect(result.current).toBe('mini')
  expect(renders).toBe(initial + 1)
  act(() => all.result.current.reset())
  expect(result.current).toBeNull()
})

it('counts as an owner, so dispose() waits for it', () => {
  const Portal = createPortal({ id: 'slot-key-owner', slots: ['main'] })
  const { unmount } = renderHook(() => Portal.useSlotKey())
  expect(Portal.dispose()).toBe(false)
  unmount()
  expect(Portal.dispose()).toBe(true)
})

it('does not re-render Host when Slots for other keys register', () => {
  const Portal = createPortal({
    id: 'host-renders',
    slots: ['main', 'mini'],
    defaultSlot: 'main',
  })
  let commits = 0
  // A constant element, so only Host's own subscription can re-render it.
  const host = (
    <Profiler id="host" onRender={() => commits++}>
      <Portal.Host>content</Portal.Host>
    </Profiler>
  )
  const app = (rows: number) => (
    <>
      {host}
      <Portal.Slot slotKey="main" />
      {Array.from({ length: rows }, (_, index) => (
        <Portal.Slot key={index} slotKey="mini" data-testid="row" />
      ))}
    </>
  )
  const view = render(app(0))
  const initial = commits
  for (let rows = 1; rows <= 5; rows++) view.rerender(app(rows))
  expect(commits).toBe(initial)

  act(() => Portal.setSlotKey('mini'))
  expect(commits).toBe(initial + 1)
  expect(view.getAllByTestId('row')[4]).toHaveTextContent('content')
})
