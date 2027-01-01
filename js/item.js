import { Game } from './game.js';
Game.Item = function(type) {
	Game.Entity.call(this, type);
};
Game.Item.extend(Game.Entity);
