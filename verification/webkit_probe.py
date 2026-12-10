"""Compare exact RunLoad trees and a native fixture with identical WebKit actions."""
import argparse
import json
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from time import monotonic

from playwright.sync_api import expect, sync_playwright

PROFILE = """profile => {
  if (sessionStorage.getItem('journey-profile')) return;
  sessionStorage.setItem('journey-profile', '1');
  localStorage.setItem('running-app-v2-introduction-preview-v1',
    JSON.stringify({completed: true, language: profile.language}));
  localStorage.setItem('running-app-v2-display-preferences-v1', JSON.stringify(profile));
}"""
METER = """() => {
  const meter = window.probeMeter = {frames: 0, ticks: 0, last: null, longestGap: 0};
  const frame = time => {
    if (meter.last !== null) meter.longestGap = Math.max(meter.longestGap, time - meter.last);
    meter.last = time;
    meter.frames++;
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
  setInterval(() => meter.ticks++, 50);
}"""
SNAPSHOT = """selector => {
  const element = document.querySelector(selector);
  const rect = element?.getBoundingClientRect();
  const hit = rect && document.elementFromPoint(rect.x + rect.width/2, rect.y + rect.height/2);
  return {meter: {...window.probeMeter}, visibility: document.visibilityState,
    rect: rect?.toJSON(), hit: hit?.tagName, targetHit: Boolean(hit && element.contains(hit)),
    enabled: element ? !element.matches(':disabled,[aria-disabled=true]') : null,
    animations: document.getAnimations().map(animation => animation.playState),
    viewport: [innerWidth, innerHeight], scroll: [scrollX, scrollY]};
}"""
FIXTURE = """<!doctype html><meta charset=utf-8>
<meta name=viewport content="width=device-width, initial-scale=1">
<main style="max-width:640px; margin:22px auto">
<div style="height:350px"></div>
<details data-experiment><summary>Native disclosure</summary>
<section data-lc-activity style="margin-top:850px">
<button data-lc-reset type=button>Reset</button>
<output class=lc-reset-message></output>
</section></details></main>
<script>document.querySelector('button').onclick=()=>document.querySelector('output').value='Reset';</script>
"""


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass


def interaction(page, entry, label, selector, assertion):
    result = entry[label] = {"before": page.evaluate(SNAPSHOT, selector)}
    started = monotonic()
    try:
        page.locator(selector).click()
        assertion()
        result["passed"] = True
    except Exception as error:
        result.update(passed=False, error=str(error))
    finally:
        result["seconds"] = round(monotonic() - started, 3)
        result["after"] = page.evaluate(SNAPSHOT, selector)
    return result["passed"]


def compare(browser, address, kind, language, context_mode):
    theme, width, size, motion = (
        ("light", 390, "standard", "system") if language == "ja" else ("dark", 320, "large", "reduce")
    )
    resized = context_mode == "resized-mobile"
    entry = {"tree": kind, "language": language, "context": context_mode}
    context = browser.new_context(
        viewport={"width": width if resized else 1280, "height": 844 if resized else 900},
        is_mobile=resized, has_touch=resized, color_scheme=theme,
    )
    page = context.new_page()
    page.set_default_timeout(4500)
    entry["page_errors"] = []
    page.on("pageerror", lambda error: entry["page_errors"].append(str(error)))
    profile = dict(language=language, theme=theme, textSize=size, motion=motion)
    page.add_init_script(f"({PROFILE})({json.dumps(profile)})")
    page.add_init_script(f"({METER})()")
    try:
        fixture = kind == "fixture"
        base = f"{address}/{kind}/"
        page.goto(f"{address}/fixture.html" if fixture else base)
        if not fixture:
            expect(page.locator("html")).to_have_attribute("data-app-theme", theme)
        if resized:
            page.set_viewport_size({"width": 1280, "height": 900})
        if not fixture:
            page.goto(base + "#/learning?lesson=perceived-intensity&context=1")
            expect(page.locator('[data-context-help="perceived-intensity"]')).to_be_visible()
        experiment = page.locator("[data-experiment]")
        expect(experiment).not_to_have_attribute("open", "")
        opened = interaction(page, entry, "disclosure", "[data-experiment] > summary",
                             lambda: expect(experiment).to_have_attribute("open", ""))
        if opened:
            expect(page.locator("[data-lc-activity]")).to_be_visible()
            interaction(page, entry, "reset", "[data-lc-reset]",
                        lambda: expect(page.locator(".lc-reset-message")).not_to_be_empty())
    except Exception as error:
        entry["error"] = str(error)
    finally:
        context.close()
    return entry


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--trees", type=Path, required=True)
    parser.add_argument("--out", type=Path, required=True)
    parser.add_argument("--context", choices=("both", "resized-mobile", "desktop"), default="both")
    parser.add_argument("--headed", action="store_true")
    args = parser.parse_args()
    (args.trees / "fixture.html").write_text(FIXTURE, encoding="utf-8")
    report = {"headed": args.headed, "cases": []}
    with ThreadingHTTPServer(("127.0.0.1", 0), partial(QuietHandler, directory=args.trees)) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        address = f"http://127.0.0.1:{server.server_port}"
        try:
            with sync_playwright() as playwright:
                browser = playwright.webkit.launch(headless=not args.headed)
                report["webkit"] = browser.version
                modes = ("resized-mobile", "desktop") if args.context == "both" else (args.context,)
                for mode in modes:
                    for language, first, second in (("ja", "base", "candidate"), ("en", "candidate", "base")):
                        for kind in ("fixture", first, second):
                            case = compare(browser, address, kind, language, mode)
                            report["cases"].append(case)
                            print(json.dumps(case, ensure_ascii=False), flush=True)
        finally:
            args.out.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")


if __name__ == "__main__":
    main()
