"""Browser smoke check. Requires Python Playwright and the selected PORTAL_BROWSER.

Run after `corepack pnpm docs:build`:
  python scripts/docs-smoke.py --local
Or pass the deployed base URL (including /react-preserve-portal/).
"""

from contextlib import nullcontext
import os
import re
import sys
from playwright.sync_api import expect, sync_playwright
from browser_support import launch_browser, preview, wait_for_video

base = (sys.argv[1] if len(sys.argv) > 1 and sys.argv[1] != '--local' else
        'http://127.0.0.1:4173/react-preserve-portal/').rstrip('/') + '/'

LANGUAGES = 9


def check_metadata(page, route):
    canonical = 'https://kickbelldev.github.io/react-preserve-portal/' + route
    expect(page.locator('link[rel="canonical"]')).to_have_count(1)
    expect(page.locator('link[rel="canonical"]')).to_have_attribute('href', canonical)
    expect(page.locator('meta[property="og:url"]')).to_have_count(1)
    expect(page.locator('meta[property="og:url"]')).to_have_attribute('content', canonical)
    expect(page.locator('meta[property="og:title"]')).to_have_count(1)
    title = page.locator('meta[property="og:title"]').get_attribute('content')
    assert page.title() == title or page.title().startswith(title + ' | ')
    expect(page.locator('meta[name="twitter:title"]')).to_have_attribute('content', title)
    expect(page.locator('meta[property="og:description"]')).to_have_attribute('content', page.locator('meta[name="description"]').get_attribute('content'))
    expect(page.locator('meta[property="og:locale"]')).to_have_attribute('content', 'ko_KR' if route.startswith('ko/') else 'en_US')
    expect(page.locator('link[rel="alternate"][hreflang]')).to_have_count(LANGUAGES + 1)  # and x-default
    expect(page.locator('meta[name="robots"]')).to_have_count(0)


def check_search(page, query, title):
    page.locator('.VPNavBarSearch button').click()
    page.locator('#localsearch-input').fill(query)
    expect(page.locator('.VPLocalSearchBox .result').first).to_contain_text(title)
    page.keyboard.press('Escape')


def check_old_addresses(page):
    # Published READMEs link to /en/, and to the root for Korean.
    for old, new in [('en/', ''), ('en/playground.html', 'playground.html'),
                     ('en/guide/preservation.html?from=npm#what-survives', 'guide/preservation.html?from=npm#what-survives')]:
        page.goto(base + old)
        expect(page).to_have_url(base + new)
        expect(page.locator('h1').first).to_be_visible()


def check_language_notice(browser):
    context = browser.new_context(locale='ko-KR')
    page = context.new_page()
    page.goto(base + 'guide/routing.html', wait_until='networkidle')
    notice = page.locator('.language-notice')
    notice.get_by_role('link', name='이 페이지를 한국어로 보기').click()
    expect(page).to_have_url(base + 'ko/guide/routing.html')
    expect(notice).to_have_count(0)
    page.goto(base, wait_until='networkidle')
    notice.get_by_role('button', name='닫기').click()
    expect(notice).to_have_count(0)
    page.goto(base + 'api.html', wait_until='networkidle')
    expect(page.locator('h1')).to_have_text('API reference')
    expect(notice).to_have_count(0)
    context.close()


def show_home_playground(page):
    """The home page loads each example when it comes near the screen."""
    page.locator('#playground').scroll_into_view_if_needed()
    page.locator('#playground .portal-playground').scroll_into_view_if_needed()
    expect(page.get_by_test_id('preserved-input')).to_be_visible()


def check_home_comparison(browser):
    context = browser.new_context(viewport={'width': 1440, 'height': 700})
    page = context.new_page()
    page.goto(base, wait_until='networkidle')
    expect(page.locator('#playground .portal-playground')).to_have_count(1)
    assert page.get_by_test_id('preserved-input').count() == 0, 'Examples off screen must not load'
    page.get_by_role('link', name='Try it live').click()
    demo = page.get_by_test_id('home-comparison')
    run = page.get_by_test_id('compare-run')
    verdict = page.get_by_test_id('compare-verdict')
    cards = [page.get_by_test_id(f'compare-{name}') for name in ['react', 'transition', 'preserved']]
    notes = demo.locator('input')
    kept = cards[2]

    def expect_values(card, note, count):
        expect(card.locator('input')).to_have_value(note)
        expect(card.locator('output')).to_have_text(count)

    def expect_result(slot, note):
        expect(verdict).to_have_attribute('data-done', 'true', timeout=10_000)
        expect(demo.locator(f'[data-slot="{slot}"] input')).to_have_count(3)
        for card in cards[:2]:
            expect_values(card, '', '0')
            expect(card.locator('.compare-result')).to_have_text('Reset')
        expect_values(kept, note, '3')
        expect(kept.locator('.compare-result')).to_have_text('Kept')
        for card in cards:
            value = 'true' if card == kept else 'false'
            for part in ['.compare-note', '.compare-count']:
                expect(card.locator(part)).to_have_attribute('data-kept', value)

    for card in cards:
        expect_values(card, 'Buy milk', '3')
    expect(demo.locator('[data-kept]')).to_have_count(0)

    # One click is the whole demo.
    run.click()
    expect(run).to_have_attribute('aria-disabled', 'true')
    expect_result('B', 'Buy milk')
    for card in cards[:2]:
        expect(card.locator('.compare-clock')).to_have_attribute('data-kept', 'false')
        expect(card.get_by_test_id('time')).to_have_text('0:00')
    expect(kept.get_by_test_id('time')).not_to_have_text('0:00')
    if page.evaluate("typeof Element.prototype.moveBefore === 'function'"):
        expect(kept.locator('.compare-clock')).to_have_attribute('data-kept', 'true')

    # Editing any card starts a new comparison from equal cards.
    notes.first.fill('Call home')
    expect(demo.locator('[data-kept]')).to_have_count(0)
    for card in cards:
        expect_values(card, 'Call home', '3')
    page.emulate_media(reduced_motion='reduce')
    run.press('Enter')
    expect_result('A', 'Call home')

    # A browser may refuse to play. The values are still compared.
    page.evaluate("""() => {
        HTMLMediaElement.prototype.play = () => Promise.reject(new DOMException('Blocked', 'NotAllowedError'));
        document.querySelectorAll('.compare video').forEach(video => video.pause());
    }""")
    run.click()
    expect_result('B', 'Call home')
    expect(demo.get_by_role('alert')).to_be_visible()
    expect(demo.locator('.compare-clock[data-kept]')).to_have_count(0)

    page.locator('.home-compare-link').click()
    expect(page).to_have_url(base + 'compare.html')
    expect(page.get_by_test_id('comparison')).to_be_visible()
    expect(page.get_by_test_id('compare-preserved').locator('output')).to_have_text('0')
    context.close()
    print('PASS: home comparison, lazy loading, one click, kept and reset values, edit, reduced motion and refused playback')


def check_preservation(page, fallback=False):
    if fallback:
        page.add_init_script('''
        Element.prototype.moveBefore = undefined;
        const canPlay = HTMLMediaElement.prototype.canPlayType;
        HTMLMediaElement.prototype.canPlayType = function(type) {
          return type.startsWith('video/mp4') ? '' : canPlay.call(this, type);
        };
    ''')
    page.goto(base + 'playground.html', wait_until='networkidle')
    note = page.get_by_test_id('preserved-input')
    expect(note).to_be_visible()
    wait_for_video(page)
    page.evaluate('''() => {
      window.originalVideo = document.querySelector('video');
      originalVideo.pause();
    }''')
    page.get_by_role('button', name='Play', exact=True).click()
    page.wait_for_function('!originalVideo.paused && originalVideo.currentTime > 0.2')
    expect(page.get_by_role('button', name='Pause', exact=True)).to_be_visible()
    note.fill('Persistent note / 유지되는 메모')
    page.get_by_test_id('increment').click()
    page.get_by_test_id('increment').click()
    page.evaluate('''() => {
      window.originalNote = document.querySelector('[data-testid="preserved-input"]');
      window.originalNote.focus();
      window.originalNote.setSelectionRange(2, 8);
      document.querySelector('[data-testid="to-mini"]').click();
    }''')
    expect(page.get_by_test_id('mini-slot').locator('input')).to_be_visible()
    assert page.evaluate('window.originalNote === document.querySelector("[data-testid=preserved-input]")')
    assert page.evaluate('originalVideo === document.querySelector("video")')
    expect(note).to_have_value('Persistent note / 유지되는 메모')
    expect(page.get_by_test_id('increment')).to_contain_text('2')
    if not fallback and page.evaluate("typeof Element.prototype.moveBefore === 'function'"):
        assert page.evaluate('!originalVideo.paused')
        assert page.evaluate('document.activeElement === window.originalNote')
        assert page.evaluate('[window.originalNote.selectionStart, window.originalNote.selectionEnd]') == [2, 8]
    page.get_by_test_id('hide').click()
    expect(note).to_have_count(0)
    page.wait_for_function('originalVideo.paused && !originalVideo.isConnected')
    page.get_by_test_id('to-main').click()
    expect(note).to_have_value('Persistent note / 유지되는 메모')
    assert page.evaluate('window.originalNote === document.querySelector("[data-testid=preserved-input]")')
    expect(page.get_by_test_id('increment')).to_contain_text('2')
    assert page.evaluate('originalVideo === document.querySelector("video") && originalVideo.paused')
    page.evaluate('''() => {
      window.originalPlay = originalVideo.play;
      originalVideo.play = () => Promise.reject(new DOMException('Blocked', 'NotAllowedError'));
    }''')
    page.get_by_role('button', name='Play', exact=True).click()
    expect(page.get_by_test_id('playback-error')).to_be_visible()
    page.evaluate('() => { originalVideo.play = originalPlay }')
    page.get_by_role('button', name='Play', exact=True).click()
    expect(page.get_by_role('button', name='Pause', exact=True)).to_be_visible()
    expect(page.get_by_test_id('playback-error')).to_have_count(0)
    page.emulate_media(reduced_motion='reduce')
    expect(page.get_by_role('checkbox', name='View Transition')).to_be_disabled()
    page.wait_for_function('originalVideo.paused')
    page.emulate_media(reduced_motion='no-preference')
    toggle = page.get_by_role('checkbox', name='View Transition')
    if page.evaluate("typeof document.startViewTransition === 'function'"):
        expect(toggle).to_be_enabled()
        page.locator('.demo-switch').click()
        expect(toggle).to_be_checked()
        toggle.focus()
        toggle.press('Space')
        expect(toggle).not_to_be_checked()
        toggle.press('Space')
        expect(toggle).to_be_checked()
        page.get_by_test_id('to-mini').click()
        expect(page.get_by_test_id('mini-slot').locator('input')).to_have_value('Persistent note / 유지되는 메모')
        page.get_by_test_id('to-main').click()
        expect(page.get_by_test_id('main-slot').locator('input')).to_be_visible()


def check_comparison(page):
    page.locator('.demo-compare-link').click()
    expect(page).to_have_url(base + 'compare.html')
    portal = page.get_by_test_id('compare-react')
    shared = page.get_by_test_id('compare-transition')
    kept = page.get_by_test_id('compare-preserved')
    cards = [portal, shared, kept]
    motion = page.get_by_test_id('compare-motion')
    move = page.get_by_test_id('compare-move')
    shared.locator('input').fill('시청 메모')
    page.get_by_test_id('compare-add').click()
    for card in cards:
        expect(card.locator('input')).to_have_value('시청 메모')
        expect(card.locator('[data-slot="A"] output')).to_have_text('1')
        expect(card.get_by_test_id('mounts')).to_have_text('1')

    page.get_by_test_id('compare-play').click()
    page.wait_for_function("""() => {
        const videos = [...document.querySelectorAll('.compare video')];
        return videos.length === 3 && videos.every(v => !v.paused && v.currentTime > 1);
    }""")
    for card in cards:
        expect(card.get_by_test_id('time')).not_to_have_text('0:00')
    page.evaluate("""() => {
        window.compareInputs = [...document.querySelectorAll('.compare input')];
        window.compareVideos = [...document.querySelectorAll('.compare video')];
        window.sawFlip = false;
        window.sawShare = false;
        document.addEventListener('animationstart', e => {
            if (e.pseudoElement === '::view-transition-group(portal-comparison)') {
                window.sawShare = true;
            }
        });
        const end = performance.now() + 4000;
        function observeFlip() {
            const node = document.querySelector('[data-testid="compare-preserved"] [data-slot="B"] > div');
            if (node?.getAnimations().length) window.sawFlip = true;
            else if (performance.now() < end) requestAnimationFrame(observeFlip);
        }
        requestAnimationFrame(observeFlip);
    }""")
    move.click()
    for card in [portal, shared]:
        expect(card.locator('[data-slot="B"] input')).to_have_value('')
        expect(card.locator('output')).to_have_text('0')
        expect(card.get_by_test_id('mounts')).to_have_text('2')
        expect(card.get_by_test_id('time')).to_have_text('0:00')
        expect(card.locator('.compare-result')).to_have_text('New DOM node')
    expect(kept.locator('[data-slot="B"] input')).to_have_value('시청 메모')
    expect(kept.locator('output')).to_have_text('1')
    expect(kept.get_by_test_id('mounts')).to_have_text('1')
    expect(kept.locator('.compare-result')).to_have_text('Same DOM node')
    assert page.evaluate("""() => {
        const inputs = [...document.querySelectorAll('.compare input')];
        const videos = [...document.querySelectorAll('.compare video')];
        return [0, 1].every(i => inputs[i] !== compareInputs[i] &&
            videos[i] !== compareVideos[i] && videos[i].paused && videos[i].currentTime === 0) &&
            inputs[2] === compareInputs[2] && videos[2] === compareVideos[2] && videos[2].currentTime > 0;
    }""")
    if page.evaluate("typeof Element.prototype.moveBefore === 'function'"):
        assert page.evaluate('!compareVideos[2].paused')
    page.wait_for_function('window.sawFlip', timeout=5000)
    if page.evaluate("typeof document.startViewTransition === 'function'"):
        expect(motion).to_have_attribute('data-shared', 'true')
        if os.environ.get('PORTAL_BROWSER', 'chromium') == 'chromium':
            page.wait_for_function('window.sawShare', timeout=5000)
        print('PASS: React ViewTransition onShare and Preserve Portal animate')
    else:
        expect(motion).to_have_attribute('data-shared', 'false')

    # Return by keyboard, with motion disabled. Inspect real state a second time.
    page.emulate_media(reduced_motion='reduce')
    expect(motion).to_contain_text('Reduced motion')
    kept.locator('input').fill('Second pass')
    for card in cards:
        expect(card.locator('input')).to_have_value('Second pass')
    page.get_by_test_id('compare-add').click()
    for card in [portal, shared]:
        expect(card.locator('output')).to_have_text('1')
    expect(kept.locator('output')).to_have_text('2')
    move.press('Enter')
    for card in [portal, shared]:
        expect(card.locator('[data-slot="A"] input')).to_have_value('')
        expect(card.get_by_test_id('mounts')).to_have_text('3')
    expect(kept.locator('[data-slot="A"] input')).to_have_value('Second pass')
    expect(kept.locator('output')).to_have_text('2')
    expect(kept.get_by_test_id('mounts')).to_have_text('1')
    expect(motion).to_have_attribute('data-shared', 'false')
    page.emulate_media(reduced_motion='no-preference')
    print('PASS: three-way comparison, actual mounts, input and video identity, time, state and keyboard return')


server = preview('docs', 'react-preserve-portal/') if '--local' in sys.argv else nullcontext(base)
with server as base, sync_playwright() as p:
    browser = launch_browser(p)
    context = browser.new_context(viewport={'width': 1440, 'height': 1000})
    errors = []
    context.on('page', lambda page: page.on('pageerror', lambda error: errors.append(str(error))))
    page = context.new_page()
    not_found_response = page.goto(base + '404.html', wait_until='networkidle')
    not_found_html = not_found_response.text()
    expect(page.get_by_role('heading', name='PAGE NOT FOUND', exact=True)).to_be_visible()
    expect(page.locator('meta[name="robots"]')).to_have_attribute('content', 'noindex, follow')
    expect(page.locator('link[rel="canonical"]')).to_have_count(0)
    page.get_by_role('link', name='Take me home', exact=True).click()
    show_home_playground(page)
    check_metadata(page, '')
    for missing in ['__missing_page__.html', 'ko/__missing__/page.html']:
        url = base + missing
        if '--local' in sys.argv:
            # Model GitHub Pages serving the same 404.html at an unknown URL.
            page.route(url, lambda route: route.fulfill(status=404, content_type='text/html', body=not_found_html))
        response = page.goto(url, wait_until='networkidle')
        assert response.status == 404
        korean = missing.startswith('ko/')
        expect(page.get_by_role('heading', name='페이지를 찾을 수 없습니다' if korean else 'PAGE NOT FOUND', exact=True)).to_be_visible()
        expect(page.locator('meta[name="robots"]')).to_have_count(1)
        expect(page.locator('meta[name="robots"]')).to_have_attribute('content', 'noindex, follow')
        expect(page.locator('link[rel="canonical"]')).to_have_count(0)
        page.get_by_role('link', name='홈으로 가기' if korean else 'Take me home', exact=True).click()
        show_home_playground(page)
        check_metadata(page, 'ko/' if korean else '')
    image_page = context.new_page()
    image = image_page.goto(base + 'social-card.png')
    assert image.status == 200 and image.headers['content-type'].startswith('image/png')
    image_page.close()
    check_preservation(page)
    check_comparison(page)
    check_home_comparison(browser)

    page.goto(base + 'guide/introduction.html', wait_until='networkidle')
    check_metadata(page, 'guide/introduction.html')
    expect(page.locator('.language-notice')).to_have_count(0)
    check_search(page, 'preservation', 'How preservation works')
    page.get_by_role('button', name='Change language').click()
    page.locator('.VPNavBarTranslations').get_by_role('link', name='한국어').click()
    expect(page).to_have_url(base + 'ko/guide/introduction.html')
    expect(page.locator('h1')).to_have_text('소개')
    check_metadata(page, 'ko/guide/introduction.html')
    check_search(page, '보존', '보존 원리')
    # A word in the middle of a sentence: Chinese and Japanese have no spaces.
    page.goto(base + 'ja/guide/introduction.html', wait_until='networkidle')
    check_search(page, '使い方', '高度な使い方')
    page.goto(base + 'zh-cn/guide/introduction.html', wait_until='networkidle')
    check_search(page, '用法', '高级用法')
    page.goto(base + 'guide/introduction.html', wait_until='networkidle')
    page.locator('.VPNavBarAppearance button').click()
    expect(page.locator('html')).to_have_class(re.compile(r'(^|\s)dark(\s|$)'))  # VitePress adds 'mac' on macOS
    page.get_by_role('link', name='Playground', exact=True).first.click()
    expect(page.get_by_test_id('preserved-input')).to_be_visible()
    check_metadata(page, 'playground.html')
    expect(page.get_by_test_id('increment')).to_contain_text('0')
    page.get_by_test_id('to-mini').click()
    expect(page.get_by_test_id('mini-slot').locator('input')).to_be_visible()

    mobile = context.new_page()
    mobile.set_viewport_size({'width': 390, 'height': 844})
    mobile.goto(base, wait_until='networkidle')
    show_home_playground(mobile)
    assert mobile.evaluate('document.documentElement.scrollWidth <= innerWidth'), 'Mobile horizontal overflow'
    mobile.get_by_role('button', name='mobile navigation').click()
    mobile.locator('.VPNavScreen').get_by_role('link', name='API', exact=True).click()
    expect(mobile.locator('h1')).to_have_text('API reference')
    check_metadata(mobile, 'api.html')
    mobile.emulate_media(reduced_motion='reduce')
    mobile.goto(base + 'playground.html', wait_until='networkidle')
    expect(mobile.get_by_role('checkbox', name='View Transition')).to_be_disabled()
    assert mobile.locator('video').evaluate('(video) => video.paused && !video.autoplay')

    # Long words and text without spaces must both fit a phone.
    for folder in ['ko', 'ja', 'zh-cn', 'zh-tw', 'es', 'fr', 'de', 'pt-br']:
        mobile.goto(f'{base}{folder}/', wait_until='networkidle')
        expect(mobile.get_by_test_id('home-comparison')).to_be_visible()
        show_home_playground(mobile)
        assert mobile.evaluate('document.documentElement.scrollWidth <= innerWidth'), f'{folder}: mobile horizontal overflow'

    for folder in ['', 'ko/', 'ja/', 'zh-cn/', 'zh-tw/', 'es/', 'fr/', 'de/', 'pt-br/']:
        mobile.goto(f'{base}{folder}compare.html')
        expect(mobile.get_by_test_id('compare-preserved').locator('input')).to_be_visible()
        mobile.get_by_test_id('compare-move').click()
        expect(mobile.locator('.compare [data-slot="B"] input')).to_have_count(3)
        assert mobile.evaluate('document.documentElement.scrollWidth <= innerWidth'), f'{folder}compare: horizontal overflow'
        assert mobile.evaluate('[...document.querySelectorAll(".compare video")].every(v => v.paused)')

    # The middle card must remain usable when the browser has no transition API.
    mobile.emulate_media(reduced_motion='no-preference')
    mobile.add_init_script("Object.defineProperty(document, 'startViewTransition', {value: undefined})")
    mobile.goto(base + 'compare.html')
    expect(mobile.get_by_test_id('compare-motion')).to_contain_text('This browser cannot animate')
    mobile.get_by_test_id('compare-add').click()
    mobile.get_by_test_id('compare-move').click()
    expect(mobile.get_by_test_id('compare-transition').get_by_test_id('mounts')).to_have_text('2')
    expect(mobile.get_by_test_id('compare-preserved').locator('output')).to_have_text('1')
    expect(mobile.get_by_test_id('compare-motion')).to_have_attribute('data-shared', 'false')

    check_old_addresses(page)
    check_language_notice(browser)

    fallback = context.new_page()
    check_preservation(fallback, fallback=True)
    check_comparison(fallback)
    assert errors == [], errors
    browser.close()
    print(f'PASS: docs {os.environ.get("PORTAL_BROWSER", "chromium")}: real video, play failure/retry, dynamic reduced motion, native/fallback DOM identity, state, hide, native focus/selection, View Transition, English/Korean/Japanese/Chinese search, locale navigation, old addresses, language notice, dark mode, mobile navigation, reduced motion, metadata on client navigation, 404 recovery, share image; no page errors.')
