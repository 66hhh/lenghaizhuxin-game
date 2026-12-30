"""Run against a local static server: python tests/play.py [http://localhost:8106/]."""

import shutil
import sys
from urllib.parse import urlparse

from playwright.sync_api import expect, sync_playwright


def exercise(browser, url, players, locale, width):
    mobile = width == 390
    context = browser.new_context(
        locale=locale, viewport={"width": width, "height": 844 if mobile else 768},
        is_mobile=mobile, has_touch=mobile, reduced_motion="reduce",
    )
    page = context.new_page()
    page.set_default_timeout(3500)
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.on("console", lambda msg: errors.append(msg.text) if msg.type == "error" else None)
    find = page.locator
    lang = "zh-CN" if locale.startswith("zh") else "en"
    other = "en" if lang == "zh-CN" else "zh-CN"

    def check(phase, expected_lang=lang):
        expect(find("body")).to_have_attribute("data-phase", phase)
        expect(find("html")).to_have_attribute("lang", expected_lang)
        overflow = page.evaluate("""() => {
            const root = document.documentElement;
            return root.scrollWidth - root.clientWidth;
        }""")
        assert overflow <= 1, (locale, width, phase, "horizontal overflow", overflow)
        assert not errors, errors

    def market():
        return find("[data-support]").evaluate_all("els => els.map(e => e.dataset.support)")

    page.goto(url)
    check("setup")
    find("#learn").click()
    find("#close").click()
    find(f'[data-count="{players}"]').click()
    # Exercise the original shuffled campaign explicitly. The browser suite
    # also completes the five-year fixed campaign in both languages.
    find("#scenario").click()
    find('[data-mode="classic"]').click()
    find("#startButton").click()
    check("event")
    choices = find("[data-event-choice]")
    opening = choices.all_inner_texts()
    assert opening
    built = 0
    for year in range(1, 6):
        check("event")
        choices.first.click()
        check("oil")
        find("#acceptOil" if year == 1 else "#declineOil").click()
        check("actions")
        if year == 1:
            initial = market()
            assert len(initial) == 3
            first = initial[0]
            find(f'[data-support="{first}"]').click()
            find("#lang").select_option(other.split("-")[0])
            check("actions", other)
            page.reload()
            check("setup", other)
            find("#resume").click()
            check("actions", other)
            assert market() == initial
            assert not find(f'[data-support="{first}"]:enabled').count(), "Lost backing on reload"
            find("#lang").select_option("auto")
            check("actions")

        for _ in range(players):
            check("actions")
            for _ in range(2):
                back = find("[data-support]:enabled:visible")
                if not back.count():
                    break
                back.first.click()
            build = find("[data-build]:enabled:visible")
            for _ in range(3):
                if not build.count():
                    break
                build.first.click()
                if find("#confirm").is_visible():
                    find("#confirm").click()
                built += 1
            find("#nextPlayerButton").click()
            if find("#confirm").is_visible():
                find("#confirm").click()
        check("audit")
        find("#auditButton").click()
        if find("body").get_attribute("data-phase") == "result":
            break
    check("result")
    assert built > 0, "No projects built"
    find("#replay").click()
    check("event")
    assert choices.all_inner_texts() == opening, "Opening event changed on replay"
    choices.first.click()
    find("#acceptOil").click()
    check("actions")
    assert market() == initial, "Opening market changed on replay"
    context.close()
    print(f"PASS {locale}, {width}px, {players} players, {year} years, {built} builds")


if __name__ == "__main__":
    base = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8106/"
    if urlparse(base).hostname not in {"127.0.0.1", "localhost", "::1"}:
        raise SystemExit("Use a local test server.")
    with sync_playwright() as pw:
        chrome = pw.chromium.launch(executable_path=shutil.which("chromium"))
        exercise(chrome, base, 3, "en-US", 1366)
        exercise(chrome, base, 4, "zh-CN", 390)
        chrome.close()
