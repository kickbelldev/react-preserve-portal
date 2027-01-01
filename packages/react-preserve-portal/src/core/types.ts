import type {
  CSSProperties,
  HTMLAttributes,
  ReactElement,
  ReactNode,
  Ref,
} from 'react'

/**
 * Define a portal once, outside React render. IDs share state within a module.
 */
export interface CreatePortalOptions<
  TId extends string,
  TSlots extends readonly string[],
> {
  id: TId
  slots: TSlots
  /**
   * Slot selected until `setSlotKey` or `reset` changes it. Default: none, so
   * content starts hidden. Applied when the ID's state is first created.
   */
  defaultSlot?: TSlots[number]
}

/** Options for animating a Host's container between slots. */
export interface PortalAnimation {
  /** Milliseconds. Default 450 (half that to fade in from hidden). */
  duration?: number
  /** Any CSS easing. Default: a slight-overshoot cubic-bezier. */
  easing?: string
}

/**
 * Keep Host mounted to preserve its children. Use children for the content.
 */
export type HostProps<T extends keyof HTMLElementTagNameMap = 'div'> = {
  as?: T
  /** Class of the container that wraps the content. */
  className?: string
  /** Inline style of the container, e.g. `{ height: '100%' }` to fill a Slot. */
  style?: CSSProperties
  /** Delay the first content mount until the container is connected. */
  mountWhen?: 'immediate' | 'connected'
  /**
   * Animate the container from its old box when `setSlotKey` moves it.
   * Uses transform/opacity only and respects reduced motion. The container is
   * painted over the page while it moves, unless it has its own z-index.
   * Default false.
   */
  animate?: boolean | PortalAnimation
} & (
  | { children: ReactNode; node?: never }
  | {
      /** @deprecated Use `children`. Removed in 0.7.0. */
      node: ReactNode
      children?: never
    }
)

/**
 * A DOM destination for portal content.
 */
export interface SlotProps<
  TSlot extends string,
  T extends keyof HTMLElementTagNameMap = 'div',
> extends Omit<
  HTMLAttributes<HTMLElementTagNameMap[T]>,
  'children' | 'dangerouslySetInnerHTML'
> {
  slotKey: TSlot
  as?: T
  /** Receives the destination element, e.g. for measurement. */
  ref?: Ref<HTMLElementTagNameMap[T]>
  children?: never
  dangerouslySetInnerHTML?: never
}

/**
 * Portal state and stable actions. Treat targets as a read-only snapshot.
 */
export interface UsePortalReturn<TSlot extends string> {
  slotKey: TSlot | null
  setSlotKey: (key: TSlot | null) => void
  /** @deprecated Keep this in your own state. Removed in 0.7.0. */
  returnPath: string | null
  /** @deprecated Keep this in your own state. Removed in 0.7.0. */
  setReturnPath: (path: string | null) => void
  targets: ReadonlyMap<TSlot, HTMLElement>
  /** @deprecated Call `setSlotKey(null)`. Removed in 0.7.0. */
  reset: () => void
  /** Register a manual destination; returns an ownership-safe cleanup function. */
  registerTarget: (slotKey: TSlot, target: HTMLElement) => () => void
  /**
   * @deprecated Call the cleanup returned by `registerTarget`. This also removes
   * mounted Slots, which do not register again. Removed in 0.7.0.
   */
  unregisterTarget: (slotKey: TSlot) => void
}

/**
 * Typed components and hook bound to one portal ID.
 */
export interface TypedPortal<TId extends string, TSlot extends string> {
  readonly id: TId
  readonly slots: readonly TSlot[]
  Host: <T extends keyof HTMLElementTagNameMap = 'div'>(
    props: HostProps<T>,
  ) => ReactElement | null
  Slot: <T extends keyof HTMLElementTagNameMap = 'div'>(
    props: SlotProps<TSlot, T>,
  ) => ReactElement | null
  usePortal: () => UsePortalReturn<TSlot>
  /**
   * Read only the selected slot. Unlike `usePortal`, it does not re-render when
   * destinations register or `returnPath` changes.
   */
  useSlotKey: () => TSlot | null
  /**
   * Move or hide the content from outside React, e.g. in a router or shortcut
   * handler. Does not subscribe. Call it in events or effects, not in render.
   */
  setSlotKey: (key: TSlot | null) => void
  /** Release an unused ID. Returns false while components or targets own it. */
  dispose: () => boolean
}
