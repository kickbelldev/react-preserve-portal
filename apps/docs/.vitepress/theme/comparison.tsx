import {
  StrictMode,
  useImperativeHandle,
  useRef,
  useState,
  type Ref,
} from 'react'
import { createPortal as reactPortal, flushSync } from 'react-dom'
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
  note: HTMLInputElement
  video: HTMLVideoElement
  increment: () => void
}

// Both portals render this exact component. The input lives in the DOM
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
  const [count, setCount] = useState(0)
  const [source] = useState(exampleVideoSource)
  const video = useRef<HTMLVideoElement>(null)
  const note = useRef<HTMLInputElement>(null)
  const text = comparisonMessages[locale]

  useImperativeHandle(
    controls,
    () => ({
      note: note.current!,
      video: video.current!,
      increment: () => setCount((value) => value + 1),
    }),
    [],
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
      />
      <input
        ref={note}
        aria-label={text.note}
        placeholder={text.note}
        autoComplete="off"
        onInput={(event) => mirror(event.currentTarget.value)}
      />
      <div className="compare-count">
        <span>{playgroundMessages[locale].reactState}</span>
        <output>{count}</output>
      </div>
    </div>
  )
}

function Comparison({ locale }: { locale: LocaleKey }) {
  const text = comparisonMessages[locale]
  const [a, setA] = useState<HTMLDivElement | null>(null)
  const [b, setB] = useState<HTMLDivElement | null>(null)
  const slot = Panel.useSlotKey()
  const target = slot === 'A' ? a : b
  const next = slot === 'A' ? 'B' : 'A'
  const react = useRef<CardControls>(null)
  const preserved = useRef<CardControls>(null)
  const [result, setResult] = useState<{ react: boolean; preserved: boolean }>()
  const [error, setError] = useState(false)
  const attempt = useRef(0)

  function move() {
    const left = react.current
    const right = preserved.current
    if (!left || !right) return
    attempt.current++
    setError(false)
    // Read the new refs only after both destinations have committed.
    flushSync(() => Panel.setSlotKey(next))
    setResult({
      react: react.current?.note === left.note,
      preserved: preserved.current?.note === right.note,
    })
  }

  function playBoth() {
    const id = ++attempt.current
    setError(false)
    for (const card of [react.current, preserved.current]) {
      void card?.video.play().catch(() => {
        if (id === attempt.current) setError(true)
      })
    }
  }

  function status(same?: boolean) {
    return (
      <span className="compare-result" role="status" data-same={same}>
        {same === undefined ? text.ready : same ? text.same : text.replaced}
      </span>
    )
  }

  return (
    <section
      aria-label={locales[locale].sidebar.compare}
      className="compare"
      data-testid="comparison"
    >
      <div className="compare-pair">
        <div role="group" aria-label="React DOM" data-testid="compare-react">
          <div className="compare-heading">React DOM</div>
          {status(result?.react)}
          <div className="compare-slot" data-slot="A" ref={setA} />
          <div className="compare-slot" data-slot="B" ref={setB} />
          {target &&
            reactPortal(
              <Card
                controls={react}
                locale={locale}
                mirror={(value) => {
                  if (preserved.current) preserved.current.note.value = value
                }}
              />,
              target,
            )}
        </div>
        <div
          role="group"
          aria-label="Preserve Portal"
          data-testid="compare-preserved"
        >
          <div className="compare-heading">Preserve Portal</div>
          {status(result?.preserved)}
          <Panel.Slot slotKey="A" className="compare-slot" data-slot="A" />
          <Panel.Slot slotKey="B" className="compare-slot" data-slot="B" />
          <Panel.Host mountWhen="connected">
            <Card
              controls={preserved}
              locale={locale}
              mirror={(value) => {
                if (react.current) react.current.note.value = value
              }}
            />
          </Panel.Host>
        </div>
      </div>
      <div className="compare-actions">
        <button
          type="button"
          data-testid="compare-add"
          onClick={() => {
            react.current?.increment()
            preserved.current?.increment()
          }}
        >
          {text.add}
        </button>
        <button type="button" data-testid="compare-play" onClick={playBoth}>
          {text.play}
        </button>
        <button
          type="button"
          className="compare-move"
          data-testid="compare-move"
          onClick={move}
        >
          {text.move}{' '}
          <span>
            {slot} → {next}
          </span>
        </button>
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
