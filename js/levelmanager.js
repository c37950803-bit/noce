import { Game } from './game.js';
/**
 * Level repository & tricks
 */
Game.LevelManager = {
	_cache: {},
	path: "levels",
	get: function(name) {
		if (name in this._cache) {
			return new Game.Promise().fulfill(this._cache[name]);
		} else {
			var level = this._levelFromData(Game.LevelData[name]);
			this._cache[name] = level;
			return new Game.Promise().fulfill(level);
		}
	},

	_levelFromData: function(data) {
		// Replace Windows EOL with Unix EOL to simplify.
		data = data.replace(/\r\n/g, '\n');
		var br = data.indexOf("\n\n");
		if (br == -1) { throw new Error("No section separator"); }
		var map = data.substring(0, br).split("\n");
		var def = JSON.parse(data.substring(br));

		var ctorName = def.level.split(".");
		var ctor = window;
		while (ctorName.length) { ctor = ctor[ctorName.shift()]; }

		return new ctor().fromTemplate(map, def);
	}

}
