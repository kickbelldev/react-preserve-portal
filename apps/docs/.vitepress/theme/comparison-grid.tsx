import {
  ViewTransition,
  startTransition,
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
  type Ref,
} from 'react'
import { createPortal as reactPortal } from 'react-dom'
import { createPortal } from '@charley-kim/react-preserve-portal'
import { exampleVideoSource } from '../../../../assets/media/source'
// Shows 00:00. A card that starts over must not look like it is further on.
import poster from '../../../../assets/media/portal-reel-start.webp?url'
import type { LocaleKey } from '../locales'
import { comparisonMessages } from './comparison-messages'
import { playgroundMessages } from './playground-messages'
import './comparison.css'

const Panel = createPortal({
  id: 'documentation-comparison',
  slots: ['A', 'B'],
  defaultSlot: 'A',
})
export const disposeComparison = () => Panel.dispose()

export const methods = ['react', 'transition', 'preserved'] as const
export type Method = (typeof methods)[number]

interface CardControls {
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

interface Result {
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

  return {
    cards,
    clearResults: () =>
      setResults((last) => last.map(({ mounts }) => ({ mounts }))),
    controls,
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

// All three examples render the same card. The input lives in the DOM
// and the counter lives in React. Neither is restored by the parent.
function Card({
  controls,
  empty,
  kept,
  locale,
  onNote,
}: {
  controls: Ref<CardControls>
  empty: string
  kept?: Kept
  locale: LocaleKey
  onNote: (value: string) => void
}) {
  const id = useId()
  const [time, setTime] = useState(0)
  const [count, setCount] = useState(0)
  const [source] = useState(exampleVideoSource)
  const video = useRef<HTMLVideoElement>(null)
  const note = useRef<HTMLInputElement>(null)
  const text = comparisonMessages[locale]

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

  return (
    <div className="compare-card">
      <video
        ref={video}
        aria-label={playgroundMessages[locale].video}
        controls
        muted
        loop
        playsInline
        preload="metadata"
        poster={poster}
        src={source}
        onTimeUpdate={(event) => setTime(event.currentTarget.currentTime)}
      />
      <div className="compare-clock" data-kept={kept?.playback}>
        <span>{text.time}</span>
        <span data-testid="time">
          {Math.floor(time / 60)}:
          {String(Math.floor(time % 60)).padStart(2, '0')}
        </span>
      </div>
      <div className="compare-note" data-kept={kept?.note}>
        <input
          ref={note}
          aria-label={text.note}
          placeholder={empty}
          autoComplete="off"
          onInput={(event) => onNote(event.currentTarget.value)}
        />
      </div>
      <div className="compare-count" data-kept={kept?.count}>
        <span>{text.count}</span>
        <output>{count}</output>
      </div>
    </div>
  )
}

/** The three columns. Each page decides what to say above its cards. */
export function ComparisonGrid({
  comparison: { cards, controls, onShare, results, slot },
  empty,
  heading,
  highlight = false,
  locale,
  onEdit,
}: {
  comparison: ReturnType<typeof useComparison>
  /** Shown in an empty note. */
  empty: string
  heading: (method: Method, result: Result) => ReactNode
  /** Color each value by whether the move kept it. */
  highlight?: boolean
  locale: LocaleKey
  onEdit?: () => void
}) {
  const [a, setA] = useState<HTMLDivElement | null>(null)
  const [b, setB] = useState<HTMLDivElement | null>(null)
  const target = slot === 'A' ? a : b

  function card(method: Method) {
    return (
      <Card
        controls={controls[method]}
        empty={empty}
        kept={highlight ? results[methods.indexOf(method)].kept : undefined}
        locale={locale}
        onNote={(value) => {
          for (const { note } of cards() ?? []) {
            if (note.value !== value) note.value = value
          }
          onEdit?.()
        }}
      />
    )
  }

  return (
    <div className="compare-grid">
      <div role="group" aria-label="React DOM" data-testid="compare-react">
        {heading('react', results[0])}
        <div className="compare-slot" data-slot="A" ref={setA} />
        <div className="compare-slot" data-slot="B" ref={setB} />
        {target && reactPortal(card('react'), target)}
      </div>
      <div
        role="group"
        aria-label="React ViewTransition"
        data-testid="compare-transition"
      >
        {heading('transition', results[1])}
        {(['A', 'B'] as const).map((place) => (
          <div key={place} className="compare-slot" data-slot={place}>
            {slot === place && (
              <ViewTransition name="portal-comparison" onShare={onShare}>
                {card('transition')}
              </ViewTransition>
            )}
          </div>
        ))}
      </div>
      <div
        role="group"
        aria-label="Preserve Portal"
        data-testid="compare-preserved"
      >
        {heading('preserved', results[2])}
        <Panel.Slot slotKey="A" className="compare-slot" data-slot="A" />
        <Panel.Slot slotKey="B" className="compare-slot" data-slot="B" />
        <Panel.Host mountWhen="connected" animate>
          {card('preserved')}
        </Panel.Host>
      </div>
    </div>
  )
}
