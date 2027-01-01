"""Parcours complet du jeu, de l'intro à la victoire (file://). Les combats sont résolus d'office."""
from pathlib import Path
from playwright.sync_api import sync_playwright

URL = (Path(__file__).resolve().parent.parent / "index.html").as_uri()
JS = """
window.T = {
  keys: {'0,-1':'k','1,-1':'u','1,0':'l','1,1':'n','0,1':'j','-1,1':'b','-1,0':'h','-1,-1':'y'},
  /* place le joueur à côté de la cible et renvoie la touche qui y mène */
  near(x, y) {
    const L = Game.level;
    for (const d in this.keys) {
      const [dx, dy] = d.split(',').map(Number), px = x-dx, py = y-dy, k = px+','+py;
      const c = L.cells[k];
      if (c && !c.blocksMovement() && !L.beings[k] && !L.items[k] && !(c.getId() in L._portals)) {
        L.setBeing(Game.player, px, py); return this.keys[d];
      }
    }
    throw new Error('pas de case libre près de ' + x + ',' + y);
  },
  being(type) { return Object.values(Game.level.beings).find(b => b.getType() == type); },
  cell(id) { return Game.level.getCellById(id).getPosition(); }
};
"""

def run():
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page(viewport={"width": 1280, "height": 800})
        page.add_init_script("Error.stackTraceLimit = Infinity")
        errors = []
        page.on("pageerror", lambda e: errors.append((e.stack or str(e))))
        page.route("http*://**", lambda r: r.abort())
        page.goto(URL)
        page.keyboard.press("ArrowRight")
        page.wait_for_timeout(1000)
        page.evaluate(JS)
        page.evaluate("Game.player.adjustHP = function(){}")  # invincible pour le test

        page.click("text=Menu et triche")
        page.click("text=Voir la carte")
        page.click("text=Voir la carte")

        def walk(expr, wait=900):
            key = page.evaluate(f"(() => {{ const [x,y] = {expr}; return T.near(x,y); }})()")
            page.keyboard.press(key)
            page.wait_for_timeout(wait)

        def talk(kind):
            walk(f"T.being('{kind}').getPosition()")

        def go(cell):
            # un monstre errant peut occuper l'escalier : on l'écarte et on réessaie
            before = page.evaluate("(window.avant = Game.level, 0)")
            for _ in range(4):
                page.evaluate(f"(() => {{ const [x,y] = T.cell('{cell}'); const b = Game.level.beings[x+','+y]; if (b && b.isHostile()) b.die(); }})()")
                walk(f"T.cell('{cell}')", 1800)
                if cell not in ("exit", "previous", "chapel", "castle", "forest", "dungeon", "library", "crypt", "start") or page.evaluate("Game.level !== window.avant"):
                    return

        def level():
            return page.evaluate("Game.level.constructor === Game.Level.Forest ? 'foret' : Game.level.constructor === Game.Level.Castle ? 'chateau' : Game.level.constructor === Game.Level.Chapel ? 'chapelle' : 'donjon'")

        def check(expected):
            assert level() == expected, (expected, level(), errors)
            print("ok", expected)

        check("foret")
        go("exit"); check("chateau")
        talk("guard")
        talk("jester")
        go("throne")
        go("armory")
        go("kitchen")
        page.evaluate("Object.values(Game.level.beings).filter(b => b.getType()=='rat').forEach(r => r.adjustHP(-999))")
        page.keyboard.press(".")
        go("chapel"); check("chapelle")
        talk("priest")
        go("castle"); check("chateau")
        walk("Object.values(Game.level.items).find(i => i.getType()=='flower').getPosition()")
        go("chapel"); check("chapelle")
        talk("priest")
        assert page.evaluate("Game.storyFlags.groomDead")
        go("dungeon"); check("donjon")
        for _ in range(2):
            go("exit"); check("donjon")
        talk("gardener")
        page.evaluate("T.being('gardener').adjustHP(-999)")
        page.keyboard.press(".")
        page.wait_for_timeout(500)
        assert page.evaluate("Game.storyFlags.gardenerDead")
        for _ in range(3):
            go("previous")
        check("chapelle")
        talk("priest")
        go("castle"); check("chateau")
        talk("jester")
        for room in ("library", "crypt"):
            go(room)
            walk("Object.values(Game.level.items)[0].getPosition()")
            go("start"); check("chateau")
        go("forest"); check("foret")
        talk("bride")
        page.keyboard.press("3")
        page.keyboard.press("2")
        page.keyboard.press("1")
        page.wait_for_timeout(800)
        assert page.evaluate("document.body.innerText.includes('La justice.')")
        assert page.evaluate("Game.ended"), "victoire non atteinte"
        print("ok victoire")
        print("noms non traduits :", page.evaluate("Object.keys(Game.FR.missing)"))
        page.screenshot(path="/tmp/fin.png")
        page.keyboard.press("r")
        page.wait_for_timeout(800)
        assert page.query_selector("#intro"), "redémarrage en échec"
        print("ok redémarrage ; erreurs :", errors)
        assert not errors
        browser.close()

if __name__ == "__main__":
    run()
