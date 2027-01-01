import { Game } from './game.js';
import { ROT } from './rot.js';
/* Adaptateur entre le code du jeu et rot.js 2.2.1 */
(function() {
	Function.prototype.extend = function(parent) {
		this.prototype = Object.create(parent.prototype);
		this.prototype.constructor = this;
		return this;
	};
	function method(proto, name, fn) { Object.defineProperty(proto, name, {value: fn, writable: true, configurable: true}); }
	method(Array.prototype, "random", function() { return ROT.RNG.getItem(this); });
	method(Array.prototype, "randomize", function() {
		var result = ROT.RNG.shuffle(this);
		this.length = 0; /* même contrat que l'ancienne version : le tableau est vidé */
		return result;
	});
	method(String.prototype, "capitalize", function() { return ROT.Util.capitalize(this); });
	method(String.prototype, "format", function() { return ROT.Util.format.apply(null, [String(this)].concat([].slice.call(arguments))); });
	String.format = ROT.Util.format;
	String.format.map = ROT.Util.format.map;
	Object.assign(ROT, ROT.KEYS);

	/* moteur à verrou : mêmes règles qu'avant, ordonnanceur moderne */
	Game.TurnEngine = function() {
		this._scheduler = new ROT.Scheduler.Simple();
		this._lock = 1;
	};
	Object.assign(Game.TurnEngine.prototype, {
		addActor: function(actor) { this._scheduler.add(actor, true); return this; },
		removeActor: function(actor) { this._scheduler.remove(actor); return this; },
		clear: function() { this._scheduler.clear(); return this; },
		start: function() { return this.unlock(); },
		lock: function() { this._lock++; },
		unlock: function() {
			if (!this._lock) { throw new Error("Cannot unlock unlocked engine"); }
			this._lock--;
			while (!this._lock) {
				var actor = this._scheduler.next();
				if (!actor) { return this.lock(); }
				actor.act();
			}
			return this;
		}
	});
	Game.engine = new Game.TurnEngine();
})();
