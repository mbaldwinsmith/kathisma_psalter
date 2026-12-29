"""Run with Python 3 and Playwright WebKit installed. No web access needed."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from tempfile import TemporaryDirectory
import json
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]


class Handler(SimpleHTTPRequestHandler):
    block = False

    def do_GET(self):
        if Handler.block:
            if not self.path.endswith('/sw.js'):
                print('Unexpected network request', self.path)
            self.connection.close()
            return
        super().do_GET()

    def log_message(self, *args):
        pass


def exercise(browser, base, w, h, theme, captures):
    errors = []
    p = browser.new_page(viewport=dict(width=w, height=h), color_scheme=theme,
                         has_touch=w < 600, is_mobile=w < 600)
    p.on("pageerror", lambda err: errors.append(str(err)))
    p.set_default_timeout(15000)
    Handler.block = False
    p.goto(base)
    p.wait_for_selector(".card")
    p.wait_for_function("document.querySelector('#offline').textContent.includes('151 Psalms') && document.querySelector('#retry').hidden")
    p.wait_for_function("!!navigator.serviceWorker.controller")
    Handler.block = True
    p.reload()
    p.wait_for_selector(".card")

    def capture(name):
        assert p.evaluate("document.documentElement.scrollWidth <= innerWidth"), name
        if captures:
            p.evaluate("document.fonts.ready")
            p.screenshot(path=str(captures / f"{name}-{w}.png"))

    capture("home")
    p.click(".card")
    p.wait_for_selector("#complete")
    capture("reader")
    p.click("#quiet")
    assert p.locator("header").is_hidden()
    p.click("#p1-1")
    assert p.locator("header").is_visible() and not p.locator("dialog").is_visible()
    p.locator("#actions").focus()
    p.keyboard.press("Enter")
    p.wait_for_selector(".end:focus")
    p.click("#complete")
    p.wait_for_selector("#p4-2")
    p.eval_on_selector("#p5-2", "el=>scrollBy(0,el.getBoundingClientRect().top-document.querySelector('header').offsetHeight-3)")
    p.wait_for_function("JSON.parse(localStorage['psalter:state']).place === '5/2'")
    p.reload()
    p.wait_for_selector("#p5-2.target")
    p.goto(base+"#/psalm/144/13-2")
    p.wait_for_selector("#p144-14.target")
    p.click("#p144-14")
    p.click("#mark")
    p.goto(base+"#/marks")
    p.wait_for_selector(".saved")
    p.click(".saved a")
    p.wait_for_selector("#p144-14.target")
    p.goto(base+"#/psalms")
    p.wait_for_selector("#results a")
    assert p.locator("#results a").count() == 151
    for q, n in [("MT 51", 50), ("Miserere", 50), ("LXX 151", 151), ("MT 116", 114)]:
        p.fill("#query", q)
        assert p.locator("#results a").first.get_attribute("href") == f"#/psalm/{n}"
    p.fill("#query","Miserere")
    assert "Have mercy" in p.locator("#results a").first.inner_text()
    p.fill("#query", "have mercy")
    capture("search")
    p.goto(base+"#/settings")
    p.select_option("[data-pref=numbering]", "masoretic")
    p.select_option("#pace", "3")
    capture("settings")
    with p.expect_download() as download:
        p.click("#export")
    with TemporaryDirectory() as tmp:
        path = Path(tmp) / "backup.json"
        download.value.save_as(path)
        backup = json.loads(path.read_text())
        assert backup["place"] == "5/2" and backup["marks"] == ["144/14"]
        p.on("dialog", lambda dlg: dlg.accept())
        p.click("#reset")
        p.wait_for_selector(".card")
        p.goto(base+"#/settings")
        p.set_input_files("#file", path)
        p.wait_for_function("JSON.parse(localStorage['psalter:state']).place === '5/2'")
    p.check("[data-pref=fullResponse]")
    p.goto(base+"#/offices")
    p.select_option("#pattern","1")
    p.select_option("#day","1")
    assert p.locator("section .row").count()==5
    p.wait_for_selector("#notice",state="hidden")
    capture("offices")
    if w < 600:
        p.evaluate("document.documentElement.style.fontSize='200%'")
        assert p.evaluate("document.documentElement.scrollWidth <= innerWidth")
        p.evaluate("document.documentElement.style.fontSize=''")
    p.locator("section .row").first.click()
    p.wait_for_selector("#office-next")
    assert p.locator(".glory p").count()==6
    p.click("#office-next")
    p.wait_for_function("document.querySelector('#office-step').value === '1'")
    p.reload()
    p.wait_for_selector("#office-step")
    assert p.input_value("#office-step")=="1"
    p.select_option("#office-step","2")
    p.wait_for_function("document.querySelector('.glory').innerText.includes('our Hope')")
    assert p.evaluate("JSON.parse(localStorage['psalter:state']).place")=="5/2"
    p.goto(base+"#/psalm/71")
    p.wait_for_selector("#p71-20")
    assert "king" in p.inner_text("#p71-1") and "ended" in p.inner_text("#p71-20")
    capture("psalm71")
    p.goto(base+"#/read/17/2")
    p.wait_for_selector("#p118-73")
    assert p.locator(".verse").count() == 59
    assert "119" in p.locator("h2").first.inner_text()
    capture("continuation")
    p.goto(base+"#/read/20/3")
    p.click("#move")
    p.click("#complete")
    p.wait_for_selector(".home")
    assert p.evaluate("JSON.parse(localStorage['psalter:state']).cycle") == 2
    # Old backups and direct links must resolve to the same passages.
    legacy = dict(version=1,current={"kathisma":17,"stasis":1},cycle=5,
                  marks=["144/13","144/13-2","22/title","71/title","115/4"],place="118/title")
    p.goto(base+"#/settings")
    p.set_input_files("#file",dict(name="old.json",mimeType="application/json",buffer=json.dumps(legacy).encode()))
    p.wait_for_function("JSON.parse(localStorage['psalter:state']).cycle === 5")
    assert p.evaluate("JSON.parse(localStorage['psalter:state']).marks") == ["144/13a","144/14","22/1","71/20","115/4a"]
    p.goto(base+"#/continue")
    p.wait_for_selector("#p118-title.target")
    assert not errors, errors
    print(w, theme, "offline, search, quiet, progress, backup, bookmarks and cycle passed")
    p.context.close()


if __name__ == "__main__":
    import sys
    folder = Path(sys.argv[1]) if len(sys.argv) > 1 else None
    if folder:
        folder.mkdir(parents=True, exist_ok=True)
    with ThreadingHTTPServer(("127.0.0.1", 0), partial(Handler, directory=str(ROOT.parent))) as server, sync_playwright() as play:
        Thread(target=server.serve_forever, daemon=True).start()
        url = f"http://127.0.0.1:{server.server_port}/{ROOT.name}/"
        browser = play.webkit.launch()
        for size in [(412, 915, "light"), (1440, 900, "dark"), (320, 720, "dark"), (1280, 800, "light")]:
            exercise(browser, url, *size, folder)
        browser.close()
        server.shutdown()
