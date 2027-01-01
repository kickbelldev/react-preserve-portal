"""Run real-browser portal lifecycle regressions with Python Playwright.

Requires the workspace dependencies and a Playwright browser.
PORTAL_BROWSER selects chromium (default), firefox, or webkit.
REACT_MODULES can point to a separate node_modules with React 18 or 19.
PORTAL_PACKAGE_ENTRY can select an extracted npm package's dist/index.js.
"""
import functools
import http.server
from pathlib import Path
import subprocess
import tempfile
import threading

from playwright.sync_api import expect, sync_playwright
from browser_support import launch_browser, launch_webgl_browser

root = Path(__file__).resolve().parent.parent
with tempfile.TemporaryDirectory(prefix='portal-browser-') as output:
    subprocess.run(['corepack', 'pnpm', 'exec', 'nx', 'exec', '--', 'node',
                    str(root / 'scripts/browser/build.mjs'), output], cwd=root, check=True)

    class Handler(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *_args):
            pass

    server = http.server.ThreadingHTTPServer(('127.0.0.1', 0),
        functools.partial(Handler, directory=output))
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    try:
        with sync_playwright() as p:
            browser = launch_browser(p)
            errors = []
            def record_error(error):
                errors.append(str(error))
                print(f'Browser error: {error}')
            for mode in ['suspense', 'activity', 'fallback']:
                page = browser.new_page()
                page.on('pageerror', record_error)
                if mode == 'fallback':
                    page.add_init_script('Element.prototype.moveBefore = undefined')
                page.goto(f'http://127.0.0.1:{server.server_port}/', wait_until='networkidle')
                if mode == 'activity' and not page.evaluate('portalFixture.supportsActivity'):
                    page.close()
                    continue
                page.evaluate('(mode) => portalFixture.mount(mode)', mode)
                expect(page.locator('#note')).to_be_visible()
                expect(page.locator('#note')).to_be_focused()
                measured = page.evaluate('portalFixture.state().measurements')
                assert len(measured) == 1 and measured[0]['connected'] and measured[0]['width'] > 0
                box = page.locator('#main > .host').evaluate('''(e) => {
                  const style = getComputedStyle(e);
                  return [style.height, style.paddingTop, parseFloat(style.lineHeight) / parseFloat(style.fontSize)];
                }''')
                # Content-box height fills the 300px Slot; 4 is a length, 2 is not.
                assert box == ['300px', '4px', 2], box
                page.locator('#note').fill('edited')
                page.locator('#counter').click()
                page.frame_locator('#frame').get_by_text('Frame ready').wait_for()
                page.evaluate('''() => {
                  window.original = document.querySelector('#note');
                  original.focus(); original.setSelectionRange(1, 4);
                  document.querySelector('#scroller').scrollTo({top: 120, behavior: 'instant'});
                  document.querySelector('#frame').contentWindow.marker = 42;
                  portalFixture.move('mini');
                }''')
                expect(page.locator('#mini #note')).to_have_value('edited')
                assert page.evaluate('original === document.querySelector("#note")')
                # Kept by moveBefore or restored by the library, depending on the engine.
                assert page.evaluate('document.activeElement === original')
                assert page.evaluate('[original.selectionStart, original.selectionEnd]') == [1, 4]
                assert page.evaluate('document.querySelector("#scroller").scrollTop') == 120
                if page.evaluate('portalFixture.nativeMove'):
                    assert page.evaluate('portalFixture.state().moves.includes("moveBefore")')
                    assert page.evaluate('document.querySelector("#frame").contentWindow.marker') == 42
                page.frame_locator('#frame').get_by_text('Frame ready').wait_for()
                rich = page.evaluate('''() => {
                  const rich = document.querySelector('#rich'), text = rich.firstChild;
                  rich.focus();
                  getSelection().setBaseAndExtent(text, 6, text, 2);
                  portalFixture.move('main');
                  portalFixture.move('mini');
                  const { anchorNode, anchorOffset, focusOffset } = getSelection();
                  return [document.activeElement === rich, anchorNode === text, anchorOffset, focusOffset];
                }''')
                assert rich == [True, True, 6, 2], rich
                page.frame_locator('#frame').get_by_text('Frame ready').wait_for()
                page.evaluate('document.querySelector("#frame").contentWindow.marker = 99')
                page.evaluate('portalFixture.hide(true)')
                assert page.evaluate('original.isConnected')
                expect(page.locator('#note')).not_to_be_visible()
                assert page.evaluate('portalFixture.dispose()') is False
                page.evaluate('portalFixture.hide(false)')
                expect(page.locator('#note')).to_be_visible()
                assert page.evaluate('original === document.querySelector("#note")')
                assert page.evaluate('document.querySelector("#frame").contentWindow.marker') == 99
                expect(page.locator('#counter')).to_have_text('1')
                page.locator('#counter').click()
                expect(page.locator('#counter')).to_have_text('2')
                page.evaluate('portalFixture.move(null)')
                assert page.evaluate('!original.isConnected')
                page.evaluate('portalFixture.moveOutside("main")')
                expect(page.locator('#main #note')).to_have_value('edited')
                page.evaluate('portalFixture.hide(true); portalFixture.remove()')
                assert page.locator('#main').evaluate('(e) => e.childNodes.length') == 0
                page.evaluate('portalFixture.unmount()')
                assert page.evaluate('portalFixture.dispose()') is True
                counts = page.evaluate('portalFixture.state()')
                assert counts['effects'] == counts['cleanup']
                print(f'PASS: {browser.browser_type.name} React {page.evaluate("portalFixture.reactVersion")} {mode}; connection, autofocus, DOM/state, iframe lifetime, deletion/disposal')
                page.close()

            # State that only the browser holds: WebGL, CSS animations and fullscreen.
            def mount_in(engine, mode):
                page = engine.new_page()
                page.on('pageerror', record_error)
                if mode == 'fallback':
                    page.add_init_script('Element.prototype.moveBefore = undefined')
                page.goto(f'http://127.0.0.1:{server.server_port}/', wait_until='networkidle')
                page.evaluate('portalFixture.mount()')
                expect(page.locator('#note')).to_be_visible()
                return page

            def finish(page, checked):
                page.evaluate('portalFixture.unmount()')
                assert page.evaluate('portalFixture.dispose()') is True
                move = 'moveBefore' if page.evaluate('portalFixture.nativeMove') else 'appendChild'
                print(f'PASS: {browser.browser_type.name} React {page.evaluate("portalFixture.reactVersion")} {move}: {checked}')
                page.close()

            with launch_webgl_browser(p, browser) as webgl_browser:
                for mode in ['native', 'fallback']:
                    page = mount_in(webgl_browser, mode)
                    page.evaluate('''() => {
                      const canvas = document.querySelector('#webgl');
                      const gl = canvas.getContext('webgl', {preserveDrawingBuffer: true});
                      gl.clearColor(1, 0, 0, 1);
                      gl.clear(gl.COLOR_BUFFER_BIT);
                      const buffer = gl.createBuffer();
                      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
                      window.readWebGL = () => {
                        const pixel = new Uint8Array(4);
                        gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
                        return [canvas.isConnected, gl.isContextLost(), gl.isBuffer(buffer), ...pixel];
                      };
                    }''')
                    for slot in ['mini', 'main', None, 'main']:
                        page.evaluate('(slot) => portalFixture.move(slot)', slot)
                        kept = page.evaluate('readWebGL()')
                        assert kept == [slot is not None, False, True, 255, 0, 0, 255], kept
                    finish(page, 'WebGL context, buffer and pixels, also after hiding')

            for mode in ['native', 'fallback']:
                page = mount_in(browser, mode)
                native = page.evaluate('portalFixture.nativeMove')
                page.evaluate('''() => {
                  window.spin = document.querySelector('#spinner').getAnimations()[0];
                  spin.currentTime = 20000;
                }''')
                for slot in ['mini', 'main']:
                    page.evaluate('(slot) => portalFixture.move(slot)', slot)
                    same, time = page.evaluate('''() => {
                      const [animation] = document.querySelector('#spinner').getAnimations();
                      return [animation === spin, animation.currentTime];
                    }''')
                    if native:
                        assert same and time >= 20000, time
                    else:
                        assert time < 20000, time

                page.locator('#fullscreen').click()
                page.wait_for_function('document.fullscreenElement?.id === "fullscreen"')
                page.evaluate('portalFixture.move("mini")')
                expect(page.locator('#mini #fullscreen')).to_be_attached()
                if native:
                    # Leaving fullscreen is asynchronous, so give it time to happen.
                    page.wait_for_timeout(300)
                    assert page.evaluate('document.fullscreenElement?.id') == 'fullscreen'
                    page.evaluate('document.exitFullscreen()')
                page.wait_for_function('!document.fullscreenElement')
                finish(page, 'CSS animation and fullscreen')

            # Exercise native Web Animations exceptions and cancellation, not mocks.
            page = browser.new_page(reduced_motion='no-preference')
            page.on('pageerror', record_error)
            page.add_init_script('''
              window.portalAnimations = [];
              const animate = Element.prototype.animate;
              Element.prototype.animate = function(...args) {
                const animation = animate.apply(this, args);
                portalAnimations.push(animation);
                return animation;
              };
            ''')
            page.goto(f'http://127.0.0.1:{server.server_port}/', wait_until='networkidle')
            page.evaluate('portalFixture.mountAnimated()')
            expect(page.locator('#note')).to_be_visible()
            page.locator('#note').fill('animation state')
            page.locator('#counter').click()
            page.evaluate('window.original = document.querySelector("#note")')
            for options, slot in [({'duration': 60000, 'easing': 'invalid-easing'}, 'mini'),
                                  ({'duration': -1}, 'main')]:
                page.evaluate('(options) => portalFixture.setAnimation(options)', options)
                page.evaluate('(slot) => portalFixture.move(slot)', slot)
                expect(page.locator(f'#{slot} #note')).to_have_value('animation state')
                expect(page.locator('#counter')).to_have_text('1')
                assert page.evaluate('original === document.querySelector("#note")')
            page.evaluate('portalFixture.setAnimation({duration: 60000}); portalFixture.move("mini")')
            assert page.evaluate('portalAnimations.at(-1).playState') == 'running'
            page.evaluate('portalFixture.setAnimation(false)')
            assert page.evaluate('portalAnimations.at(-1).playState') == 'idle'
            page.evaluate('portalFixture.setAnimation({duration: 60000}); portalFixture.move("main")')
            assert page.evaluate('portalAnimations.at(-1).playState') == 'running'
            # Later elements must not cover the content on its way.
            on_top = page.evaluate('''() => {
              // Hold the start of the move: a slow machine must not let it get away.
              const moving = portalAnimations.filter(({playState}) => playState === 'running');
              for (const animation of moving) { animation.pause(); animation.currentTime = 0; }
              const {left, top, width, height} = original.getBoundingClientRect();
              const mini = document.querySelector('#mini').getBoundingClientRect();
              const onTop = document.elementFromPoint(left + width / 2, top + height / 2) === original;
              for (const animation of moving) animation.play();
              return [left >= mini.left && top >= mini.top, onTop];
            }''')
            assert on_top == [True, True], on_top
            # Hiding fades out first; showing again in time keeps the content.
            page.evaluate('portalFixture.move(null)')
            assert page.evaluate('original.isConnected && getComputedStyle(original).pointerEvents') == 'none'
            page.evaluate('portalFixture.move("main")')
            assert page.evaluate('original.isConnected && getComputedStyle(original).pointerEvents') == 'auto'
            # The keyboard must not reach content that is fading out.
            page.locator('#counter').focus()
            page.evaluate('portalFixture.move(null)')
            page.wait_for_function('!document.activeElement.closest(".host")')
            page.keyboard.press('Enter')
            page.keyboard.press('Tab')
            assert page.evaluate('original.isConnected && !document.activeElement.closest(".host")')
            expect(page.locator('#counter')).to_have_text('1')
            page.evaluate('portalFixture.move("main")')
            page.locator('#counter').focus()
            page.keyboard.press('Enter')
            expect(page.locator('#counter')).to_have_text('2')
            # Moving on before the browser drops focus keeps it.
            page.evaluate('portalFixture.move(null); portalFixture.move("mini")')
            expect(page.locator('#mini #counter')).to_be_focused()
            # Code outside the library can cancel the fade.
            page.evaluate("""() => {
              portalFixture.move(null);
              original.closest('.host').getAnimations().forEach(animation => animation.cancel());
            }""")
            page.wait_for_function('!original.isConnected')
            page.evaluate('portalFixture.move("main")')
            page.evaluate('portalFixture.setAnimation({duration: 100}); portalFixture.move(null)')
            page.wait_for_function('!original.isConnected')
            page.evaluate('portalFixture.setAnimation({duration: 60000}); portalFixture.move("main")')
            assert page.evaluate('original === document.querySelector("#main #note")')
            page.evaluate('portalFixture.unmount()')
            assert page.evaluate('portalAnimations.every(animation => animation.playState === "idle")')
            assert page.evaluate('portalFixture.dispose()') is True
            print(f'PASS: {browser.browser_type.name} React {page.evaluate("portalFixture.reactVersion")} native animation rejection preserves DOM/state; disable/unmount cancel animations; fading content ignores the keyboard and is removed after an outside cancel')
            page.close()
            for mode in ['suspense', 'activity']:
                page = browser.new_page(reduced_motion='no-preference')
                page.on('pageerror', record_error)
                page.goto(f'http://127.0.0.1:{server.server_port}/', wait_until='networkidle')
                if mode == 'activity' and not page.evaluate('portalFixture.supportsActivity'):
                    page.close()
                    continue
                page.evaluate('(mode) => portalFixture.mountAnimated(mode)', mode)
                page.evaluate('''() => {
                  window.original = document.querySelector('#note');
                  window.animation = original.parentElement.parentElement.getAnimations()[0];
                }''')
                assert page.evaluate('animation.playState') == 'running'
                page.evaluate('portalFixture.hide(true)')
                assert page.evaluate('original.isConnected')
                page.evaluate('portalFixture.remove()')
                assert page.evaluate('animation.playState') == 'idle'
                assert page.evaluate('!original.isConnected')
                page.evaluate('portalFixture.unmount()')
                assert page.evaluate('portalFixture.dispose()') is True
                print(f'PASS: {browser.browser_type.name} React {page.evaluate("portalFixture.reactVersion")} hidden {mode} deletion cancels animation and releases content')
                page.close()
            assert not errors, errors
            browser.close()
    finally:
        server.shutdown()
        server.server_close()
