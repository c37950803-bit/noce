import { Game } from './game.js';
import { ROT } from './rot.js';
/* Affichage rot.js avec un curseur souligné sous le joueur et des anneaux dorés */
Game.Display = function(options) {
	var display = new ROT.Display(options || {});
	var cursor = "";
	var rings = {};
	var draw = display._draw.bind(display);
	display.setCursor = function(x, y) { cursor = x+","+y; };
	display.setRing = function(x, y, on) {
		var key = x+","+y;
		if (on) { rings[key] = true; } else { delete rings[key]; }
	};
	display.clearRings = function() { rings = {}; };
	display._draw = function(key, clearBefore) {
		draw(key, clearBefore);
		var data = this._data[key], backend = this._backend;
		if (!data || !backend || !backend._ctx) { return; }
		if (key in rings) {
			var ctx = backend._ctx;
			var cx = (data[0] + 0.5) * backend._spacingX;
			var cy = (data[1] + 0.5) * backend._spacingY;
			var r = Math.min(backend._spacingX, backend._spacingY) * 0.46;
			ctx.save();
			ctx.strokeStyle = "rgb(233, 189, 99)";
			ctx.lineWidth = Math.max(1, Math.round(r / 5));
			ctx.beginPath();
			ctx.arc(cx, cy, r, 0, Math.PI * 2);
			ctx.stroke();
			ctx.restore();
		}
		if (key != cursor) { return; }
		var height = Math.round(backend._spacingY / 10);
		backend._ctx.fillStyle = [].concat(data[3])[0];
		backend._ctx.fillRect(data[0]*backend._spacingX, (data[1]+1)*backend._spacingY - height, backend._spacingX, height);
	};
	return display;
};
