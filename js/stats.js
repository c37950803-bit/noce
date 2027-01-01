import { Game } from './game.js';
Game.Stats = function(node) {
	this._node = node;
}

Game.Stats.prototype.update = function(weapon, armor, hp, maxhp) {
	var parts = [];
	if (weapon) { parts.push("Arme : %a.".format(weapon)); }
	if (armor) { parts.push("Armure : %a.".format(armor)); }
	
	var className = (hp <= maxhp/3 ? "crit" : "");
	parts.push("Santé : <span class='%s'>%s</span>/%s".format(className, hp, maxhp));
	parts.push("<meter min='0' max='%s' value='%s' low='%s' optimum='%s'></meter>".format(maxhp, hp, Math.ceil(maxhp/3), maxhp));
	
	this._node.innerHTML = parts.join("<br/>");
}
