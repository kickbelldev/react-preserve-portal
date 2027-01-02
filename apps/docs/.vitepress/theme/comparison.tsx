import { StrictMode, useRef, useState, type Ref } from 'react'
import { createRoot } from 'react-dom/client'
import { locales, type LocaleKey } from '../locales'
import {
  disposeComparison,
  groupNames,
  methods,
  places,
  poster,
  useCard,
  useComparison,
  type CardControls,
} from './use-comparison'
import { comparisonMessages } from './comparison-messages'
import { playgroundMessages } from './playground-messages'
import './comparison.css'

const titles = {
  react: ['createPortal', 'Portal'],
  transition: ['ViewTransition', 'ViewTransition'],
  preserved: ['Preserve Portal', 'Preserve'],
}

function Card({
  controls,
  locale,
  onNote,
}: {
  controls: Ref<CardControls>
  locale: LocaleKey
  onNote: (value: string) => void
}) {
  const { count, note, setTime, source, time, video } = useCard(controls)
  const text = comparisonMessages[locale]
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
      <div className="compare-clock">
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
        onInput={(event) => onNote(event.currentTarget.value)}
      />
      <div className="compare-count">
        <span>{text.count}</span>
        <output>{count}</output>
      </div>
    </div>
  )
}

function Comparison({ locale }: { locale: LocaleKey }) {
  const text = comparisonMessages[locale]
  const comparison = useComparison()
  const {
    cards,
    controls,
    mirrorNote,
    moving,
    next,
    reduced,
    results,
    shared,
    slot,
    supported,
  } = comparison
  const [error, setError] = useState(false)
  const attempt = useRef(0)

  function move() {
    if (moving) return
    attempt.current++
    setError(false)
    comparison.move()
  }

  function playAll() {
    const id = ++attempt.current
    setError(false)
    for (const { video } of cards() ?? []) {
      void video.play().catch(() => {
        if (id === attempt.current) setError(true)
      })
    }
  }

  return (
    <section
      aria-label={locales[locale].sidebar.compare}
      className="compare"
      data-testid="comparison"
    >
      <div className="compare-grid">
        {methods.map((method, i) => {
          const { same, mounts } = results[i]
          const Places = places[method]
          return (
            <div
              key={method}
              role="group"
              aria-label={groupNames[method]}
              data-testid={`compare-${method}`}
            >
              <div className="compare-heading">
                <span>{titles[method][0]}</span>
                <span>{titles[method][1]}</span>
              </div>
              <span className="compare-result" role="status" data-same={same}>
                {same === undefined
                  ? text.ready
                  : same
                    ? text.same
                    : text.replaced}
              </span>
              <div className="compare-mounts">
                {text.mounts} <strong data-testid="mounts">{mounts}</strong>
              </div>
              <Places className="compare-slot" comparison={comparison}>
                <Card
                  controls={controls[method]}
                  locale={locale}
                  onNote={mirrorNote}
                />
              </Places>
            </div>
          )
        })}
      </div>
      <div className="compare-actions" aria-busy={moving}>
        <button
          type="button"
          data-testid="compare-add"
          disabled={moving}
          onClick={() => {
            for (const { count, setCount } of cards() ?? []) setCount(count + 1)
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
        data-shared={shared}
      >
        {reduced
          ? text.reduced
          : !supported
            ? text.unsupported
            : shared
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
    disposeComparison()
  }
}
