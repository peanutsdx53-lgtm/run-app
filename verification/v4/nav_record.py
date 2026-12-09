"""Check rendered navigation contrast and record choices in an isolated mobile browser."""
import argparse
from contextlib import nullcontext
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from io import BytesIO
import json
import os
from pathlib import Path
from threading import Thread

from PIL import Image
from playwright.sync_api import expect, sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument("--candidate", type=Path, required=True)
parser.add_argument("--engine", choices=["webkit", "chromium"], required=True)
parser.add_argument("--out", type=Path, required=True)
parser.add_argument("--public", action="store_true")
parser.add_argument("--baseline", action="store_true")
args = parser.parse_args()
args.out.mkdir(parents=True, exist_ok=True)
release = "20261209.uxv4r5" if args.baseline else "20261209.uxv4r6"
fields = ".nav-icon svg,.mobile-label"

class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass

def luminance(pixel):
    def linear(value):
        value /= 255
        return value / 12.92 if value <= 0.04045 else ((value + 0.055) / 1.055) ** 2.4
    return sum(linear(c) * weight for c, weight in zip(pixel, (0.2126, 0.7152, 0.0722)))

def nav_contrast(page):
    nav = page.locator(".mobile-nav")
    boxes = nav.evaluate("""(nav,fields)=>{
        const origin=nav.getBoundingClientRect();
        return [...nav.querySelectorAll(fields)].map(el=>{
            const r=el.getBoundingClientRect();
            return {label:el.closest('a').textContent.trim(),glyph:el.tagName,
                x:r.left-origin.left,y:r.top-origin.top,w:r.width,h:r.height,
                active:el.closest('a').hasAttribute('aria-current'),blend:getComputedStyle(el).mixBlendMode};
        });
    }""", fields)
    def capture():
        return Image.open(BytesIO(nav.screenshot(scale="css", animations="allow"))).convert("RGB")
    painted = capture()
    mask = page.add_style_tag(content=".mobile-nav svg {visibility:hidden!important} .mobile-nav .mobile-label {-webkit-text-fill-color:transparent!important}")
    try:
        background = capture()
    finally:
        mask.evaluate("(node)=>node.remove()")
    for box in boxes:
        scores = []
        for y in range(max(0, round(box["y"])), min(painted.height, round(box["y"]+box["h"]))):
            for x in range(max(0, round(box["x"])), min(painted.width, round(box["x"]+box["w"]))):
                ink, bg = painted.getpixel((x,y)), background.getpixel((x,y))
                a,b = sorted((luminance(ink)+.05,luminance(bg)+.05))
                scores.append(b/a)
        # A 98th percentile measures fully painted strokes while avoiding isolated edge pixels.
        box["contrast"] = round(sorted(scores)[int((len(scores)-1)*.98)],2) if scores else 0
    return boxes

origin = nullcontext() if args.public else ThreadingHTTPServer(
    ("127.0.0.1",0), partial(Handler, directory=args.candidate.resolve()))
report = {"engine":args.engine, "release":release, "tests":{}}
with origin as server:
    if server:
        thread = Thread(target=server.serve_forever,daemon=True)
        thread.start()
    base = f"http://127.0.0.1:{server.server_port}/" if server else "https://peanutsdx53-lgtm.github.io/run-app/"
    try:
        with sync_playwright() as pw:
            binary = os.getenv("RUNLOAD_"+args.engine.upper())
            browser = getattr(pw,args.engine).launch(**({"executable_path":binary} if binary else {}))
            for theme,lang,width,size in [("light","ja",390,"standard"),("dark","ja",390,"standard"),("light","en",320,"large"),("dark","en",430,"standard")]:
                label=f"{theme}-{lang}-{width}-{size}"
                context=browser.new_context(viewport={"width":width,"height":844},is_mobile=True,has_touch=True,
                    user_agent="Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 Version/18.5 Mobile/15E148 Safari/604.1",service_workers="block")
                settings = json.dumps({"language":lang,"theme":theme,"textSize":size,"motion":"system"})
                context.add_init_script(f"""(()=>{{
                    localStorage.setItem('running-app-v2-introduction-preview-v1',JSON.stringify({{completed:true,language:{json.dumps(lang)}}}));
                    localStorage.setItem('running-app-v2-display-preferences-v1',JSON.stringify({settings}));
                }})()""")
                page = context.new_page()
                entry = report["tests"][label] = {"errors":[]}
                page.on("pageerror", lambda error: entry["errors"].append(str(error)))
                page.goto(base+"#/record-start")
                expect(page.locator(f'script[src$="app.js?v={release}"]')).to_have_count(1)
                expect(page.locator("html")).to_have_attribute("data-app-theme",theme)
                routes = page.locator(".rv-method-cards a.rv-method-card")
                expect(routes).to_have_count(2)
                nav = page.locator(".mobile-nav")
                expect(nav.locator('[aria-current="page"]')).to_have_attribute("href","#/record-start")
                page.evaluate("document.fonts.ready")
                expect(nav).not_to_have_attribute("data-slide-label-settling","")
                page.screenshot(path=args.out/f"{label}.png")
                entry["nav"] = nav_contrast(page)
                entry["cards"] = routes.evaluate_all("""nodes=>nodes.map(e=>{
                   const box=e.getBoundingClientRect(),s=getComputedStyle(e);
                   return {title:e.querySelector('strong').textContent,background:s.backgroundImage,
                       width:box.width,height:box.height,scroll:e.scrollWidth,client:e.clientWidth};
                })""")
                assert not entry["errors"], entry
                assert all(card["height"]>=44 and card["scroll"]<=card["client"]+1 for card in entry["cards"])
                if not args.baseline:
                    assert all(box["contrast"]>=4.5 and box["blend"]=="normal" for box in entry["nav"]),entry["nav"]
                    assert "repeating-radial-gradient" in entry["cards"][0]["background"],entry["cards"]
                    assert "repeating-linear-gradient" in entry["cards"][1]["background"],entry["cards"]
                if width==390:
                    page.locator(".rv-method-gps").tap()
                    expect(page.locator("[data-gps-live-page]")).to_have_attribute("data-phase","ready")
                    page.go_back()
                    expect(page.locator(".rv-method-manual")).to_be_visible()
                    page.locator(".rv-method-manual").tap()
                    expect(page.locator('[data-draft="distance"]')).to_be_visible()
                    page.go_back()
                    expect(page.locator(".rv-method-gps")).to_be_visible()
                    entry["routes"]=True
                context.close()
            browser.close()
        report["passed"]=True
    finally:
        (args.out/"report.json").write_text(json.dumps(report,ensure_ascii=False,indent=2))
        if server:
            server.shutdown()
            thread.join()
