"""Shared Playwright engine selection for the repository's browser checks."""
from contextlib import contextmanager
import os
from pathlib import Path
import shutil
import signal
import socket
import subprocess
import sys
import tempfile
import time
from urllib.request import urlopen
from urllib.error import URLError


def launch_browser(playwright, **options):
    name = os.environ.get('PORTAL_BROWSER', 'chromium')
    if name not in ('chromium', 'firefox', 'webkit'):
        raise ValueError('PORTAL_BROWSER must be chromium, firefox, or webkit')
    if name == 'chromium':
        options['executable_path'] = os.environ.get('CHROMIUM_PATH') or shutil.which('chromium')
        options['args'] = ['--no-sandbox', '--disable-dev-shm-usage']
    return getattr(playwright, name).launch(**options)


@contextmanager
def launch_webgl_browser(playwright, browser):
    """Headless Firefox has no WebGL, so show its window, on Linux in Xvfb."""
    if browser.browser_type.name != 'firefox':
        yield browser
        return
    display = None
    env = dict(os.environ)
    if sys.platform == 'linux' and 'DISPLAY' not in env:
        read, write = os.pipe()
        display = subprocess.Popen(['Xvfb', '-displayfd', str(write), '-nolisten', 'tcp'],
                                   pass_fds=[write], stderr=subprocess.DEVNULL)
        os.close(write)
        with os.fdopen(read) as number:
            env['DISPLAY'] = ':' + number.readline().strip()
    try:
        window = launch_browser(playwright, headless=False, env=env)
        try:
            yield window
        finally:
            window.close()
    finally:
        if display:
            display.terminate()
            display.wait()


# Vite's preview servers handle video range requests and application base paths.
@contextmanager
def preview(project, prefix=''):
    root = Path(__file__).resolve().parent.parent
    with socket.socket() as listener:
        listener.bind(('127.0.0.1', 0))
        port = listener.getsockname()[1]
    base = f'http://127.0.0.1:{port}/{prefix}'
    with tempfile.TemporaryFile(mode='w+') as log:
        process = subprocess.Popen(
            ['corepack', 'pnpm', 'exec', 'nx', 'run', f'{project}:preview',
             f'--port={port}', '--host=127.0.0.1'], cwd=root,
            env={**os.environ, 'NX_DAEMON': 'false', 'NX_TUI': 'false', 'NODE_ENV': 'production'},
            stdout=log, stderr=subprocess.STDOUT, start_new_session=True)
        try:
            ready = False
            for _ in range(120):
                if process.poll() is not None:
                    break
                try:
                    with urlopen(base, timeout=1) as response:
                        if response.status == 200:
                            ready = True
                            break
                except (URLError, TimeoutError):
                    time.sleep(0.5)
            if not ready:
                log.seek(0)
                raise RuntimeError(f'{project} preview did not start: {log.read()}')
            yield base
        finally:
            if process.poll() is None:
                os.killpg(process.pid, signal.SIGTERM)
                try:
                    process.wait(timeout=5)
                except subprocess.TimeoutExpired:
                    os.killpg(process.pid, signal.SIGKILL)
                    process.wait()


def wait_for_video(page, selector='video'):
    page.wait_for_function("""selector => {
      const video = document.querySelector(selector);
      return video && (video.readyState >= 2 || video.error);
    }""", arg=selector)
    details = page.locator(selector).evaluate("""video => ({
      src: video.currentSrc, readyState: video.readyState,
      h264: video.canPlayType('video/mp4; codecs="avc1.4D401F"'),
      vp9: video.canPlayType('video/webm; codecs="vp9"'),
      error: video.error ? {code: video.error.code, message: video.error.message} : null
    })""")
    assert details['error'] is None, details
    print(f'Media loaded: {details}')
