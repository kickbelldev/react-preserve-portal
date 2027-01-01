import { Activity, StrictMode, Suspense } from 'react'
import { act, render, renderHook, screen } from '@testing-library/react'
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
  type Mock,
} from 'vitest'

import type { PortalAnimation } from '../index'
import { createPortal } from './createPortal'

type Keyframes = Keyframe[]
type Animate = (
  frames: Keyframes,
  timing: KeyframeAnimationOptions,
) => { cancel: Mock; onfinish?: () => void; oncancel?: () => void }
let animate: Mock<Animate>
// The z-index animation that accompanies a move, kept apart from `animate`.
let raise: Mock<Animate>
let raised: ReturnType<Animate>[]
let animations: ReturnType<Animate>[]

beforeEach(() => {
  animations = []
  raised = []
  raise = vi.fn(() => {
    const animation = { cancel: vi.fn() }
    raised.push(animation)
    return animation
  })
  animate = vi.fn(() => {
    const animation = { cancel: vi.fn() }
    animations.push(animation)
    return animation
  })
  Object.defineProperty(HTMLElement.prototype, 'animate', {
    configurable: true,
    value(frames: Keyframes, timing: KeyframeAnimationOptions) {
      return 'zIndex' in frames[0]
        ? raise(frames, timing)
        : animate(frames, timing)
    },
  })
  // jsdom has no layout: each Slot declares its box in data-rect.
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(
    function (this: HTMLElement) {
      const owner = this.closest<HTMLElement>('[data-rect]')
      const [left, top, width, height] = (owner?.dataset.rect ?? '0,0,0,0')
        .split(',')
        .map(Number)
      return { left, top, width, height, x: left, y: top } as DOMRect
    },
  )
})

afterEach(() => {
  vi.restoreAllMocks()
  delete (HTMLElement.prototype as { animate?: unknown }).animate
  vi.unstubAllGlobals()
})

function setup(id: string, animateProp?: boolean | PortalAnimation) {
  const Portal = createPortal({ id, slots: ['a', 'b'] })
  const app = (option?: boolean | PortalAnimation) => (
    <>
      <Portal.Host animate={option}>
        <span data-testid="content">content</span>
      </Portal.Host>
      <Portal.Slot slotKey="a" data-rect="0,0,400,200" data-testid="a" />
      <Portal.Slot slotKey="b" data-rect="500,300,200,100" data-testid="b" />
    </>
  )
  const view = render(app(animateProp))
  const { result } = renderHook(() => Portal.usePortal())
  return {
    Portal,
    actions: () => result.current,
    view,
    setAnimate: (option: boolean | PortalAnimation) =>
      view.rerender(app(option)),
  }
}

describe('Host animate', () => {
  it('recovers from an enter-animation failure and animates the next move', () => {
    const { actions } = setup('animate-enter-rejected', true)
    animate.mockImplementationOnce(() => {
      throw new TypeError('Invalid duration')
    })
    expect(() => act(() => actions().setSlotKey('a'))).not.toThrow()
    const content = screen.getByTestId('content')
    expect(screen.getByTestId('a')).toContainElement(content)
    act(() => actions().setSlotKey('b'))
    expect(animate).toHaveBeenCalledTimes(2)
    expect(screen.getByTestId('b')).toContainElement(content)
    act(() => actions().setSlotKey(null))
    expect(animations[0].cancel).toHaveBeenCalledTimes(1)
  })

  it('preserves content when the browser rejects an animation', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    const { actions } = setup('animate-rejected', {
      easing: 'unsupported-easing',
    })
    act(() => actions().setSlotKey('a'))
    const content = screen.getByTestId('content')
    animate.mockImplementationOnce(() => {
      throw new TypeError('Invalid easing')
    })
    expect(() => act(() => actions().setSlotKey('b'))).not.toThrow()
    expect(screen.getByTestId('b')).toContainElement(content)
    expect(screen.getByTestId('content')).toBe(content)
    expect(error).not.toHaveBeenCalled()
    act(() => actions().setSlotKey('a'))
    expect(animate).toHaveBeenCalledTimes(3)
    expect(screen.getByTestId('a')).toContainElement(content)
  })

  it.each(['activity', 'suspense'] as const)(
    'cancels animations when a hidden %s Host is deleted in StrictMode',
    (boundary) => {
      const Portal = createPortal({
        id: `animate-hidden-delete-${boundary}`,
        slots: ['main'],
      })
      const pending = new Promise<void>(() => {})
      function Blocker({ hidden }: { hidden: boolean }) {
        if (hidden) throw pending
        return null
      }
      const app = (hidden: boolean, present = true) => {
        const host = <Portal.Host animate>content</Portal.Host>
        return (
          <StrictMode>
            <Portal.Slot slotKey="main" data-rect="0,0,400,200" />
            {present &&
              (boundary === 'activity' ? (
                <Activity mode={hidden ? 'hidden' : 'visible'}>{host}</Activity>
              ) : (
                <Suspense fallback="loading">
                  <Blocker hidden={hidden} />
                  {host}
                </Suspense>
              ))}
          </StrictMode>
        )
      }
      const view = render(app(false))
      const controls = renderHook(() => Portal.usePortal())
      act(() => controls.result.current.setSlotKey('main'))
      expect(animations).toHaveLength(1)
      view.rerender(app(true))
      expect(animations[0].cancel).not.toHaveBeenCalled()
      view.rerender(app(true, false))
      expect(animations[0].cancel).toHaveBeenCalledTimes(1)
      view.unmount()
      controls.unmount()
      expect(Portal.dispose()).toBe(true)
    },
  )

  it('cancels the current animation when animate becomes false', () => {
    const { actions, setAnimate } = setup('animate-disable', true)
    act(() => actions().setSlotKey('a'))
    const content = screen.getByTestId('content')
    setAnimate(false)
    expect(animations[0].cancel).toHaveBeenCalledTimes(1)
    act(() => actions().setSlotKey('b'))
    expect(animate).toHaveBeenCalledTimes(1)
    expect(screen.getByTestId('b')).toContainElement(content)
  })

  it('cancels animation resources when Host unmounts', () => {
    const { actions, view } = setup('animate-unmount', { duration: 60_000 })
    act(() => actions().setSlotKey('a'))
    view.unmount()
    expect(animations[0].cancel).toHaveBeenCalledTimes(1)
  })

  it('fades in from hidden, then moves from the old box with transform only', () => {
    const { actions } = setup('animate-move', true)
    act(() => actions().setSlotKey('a'))
    expect(animate).toHaveBeenCalledTimes(1)
    expect((animate.mock.calls[0][0] as Keyframes)[0]).toMatchObject({
      opacity: 0,
    })

    act(() => actions().setSlotKey('b'))
    expect(screen.getByTestId('b')).toContainElement(
      screen.getByTestId('content'),
    )
    expect(animate).toHaveBeenCalledTimes(2)
    const [frames, timing] = animate.mock.calls[1] as [
      Keyframes,
      KeyframeAnimationOptions,
    ]
    // From a(0,0,400) to b(500,300,200): start 500px left, 300px up, 2x size.
    expect(frames[0]).toMatchObject({
      transform: 'translate(-500px,-300px) scale(2)',
      transformOrigin: '0 0',
    })
    expect(frames[1]).toMatchObject({ transform: 'none' })
    expect(Object.keys(frames[0]).sort()).toEqual([
      'transform',
      'transformOrigin',
    ])
    expect(timing.duration).toBe(450)
  })

  it('paints over the page only while moving between Slots', () => {
    const { actions } = setup('animate-raise', true)
    // Fading in place needs no raise.
    act(() => actions().setSlotKey('a'))
    expect(raise).not.toHaveBeenCalled()

    act(() => actions().setSlotKey('b'))
    expect(raise).toHaveBeenCalledTimes(1)
    expect(raise.mock.calls[0][1]).toEqual({ duration: 450 })

    act(() => actions().setSlotKey('a'))
    expect(raised[0].cancel).toHaveBeenCalled()
    act(() => actions().setSlotKey(null))
    expect(raised[1].cancel).toHaveBeenCalled()
  })

  it.each([
    // Spelled out because jsdom does not compute initial values.
    [
      { position: 'static', zIndex: 'auto' },
      { position: 'relative', zIndex: 2147483647 },
    ],
    [
      { position: 'sticky', zIndex: 5 },
      { position: 'sticky', zIndex: '5' },
    ],
  ] as const)('raises a Host styled %j with %j', (style, frame) => {
    const Portal = createPortal({
      id: `animate-raise-${style.position}`,
      slots: ['a', 'b'],
      defaultSlot: 'a',
    })
    render(
      <>
        <Portal.Host animate style={style}>
          content
        </Portal.Host>
        <Portal.Slot slotKey="a" data-rect="0,0,400,200" />
        <Portal.Slot slotKey="b" data-rect="500,300,200,100" />
      </>,
    )
    act(() => Portal.setSlotKey('b'))
    expect(raise.mock.calls[0][0]).toEqual([frame, frame])
  })

  it('does nothing without the animate prop', () => {
    const { actions } = setup('animate-off')
    act(() => actions().setSlotKey('a'))
    act(() => actions().setSlotKey('b'))
    expect(animate).not.toHaveBeenCalled()
  })

  it('respects reduced motion', () => {
    vi.stubGlobal(
      'matchMedia',
      vi.fn(() => ({ matches: true })),
    )
    const { actions } = setup('animate-reduced', true)
    act(() => actions().setSlotKey('a'))
    act(() => actions().setSlotKey('b'))
    expect(animate).not.toHaveBeenCalled()
  })

  it('cancels a running animation when interrupted or hidden', () => {
    const { actions } = setup('animate-interrupt', true)
    act(() => actions().setSlotKey('a'))
    act(() => actions().setSlotKey('b'))
    act(() => actions().setSlotKey('a'))
    expect(animations[1].cancel).toHaveBeenCalled()
    act(() => actions().setSlotKey(null))
    expect(animations[2].cancel).toHaveBeenCalled()
  })

  it('passes custom duration and easing', () => {
    const { actions } = setup('animate-options', {
      duration: 300,
      easing: 'ease-in-out',
    })
    act(() => actions().setSlotKey('a'))
    act(() => actions().setSlotKey('b'))
    expect(animate.mock.calls[1][1]).toEqual({
      duration: 300,
      easing: 'ease-in-out',
    })
  })

  it('clips content that is taller for its width to the old box', () => {
    const Portal = createPortal({
      id: 'animate-clip',
      slots: ['wide', 'tall'],
      defaultSlot: 'wide',
    })
    render(
      <>
        <Portal.Host animate>content</Portal.Host>
        <Portal.Slot slotKey="wide" data-rect="0,0,400,100" />
        <Portal.Slot slotKey="tall" data-rect="0,0,200,300" />
      </>,
    )
    act(() => Portal.setSlotKey('tall'))
    // At scale 2 the old 100px box shows 50px of the new 300px content.
    const [from, to] = animate.mock.calls[0][0] as Keyframes
    expect(from.clipPath).toBe('inset(-100vmax -100vmax 250px)')
    expect(to.clipPath).toBe('inset(-100vmax -100vmax 0px)')

    // Content that is shorter for its width has nothing to clip.
    act(() => Portal.setSlotKey('wide'))
    expect((animate.mock.calls[1][0] as Keyframes)[0].clipPath).toBeUndefined()
  })

  it.each([
    ['setSlotKey', 'onfinish'],
    ['reset', 'onfinish'],
    // Canceled by code outside the library.
    ['setSlotKey', 'oncancel'],
    ['reset', 'oncancel'],
  ] as const)(
    'fades out with %s, then removes the content %s',
    (action, event) => {
      const { actions } = setup(`animate-hide-${action}-${event}`, {
        duration: 300,
      })
      act(() => actions().setSlotKey('a'))
      const content = screen.getByTestId('content')
      act(() =>
        action === 'reset' ? actions().reset() : actions().setSlotKey(null),
      )
      expect(actions().slotKey).toBeNull()
      expect(screen.getByTestId('a')).toContainElement(content)
      const [frames, timing] = animate.mock.calls[1]
      expect(frames[0]).toMatchObject({ pointerEvents: 'none' })
      expect(frames[1]).toMatchObject({ opacity: 0 })
      expect(timing).toEqual({ duration: 150, fill: 'forwards' })

      act(() => animations[1][event]!())
      expect(content.isConnected).toBe(false)
      expect(animations[1].cancel).toHaveBeenCalled()

      act(() => actions().setSlotKey('a'))
      expect(screen.getByTestId('a')).toContainElement(content)
      expect(content.parentElement).not.toHaveAttribute('inert')
    },
  )

  it('keeps fading while Host re-renders and stops when shown again', () => {
    const { actions, setAnimate } = setup('animate-hide-again', true)
    act(() => actions().setSlotKey('a'))
    const content = screen.getByTestId('content')
    act(() => actions().setSlotKey(null))
    setAnimate({ duration: 200 })
    expect(content.isConnected).toBe(true)
    expect(animations[1].cancel).not.toHaveBeenCalled()

    act(() => actions().setSlotKey('a'))
    expect(animations[1].cancel).toHaveBeenCalled()
    // An event that was already queued must not remove shown content.
    act(() => animations[1].onfinish!())
    act(() => animations[1].oncancel!())
    expect(screen.getByTestId('a')).toContainElement(content)
  })

  it.each(['a', 'b'] as const)(
    'is inert only while fading out, when shown again in %s',
    (slot) => {
      const { actions } = setup(`animate-hide-inert-${slot}`, true)
      act(() => actions().setSlotKey('a'))
      const host = screen.getByTestId('content').parentElement!
      expect(host).not.toHaveAttribute('inert')
      act(() => actions().setSlotKey(null))
      expect(host).toHaveAttribute('inert')
      act(() => actions().setSlotKey(slot))
      expect(host).not.toHaveAttribute('inert')
    },
  )

  it('hides at once when animate turns off, or Host or its Slot unmounts', () => {
    const { actions, setAnimate, view } = setup('animate-hide-off', true)
    act(() => actions().setSlotKey('a'))
    const content = screen.getByTestId('content')
    act(() => actions().setSlotKey(null))
    setAnimate(false)
    expect(content.isConnected).toBe(false)

    setAnimate(true)
    act(() => actions().setSlotKey('a'))
    act(() => actions().setSlotKey(null))
    expect(content.isConnected).toBe(true)
    view.unmount()
    expect(content.isConnected).toBe(false)
  })

  it('skips moves from a hidden (zero-size) box', () => {
    const Portal = createPortal({ id: 'animate-zero', slots: ['a', 'b'] })
    render(
      <>
        <Portal.Host animate>content</Portal.Host>
        <Portal.Slot slotKey="a" data-rect="0,0,0,0" />
        <Portal.Slot slotKey="b" data-rect="500,300,200,100" />
      </>,
    )
    const { result } = renderHook(() => Portal.usePortal())
    act(() => result.current.setSlotKey('a'))
    animate.mockClear()
    act(() => result.current.setSlotKey('b'))
    expect(animate).not.toHaveBeenCalled()
  })
})
