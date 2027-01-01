import React, {
  Suspense,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import { createRoot } from 'react-dom/client'
import { flushSync } from 'react-dom'
import { createPortal } from '@charley-kim/react-preserve-portal'

const Panel = createPortal({
  id: 'browser-regression',
  slots: ['main', 'mini'],
})
const state = { measurements: [], effects: 0, cleanup: 0, moves: [] }
const Activity = React.Activity
let controls, setHidden, setPresent, setAnimation
let blocked = false
const pending = new Promise(() => {})
const root = createRoot(document.getElementById('root'))

function Content() {
  const input = useRef(null)
  const [count, setCount] = useState(0)
  useLayoutEffect(() => {
    state.measurements.push({
      connected: input.current.isConnected,
      width: input.current.getBoundingClientRect().width,
    })
  }, [])
  useEffect(() => {
    state.effects++
    return () => {
      state.cleanup++
    }
  }, [])
  return (
    <div id="content">
      <input
        id="note"
        autoFocus
        ref={input}
        defaultValue="persistent"
        style={{ width: 200 }}
      />
      <button id="counter" onClick={() => setCount((n) => n + 1)}>
        {count}
      </button>
      <div
        id="scroller"
        style={{ height: 40, overflow: 'auto', scrollBehavior: 'smooth' }}
      >
        <div style={{ height: 400 }} />
      </div>
      <div id="rich" contentEditable suppressContentEditableWarning>
        rich text
      </div>
      <iframe id="frame" srcDoc="<p>Frame ready</p>" />
      <div id="spinner" style={{ animation: 'spin 60s linear infinite' }} />
      <canvas id="webgl" width="8" height="8" />
      <button
        id="fullscreen"
        onClick={(event) => event.currentTarget.requestFullscreen()}
      >
        Fullscreen
      </button>
    </div>
  )
}
function Blocker() {
  if (blocked) throw pending
  return null
}
function App({ mode, animated = false }) {
  controls = Panel.usePortal()
  const [animation, changeAnimation] = useState(
    animated ? { duration: 60_000 } : false,
  )
  setAnimation = changeAnimation
  const [hidden, hide] = useState(false)
  const [present, show] = useState(true)
  setHidden = (value) => {
    blocked = value
    hide(value)
  }
  setPresent = show
  useEffect(() => {
    controls.setSlotKey('main')
  }, [])
  const host = (
    <Panel.Host
      mountWhen="connected"
      animate={animation}
      className="host"
      style={{ height: '100%', paddingTop: 4, lineHeight: 2 }}
    >
      <Content />
    </Panel.Host>
  )
  return (
    <>
      {/* Outside Host: Firefox restarts an animation when its keyframes move with
          it and the content also has an iframe, even with a plain moveBefore. */}
      <style>{'@keyframes spin { to { rotate: 360deg } }'}</style>
      <Panel.Slot
        slotKey="main"
        id="main"
        style={{ width: 400, height: 300 }}
      />
      <Panel.Slot
        slotKey="mini"
        id="mini"
        // Positioned, so it paints over content moving out of it to #main.
        style={{
          position: 'relative',
          width: 200,
          minHeight: 100,
          marginLeft: 450,
        }}
      />
      {present &&
        (mode === 'activity' ? (
          <Activity mode={hidden ? 'hidden' : 'visible'}>{host}</Activity>
        ) : (
          <Suspense fallback={<p id="loading">Loading</p>}>
            <Blocker />
            {host}
          </Suspense>
        ))}
    </>
  )
}
const nativeMove = Element.prototype.moveBefore
if (nativeMove) {
  Element.prototype.moveBefore = function (node, reference) {
    if (node.querySelector?.('#note')) state.moves.push('moveBefore')
    return nativeMove.call(this, node, reference)
  }
}

window.portalFixture = {
  reactVersion: React.version,
  supportsActivity: !!Activity,
  nativeMove: !!nativeMove,
  mount: (mode = 'suspense') =>
    flushSync(() => root.render(<App mode={mode} />)),
  mountAnimated: (mode = 'suspense') =>
    flushSync(() => root.render(<App mode={mode} animated />)),
  setAnimation: (value) => flushSync(() => setAnimation(value)),
  move: (key) => flushSync(() => controls.setSlotKey(key)),
  hide: (value) => flushSync(() => setHidden(value)),
  remove: () => flushSync(() => setPresent(false)),
  unmount: () => flushSync(() => root.unmount()),
  moveOutside: (key) => flushSync(() => Panel.setSlotKey(key)),
  dispose: Panel.dispose,
  state: () => ({ ...state }),
}
