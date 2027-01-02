import {
  StrictMode,
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react'
import { createRoot } from 'react-dom/client'
import { flushSync } from 'react-dom'
import { exampleVideoSource } from '../../../../assets/media/source'
import poster from '../../../../assets/media/portal-reel.webp?url'
import { createPortal } from '@charley-kim/react-preserve-portal'
import { localePath, locales, type LocaleKey } from '../locales'
import { withBase } from 'vitepress'
import {
  playgroundMessages,
  type PlaygroundMessages,
} from './playground-messages'

const Demo = createPortal({
  id: 'documentation-playground',
  slots: ['main', 'mini'],
})

const motionQuery = '(prefers-reduced-motion: reduce)'
function subscribeMotion(onChange: () => void) {
  const query = window.matchMedia(motionQuery)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}
const prefersReducedMotion = () => window.matchMedia(motionQuery).matches

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg
      className="demo-icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  )
}

const icons = {
  main: (
    <Icon>
      <rect x="3" y="4" width="18" height="13" rx="2" />
      <path d="M8 21h8M12 17v4" />
    </Icon>
  ),
  mini: (
    <Icon>
      <rect x="3" y="4" width="18" height="15" rx="2" />
      <rect
        x="12"
        y="11"
        width="7"
        height="6"
        rx="1"
        fill="currentColor"
        fillOpacity=".25"
      />
    </Icon>
  ),
  hide: (
    <Icon>
      <path d="M10.7 5.1A10 10 0 0 1 12 5c5 0 9 4.5 10 7a13 13 0 0 1-2.3 3.4M6.6 6.6C4.2 8 2.6 10.2 2 12c1 2.5 5 7 10 7a9.7 9.7 0 0 0 5.4-1.6" />
      <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2M3 3l18 18" />
    </Icon>
  ),
  play: (
    <Icon>
      <path d="M7 4.5v15l12-7.5z" fill="currentColor" />
    </Icon>
  ),
  pause: (
    <Icon>
      <path d="M8 5v14M16 5v14" strokeWidth="3" />
    </Icon>
  ),
  check: (
    <Icon>
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </Icon>
  ),
  info: (
    <Icon>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5M12 8h.01" />
    </Icon>
  ),
}

function formatTime(seconds: number) {
  const s = Number.isFinite(seconds) ? Math.floor(seconds) : 0
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

function PreservedCard({
  text,
  autoPlay,
}: {
  text: PlaygroundMessages
  autoPlay: boolean
}) {
  const { slotKey } = Demo.usePortal()
  const [count, setCount] = useState(0)
  const [lastSlot, setLastSlot] = useState(slotKey)
  const [moves, setMoves] = useState(0)
  const [media] = useState(exampleVideoSource)
  const [playing, setPlaying] = useState(false)
  const [playbackError, setPlaybackError] = useState(false)
  const request = useRef({ id: 0 })
  const autoplayAttempted = useRef(false)
  const [time, setTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const video = useRef<HTMLVideoElement>(null)
  const id = useId()

  // Count moves between destinations; only a preserved instance keeps this.
  if (slotKey !== null && slotKey !== lastSlot) {
    setLastSlot(slotKey)
    if (lastSlot !== null) setMoves(moves + 1)
  }

  useEffect(() => {
    const pending = request.current
    if (slotKey === null || !autoPlay) {
      pending.id++
      video.current?.pause()
      // Enabling motion later must not start previously paused media.
      autoplayAttempted.current = true
    } else if (!autoplayAttempted.current) {
      autoplayAttempted.current = true
      const currentRequest = ++pending.id
      void video.current?.play().catch(() => {
        if (currentRequest === pending.id) setPlaybackError(true)
      })
    }
    return () => {
      pending.id++
    }
  }, [slotKey, autoPlay])

  function togglePlay() {
    const element = video.current
    if (!element) return
    const currentRequest = ++request.current.id
    setPlaybackError(false)
    if (element.paused) {
      void element.play().catch(() => {
        if (currentRequest === request.current.id) setPlaybackError(true)
      })
    } else element.pause()
  }

  return (
    <div className="demo-editor" data-testid="preserved-editor">
      <div className="demo-media">
        <video
          ref={video}
          data-testid="preserved-video"
          poster={poster}
          src={media}
          muted
          loop
          playsInline
          preload="metadata"
          aria-label={text.video}
          onPlay={(event) => {
            setPlaying(!event.currentTarget.paused)
            setPlaybackError(false)
          }}
          onPause={() => setPlaying(false)}
          onError={() => setPlaybackError(true)}
          onLoadedMetadata={(event) =>
            setDuration(event.currentTarget.duration)
          }
          onTimeUpdate={(event) => setTime(event.currentTarget.currentTime)}
        />
        <div className="demo-media-bar">
          <button
            className="demo-play"
            onClick={togglePlay}
            aria-label={playing ? text.pause : text.play}
          >
            {playing ? icons.pause : icons.play}
          </button>
          <span className="demo-time">
            {formatTime(time)} / {formatTime(duration)}
          </span>
        </div>
      </div>
      <div className="demo-body">
        {playbackError && (
          <p role="status" data-testid="playback-error">
            {text.playbackFailed}
          </p>
        )}
        <div className="demo-card-top">
          <span className="demo-dot" />
          <span className="demo-card-label">{text.kept}</span>
          <span className="demo-chip">{text.moves(moves)}</span>
        </div>
        <label htmlFor={id}>{text.noteLabel}</label>
        <input id={id} data-testid="preserved-input" defaultValue={text.note} />
        <div className="demo-card-bottom">
          <span>{text.reactState}</span>
          <button
            className="demo-counter"
            data-testid="increment"
            onClick={() => setCount(count + 1)}
            aria-label={text.increment(count)}
          >
            + <strong>{count}</strong>
          </button>
        </div>
      </div>
    </div>
  )
}

function Playground({ locale }: { locale: LocaleKey }) {
  const text = playgroundMessages[locale]
  const { slotKey, setSlotKey } = Demo.usePortal()
  // FLIP is the default; View Transition is the browser-native alternative.
  const [animation, setAnimation] = useState<'flip' | 'view' | 'none'>('flip')
  const nativeMove =
    'moveBefore' in Element.prototype &&
    typeof Element.prototype.moveBefore === 'function'
  const transitions = typeof document.startViewTransition === 'function'
  const reducedMotion = useSyncExternalStore(
    subscribeMotion,
    prefersReducedMotion,
    () => true,
  )

  useEffect(() => {
    setSlotKey('main')
    return () => setSlotKey(null)
  }, [setSlotKey])

  function move(key: 'main' | 'mini' | null) {
    if (reducedMotion) {
      setSlotKey(key)
    } else if (animation === 'view' && transitions) {
      // Commit React's update inside the browser's snapshot callback.
      const transition = document.startViewTransition(() =>
        flushSync(() => setSlotKey(key)),
      )
      void transition.ready.catch(() => {})
    } else {
      setSlotKey(key)
    }
  }

  return (
    <section aria-label={text.region}>
      <div className="demo-toolbar">
        <span className="demo-eyebrow">
          <span className="demo-live" />
          LIVE
        </span>
        <span
          className="demo-capability"
          data-native={nativeMove}
          title={text.capabilityHint}
        >
          {nativeMove ? icons.check : icons.info}
          {nativeMove ? text.moveBefore : text.appendChild}
        </span>
      </div>
      {/* The library animates the container on setSlotKey (FLIP). */}
      <Demo.Host mountWhen="connected" animate={animation === 'flip'}>
        <PreservedCard text={text} autoPlay={!reducedMotion} />
      </Demo.Host>
      <div className="demo-destinations">
        <div className="demo-destination" data-active={slotKey === 'main'}>
          <div className="demo-window-bar" aria-hidden="true">
            <i />
            <i />
            <i />
            <span className="demo-url">/watch/reel</span>
          </div>
          <div className="demo-slot-label">
            <span>{text.mainView}</span>
            <code>slotKey="main"</code>
          </div>
          <Demo.Slot
            slotKey="main"
            className="demo-slot"
            data-empty={text.empty}
            data-testid="main-slot"
          />
        </div>
        <div
          className="demo-destination demo-destination-mini"
          data-active={slotKey === 'mini'}
        >
          <div className="demo-window-bar" aria-hidden="true">
            <i />
            <i />
            <i />
            <span className="demo-url">/home</span>
          </div>
          <div className="demo-skeleton" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          <div className="demo-slot-label">
            <span>{text.miniPlayer}</span>
            <code>slotKey="mini"</code>
          </div>
          <Demo.Slot
            slotKey="mini"
            className="demo-slot"
            data-empty={text.empty}
            data-testid="mini-slot"
          />
        </div>
      </div>
      <div className="demo-controls">
        <div
          className="demo-segmented"
          role="group"
          aria-label={text.destination}
        >
          <button
            data-testid="to-main"
            aria-pressed={slotKey === 'main'}
            onClick={() => move('main')}
          >
            {icons.main}
            {text.toMain}
          </button>
          <button
            data-testid="to-mini"
            aria-pressed={slotKey === 'mini'}
            onClick={() => move('mini')}
          >
            {icons.mini}
            {text.toMini}
          </button>
          <button
            data-testid="hide"
            aria-pressed={slotKey === null}
            onClick={() => move(null)}
          >
            {icons.hide}
            {text.hide}
          </button>
        </div>
      </div>
      <div className="demo-status">
        <span role="status" aria-live="polite">
          slotKey: <code>{slotKey === null ? 'null' : `'${slotKey}'`}</code>
        </span>
        <div className="demo-switches">
          <label className="demo-flip-switch">
            <input
              type="checkbox"
              checked={animation === 'flip'}
              disabled={reducedMotion}
              onChange={(event) =>
                setAnimation(event.target.checked ? 'flip' : 'none')
              }
            />
            <span className="demo-switch-track" aria-hidden="true" />
            {text.flip}
          </label>
          <label className="demo-switch">
            <input
              type="checkbox"
              checked={animation === 'view'}
              disabled={!transitions || reducedMotion}
              onChange={(event) =>
                setAnimation(event.target.checked ? 'view' : 'none')
              }
            />
            <span className="demo-switch-track" aria-hidden="true" />
            View Transition
          </label>
        </div>
      </div>
      <p className="demo-hint">{text.hint}</p>
      <a
        className="demo-compare-link"
        href={withBase(localePath(locale, '/compare.html'))}
      >
        {locales[locale].sidebar.compare} <span aria-hidden="true">→</span>
      </a>
    </section>
  )
}

export function mountPlayground(element: HTMLElement, locale: LocaleKey) {
  const root = createRoot(element)
  root.render(
    <StrictMode>
      <Playground locale={locale} />
    </StrictMode>,
  )
  return () => root.unmount()
}
