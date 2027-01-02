import { StrictMode, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { locales, type LocaleKey } from '../locales'
import {
  ComparisonGrid,
  disposeComparison,
  useComparison,
} from './comparison-grid'
import { comparisonMessages } from './comparison-messages'
import { playgroundMessages } from './playground-messages'

const titles = {
  react: ['createPortal', 'Portal'],
  transition: ['ViewTransition', 'ViewTransition'],
  preserved: ['Preserve Portal', 'Preserve'],
}

function Comparison({ locale }: { locale: LocaleKey }) {
  const text = comparisonMessages[locale]
  const comparison = useComparison()
  const { cards, moving, next, reduced, shared, slot, supported } = comparison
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
      <ComparisonGrid
        comparison={comparison}
        empty={text.note}
        locale={locale}
        heading={(method, { same, mounts }) => (
          <>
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
          </>
        )}
      />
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
