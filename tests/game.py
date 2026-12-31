"""Prueba de integración con una partida desechable y el servidor real."""
import os
from pathlib import Path
from shutil import which
from subprocess import Popen
from tempfile import TemporaryDirectory
from time import sleep
from urllib.request import urlopen
from playwright.sync_api import sync_playwright, expect


def play(browser, width, port):
    page = browser.new_page(viewport={"width": width, "height": 810}, has_touch=True)
    errors = []
    page.on("pageerror", lambda e: errors.append(e))
    page.set_default_timeout(20000)
    expect.set_options(timeout=15000)
    page.goto(f"http://127.0.0.1:{port}/")
    expect(page.locator("canvas")).to_be_visible()
    expect(page.locator("h1")).to_have_text("Carrito de pan")
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.locator('[data-tab="1"]').first.tap()
    expect(page.locator("h1")).to_have_text("Mercado")
    page.locator('[data-action="pedir"]').tap()
    expect(page.locator('[data-action="cancelar"]')).to_be_visible()
    page.locator('[data-action="cancelar"]').tap()
    expect(page.locator('[data-action="pedir"]')).to_be_visible()
    page.locator('[data-district="3"]').tap()
    page.locator('[data-action="alquilar"]').tap()
    page.locator('[data-action="Huerto"]').tap()
    expect(page.locator("h1")).to_have_text("Huerto")
    page.locator('[data-tab="2"]').tap()
    expect(page.locator("#panel")).to_contain_text("Alquiler")
    page.reload()
    page.locator('[data-district="3"]').tap()
    expect(page.locator("h1")).to_have_text("Huerto")
    assert not errors, errors
    print(width, "OK")
    page.close()


with TemporaryDirectory() as folder, sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which("chromium"), args=["--enable-unsafe-swiftshader"])
    for width in (1280, 390):
        port = 17455 + width
        env = dict(os.environ, SAVE=str(Path(folder)/f"{width}.sqlite"), PORT=str(port))
        server = Popen(["node", "packages/server/main.ts"], env=env)
        try:
            for _ in range(60):
                if server.poll() is not None:
                    raise RuntimeError("Falló el servidor")
                try:
                    urlopen(f"http://127.0.0.1:{port}/", timeout=1).close()
                    break
                except OSError:
                    sleep(.1)
            play(browser, width, port)
        finally:
            server.terminate()
            server.wait()
    browser.close()
