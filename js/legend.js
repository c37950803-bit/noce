import { Game } from './game.js';
import { ROT } from './rot.js';
/**
 * Légende : tous les personnages du lieu, plus les personnages attendus en grisé.
 */
Game.Legend = function(node) {
	this._node = node;
}

Game.Legend.prototype.update = function() {
	var level = Game.level;
	if (!level) { return; }

	/* personnages présents, regroupés par apparence (avec le nombre) */
	var groups = {};
	for (var key in level.beings) {
		var being = level.beings[key];
		if (being == Game.player) { continue; }
		var id = being.getChar() + being.describe();
		if (!(id in groups)) {
			groups[id] = {entity: being, count: 0};
		}
		var known = groups[id];
		known.count++;
		if (being.chattedWith && being.chattedWith() && !(known.entity.chattedWith && known.entity.chattedWith())) {
			known.entity = being;
		}
	}
	var present = [];
	for (var id in groups) { present.push(groups[id]); }

	/* personnages attendus, pas encore là */
	var expected = [];
	for (var type in level._expected) {
		var being = null;
		try { being = Game.Beings.create(type); } catch (e) { continue; }
		expected.push(being);
	}

	var byName = function(a, b) { return a.entity.describe().localeCompare(b.entity.describe()); };
	present.sort(byName);
	expected.sort(function(a, b) { return a.describe().localeCompare(b.describe()); });

	var fontSize = level.getFontSize();
	this._node.style.fontSize = fontSize + "px";
	this._node.innerHTML = "";

	if (!present.length && !expected.length) {
		this._node.innerHTML = "<span>Personne en vue.</span>";
		return;
	}

	for (var i=0;i<present.length;i++) {
		this._node.appendChild(this._buildItem(present[i].entity, fontSize, false, present[i].count));
	}
	for (var i=0;i<expected.length;i++) {
		var item = this._buildItem(expected[i], fontSize, true);
		item.className = "attendu";
		this._node.appendChild(item);
	}
}

Game.Legend.prototype._buildItem = function(entity, fontSize, expected, count) {
	var node = document.createElement("p");
	var ch = document.createElement("span");
	ch.innerHTML = entity.getChar();
	ch.style.color = ROT.Color.toRGB(entity._diffuse || entity.getColor());
	node.appendChild(ch);
	var span = document.createElement("span");
	span.style.fontSize = Math.round(fontSize/1.3) + "px";
	var label = entity.describe();
	if (expected) { label += " (pas encore là)"; }
	else if (count > 1) { label += " ×" + count; }
	span.innerHTML = " " + label;
	node.appendChild(span);
	if (!expected && entity.chattedWith && entity.chattedWith()) { node.className = "aborde"; }
	return node;
}
