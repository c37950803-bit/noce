import { Game } from './game.js';
import { ROT } from './rot.js';
/* Triche, enquête à trois fins, tactile et graine de hasard */
(function() {
	/* sauvegarde : la graine et la liste des actions, rejouées à la reprise */
	var SAVE = "noce-royale:v2", asked = Number(new URLSearchParams(location.search).get("graine")), saved = null;
	try { saved = JSON.parse(localStorage.getItem(SAVE)); } catch (e) {}
	if (saved && (!Array.isArray(saved.log) || (asked && asked != saved.seed))) { saved = null; }
	var seed = saved ? saved.seed : asked || (Date.now() % 1000000) + 1;
	ROT.RNG.setSeed(seed);
	var log = saved ? saved.log : [], queue = log.slice(), replaying = false, waiting = false;
	function store() {
		try {
			if (Game.ended) { localStorage.removeItem(SAVE); }
			else { localStorage.setItem(SAVE, JSON.stringify({seed: seed, log: log})); }
		} catch (e) {}
	}
	function record(entry) { if (!replaying && !queue.length) { log.push(entry); store(); } }

	var P = Game.Player.prototype, clues = {}, cheat = { god: false, map: false, used: false };
	function say(text) { Game.status.show(text); }

	/* --- enquête --- */
	var chat = Game.Being.prototype.chat;
	function clue(id, text) {
		if (!clues[id]) { clues[id] = true; text += "<br/><strong>Indice noté (" + Object.keys(clues).length + "/5).</strong>"; }
		say(text);
	}
	Game.Being.prototype.chat = function(who) {
		var type = this.getType();
		if (Game.storyFlags.gardenerDead && type == "jester") {
			this._chattedWith = true;
			clue("barque", "Le bouffon baisse la voix : « Une barque attend au port depuis hier. On prépare sa fuite avant ses noces, pas après un deuil ! »");
		} else if (Game.storyFlags.gardenerDead && type == "priest") {
			this._chattedWith = true;
			clue("secret", "Frère Anselme blêmit : « Son père était ruiné. Ce mariage, elle l’a subi ; elle en avait juré un autre, devant moi. »");
		} else {
			chat.call(this, who);
			if (type == "gardener") { clue("or", "Une bourse aux armes de la mariée dépasse de sa ceinture."); }
		}
		return this;
	};

	var victory = P._victory, handle = P._handleKey, endGame = P._endGame;
	P._victory = function(bride) {
		victory.call(this, bride);
		this._ended = false;
		this._choosing = true;
		var n = Object.keys(clues).length;
		Game.status.clear();
		say("La mariée trébuche au bord de la jetée. Vous tenez " + n + " indice(s) sur 5.<br/><br/>1. La laisser tomber.<br/>");
		if (clues.secret) { say("2. La retenir et la laisser fuir : vous garderez son secret.<br/>"); }
		if (n >= 3) { say("3. La retenir et la conduire devant ses juges.<br/>"); }
	};
	var endings = [
		"La chute. L’eau se referme sur elle, et sur la vérité. On chantera longtemps la pauvre veuve.",
		"La clémence. La barque s’éloigne à l’aube. Au château, on accuse toujours le jardinier. Vous seul savez, et cela pèse plus qu’un présent de noces.",
		"La justice. Vos preuves parlent pour vous. La reine avoue ; le royaume découvre une dette, un serment et un crime."
	];
	var epilogue = "";
	var trial = [
		["<strong>Le procès.</strong> La reine vous toise : « Pourquoi une mariée tuerait-elle son époux ? »",
		 ["Elle détestait les fleurs.", "La ruine de son père et un serment déjà donné.", "Le bouffon l’a rêvé."], 1],
		["« Et qui a tenu la lame ? »",
		 ["Le jardinier, contre son or.", "Frère Anselme.", "Un gobelin du donjon."], 0]
	];
	var step = -1;
	function ask() {
		Game.status.clear();
		say(trial[step][0] + "<br/><br/>" + trial[step][1].map(function(a, i) { return (i+1) + ". " + a; }).join("<br/>"));
	}
	function finish(player, text) {
		player._choosing = false;
		player._ended = true;
		epilogue = text;
		player._endGame();
		return true;
	}
	function onKey(code) {
		if (!this._choosing) { return handle.call(this, code); }
		var choice = (code >= 97 ? code - 97 : code - 49);
		if (step >= 0) {
			if ([0,1,2].indexOf(choice) == -1) { return false; }
			if (choice != trial[step][2]) { return finish(this, "Le procès tourne court. Votre récit ne tient pas, la mariée repart libre et l’on vous prie de reprendre la mer."); }
			if (++step < trial.length) { ask(); return true; }
			return finish(this, endings[2]);
		}
		var allowed = [true, clues.secret, Object.keys(clues).length >= 3][choice];
		if (!allowed) { return false; }
		if (choice == 2) { step = 0; ask(); return true; }
		return finish(this, endings[choice]);
	}
	P._handleKey = function(code) {
		var done = onKey.call(this, code);
		if (done) { record(code); }
		return done;
	};
	P._endGame = function() {
		endGame.call(this);
		Game.story.newChapter(epilogue);
		Game.story.addChapter("(Appuyez sur R pour rejouer.)");
		if (cheat.used) { say("<br/>Partie jouée avec triche."); }
	};

	/* --- bibliothèque et crypte, ouvertes après le donjon --- */
	Object.assign(Game.FR, {
		"burnt letters":["lettres brûlées","p"], "register":["registre","m"],
		"library":["escalier de la bibliothèque","m"], "crypt":["escalier de la crypte","m"]
	});
	function room(castle, evidence, name, text) {
		var level = new Game.Level().setSize(11, 7);
		for (var x=0;x<11;x++) for (var y=0;y<7;y++) {
			level.setCell(Game.Cells.create(x%10 && y%6 ? "floor" : "stonewall"), x, y);
		}
		level.setCell(Game.Cells.create("staircase-up", {id:"start"}), 1, 3);
		level.cells["2,3"].setId("entry");
		level._portals.start = {level: castle, cell: name + "-back", direction: "fade"};
		var item = Game.Items.create("corpse", {char:"?", color:[220,220,120], name: evidence});
		item.clue = [name, text];
		level.setItem(item, 8, 3);
		level._welcomeBeing = function(being) {
			Game.Level.prototype._welcomeBeing.call(this, being);
			if (being == Game.player) { being.setLight([140,130,100]); }
		};
		return level;
	}
	function open(castle, name, evidence, text) {
		var t = castle.getCellById("throne").getPosition();
		for (var r=1;r<8;r++) for (var dx=-r;dx<=r;dx++) for (var dy=-r;dy<=r;dy++) {
			var x = t[0]+dx, y = t[1]+dy, k = x+","+y, c = castle.cells[k];
			var back = castle.cells[(x+1)+","+y];
			if (c && c.getType() == "floor" && !c.getId() && !castle.beings[k] && !castle.items[k]
				&& back && back.getType() == "floor" && !back.getId()) {
				back.setId(name + "-back");
				castle.setCell(Game.Cells.create("staircase-down", {id:name, name:name}), x, y);
				castle._portals[name] = {level: room(castle, evidence, name, text), cell: "entry", direction: "fade"};
				return;
			}
		}
	}
	var switchLevel = Game.switchLevel, opened = false;
	Game.switchLevel = function(level) {
		if (!opened && Game.storyFlags.gardenerDead && level instanceof Game.Level.Castle) {
			opened = true;
			open(level, "library", "burnt letters", "Dans les lettres à demi brûlées, la mariée promet de l’or « quand je serai veuve ».");
			open(level, "crypt", "register", "Le registre de la crypte garde un premier serment : la mariée s’était déjà promise à un autre.");
			Game.story.addChapter("Deux escaliers s’ouvrent près du trône : la bibliothèque et la crypte. Des preuves y dorment peut-être.");
		}
		return switchLevel.apply(this, arguments);
	};
	var pick = P._pickItem;
	P._pickItem = function(x, y) {
		var item = this._level.items[x+","+y];
		if (!item.clue) { return pick.call(this, x, y); }
		this._level.removeItem(item);
		clue(item.clue[0], item.clue[1]);
	};

	/* --- triche --- */
	var adjust = P.adjustHP, visible = P.updateVisibility;
	P.adjustHP = function(diff) {
		if (cheat.god && diff < 0) { return this; }
		return adjust.call(this, diff);
	};
	P.updateVisibility = function() {
		if (!cheat.map) { return visible.call(this); }
		var all = {};
		for (var key in this._level.cells) { all[key] = 1; }
		this._level.setVisibility(all);
	};
	var cheats = {
		"Invincibilité": function() { cheat.god = !cheat.god; return cheat.god; },
		"Voir la carte": function() { cheat.map = !cheat.map; Game.player.updateVisibility(); return cheat.map; },
		"Soin complet": function() { adjust.call(Game.player, Game.player.getMaxHP()); return true; }
	};

	/* --- rejeu de la sauvegarde --- */
	var act = P.act, event = P.handleEvent;
	function next() {
		if (!queue.length || !waiting || Game.ended) { return; }
		var entry = queue.shift();
		replaying = true;
		if (typeof entry == "string") { cheat.used = true; cheats[entry](); }
		else { waiting = false; event.call(Game.player, {keyCode: entry}); if (!Game.ended && !queue.length) { say("<br/>Partie reprise."); } }
		replaying = false;
		if (typeof entry == "string" || waiting) { setTimeout(next, 0); }
	}
	P.act = function() {
		act.call(this);
		waiting = true;
		if (queue.length) { setTimeout(next, 0); }
	};
	P.handleEvent = function(e) {
		if (queue.length) { return; } /* pas de saisie pendant le rejeu */
		event.call(this, e);
		if (Game.ended) { store(); }
	};

	/* les flèches déplacent le héros sans faire défiler la page */
	window.addEventListener("keydown", function(e) {
		if (e.key && e.key.indexOf("Arrow") == 0) { e.preventDefault(); }
	});

	/* --- interface --- */
	window.addEventListener("DOMContentLoaded", function() {
		var bar = document.createElement("div");
		bar.id = "menu";
		function button(label, action, parent) {
			var b = document.createElement("button");
			b.textContent = label;
			b.onclick = function() { action(b); b.blur(); };
			parent.appendChild(b);
		}
		var panel = document.createElement("div");
		panel.hidden = true;
		Object.keys(cheats).forEach(function(name) {
			button(name, function(b) {
				if (!Game.player || !Game.level || Game.ended || queue.length) { return; }
				cheat.used = true;
				var on = cheats[name]();
				record(name);
				if (name != "Soin complet") { b.textContent = name + (on ? " ✓" : ""); }
			}, panel);
		});
		button("Nouvelle partie", function() {
			try { localStorage.removeItem(SAVE); } catch (e) {}
			location.reload();
		}, panel);
		bar.appendChild(panel);
		button("Menu et triche", function() { panel.hidden = !panel.hidden; }, bar);
		function press(code) {
			return function() { window.dispatchEvent(new KeyboardEvent("keydown", {keyCode: code, code: code == 82 ? "KeyR" : ""})); };
		}
		if (matchMedia("(pointer: coarse)").matches || /tactile/.test(location.search)) {
			var pad = document.createElement("div");
			pad.id = "pad";
			[["↖",89],["↑",38],["↗",85],["←",37],["↓",40],["→",39],["↙",66],["·",190],["↘",78],["1",49],["2",50],["3",51],["R",82]].forEach(function(k, i) {
				button(k[0], press(k[1]), pad);
							});
			bar.appendChild(pad);
		}
		document.body.appendChild(bar);
	});
})();
