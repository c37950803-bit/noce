"""Joue des actions, recharge la page et vérifie que l'état est retrouvé."""
from pathlib import Path
from playwright.sync_api import sync_playwright

URL = (Path(__file__).resolve().parent.parent / "index.html").as_uri()
ETAT = "[Game.player.getPosition().join(), Game.player.getHP(), Game.player._turns, ROT.RNG.getUniform()]"

with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page()
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.route("http*://**", lambda r: r.abort())
    page.goto(URL)
    page.keyboard.press("a")
    page.wait_for_timeout(1000)
    for key in ["ArrowUp", "ArrowUp", "ArrowRight", "ArrowRight", ".", "ArrowDown", "ArrowRight"] * 6:
        page.keyboard.press(key)
        page.wait_for_timeout(30)
    page.wait_for_timeout(2000)
    avant = page.evaluate("[Game.player.getPosition().join(), Game.player.getHP(), Game.player._turns]")
    etat = page.evaluate("ROT.RNG.getState ? JSON.stringify(ROT.RNG.getState()) : null")
    page.reload()
    page.keyboard.press("a")
    page.wait_for_timeout(4000)
    apres = page.evaluate("[Game.player.getPosition().join(), Game.player.getHP(), Game.player._turns]")
    print("avant", avant, "après", apres, "erreurs", errors)
    assert avant == apres and not errors
    assert etat == page.evaluate("ROT.RNG.getState ? JSON.stringify(ROT.RNG.getState()) : null")
    print("ok sauvegarde")
    browser.close()
