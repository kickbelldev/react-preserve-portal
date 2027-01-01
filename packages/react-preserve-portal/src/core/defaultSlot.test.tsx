import { StrictMode, useLayoutEffect } from 'react'
import { act, render, renderHook, screen } from '@testing-library/react'
import { hydrateRoot } from 'react-dom/client'
import { renderToString } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { createPortal } from './createPortal'

afterEach(() => {
  vi.restoreAllMocks()
})

const slots = ['main', 'mini'] as const

describe('defaultSlot', () => {
  it('shows the content without an effect, then moves and hides as usual', () => {
    const Portal = createPortal({
      id: 'default-show',
      slots,
      defaultSlot: 'main',
    })
    render(
      <StrictMode>
        <Portal.Host>
          <input aria-label="note" defaultValue="kept" />
        </Portal.Host>
        <Portal.Slot slotKey="main" data-testid="main" />
        <Portal.Slot slotKey="mini" data-testid="mini" />
      </StrictMode>,
    )
    const note = screen.getByLabelText('note')
    expect(screen.getByTestId('main')).toContainElement(note)

    act(() => Portal.setSlotKey('mini'))
    expect(screen.getByTestId('mini')).toContainElement(note)
    act(() => Portal.setSlotKey(null))
    expect(note.isConnected).toBe(false)
  })

  it('stays hidden after setSlotKey(null) instead of returning to the default', () => {
    const Portal = createPortal({
      id: 'default-hide',
      slots,
      defaultSlot: 'main',
    })
    const { result } = renderHook(() => Portal.usePortal())
    expect(result.current.slotKey).toBe('main')
    act(() => result.current.setSlotKey(null))
    expect(result.current.slotKey).toBeNull()
  })

  it('connects before content mounts with mountWhen="connected"', () => {
    const Portal = createPortal({
      id: 'default-connected',
      slots,
      defaultSlot: 'main',
    })
    const connected: boolean[] = []
    function Content() {
      useLayoutEffect(() => {
        connected.push(document.getElementById('measured')!.isConnected)
      }, [])
      return <p id="measured" />
    }
    render(
      <>
        <Portal.Host mountWhen="connected">
          <Content />
        </Portal.Host>
        <Portal.Slot slotKey="main" />
      </>,
    )
    expect(connected).toEqual([true])
  })

  it('applies again to the fresh state after dispose()', () => {
    const Portal = createPortal({
      id: 'default-dispose',
      slots,
      defaultSlot: 'main',
    })
    const first = renderHook(() => Portal.usePortal())
    act(() => Portal.setSlotKey('mini'))
    first.unmount()
    expect(Portal.dispose()).toBe(true)
    const second = renderHook(() => Portal.usePortal())
    expect(second.result.current.slotKey).toBe('main')
  })

  it('hydrates from the default even when the client already moved', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    const Portal = createPortal({
      id: 'default-hydrate',
      slots,
      defaultSlot: 'main',
    })
    function App() {
      const { slotKey } = Portal.usePortal()
      return (
        <>
          <span>{slotKey ?? 'hidden'}</span>
          <Portal.Host>content</Portal.Host>
          <Portal.Slot slotKey="main" id="hydrate-main" />
          <Portal.Slot slotKey="mini" id="hydrate-mini" />
        </>
      )
    }
    Portal.setSlotKey('mini')
    const html = renderToString(<App />)
    expect(html).toContain('<span>main</span>')
    const container = document.createElement('div')
    document.body.append(container)
    container.innerHTML = html
    const root = await act(async () => hydrateRoot(container, <App />))
    expect(container.querySelector('span')).toHaveTextContent('mini')
    expect(container.querySelector('#hydrate-mini')).toHaveTextContent(
      'content',
    )
    expect(error).not.toHaveBeenCalled()
    act(() => root.unmount())
    container.remove()
  })

  it('checks the key in types and in development', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    // @ts-expect-error defaultSlot must be one of the declared slots.
    createPortal({ id: 'default-typo', slots: ['main'], defaultSlot: 'mian' })
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('defaultSlot used slot "mian"'),
    )
    createPortal({ id: 'default-twice', slots, defaultSlot: 'main' })
    createPortal({ id: 'default-twice', slots, defaultSlot: 'mini' })
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('different defaultSlot values (main and mini)'),
    )
  })
})

describe('Portal.setSlotKey', () => {
  it('selects a slot before anything mounts and re-renders subscribers', () => {
    const Portal = createPortal({ id: 'outside-before', slots })
    Portal.setSlotKey('mini')
    const { result } = renderHook(() => Portal.usePortal())
    expect(result.current.slotKey).toBe('mini')
    act(() => Portal.setSlotKey('main'))
    expect(result.current.slotKey).toBe('main')
    // @ts-expect-error Unknown slot keys must fail the type check.
    const invalid = () => Portal.setSlotKey('sidebar')
    expect(invalid).toBeTypeOf('function')
  })

  it('keeps working after dispose(), unlike actions from the hook', () => {
    const Portal = createPortal({ id: 'outside-dispose', slots })
    const { setSlotKey } = Portal
    const first = renderHook(() => Portal.usePortal())
    const retained = first.result.current.setSlotKey
    first.unmount()
    Portal.dispose()
    expect(() => retained('main')).toThrow(/disposed/)
    setSlotKey('main')
    const second = renderHook(() => Portal.usePortal())
    expect(second.result.current.slotKey).toBe('main')
  })
})
