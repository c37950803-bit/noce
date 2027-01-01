import { Game } from './game.js';
Game.Intro = function() {
	this._node = document.querySelector("#intro");
	this._promise = new Game.Promise();
	
	window.addEventListener("keydown", this);
	this._node.addEventListener("click", this);
}

Game.Intro.prototype.then = function() {
	return this._promise.then.apply(this._promise, arguments);
}

Game.Intro.prototype.handleEvent = function(e) {
	window.removeEventListener("keydown", this);
	this._node.parentNode.removeChild(this._node);
	e.preventDefault();
	this._promise.fulfill();
}
