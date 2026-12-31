from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from functools import partial
from threading import Thread
from shutil import which
from playwright.sync_api import sync_playwright, expect

server = ThreadingHTTPServer(("127.0.0.1", 0), partial(SimpleHTTPRequestHandler, directory="prototipos"))
Thread(target=server.serve_forever, daemon=True).start()
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which("chromium"), args=["--enable-unsafe-swiftshader"])
    for variant in "ABC":
        for width in (900, 390):
            errors = []
            page = browser.new_page(viewport={"width": width, "height": 680}, has_touch=True)
            page.on("pageerror", lambda error: errors.append(error))
            page.goto(f"http://127.0.0.1:{server.server_port}/{variant}/")
            page.set_default_timeout(10000)
            assert page.locator("canvas").is_visible(), errors
            assert page.locator("a[aria-current]").inner_text() == variant
            button = page.locator("#time")
            before = button.inner_text()
            button.click()
            assert button.inner_text() != before
            x = width / 2 + 2.92 * min(680/16, width/18)
            page.touchscreen.tap(x, 340 + 0.71 * min(680/16, width/18))
            expect(page.locator("strong")).to_have_text("Parcela 4")
            page.locator("#move").click()
            assert page.locator("#move").is_hidden()
            assert not errors, errors
            print(variant, width, "OK")
            page.close()
    browser.close()
server.shutdown()
