import { Game } from './game.js';
Game.Level.Castle = function() {
	Game.Level.call(this);

	this._lighting.setOptions({range:8});
	this._playerLight = [30, 30, 30];
	
	this._gates = [];
	this._guards = [];
	this._jester = null;
	this._gardener = null;
	this._rats = [];
}
Game.Level.Castle.extend(Game.Level);

Game.Level.Castle.prototype.fromTemplate = function(map, def) {
	Game.Level.prototype.fromTemplate.call(this, map, def);
	
	for (var key in this.cells) {
		var cell = this.cells[key];
		if (cell.getType() == "gate") { this._gates.push(cell); }
	}

	for (var key in this.beings) {
		var being = this.beings[key];
		if (being.getType() == "guard") { this._guards.push(being); }
		if (being.getType() == "jester") { this._jester = being; }
		if (being.getType() == "rat") { this._rats.push(being); }
		if (being.getType() == "gardener") { this._gardener = being; }
	}

	this._initStory();
	return this;
}

Game.Level.Castle.prototype._initStory = function() {
	this._addRule(function() {
		return true;
	}, function() {
		Game.storyFlags.nightEnded = true;
		Game.story.newChapter("Le château est en vue. Y entrer devrait être simple…");
		return true; /* remove from rule list */
	});
	
	this._addRule(function() {
		for (var i=0;i<this._gates.length;i++) {
			if (this._gates[i].bumpedInto()) { return true; }
		}
		return false;
	}, function() {
		Game.story.setTask("Parlez à un garde de la porte.");
		return true;
	});

	this._addRule(function() {
		for (var i=0;i<this._guards.length;i++) {
			if (this._guards[i].chattedWith()) { return true; }
		}
		return false;
	}, function() {
		for (var i=0;i<this._gates.length;i++) { this._gates[i].open(); }
		return true;
	});
	
	this._addRule(function() {
		var key = Game.player.getPosition().join(",");
		return (this.cells[key].getId() == "entry");
	}, function() {
		Game.story.newChapter("M’y voici ! Le château est bien silencieux. Je suis en retard, les invités doivent déjà être à la chapelle. Passons par la salle du trône.");
		return true;
	});
	
	this._addRule(function() {
		var key = Game.player.getPosition().join(",");
		return (this.cells[key].getId() == "throneroom");
	}, function() {
		Game.story.newChapter("La salle du trône est vide elle aussi. Comment rejoindre la chapelle avec toutes ces portes closes ? Ce drôle de bouffon le sait peut-être.");
		return true;
	});

	this._addRule(function() {
		var key = Game.player.getPosition().join(",");
		return (this.cells[key].getId() == "throne" && this._jester.chattedWith());
	}, function() {
		Game.status.show("Vous vous asseyez sur le trône et le bouffon s’écrie : « Le roi ! Nous avons un roi ! Quelle majesté ! Il connaît sûrement le passage secret du mur sud. »");
		this._jester.setChats(["Holà ! Comment se porte votre majesté ?"]);

		var pos = this.getCellById("secretdoor").getPosition();
		var door = Game.Cells.create("door", {name:"secret door", "closed":1});
		this.setCell(door, pos[0], pos[1]);
		return true;
	});

	this._addRule(function() {
		var key = Game.player.getPosition().join(",");
		return (this.cells[key].getId() == "armory");
	}, function() {
		Game.story.newChapter("Grâce au bouffon, j’avance dans le château. La cuisine est proche, mais on y couine. Mieux vaut m’armer dans cette petite armurerie.");
		return true;
	});

	this._addRule(function() {
		var key = Game.player.getPosition().join(",");
		return (this.cells[key].getId() == "kitchen");
	}, function() {
		Game.story.newChapter("En effet : de vilains rats affamés occupent la cuisine. Voilà un exercice de combat facile.");
		Game.story.setTask("Tuez tous les rats.");
		return true;
	});

	this._addRule(function() {
		for (var i=0;i<this._rats.length;i++) {
			if (this._rats[i].getHP() > 0) { return false; }
		}
		return true;
	}, function() {
		Game.story.newChapter("Moi contre les rats : 3 à 0. Vite, à la chapelle avant la fin de la noce !");
		return true;
	});

	this._addRule(function() {
		return Game.storyFlags.wantsFlower;
	}, function() {
		this.removeBeing(this._gardener);
		Game.engine.removeActor(this._gardener);
		return true;
	});

	this._addRule(function() {
		return Game.storyFlags.gardenerDead;
	}, function() {
		var pos = this.getCellById("potion").getPosition();
		var potion = Game.Items.create("healing-potion");
		this.setItem(potion, pos[0], pos[1]);
		
		this._jester.setChats(["Sa majesté vient de quitter le château ! Où peut-elle bien aller ? Moi, je l’ignore !"]);

		var guardChat = ["Sa majesté dit que vous avez fait irruption à la noce et assassiné son époux ! Préparez-vous à mourir, traître !"];
		for (var i=0;i<this._guards.length;i++) {
			this._guards[i].setChats(guardChat);
		}
		
		var pos = this.getCellById("bridge").getPosition();
		this.setBeing(this._guards[0], pos[0], pos[1]);

		return true;
	});

	this._addRule(function() {
		return (Game.storyFlags.gardenerDead && this._jester.chattedWith());
	}, function() {
		Game.story.addChapter("Ma principale suspecte, sa majesté, a quitté le château. En courant, je peux la rattraper avant le port.");
		Game.story.setTask("Suivez la mariée à travers le château et la forêt.");

		return true;
	});

	this._addRule(function() {
		if (!Game.storyFlags.gardenerDead) { return false; }
		for (var i=0;i<this._guards.length;i++) {
			if (this._guards[i].chattedWith()) { return true; }
		}
		return false;
	}, function() {
		for (var i=0;i<this._guards.length;i++) { this._guards[i].setHostile(true); }
		return true;
	});

}

Game.Level.Castle.prototype._welcomeBeing = function(being) {
	Game.Level.prototype._welcomeBeing.call(this, being);
	if (being == Game.player) { being.setLight(this._playerLight); }
}
