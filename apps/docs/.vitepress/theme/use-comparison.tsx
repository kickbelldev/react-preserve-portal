import {
  ViewTransition,
  startTransition,
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  useState,
  useSyncExternalStore,
  type ComponentType,
  type ReactNode,
  type Ref,
} from 'react'
import { createPortal as reactPortal } from 'react-dom'
import { createPortal } from '@charley-kim/react-preserve-portal'
import { exampleVideoSource } from '../../../../assets/media/source'
// Shows 00:00. A card that starts over must not look like it is further on.
export { default as poster } from '../../../../assets/media/portal-reel-start.webp?url'

const Panel = createPortal({
  id: 'documentation-comparison',
  slots: ['A', 'B'],
  defaultSlot: 'A',
})
export const disposeComparison = () => Panel.dispose()

export const methods = ['react', 'transition', 'preserved'] as const
export type Method = (typeof methods)[number]

export interface CardControls {
  id: string
  note: HTMLInputElement
  video: HTMLVideoElement
  count: number
  setCount: (count: number) => void
}

/** What a move kept. A value that was empty or idle before it is left out. */
export interface Kept {
  note?: boolean
  count?: boolean
  playback?: boolean
}

export interface Result {
  same?: boolean
  mounts: number
  kept?: Kept
}

interface Snapshot {
  id: string
  element: HTMLInputElement
  note: string
  count: number
  playing: boolean
}

function read({ id, note, video, count }: CardControls): Snapshot {
  return {
    id,
    element: note,
    note: note.value,
    count,
    playing: !video.paused,
  }
}

function compare(before: Snapshot, after: Snapshot, mounts: number): Result {
  return {
    same: before.element === after.element,
    // useId survives a StrictMode effect replay but changes on remount.
    mounts: mounts + Number(before.id !== after.id),
    kept: {
      note: before.note ? before.note === after.note : undefined,
      count: before.count ? before.count === after.count : undefined,
      playback: before.playing ? after.playing : undefined,
    },
  }
}

const motionQuery = '(prefers-reduced-motion: reduce)'
function subscribeMotion(onChange: () => void) {
  const media = matchMedia(motionQuery)
  media.addEventListener('change', onChange)
  return () => media.removeEventListener('change', onChange)
}
const prefersReducedMotion = () => matchMedia(motionQuery).matches

/** Moves the same card three ways at once and reads what each card kept. */
export function useComparison() {
  const [step, setStep] = useState(0)
  const slot: 'A' | 'B' = step % 2 ? 'B' : 'A'
  const next: 'A' | 'B' = slot === 'A' ? 'B' : 'A'
  const react = useRef<CardControls>(null)
  const transition = useRef<CardControls>(null)
  const preserved = useRef<CardControls>(null)
  const controls = { react, transition, preserved }
  const before = useRef<Snapshot[]>([])
  const [results, setResults] = useState<Result[]>(() =>
    methods.map(() => ({ mounts: 1 })),
  )
  const [moving, setMoving] = useState(false)
  const requested = useRef(0)
  const [sharedStep, setSharedStep] = useState(0)
  const reduced = useSyncExternalStore(subscribeMotion, prefersReducedMotion)
  const supported = typeof document.startViewTransition === 'function'

  /** The three cards, or null while any of them is still mounting. */
  function cards() {
    const all = [react.current, transition.current, preserved.current]
    return all.every((card) => card !== null) ? all : null
  }

  // A Transition can commit asynchronously. Read the handles after the new
  // tree has committed, including when the browser skips the animation.
  useEffect(() => {
    if (!step) return
    const frame = requestAnimationFrame(() => {
      const previous = before.current
      const current = [react.current, transition.current, preserved.current]
      setResults((last) =>
        current.map((card, i) =>
          card ? compare(previous[i], read(card), last[i].mounts) : last[i],
        ),
      )
      before.current = []
      setMoving(false)
    })
    return () => cancelAnimationFrame(frame)
  }, [step])

  function move() {
    const current = cards()
    if (moving || !current) return
    before.current = current.map(read)
    requested.current = step + 1
    setMoving(true)
    // Slot selection uses an external store. Only React state belongs in
    // startTransition. A synchronous flush during the transition could skip it.
    Panel.setSlotKey(next)
    if (supported && !reduced) startTransition(() => setStep(step + 1))
    else setStep(step + 1)
  }

  /** A note typed into one card shows in all three. */
  function mirrorNote(value: string) {
    for (const { note } of cards() ?? []) {
      if (note.value !== value) note.value = value
    }
  }

  return {
    cards,
    clearResults: () =>
      setResults((last) => last.map(({ mounts }) => ({ mounts }))),
    controls,
    mirrorNote,
    move,
    moving,
    next,
    onShare: () => setSharedStep(requested.current),
    reduced,
    results,
    shared: step > 0 && sharedStep === step,
    slot,
    supported,
  }
}

export type Comparison = ReturnType<typeof useComparison>

/**
 * State for one card. The note lives in the DOM and the counter in React.
 * Neither is restored by the parent.
 */
export function useCard(controls: Ref<CardControls>) {
  const id = useId()
  const [time, setTime] = useState(0)
  const [count, setCount] = useState(0)
  const [source] = useState(exampleVideoSource)
  const video = useRef<HTMLVideoElement>(null)
  const note = useRef<HTMLInputElement>(null)

  useImperativeHandle(
    controls,
    () => ({
      id,
      note: note.current!,
      video: video.current!,
      count,
      setCount,
    }),
    [id, count],
  )

  return { count, note, setTime, source, time, video }
}

interface PlacesProps {
  className: string
  comparison: Comparison
  children: ReactNode
}

function ReactPlaces({
  className,
  comparison: { slot },
  children,
}: PlacesProps) {
  const [a, setA] = useState<HTMLDivElement | null>(null)
  const [b, setB] = useState<HTMLDivElement | null>(null)
  const target = slot === 'A' ? a : b
  return (
    <>
      <div className={className} data-slot="A" ref={setA} />
      <div className={className} data-slot="B" ref={setB} />
      {target && reactPortal(children, target)}
    </>
  )
}

function TransitionPlaces({
  className,
  comparison: { onShare, slot },
  children,
}: PlacesProps) {
  return (['A', 'B'] as const).map((place) => (
    <div key={place} className={className} data-slot={place}>
      {slot === place && (
        <ViewTransition name="portal-comparison" onShare={onShare}>
          {children}
        </ViewTransition>
      )}
    </div>
  ))
}

function PreservedPlaces({ className, children }: PlacesProps) {
  return (
    <>
      <Panel.Slot slotKey="A" className={className} data-slot="A" />
      <Panel.Slot slotKey="B" className={className} data-slot="B" />
      <Panel.Host mountWhen="connected" animate>
        {children}
      </Panel.Host>
    </>
  )
}

/** Places A and B for each method, with the card in the current one. */
export const places: Record<Method, ComponentType<PlacesProps>> = {
  react: ReactPlaces,
  transition: TransitionPlaces,
  preserved: PreservedPlaces,
}

export const groupNames: Record<Method, string> = {
  react: 'React DOM',
  transition: 'React ViewTransition',
  preserved: 'Preserve Portal',
}
