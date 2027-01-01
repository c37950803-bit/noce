import { Game } from './game.js';
import { ROT } from './rot.js';
Game.Level.Chapel = function() {
	Game.Level.call(this);

	this._lighting.setOptions({range:8});
	this._playerLight = [30, 30, 30];

	this._priest = null;
	this._bride = null;
	this._groom = null;
	this._guests = [];
}
Game.Level.Chapel.extend(Game.Level);

Game.Level.Chapel.prototype.fromTemplate = function(map, def) {
	Game.Level.prototype.fromTemplate.call(this, map, def);
	
	for (var key in this.beings) {
		var being = this.beings[key];
		if (being.getType() == "guest") { this._guests.push(being); }
		if (being.getType() == "priest") { this._priest = being; }
		if (being.getType() == "bride") { this._bride = being; }
		if (being.getType() == "groom") { this._groom = being; }
	}
	
	this._initStory();
	return this;
}

Game.Level.Chapel.prototype._initStory = function() {
	this._addRule(function() {
		return true;
	}, function() {
		Game.story.newChapter("Me voici enfin à la chapelle. La cérémonie doit être finie : entrons au moins présenter nos vœux. Il doit y avoir foule…");
		return true; /* remove from rule list */
	});

	this._addRule(function() {
		return this._priest.chattedWith();
	}, function() {
		Game.story.addChapter("La politesse veut qu’on offre un présent à la mariée, et je suis venu les mains vides. Heureusement, le jardin du château est en fleurs.");
		Game.story.setTask("Retournez au jardin du château et cueillez une fleur.");
		Game.storyFlags.wantsFlower = 1;
		return true;
	});

	this._addRule(function() {
		var weapon = Game.player.getWeapon();
		return (weapon && weapon.getType() == "flower");
	}, function() {
		this._murderGroom();
		Game.story.newChapter("Des cris montent de la chapelle. Que se passe-t-il là-dedans ? Allons voir.");
		return true;
	});

	this._addRule(function() {
		return (Game.storyFlags.groomDead && this._priest.chattedWith());
	}, function() {
		Game.story.addChapter("Je ne me suis absenté qu’un instant, et un crime a été commis au pied de l’autel ! Le marié gît dans son sang. L’assassin s’est enfui par la fenêtre : suivons-le.");
		Game.story.setTask("Poursuivez l’assassin.");
		return true;
	});

	this._addRule(function() {
		return Game.storyFlags.gardenerDead;
	}, function() {
		/* 3 à 6 morts-vivants, près des tombes, sur des cases libres et loin du joueur */
		var player = Game.player.getPosition();
		var free = [];
		for (var key in this.cells) {
			if (this.cells[key].getType() != "tombstone") { continue; }
			var tomb = this.cells[key].getPosition();
			ROT.DIRS[8].forEach(function(d) {
				var x = tomb[0]+d[0], y = tomb[1]+d[1], k = x+","+y, c = this.cells[k];
				if (c && !c.blocksMovement() && !this.beings[k] && free.indexOf(k) == -1
					&& Math.max(Math.abs(x-player[0]), Math.abs(y-player[1])) > 4) { free.push(k); }
			}, this);
		}
		var count = Math.min(free.length, 3 + Math.floor(ROT.RNG.getUniform()*4));
		for (var i=0;i<count;i++) {
			var pos = free.splice(Math.floor(ROT.RNG.getUniform()*free.length), 1)[0].split(",");
			var undead = Game.Beings.createRandom({include:"undead"}).setHostile(true);
			this.setBeing(undead, Number(pos[0]), Number(pos[1]));
			Game.engine.addActor(undead);
		}
		this._priest.setChats(["Vous cherchez la mariée ? Elle est repartie au château, très pressée. Étrange."]);
		
		Game.engine.removeActor(this._bride);
		this.removeBeing(this._bride);
		return true;
	});
}

Game.Level.Chapel.prototype._murderGroom = function() {
	Game.storyFlags.groomDead = true;
	var pos = this._groom.getPosition();
	this._groom.die(); /* :-/ */
	
	for (var i=0;i<ROT.DIRS[8].length;i++) {
		var x = pos[0] + ROT.DIRS[8][i][0];
		var y = pos[1] + ROT.DIRS[8][i][1];
		var cell = this.cells[x+","+y];
		if (cell.getType() == "floor" && ROT.RNG.getUniform() > 0.5) {
			this.setCell(Game.Cells.create("blood"), x, y);
		}
	}
	
	var pos = this.getCellById("window").getPosition();
	this.setCell(Game.Cells.create("floor"), pos[0], pos[1]);
	
	var pos = this.getCellById("exit").getPosition();
	var staircase = Game.Cells.create("staircase-down", {id:"dungeon", name:"to the dungeon"});
	this.setCell(staircase, pos[0], pos[1]);
	
	var dungeon = new Game.Level.Dungeon(1, this, "from-dungeon");
	
	this._portals["dungeon"] = {
		level: dungeon,
		direction: "fade"
	};
	
	for (var i=0;i<this._guests.length;i++) {
		var guest = this._guests[i];
		guest.setTasks(["wander"]);
		guest.setChats(["Vous avez vu ? Le marié a été poignardé !", "On dit que le marié a été assassiné !", "Une silhouette encapuchonnée a surgi et tué le marié !", "Mon Dieu, mon Dieu !", "Il a sauté par cette fenêtre !"]);
	}
	
	var pos = this._priest.getPosition();
	var x = pos[0]-2;
	var y = pos[1];
	var being = this.beings[x+","+y];
	if (being) {
		Game.engine.removeActor(being);
		this.removeBeing(being);
	}
	this.setBeing(this._priest, x, y);
	this._priest.setChats(["Le marié est mort ! Son meurtrier a sauté par la fenêtre ; de grâce, rattrapez-le !"]);
	
	var pos = this.getCellById("bride").getPosition();
	this.setBeing(this._bride, pos[0], pos[1]);

}

Game.Level.Chapel.prototype._welcomeBeing = function(being) {
	Game.Level.prototype._welcomeBeing.call(this, being);
	if (being == Game.player) { being.setLight(this._playerLight); }
}
