import type { PortalAnimation } from '../core/types'
import { warnOnce } from './warn'

/** What is on screen before a move. `enter` means the content was hidden. */
export type MoveStart =
  | {
      left: number
      top: number
      width: number
      height: number
      opacity: string
    }
  | 'enter'
  | null

/** The visible box to start from, including any running animation. */
export function measureMoveStart(node: HTMLElement): MoveStart {
  if (!node.isConnected) return 'enter'
  const { left, top, width, height } = node.getBoundingClientRect()
  // A hidden ancestor (display: none) has no box to animate from.
  if (!width) return null
  const { opacity, clipPath } = getComputedStyle(node)
  // The box ignores the clip of a running animation; see animateMove.
  const clipped = /^inset\(\S+ \S+ ([\d.]+)px/.exec(clipPath)
  return {
    left,
    top,
    width,
    height: clipped
      ? height * (1 - Number(clipped[1]) / node.offsetHeight)
      : height,
    opacity,
  }
}

/**
 * Paint a moving container over the page. Its new Slot can come before the old
 * one in the document, and later elements would cover it on the way. Separate
 * from the move, so that one can still run on the compositor.
 */
function raise(node: HTMLElement, timing: KeyframeAnimationOptions) {
  const { position, zIndex } = getComputedStyle(node)
  const frame = {
    // z-index needs a position. The transform already makes the container the
    // containing block of its content, so relative changes nothing else.
    position: position === 'static' ? 'relative' : position,
    zIndex: zIndex === 'auto' ? 2147483647 : zIndex,
  }
  return node.animate([frame, frame], timing)
}

/**
 * Animate the container from where it was to where it is now, or fade it out
 * in place with `hide`. Layout runs once (the measurement below) per move.
 * The first animation returned is the one to wait for; cancel all of them.
 */
export function animateMove(
  node: HTMLElement,
  start: MoveStart,
  options: true | PortalAnimation,
  hide = false,
): Animation[] {
  if (
    !start ||
    typeof node.animate !== 'function' ||
    node.ownerDocument.defaultView?.matchMedia?.(
      '(prefers-reduced-motion: reduce)',
    ).matches
  )
    return []
  // A slight overshoot reads as a spring without per-frame JavaScript.
  const { duration = 450, easing = 'cubic-bezier(.2,.9,.3,1.08)' } =
    options === true ? {} : options
  const fade = { duration: duration / 2 }
  try {
    const { opacity } = getComputedStyle(node)
    if (start === 'enter')
      return [node.animate([{ opacity: 0 }, { opacity }], fade)]
    const end = node.getBoundingClientRect()
    const dx = start.left - end.left
    const dy = start.top - end.top
    // Uniform scale keeps text and media undistorted while the box resizes.
    const scale = start.width / end.width
    const from: Keyframe = {}
    const to: Keyframe = {}
    if (end.width && (dx || dy || scale !== 1)) {
      from.transformOrigin = to.transformOrigin = '0 0'
      from.transform = `translate(${dx}px,${dy}px) scale(${scale})`
      to.transform = 'none'
      // Content that is taller for its width would start by spilling out below
      // the old box. Reveal that part instead; the other sides stay unclipped.
      const extra = end.height - start.height / scale
      if (extra > 1) {
        from.clipPath = `inset(-100vmax -100vmax ${extra}px)`
        to.clipPath = 'inset(-100vmax -100vmax 0px)'
      }
    }
    // Continue an interrupted fade.
    if (start.opacity !== opacity) {
      from.opacity = start.opacity
      to.opacity = opacity
    }
    if (hide) {
      // Stay at the current position, and keep it until the caller removes it.
      from.pointerEvents = 'none'
      const timing = { ...fade, fill: 'forwards' as const }
      const hidden = node.animate(
        [
          { ...from, opacity: start.opacity },
          { ...from, opacity: 0 },
        ],
        timing,
      )
      // Hidden in the middle of a move, the content is still between Slots.
      return from.transform ? [hidden, raise(node, timing)] : [hidden]
    }
    if (from.transform)
      return [
        node.animate([from, to], { duration, easing }),
        raise(node, { duration }),
      ]
    return from.opacity ? [node.animate([from, to], fade)] : []
  } catch {
    // An optional visual effect must not turn a successful DOM move into a
    // React commit error (which can unmount the preserved content).
    if (process.env.NODE_ENV !== 'production')
      warnOnce(
        'The browser rejected a portal animation. Check duration/easing; content moved without animation.',
      )
    return []
  }
}
