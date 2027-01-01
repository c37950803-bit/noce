import { Game } from './game.js';
Game.Item.Food = function(type) {
	Game.Item.call(this, type);
}
Game.Item.Food.extend(Game.Item);

Game.Item.Food.prototype.eat = function(being) {
	/* FIXME cheating, shall format properly */
	Game.status.show("Vous mangez %the.", this);
	if (being.getHP() == being.getMaxHP()) { 
		Game.status.show("Délicieux.");
	} else {
		being.adjustHP(2);
		if (being.getHP() == being.getMaxHP()) {
			Game.status.show("Excellent : vous êtes entièrement guéri.");
		} else {
			Game.status.show("Bon : vous êtes en partie guéri.");
		}
	}
}

