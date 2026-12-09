"""Exercise the published release in a dedicated profile with synthetic records."""
import argparse
import json
import os
import re
from pathlib import Path
from urllib.parse import urlsplit
from time import perf_counter

from playwright.sync_api import expect, sync_playwright

from live_network import NetworkCut

parser = argparse.ArgumentParser()
parser.add_argument("--engine", choices=["chromium", "webkit"], required=True)
parser.add_argument("--release", required=True)
parser.add_argument("--out", type=Path, required=True)
parser.add_argument("--local-port", type=int)
args = parser.parse_args()
args.out.mkdir(parents=True, exist_ok=True)
origin = "https://peanutsdx53-lgtm.github.io"
base = origin + "/run-app/" if args.local_port is None else f"http://127.0.0.1:{args.local_port}/"
report = {"base": base, "engine": args.engine, "release": args.release, "cases": {}, "errors": []}

with sync_playwright() as playwright:
    binary = os.getenv("RUNLOAD_" + args.engine.upper())
    launch = {"executable_path": binary} if binary else {}
    transport = NetworkCut() if args.engine == "webkit" and args.local_port is None else None
    if transport:
        launch["proxy"] = transport.browser_proxy
    browser = getattr(playwright, args.engine).launch(**launch)
    try:
        for language, theme in [("ja", "light"), ("en", "dark")]:
            case = report["cases"][language] = {"steps": [], "times": []}
            context = browser.new_context(
                viewport={"width": 390, "height": 844},
                has_touch=True,
                color_scheme=theme,
                locale=language,
                service_workers="allow",
            )
            context.route(re.compile(r"^https?://(?!" + re.escape(urlsplit(base).netloc) + r"/)"), lambda route: route.abort())
            page = context.new_page()
            page.on("pageerror", lambda error: report["errors"].append(str(error)))
            page.set_default_timeout(15000)

            def shot(name):
                page.screenshot(path=args.out / f"{language}-{name}.png", animations="disabled")

            def nav(route, ready):
                link = page.locator(f'.mobile-nav [href="#/{route}"]')
                if link.count() and link.is_visible():
                    link.click()
                else:
                    page.goto(base + "#/" + route, wait_until="load")
                expect(page.locator(ready).first).to_be_visible()

            def timed(label, activate, ready):
                start = perf_counter()
                activate()
                expect(page.locator(ready).first).to_be_visible()
                case["times"].append({"action": label, "visible_ms": round(1000 * (perf_counter() - start), 1)})

            page.goto(base, wait_until="load")
            expect(page.locator(f'script[src$="app.js?v={args.release}"]')).to_have_count(1)
            expect(page.locator(".onboard-dialog")).to_be_visible()
            page.locator(f'[data-onboard-language="{language}"]').click()
            page.locator("[data-onboard-next]").click()
            page.locator("[data-onboard-terms]").check()
            page.locator("[data-onboard-privacy]").check()
            for _ in range(3):
                page.locator("[data-onboard-next]").click()
            page.locator("[data-onboard-skip-profile]").click()
            page.wait_for_function('navigator.serviceWorker.controller?.state === "activated"', timeout=60000)
            nav("settings", 'main h1')
            choice = page.locator(f'[data-settings-theme="{theme}"]')
            if not choice.is_visible():
                choice.locator('xpath=ancestor::details').locator('summary').click()
            choice.click()
            expect(page.locator("html")).to_have_attribute("data-app-theme", theme)
            nav("home", ".hx-start-primary")
            rail = page.locator('.mobile-nav')
            home_link = rail.locator('[href="#/home"]')
            history_link = rail.locator('[href="#/history"]')
            settings_link = rail.locator('[href="#/settings"]')
            for name, target in [('near', rail.locator('[href="#/record-start"]')), ('far', settings_link)]:
                for _ in range(5):
                    page.wait_for_function('!document.querySelector(".mobile-nav")?.hasAttribute("data-slide-label-settling")')
                    target.evaluate('''link=>{
                        const rail=link.parentElement, previous=document.querySelector('main');
                        link.addEventListener('click',()=>{
                            const start=performance.now(), values=[];
                            const initial=new DOMMatrixReadOnly(getComputedStyle(rail,'::before').transform).m41;
                            const sample=()=>{
                                const ms=performance.now()-start;
                                const destination=parseFloat(rail.style.getPropertyValue('--slide-x'));
                                const position=new DOMMatrixReadOnly(getComputedStyle(rail,'::before').transform).m41;
                                values.push({ms,selected:link.getAttribute('aria-current')==='page',
                                    body:document.querySelector('main')!==previous,
                                    moving:Math.abs(position-initial)>2&&Math.abs(position-destination)>2,
                                    settled:Math.abs(position-destination)<1});
                                if(ms<450)requestAnimationFrame(sample);else window.__liveMotion=values;
                            };
                            window.__liveMotion=null;
                            requestAnimationFrame(sample);
                        },{capture:true,once:true});
                    }''')
                    target.tap()
                    page.wait_for_function('Array.isArray(window.__liveMotion)')
                    frames = page.evaluate('window.__liveMotion')
                    assert frames[-1]['selected'] and frames[-1]['body'] and frames[-1]['settled']
                    case.setdefault('motion',{}).setdefault(name,[]).append(frames)
                    home_link.tap()
                    expect(page.locator('.hx-start-primary')).to_be_visible()
            start, end = home_link.bounding_box(), history_link.bounding_box()
            x, y = start['x']+start['width']/2, start['y']+start['height']/2
            page.mouse.move(x,y)
            page.mouse.down()
            page.mouse.move(end['x']+end['width']/2,y,steps=10)
            page.mouse.up()
            expect(history_link).to_have_attribute('aria-current','page')
            page.mouse.move(end['x']+end['width']/2,y)
            page.mouse.down()
            page.mouse.move(end['x']+end['width']/2,y-60,steps=8)
            page.mouse.up()
            expect(history_link).to_have_attribute('aria-current','page')
            home_link.tap()
            expect(page.locator('.hx-start-primary')).to_be_visible()
            for _ in range(5):
                history_link.click(force=True)
                home_link.click(force=True)
                expect(home_link).to_have_attribute('aria-current','page')
                expect(page.locator('.hx-start-primary')).to_be_visible()
            case['steps'].append('near/far repeated taps, horizontal drag, vertical cancellation and rapid route reversal')
            records = []
            for sequence, minutes in enumerate(["32", "34", "33", "30", "36"], 1):
                entry = page.locator(".hx-start-primary")
                timed("home-to-manual", entry.click, '[data-draft="distance"]')
                if sequence==1:
                    expect(rail).not_to_have_attribute("data-slide-gesture-allowed","")
                page.locator('[data-draft="date"]').fill(f"2026-12-0{sequence}")
                page.locator('[data-draft="distance"]').fill("6")
                page.locator('[data-draft="minutes"]').fill(minutes)
                page.locator('[data-manual-gait="RUNNING"]').click()
                if sequence == 1:
                    page.goto(base + "#/record-course")
                    page.locator('[data-draft="courseName"]').fill("Work V2 synthetic loop")
                    page.locator('[data-rv-grade="FLAT"]').click()
                    page.locator('[data-rv-surface-mode="SINGLE"]').click()
                    page.locator('[data-rv-surface="track"]').click()
                    page.goto(base + "#/record-rof")
                    page.locator('[data-rof-v4-phase="before"]').click()
                    page.locator("[data-rof-v4-range]").press("Home")
                    page.locator("[data-rof-v4-range]").press("ArrowRight")
                    page.goto(base + "#/record-environment")
                    page.locator('[data-draft="temperatureC"]').fill("12")
                    page.locator('[data-e4-weather="SUN"]').click()
                    page.locator("[data-e4-commit]").click()
                    page.goto(base + "#/record")
                    expect(page.locator('[data-draft="distance"]')).to_have_value("6")
                page.locator("[data-open-record-review]").click()
                timed("save-to-result", page.locator("[data-manual-run-save]").click, ".rv4-distance strong")
                assert re.search(r"#/result\?record=run-v1-", page.url), page.url
                records.append(page.url.split("record=")[1])
                if sequence < 5:
                    nav("home", ".hx-start-primary")
            assert len(set(records)) == 5
            case["steps"].append("home, manual entry, course, fatigue and environment, save review, five distinct records")
            tabs = page.locator(".rv4-mobile-tabs button")
            expect(tabs).to_have_count(3)
            for i in [0, 1, 2]:
                tabs.nth(i).click()
                expect(tabs.nth(i)).to_have_attribute("aria-pressed", "true")
            chooser = page.locator("[data-compare-select]")
            expect(chooser).to_be_visible()
            assert chooser.locator("option").count() >= 4
            chooser.select_option(index=1)
            shot("comparison")
            page.locator(".rv4-export-menu summary").click()
            expect(page.locator("[data-export-date]")).not_to_be_checked()
            expect(page.locator("[data-export-rof]")).not_to_be_checked()
            with page.expect_download() as card_event:
                page.locator("[data-download]").click()
            assert card_event.value.suggested_filename.endswith(".png")
            card_event.value.delete()
            page.locator(".rv4-export-menu summary").click()
            page.locator("[data-result-reflection-entry] a").click()
            page.locator('[data-ra-tab="notes"]').click()
            expect(page.locator("[data-run-file-memos]")).to_be_visible()
            shot("run-file")
            page.locator(".ra-file-back").click()
            expect(page.locator(".rv4-distance strong")).to_be_visible()
            case["steps"].append("three result tabs, comparison and Run File back")
            nav("history", ".hx-scope")
            page.locator('[data-history-scope="all"]').click()
            selector = f'[data-select-id="{records[-1]}"]'
            page.locator(selector).click()
            expect(page.locator(".selected-footer button")).to_have_count(2)
            history_url = page.url
            page.locator(".selected-footer [data-open-record]").click()
            expect(page.locator(".rv4-distance strong")).to_be_visible()
            assert records[-1] in page.url
            page.go_back(wait_until="commit")
            expect(page.locator(".hx-scope")).to_be_visible()
            assert page.url == history_url
            nav("exploration-tree", "[data-xv2-select-run]")
            page.locator("[data-xv2-select-run]").click()
            page.locator("[data-xv2-run-index]").first.click()
            page.locator('[data-xv2-topic="running-effort"]').click()
            expect(page.locator('[data-v2-article="running-effort"]')).to_be_visible()
            page.locator("[data-v2-open-runfile]").click()
            page.locator("[data-rfv2-text]").fill("V2 synthetic publication note. No personal data.")
            page.locator("[data-rfv2-review]").click()
            page.locator("[data-rfv2-save]").click()
            expect(page.locator("[data-xv2-saved] details")).to_be_visible()
            case["steps"].append("history exact-record return, read an exploration article and save a linked note")
            nav("consultation", ".cp-mode-button")
            shot("consultation")
            nav("settings", "main h1")
            backup = page.locator("[data-dm-export]")
            if not backup.is_visible():
                backup.locator('xpath=ancestor::details[1]/summary[1]').click()
            expect(page.locator("[data-dm-include-gps]")).not_to_be_checked()
            with page.expect_download() as backup_event:
                backup.click()
            assert backup_event.value.suggested_filename.endswith(".json")
            backup_event.value.delete()
            cache_keys = page.evaluate("caches.keys()")
            assert len([key for key in cache_keys if key.startswith("running-app-ui-shell-")]) == 1
            assert any(args.release in key for key in cache_keys)
            if transport:
                case["closed_live_tunnels"] = transport.disconnect()
            else:
                context.set_offline(True)
            # Check that an uncached request actually fails, distinct from the shell reload.
            control = context.new_page()
            try:
                control.goto(base + "#/home", wait_until="load")
                expect(control.locator(".hx-start-primary")).to_be_visible()
                unavailable = control.evaluate("""async()=>{try {
                    await fetch(new URL('./work-offline-negative-'+crypto.randomUUID(),location.href),{cache:'no-store'});
                    return false;
                }catch(e){return true}}""")
                assert unavailable
            finally:
                control.close()
            page.reload(wait_until="load")
            expect(page.locator(f'script[src$="app.js?v={args.release}"]')).to_have_count(1)
            nav("history", ".hx-scope")
            page.locator('[data-history-scope="all"]').click()
            expect(page.locator(selector)).to_be_visible()
            case["steps"].append("consultation, image and backup export with private fields initially off, settings, exact cache and offline restart")
            context.close()
            if transport:
                transport.connect_enabled = True
        assert not report["errors"], report["errors"]
        report["passed"] = True
    except Exception as failure:
        report["failure"] = str(failure)
        raise
    finally:
        (args.out / "live.json").write_text(json.dumps(report, ensure_ascii=False, indent=2))
        browser.close()
        if transport:
            transport.close()
