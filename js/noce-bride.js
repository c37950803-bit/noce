import { Game } from './game.js';
Game.Being.Bride = function(type) {
	Game.Being.call(this, type);
}
Game.Being.Bride.extend(Game.Being);

Game.Being.Bride.prototype.chat = function(being) {
	if (Game.storyFlags.gardenerDead) {
		
	} else {
		Game.status.show("La mariée, assise dans un coin, sanglote doucement.");
	}
}

Game.Being.Bride.prototype.getSpeed = function() {
	return Game.player.getSpeed();
}

Game.Being.Bride.prototype.describeA = Game.Being.Bride.prototype.describeThe;
