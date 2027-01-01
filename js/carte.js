import { Game } from './game.js';
import { ROT } from './rot.js';
/* Carte (Échap) et tracé du chemin vers l’objectif (Espace) */
(function() {
	var open = false, hint = null;

	function beings(level, type) {
		var result = [];
		for (var key in level.beings) {
			if (level.beings[key].getType() == type) { result.push(level.beings[key]); }
		}
		return result;
	}
	function firstBeing(level, type) { return beings(level, type)[0] || null; }
	function cellPos(level, id) {
		var cell = level.getCellById(id);
		return cell ? cell.getPosition() : null;
	}
	function itemOfType(level, type) {
		for (var key in level.items) {
			if (level.items[key].getType() == type) { return level.items[key]; }
		}
		return null;
	}
	function firstItem(level) {
		for (var key in level.items) { return level.items[key]; }
		return null;
	}
	function cached(name) {
		return (Game.LevelManager && Game.LevelManager._cache) ? Game.LevelManager._cache[name] : null;
	}
	function exitToward(level, name) {
		for (var id in level._portals) {
			var dest = level._portals[id].level, match = false;
			if (typeof dest == "string") { match = (dest == name); }
			else if (dest) { match = (dest === cached(name)); }
			if (!match) { continue; }
			var cell = level.getCellById(id);
			if (cell) { return cell.getPosition(); }
		}
		return null;
	}
	function torchCell(level) {
		for (var key in level.cells) {
			if (level.cells[key].getType() == "torch") { return level.cells[key].getPosition(); }
		}
		return null;
	}
	function local(level, pos) { return pos ? {level: level, pos: pos} : null; }
	function localBeing(being) { return being ? {level: being.getLevel(), being: being} : null; }

	/* objectif courant : un personnage, une case, ou un autre lieu */
	Game.objective = function() {
		var L = Game.level, P = Game.player, SF = Game.storyFlags;
		if (!L || !P) { return null; }

		if (L instanceof Game.Level.Forest) {
			if (SF.gardenerDead) {
				var bride = firstBeing(L, "bride");
				return bride ? localBeing(bride) : local(L, cellPos(L, "exit"));
			}
			if (!L._story.hasTorch) { return local(L, torchCell(L)); }
			return local(L, cellPos(L, "exit"));
		}

		if (L instanceof Game.Level.Castle) {
			if (SF.gardenerDead) { return local(L, cellPos(L, "forest")); }
			if (SF.groomDead) { return local(L, cellPos(L, "chapel")); }
			if (SF.wantsFlower) {
				var flower = itemOfType(L, "flower");
				return flower ? local(L, flower.getPosition()) : local(L, cellPos(L, "chapel"));
			}
			var guards = beings(L, "guard"), talked = false;
			for (var i=0;i<guards.length;i++) {
				if (guards[i].chattedWith()) { talked = true; }
			}
			if (!talked) { return localBeing(guards[0] || null); }
			if (L._jester && !L._jester.chattedWith()) { return localBeing(L._jester); }
			if (L.getCellById("secretdoor")) { return local(L, cellPos(L, "throne")); }
			var rats = beings(L, "rat");
			for (var i=0;i<rats.length;i++) {
				if (rats[i].getHP() > 0) { return localBeing(rats[i]); }
			}
			return local(L, cellPos(L, "chapel"));
		}

		if (L instanceof Game.Level.Chapel) {
			if (SF.gardenerDead) { return local(L, cellPos(L, "castle")); }
			if (SF.groomDead) { return local(L, cellPos(L, "dungeon") || cellPos(L, "exit")); }
			if (SF.wantsFlower) {
				var weapon = P.getWeapon();
				if (weapon && weapon.getType() == "flower") { return local(L, cellPos(L, "exit")); }
				var castle = cached("castle");
				var flower = castle ? itemOfType(castle, "flower") : null;
				if (flower) { return {name: "castle", pos: flower.getPosition()}; }
				return {name: "castle"};
			}
			return localBeing(L._priest);
		}

		if (L instanceof Game.Level.Dungeon) {
			if (L._gardener) { return localBeing(L._gardener); }
			return local(L, cellPos(L, "exit"));
		}

		/* pièces de la bibliothèque et de la crypte */
		var clue = firstItem(L);
		if (clue) { return local(L, clue.getPosition()); }
		return local(L, cellPos(L, "start"));
	};

	/* position de l’objectif sur la carte du lieu courant (ou prochaine sortie) */
	function objectiveOnMap(goal, L) {
		if (!goal) { return null; }
		if (goal.level === L) {
			if (goal.being) {
				var pos = goal.being.getPosition();
				return pos ? {pos: pos} : null;
			}
			return goal.pos ? {pos: goal.pos} : null;
		}
		if (goal.name) {
			var pos = exitToward(L, goal.name);
			return pos ? {pos: pos, exit: true} : null;
		}
		return null;
	}

	function colorOf(entity) {
		return ROT.Color.toRGB(entity._diffuse || entity.getColor());
	}

	function computePath(L, from, to) {
		var passable = function(x, y) {
			var cell = L.cells[x+","+y];
			if (!cell) { return false; }
			if (!cell.blocksMovement()) { return true; }
			/* une porte fermée non verrouillée s’ouvre en la poussant */
			return !!(cell instanceof Game.Cell.Door && !cell.isLocked());
		};
		var result = [];
		var finder = new ROT.Path.AStar(to[0], to[1], passable, {topology: 8});
		finder.compute(from[0], from[1], function(x, y) { result.push([x, y]); });
		if (!result.length) { return null; }
		result.shift();
		return result;
	}

	function drawMap(showPath) {
		var L = Game.level, d = L._display;
		if (!L || !d) { return; }
		d.clear();
		d.clearRings();

		for (var key in L.cells) {
			var parts = key.split(",");
			d.draw(Number(parts[0]), Number(parts[1]), L.cells[key].getChar(), colorOf(L.cells[key]));
		}

		var target = objectiveOnMap(Game.objective(), L);
		var playerPos = Game.player.getPosition();
		var path = null;
		if (showPath && target) {
			path = computePath(L, playerPos, target.pos);
			if (path) {
				for (var i=0;i<path.length;i++) {
					d.draw(path[i][0], path[i][1], "•", "#ff69b4");
				}
			}
		}

		d.draw(playerPos[0], playerPos[1], "@", "#ffffff");
		if (target) { d.draw(target.pos[0], target.pos[1], "!", "#ffd24a"); }

		if (showPath && !target) { Game.status.show("Aucun objectif à tracer."); }
		else if (showPath && !path) { Game.status.show("Aucun chemin vers l’objectif."); }
	}

	function showHint() {
		if (!Game.status || !Game.status._node) { return; }
		hint = Game.status._node.innerHTML;
		Game.status.clear();
		Game.status.show("Carte — Échap : fermer · Espace : tracer le chemin en rose.");
	}
	function restoreHint() {
		if (hint === null) { return; }
		if (Game.status && Game.status._node) { Game.status._node.innerHTML = hint; }
		hint = null;
	}
	function openMap() {
		open = true;
		showHint();
	}
	function closeMap() {
		open = false;
		restoreHint();
		if (Game.level) { Game.level.redrawView(); }
	}

	var previousKey = Game.Player.prototype._handleKey;
	Game.Player.prototype._handleKey = function(code) {
		if (this._choosing) { return previousKey.call(this, code); }
		if (code == 27) { /* Échap */
			if (open) { closeMap(); } else { openMap(); drawMap(false); }
			return false;
		}
		if (code == 32) { /* Espace */
			if (!open) { openMap(); }
			drawMap(true);
			return false;
		}
		if (open) {
			closeMap();
			return previousKey.call(this, code);
		}
		return previousKey.call(this, code);
	};
})();
