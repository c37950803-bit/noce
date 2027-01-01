import { Game } from './game.js';
/* Noms français : [nom, genre]. Les noms internes restent en anglais. */
Game.FR = {
	"you":["vous","m"],
	"guard":["garde","m"], "gate guard":["garde de la porte","m"], "jester":["bouffon","m"], "gardener":["jardinier","m"],
	"bride":["mariée","f"], "groom":["marié","m"], "priest":["prêtre","m"], "wedding guest":["invité de la noce","m"], "dog":["chien","m"],
	"rat":["rat","m"], "mugger":["détrousseur","m"], "goblin":["gobelin","m"], "goblin chieftain":["chef gobelin","m"],
	"kobold":["kobold","m"], "large bat":["grande chauve-souris","f"], "orc":["orc","m"], "orc chieftain":["chef orc","m"],
	"skeleton":["squelette","m"], "zombie":["zombie","m"],
	"piece of gold":["pièce d’or","f"], "flower":["fleur","f"], "dagger":["dague","f"], "sword":["épée","f"], "axe":["hache","f"],
	"leather armor":["armure de cuir","f"], "chain mail":["cotte de mailles","f"], "plate mail":["armure de plates","f"],
	"ruby":["rubis","m"], "sapphire":["saphir","m"], "diamond":["diamant","m"], "opal":["opale","f"], "turquoise":["turquoise","f"],
	"healing potion":["potion de soin","f"], "apple":["pomme","f"], "iron ration":["ration de voyage","f"], "lutefisk":["lutefisk","m"],
	"stone wall":["mur de pierre","m"], "window":["fenêtre","f"], "plain floor":["sol","m"], "plain ground":["terre nue","f"],
	"path":["chemin","m"], "wooden pier":["jetée en bois","f"], "water":["eau","f"], "sea water":["eau de mer","f"],
	"grassy ground":["sol herbeux","m"], "high grass":["hautes herbes","p"], "tree":["arbre","m"], "blood":["sang","m"],
	"staircase leading up":["escalier montant","m"], "staircase leading down":["escalier descendant","m"], "to the dungeon":["escalier du donjon","m"],
	"well":["puits","m"], "tombstone":["pierre tombale","f"], "status":["statue","f"], "statue":["statue","f"], "bench":["banc","m"], "altar":["autel","m"],
	"torch":["torche","f"], "armored statue":["statue en armure","f"], "religious statue":["statue religieuse","f"], "painting":["tableau","m"],
	"bridge":["pont","m"], "moat":["douves","p"], "throne":["trône","m"], "stained glass window":["vitrail","m"],
	"castle gate":["porte du château","f"], "secret door":["porte secrète","f"], "door":["porte","f"]
};

Game.FR.entry = function(name) {
	var corpse = name.match(/^(.*) corpse$/);
	if (corpse) {
		var victim = this.entry(corpse[1])[0];
		return ["cadavre " + (this.vowel(victim) ? "d’" : "de ") + victim, "m"];
	}
	if (!(name in this)) { this.missing[name] = true; return [name, "m"]; }
	return this[name];
};
Game.FR.missing = {};
Game.FR.vowel = function(word) { return /^[aeiouéèêàâîôh]/i.test(word) && !/^ha(che|ute)/i.test(word); };
Game.FR.cap = function(text) { return text.charAt(0).toUpperCase() + text.slice(1); };

Game.Entity.prototype.describe = function() { return Game.FR.entry(this._name)[0]; };
Game.Entity.prototype.describeA = function() {
	var gender = Game.FR.entry(this._name)[1];
	if (!this._countable) { return this.describe(); }
	return {m:"un ", f:"une ", p:"des "}[gender] + this.describe();
};
Game.Entity.prototype.describeThe = function() {
	var gender = Game.FR.entry(this._name)[1], word = this.describe();
	if (gender == "p") { return "les " + word; }
	if (Game.FR.vowel(word)) { return "l’" + word; }
	return (gender == "f" ? "la " : "le ") + word;
};
