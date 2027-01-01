import { Game } from './game.js';
Game.Item.HealingPotion = function(type) {
	Game.Item.call(this, type);
}
Game.Item.HealingPotion.extend(Game.Item);

Game.Item.HealingPotion.prototype.drink = function(being) {
	/* FIXME cheating, shall format properly */
	Game.status.show("Vous buvez %the.", this);
	if (being.getHP() == being.getMaxHP()) { 
		Game.status.show("Rien ne se passe.");
	} else {
		being.adjustHP(4);
		if (being.getHP() == being.getMaxHP()) {
			Game.status.show("Vous êtes entièrement guéri.");
		} else {
			Game.status.show("Vous êtes en partie guéri.");
		}
	}
}
