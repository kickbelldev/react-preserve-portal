import {
  StrictMode,
  ViewTransition,
  startTransition,
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  useState,
  type Ref,
} from 'react'
import { createPortal as reactPortal } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { createPortal } from '@charley-kim/react-preserve-portal'
import { exampleVideoSource } from '../../../../assets/media/source'
import poster from '../../../../assets/media/portal-reel.webp?url'
import { locales, type LocaleKey } from '../locales'
import { playgroundMessages } from './playground-messages'
import { comparisonMessages } from './comparison-messages'
import './comparison.css'

const Panel = createPortal({
  id: 'documentation-comparison',
  slots: ['A', 'B'],
  defaultSlot: 'A',
})

interface CardControls {
  id: string
  note: HTMLInputElement
  video: HTMLVideoElement
  increment: () => void
}

// All three examples render the same card. The input lives in the DOM
// and the counter lives in React. Neither is restored by the parent.
function Card({
  controls,
  mirror,
  locale,
}: {
  controls: Ref<CardControls>
  mirror: (value: string) => void
  locale: LocaleKey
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
      increment: () => setCount((value) => value + 1),
    }),
    [id],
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
      <div
        className="compare-clock"
        aria-label={playgroundMessages[locale].video}
      >
        <span>{text.time}</span>
        <span data-testid="time">
          {Math.floor(time / 60)}:
          {String(Math.floor(time % 60)).padStart(2, '0')}
        </span>
      </div>
      <input
        ref={note}
        aria-label={text.note}
        placeholder={text.note}
        autoComplete="off"
        onInput={(event) => mirror(event.currentTarget.value)}
      />
      <div className="compare-count">
        <span>{text.count}</span>
        <output>{count}</output>
      </div>
    </div>
  )
}

const methods = ['react', 'transition', 'preserved'] as const
type Method = (typeof methods)[number]
type Snapshot = Pick<CardControls, 'id' | 'note'>

function Comparison({ locale }: { locale: LocaleKey }) {
  const text = comparisonMessages[locale]
  const [a, setA] = useState<HTMLDivElement | null>(null)
  const [b, setB] = useState<HTMLDivElement | null>(null)
  const [step, setStep] = useState(0)
  const slot = step % 2 ? 'B' : 'A'
  const next = slot === 'A' ? 'B' : 'A'
  const target = slot === 'A' ? a : b
  const [error, setError] = useState(false)
  const attempt = useRef(0)
  const react = useRef<CardControls>(null)
  const transition = useRef<CardControls>(null)
  const preserved = useRef<CardControls>(null)
  const controls = { react, transition, preserved }
  const before = useRef<Snapshot[]>([])
  const [results, setResults] = useState<
    Array<{ same?: boolean; mounts: number }>
  >(() => methods.map(() => ({ mounts: 1 })))
  const [moving, setMoving] = useState(false)
  const requested = useRef(0)
  const [sharedStep, setSharedStep] = useState(0)
  const [reduced, setReduced] = useState(
    () => matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  const supported = typeof document.startViewTransition === 'function'

  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReduced(media.matches)
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])

  // A Transition can commit asynchronously. Read the handles after the new
  // tree has committed, including when the browser skips the animation.
  useEffect(() => {
    if (!step) return
    const frame = requestAnimationFrame(() => {
      const previous = before.current
      const current = [react.current, transition.current, preserved.current]
      setResults((last) =>
        current.map((card, i) => ({
          same: previous[i].note === card?.note,
          // useId survives a StrictMode effect replay but changes on remount.
          mounts: last[i].mounts + Number(previous[i].id !== card?.id),
        })),
      )
      before.current = []
      setMoving(false)
    })
    return () => cancelAnimationFrame(frame)
  }, [step])

  function move() {
    if (moving || !react.current || !transition.current || !preserved.current)
      return
    before.current = [react.current, transition.current, preserved.current].map(
      ({ id, note }) => ({ id, note }),
    )
    attempt.current++
    setError(false)
    requested.current = step + 1
    setMoving(true)
    // Slot selection uses an external store. Only React state belongs in
    // startTransition. A synchronous flush during the transition could skip it.
    Panel.setSlotKey(next)
    if (supported && !reduced) startTransition(() => setStep(step + 1))
    else setStep(step + 1)
  }

  function playAll() {
    const id = ++attempt.current
    setError(false)
    for (const method of methods) {
      void controls[method].current?.video.play().catch(() => {
        if (id === attempt.current) setError(true)
      })
    }
  }

  function card(method: Method) {
    return (
      <Card
        controls={controls[method]}
        locale={locale}
        mirror={(value) => {
          for (const other of methods) {
            const instance = controls[other].current
            if (other !== method && instance) instance.note.value = value
          }
        }}
      />
    )
  }

  function heading(method: Method, title: string, compact: string) {
    const { same, mounts } = results[methods.indexOf(method)]
    return (
      <>
        <div className="compare-heading">
          <span>{title}</span>
          <span>{compact}</span>
        </div>
        <span className="compare-result" role="status" data-same={same}>
          {same === undefined ? text.ready : same ? text.same : text.replaced}
        </span>
        <div className="compare-mounts">
          {text.mounts} <strong data-testid="mounts">{mounts}</strong>
        </div>
      </>
    )
  }

  return (
    <section
      aria-label={locales[locale].sidebar.compare}
      className="compare"
      data-testid="comparison"
    >
      <div className="compare-grid">
        <div role="group" aria-label="React DOM" data-testid="compare-react">
          {heading('react', 'createPortal', 'Portal')}
          <div className="compare-slot" data-slot="A" ref={setA} />
          <div className="compare-slot" data-slot="B" ref={setB} />
          {target && reactPortal(card('react'), target)}
        </div>
        <div
          role="group"
          aria-label="React ViewTransition"
          data-testid="compare-transition"
        >
          {heading('transition', 'ViewTransition', 'React VT')}
          {(['A', 'B'] as const).map((place) => (
            <div key={place} className="compare-slot" data-slot={place}>
              {slot === place && (
                <ViewTransition
                  name="portal-comparison"
                  onShare={() => setSharedStep(requested.current)}
                >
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
          {heading('preserved', 'Preserve Portal', 'Preserve')}
          <Panel.Slot slotKey="A" className="compare-slot" data-slot="A" />
          <Panel.Slot slotKey="B" className="compare-slot" data-slot="B" />
          <Panel.Host mountWhen="connected" animate>
            {card('preserved')}
          </Panel.Host>
        </div>
      </div>
      <div className="compare-actions" aria-busy={moving}>
        <button
          type="button"
          data-testid="compare-add"
          disabled={moving}
          onClick={() => {
            for (const method of methods) controls[method].current?.increment()
          }}
        >
          {text.add}
        </button>
        <button
          type="button"
          disabled={moving}
          data-testid="compare-play"
          onClick={playAll}
        >
          {text.play}
        </button>
        <button
          type="button"
          className="compare-move"
          data-testid="compare-move"
          aria-disabled={moving}
          onClick={move}
        >
          {text.move}{' '}
          <span>
            {slot} → {next}
          </span>
        </button>
      </div>
      <div
        className="compare-motion"
        role="status"
        data-testid="compare-motion"
        data-shared={step > 0 && sharedStep === step}
      >
        {reduced
          ? text.reduced
          : !supported
            ? text.unsupported
            : step > 0 && sharedStep === step
              ? text.shared
              : text.hint}
      </div>
      {error && (
        <p role="alert" className="demo-hint">
          {playgroundMessages[locale].playbackFailed}
        </p>
      )}
    </section>
  )
}

export function mountComparison(element: HTMLElement, locale: LocaleKey) {
  const root = createRoot(element)
  root.render(
    <StrictMode>
      <Comparison locale={locale} />
    </StrictMode>,
  )
  return () => {
    root.unmount()
    Panel.dispose()
  }
}
