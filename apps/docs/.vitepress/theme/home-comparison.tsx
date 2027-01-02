import { StrictMode, useEffect, useRef, useState, type Ref } from 'react'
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
  type Kept,
} from './use-comparison'
import { comparisonMessages } from './comparison-messages'
import { homeComparisonMessages } from './home-comparison-messages'
import { playgroundMessages } from './playground-messages'
import './home-comparison.css'

const COUNT = 3
/** Long enough to see the three clocks run together before the move. */
const PLAY_TIME = 1500
/** Compare the note and the counter even when the videos never start. */
const PLAY_TIMEOUT = 5000

const titles = {
  react: ['createPortal', 'React DOM'],
  transition: ['ViewTransition', 'React 19.3'],
  preserved: ['Preserve Portal', 'React 18+'],
}

const wait = (time: number) =>
  new Promise((resolve) => setTimeout(resolve, time))

function Card({
  controls,
  kept,
  locale,
  onNote,
}: {
  controls: Ref<CardControls>
  kept?: Kept
  locale: LocaleKey
  onNote: (value: string) => void
}) {
  const { count, note, source, video } = useCard(controls)
  const text = comparisonMessages[locale]
  return (
    <div className="lane-card">
      {/* No controls and no loop: it starts with the button and ends by itself. */}
      <video
        ref={video}
        aria-label={playgroundMessages[locale].video}
        muted
        playsInline
        preload="metadata"
        poster={poster}
        src={source}
        data-kept={kept?.playback}
      />
      <label data-kept={kept?.note}>
        <span>{text.note}</span>
        <input
          ref={note}
          placeholder={homeComparisonMessages[locale].empty}
          autoComplete="off"
          onInput={(event) => onNote(event.currentTarget.value)}
        />
      </label>
      <div className="lane-count" data-kept={kept?.count}>
        <span>{text.count}</span>
        <output>{count}</output>
      </div>
    </div>
  )
}

function Result({ same, locale }: { same?: boolean; locale: LocaleKey }) {
  const text = homeComparisonMessages[locale]
  const { replaced, same: unchanged } = comparisonMessages[locale]
  return (
    <div className="lane-result" role="status" data-same={same}>
      {same !== undefined && (
        <>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d={same ? 'm6 12.5 4 4L18 8' : 'm7.5 7.5 9 9m0-9-9 9'} />
          </svg>
          <strong>{same ? text.kept : text.reset}</strong>
          <span>{same ? unchanged : replaced}</span>
        </>
      )}
    </div>
  )
}

function HomeComparison({ locale }: { locale: LocaleKey }) {
  const text = homeComparisonMessages[locale]
  const comparison = useComparison()
  const { cards, clearResults, controls, mirrorNote, moving, results } =
    comparison
  const [playing, setPlaying] = useState(false)
  const [error, setError] = useState(false)
  const filled = useRef(false)
  const move = useRef(comparison.move)
  const busy = playing || moving
  const done = results.every(({ same }) => same !== undefined)

  useEffect(() => {
    move.current = comparison.move
  })

  // Fill the mounted cards the way a visitor would. Initial props would come
  // back with every new card and hide that its state was lost.
  useEffect(() => {
    if (filled.current) return
    let frame = requestAnimationFrame(function fill() {
      const all = cards()
      if (!all) {
        frame = requestAnimationFrame(fill)
        return
      }
      filled.current = true
      for (const { note, setCount } of all) {
        note.value = text.note
        setCount(COUNT)
      }
    })
    return () => cancelAnimationFrame(frame)
  })

  /** Give the new cards what the preserved one still has. */
  function match() {
    const all = cards()
    if (!all) return
    const [, , preserved] = all
    for (const { note, setCount } of all) {
      if (note.value !== preserved.note.value) note.value = preserved.note.value
      setCount(preserved.count)
    }
    clearResults()
  }

  async function run() {
    const all = cards()
    if (busy || !all) return
    setPlaying(true)
    setError(false)
    match()
    const videos = all.map(({ video }) => video)
    const { currentTime } = videos[2]
    for (const video of videos) {
      if (video !== videos[2] && video.currentTime !== currentTime)
        video.currentTime = currentTime
    }
    let waiting = true
    await Promise.race([
      Promise.all(videos.map((video) => video.play())).then(
        () => wait(PLAY_TIME),
        () => {
          // Moving a video that is still loading also rejects its play().
          if (waiting) setError(true)
        },
      ),
      wait(PLAY_TIMEOUT),
    ])
    waiting = false
    setPlaying(false)
    move.current()
  }

  return (
    <section
      aria-label={locales[locale].sidebar.compare}
      className="lanes"
      data-testid="home-comparison"
    >
      <button
        type="button"
        className="lanes-run"
        data-testid="compare-run"
        aria-disabled={busy}
        onClick={() => void run()}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M6 4l14 8-14 8z" />
        </svg>
        {busy ? text.playing : done ? text.again : text.run}
      </button>
      <div className="lanes-list">
        {methods.map((method, i) => {
          const { kept, same } = results[i]
          const Places = places[method]
          return (
            <div
              key={method}
              className="lane"
              role="group"
              aria-label={groupNames[method]}
              data-testid={`compare-${method}`}
            >
              <div className="lane-name">
                <strong>{titles[method][0]}</strong>
                <span>{titles[method][1]}</span>
              </div>
              <div className="lane-track">
                <Places className="lane-slot" comparison={comparison}>
                  <Card
                    controls={controls[method]}
                    kept={kept}
                    locale={locale}
                    onNote={(value) => {
                      mirrorNote(value)
                      if (done) match()
                    }}
                  />
                </Places>
              </div>
              <Result same={same} locale={locale} />
            </div>
          )
        })}
        {error && (
          <p role="alert" className="demo-hint">
            {playgroundMessages[locale].playbackFailed}
          </p>
        )}
      </div>
    </section>
  )
}

export function mountHomeComparison(element: HTMLElement, locale: LocaleKey) {
  const root = createRoot(element)
  root.render(
    <StrictMode>
      <HomeComparison locale={locale} />
    </StrictMode>,
  )
  return () => {
    root.unmount()
    disposeComparison()
  }
}
