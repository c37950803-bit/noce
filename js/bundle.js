(() => {
  var __defProp = Object.defineProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };

  // js/game.js
  var Game = {
    engine: null,
    /* créé par compat.js */
    player: null,
    level: null,
    story: null,
    storyFlags: {
      wantsFlower: false,
      groomDead: false,
      nightEnded: false,
      gardenerDead: false
    },
    init: function() {
      window.addEventListener("load", this);
    },
    handleEvent: function(e) {
      switch (e.type) {
        case "load":
          window.removeEventListener("load", this);
          this._load();
          break;
        case "resize":
          this._resize();
          break;
      }
    },
    over: function() {
      this.engine.lock();
      var floor = Game.Cells.create("floor").setId("start");
      var level = new Game.Level().setSize(3, 3);
      level.setCell(floor, 1, 1);
      level.setBeing(this.player, 1, 1);
      Game.switchLevel(level, null, "fade");
      this.story.newChapter("Je suis mort ! Comment est-ce possible ? Ma mission s\u2019ach\xE8ve et tout est \xE0 recommencer. Zut !");
      this.ended = true;
      this.story.setTask("Appuyez sur R pour recommencer.");
    },
    switchLevel: function(newLevel, cell, direction) {
      var oldLevel = this.level;
      this.level = null;
      if (oldLevel) {
        this.engine.lock();
      }
      var position = newLevel.getCellById(cell || "start").getPosition();
      if (oldLevel) {
        oldLevel.removeBeing(this.player);
        this.engine.clear();
      }
      this.level = newLevel;
      newLevel.setBeing(this.player, position[0], position[1]);
      for (var p in newLevel.beings) {
        this.engine.addActor(newLevel.beings[p]);
      }
      this.level.checkRules();
      this._resize();
      this._transitionLevel(newLevel, oldLevel, direction);
      this.engine.unlock();
    },
    _transitionLevel: function(newLevel, oldLevel, direction) {
      var oppositeMap = {
        north: "south",
        south: "north",
        east: "west",
        west: "east",
        fade: "fade"
      };
      var newNode = newLevel.getContainer();
      if (direction) {
        newNode.className = direction;
      }
      document.querySelector("#level").appendChild(newNode);
      document.body.offsetWidth;
      if (oldLevel && oppositeMap[direction]) {
        oldLevel.getContainer().className = oppositeMap[direction];
      }
      newNode.className = "";
    },
    _load: function(e) {
      this.story = new Game.Story(document.querySelector("#story"));
      this.status = new Game.Status(document.querySelector("#status"));
      this.stats = new Game.Stats(document.querySelector("#stats"));
      this.legend = new Game.Legend(document.querySelector("#legend"));
      this.player = Game.Beings.create("player");
      new Game.Intro().then(this._start.bind(this));
    },
    _start: function(e) {
      window.addEventListener("resize", this);
      Game.LevelManager.get("forest").then(function(level) {
        this.switchLevel(level);
      }.bind(this));
    },
    _resize: function() {
      if (!this.level) {
        return;
      }
      var parent = document.querySelector("#level");
      this.level.resize(parent.offsetWidth, parent.offsetHeight);
      var position = this.player.getPosition();
      Game.legend.update(position[0], position[1]);
    }
  };
  Game.init();
  window.addEventListener("keydown", function(e) {
    if (Game.ended && e.code == "KeyR") {
      location.reload();
    }
  });

  // node_modules/rot-js/lib/index.js
  var lib_exports = {};
  __export(lib_exports, {
    Color: () => Color,
    DEFAULT_HEIGHT: () => DEFAULT_HEIGHT,
    DEFAULT_WIDTH: () => DEFAULT_WIDTH,
    DIRS: () => DIRS,
    Display: () => Display,
    Engine: () => Engine,
    EventQueue: () => EventQueue,
    FOV: () => fov_default,
    KEYS: () => KEYS,
    Lighting: () => Lighting,
    Map: () => map_default,
    Noise: () => noise_default,
    Path: () => path_default,
    RNG: () => rng_default,
    Scheduler: () => scheduler_default,
    StringGenerator: () => StringGenerator,
    Text: () => Text,
    Util: () => Util
  });

  // node_modules/rot-js/lib/rng.js
  var FRAC = 23283064365386963e-26;
  var RNG = class _RNG {
    constructor() {
      this._seed = 0;
      this._s0 = 0;
      this._s1 = 0;
      this._s2 = 0;
      this._c = 0;
    }
    getSeed() {
      return this._seed;
    }
    /**
     * Seed the number generator
     */
    setSeed(seed) {
      seed = seed < 1 ? 1 / seed : seed;
      this._seed = seed;
      this._s0 = (seed >>> 0) * FRAC;
      seed = seed * 69069 + 1 >>> 0;
      this._s1 = seed * FRAC;
      seed = seed * 69069 + 1 >>> 0;
      this._s2 = seed * FRAC;
      this._c = 1;
      return this;
    }
    /**
     * @returns Pseudorandom value [0,1), uniformly distributed
     */
    getUniform() {
      let t = 2091639 * this._s0 + this._c * FRAC;
      this._s0 = this._s1;
      this._s1 = this._s2;
      this._c = t | 0;
      this._s2 = t - this._c;
      return this._s2;
    }
    /**
     * @param lowerBound The lower end of the range to return a value from, inclusive
     * @param upperBound The upper end of the range to return a value from, inclusive
     * @returns Pseudorandom value [lowerBound, upperBound], using ROT.RNG.getUniform() to distribute the value
     */
    getUniformInt(lowerBound, upperBound) {
      let max = Math.max(lowerBound, upperBound);
      let min = Math.min(lowerBound, upperBound);
      return Math.floor(this.getUniform() * (max - min + 1)) + min;
    }
    /**
     * @param mean Mean value
     * @param stddev Standard deviation. ~95% of the absolute values will be lower than 2*stddev.
     * @returns A normally distributed pseudorandom value
     */
    getNormal(mean = 0, stddev = 1) {
      let u, v, r;
      do {
        u = 2 * this.getUniform() - 1;
        v = 2 * this.getUniform() - 1;
        r = u * u + v * v;
      } while (r > 1 || r == 0);
      let gauss = u * Math.sqrt(-2 * Math.log(r) / r);
      return mean + gauss * stddev;
    }
    /**
     * @returns Pseudorandom value [1,100] inclusive, uniformly distributed
     */
    getPercentage() {
      return 1 + Math.floor(this.getUniform() * 100);
    }
    /**
     * @returns Randomly picked item, null when length=0
     */
    getItem(array) {
      if (!array.length) {
        return null;
      }
      return array[Math.floor(this.getUniform() * array.length)];
    }
    /**
     * @returns New array with randomized items
     */
    shuffle(array) {
      let result = [];
      let clone = array.slice();
      while (clone.length) {
        let index = clone.indexOf(this.getItem(clone));
        result.push(clone.splice(index, 1)[0]);
      }
      return result;
    }
    /**
     * @param data key=whatever, value=weight (relative probability)
     * @returns whatever
     */
    getWeightedValue(data) {
      let total = 0;
      for (let id2 in data) {
        total += data[id2];
      }
      let random = this.getUniform() * total;
      let id, part = 0;
      for (id in data) {
        part += data[id];
        if (random < part) {
          return id;
        }
      }
      return id;
    }
    /**
     * Get RNG state. Useful for storing the state and re-setting it via setState.
     * @returns Internal state
     */
    getState() {
      return [this._s0, this._s1, this._s2, this._c];
    }
    /**
     * Set a previously retrieved state.
     */
    setState(state) {
      this._s0 = state[0];
      this._s1 = state[1];
      this._s2 = state[2];
      this._c = state[3];
      return this;
    }
    /**
     * Returns a cloned RNG
     */
    clone() {
      let clone = new _RNG();
      return clone.setState(this.getState());
    }
  };
  var rng_default = new RNG().setSeed(Date.now());

  // node_modules/rot-js/lib/display/backend.js
  var Backend = class {
    getContainer() {
      return null;
    }
    setOptions(options) {
      this._options = options;
    }
  };

  // node_modules/rot-js/lib/display/canvas.js
  var Canvas = class extends Backend {
    constructor() {
      super();
      this._ctx = document.createElement("canvas").getContext("2d");
    }
    schedule(cb) {
      requestAnimationFrame(cb);
    }
    getContainer() {
      return this._ctx.canvas;
    }
    setOptions(opts) {
      super.setOptions(opts);
      const style = opts.fontStyle ? `${opts.fontStyle} ` : ``;
      const font = `${style} ${opts.fontSize}px ${opts.fontFamily}`;
      this._ctx.font = font;
      this._updateSize();
      this._ctx.font = font;
      this._ctx.textAlign = "center";
      this._ctx.textBaseline = "middle";
    }
    clear() {
      const oldComposite = this._ctx.globalCompositeOperation;
      this._ctx.globalCompositeOperation = "copy";
      this._ctx.fillStyle = this._options.bg;
      this._ctx.fillRect(0, 0, this._ctx.canvas.width, this._ctx.canvas.height);
      this._ctx.globalCompositeOperation = oldComposite;
    }
    eventToPosition(x, y) {
      let canvas = this._ctx.canvas;
      let rect = canvas.getBoundingClientRect();
      x -= rect.left;
      y -= rect.top;
      x *= canvas.width / rect.width;
      y *= canvas.height / rect.height;
      if (x < 0 || y < 0 || x >= canvas.width || y >= canvas.height) {
        return [-1, -1];
      }
      return this._normalizedEventToPosition(x, y);
    }
  };

  // node_modules/rot-js/lib/util.js
  var util_exports = {};
  __export(util_exports, {
    capitalize: () => capitalize,
    clamp: () => clamp,
    format: () => format,
    mod: () => mod
  });
  function mod(x, n) {
    return (x % n + n) % n;
  }
  function clamp(val, min = 0, max = 1) {
    if (val < min)
      return min;
    if (val > max)
      return max;
    return val;
  }
  function capitalize(string) {
    return string.charAt(0).toUpperCase() + string.substring(1);
  }
  function format(template, ...args) {
    let map = format.map;
    let replacer = function(match, group1, group2, index) {
      if (template.charAt(index - 1) == "%") {
        return match.substring(1);
      }
      if (!args.length) {
        return match;
      }
      let obj = args[0];
      let group = group1 || group2;
      let parts = group.split(",");
      let name = parts.shift() || "";
      let method = map[name.toLowerCase()];
      if (!method) {
        return match;
      }
      obj = args.shift();
      let replaced = obj[method].apply(obj, parts);
      let first = name.charAt(0);
      if (first != first.toLowerCase()) {
        replaced = capitalize(replaced);
      }
      return replaced;
    };
    return template.replace(/%(?:([a-z]+)|(?:{([^}]+)}))/gi, replacer);
  }
  format.map = {
    "s": "toString"
  };

  // node_modules/rot-js/lib/display/hex.js
  var Hex = class extends Canvas {
    constructor() {
      super();
      this._spacingX = 0;
      this._spacingY = 0;
      this._hexSize = 0;
    }
    draw(data, clearBefore) {
      let [x, y, ch, fg, bg] = data;
      let px = [
        (x + 1) * this._spacingX,
        y * this._spacingY + this._hexSize
      ];
      if (this._options.transpose) {
        px.reverse();
      }
      if (clearBefore) {
        this._ctx.fillStyle = bg;
        this._fill(px[0], px[1]);
      }
      if (!ch) {
        return;
      }
      this._ctx.fillStyle = fg;
      let chars = [].concat(ch);
      for (let i = 0; i < chars.length; i++) {
        this._ctx.fillText(chars[i], px[0], Math.ceil(px[1]));
      }
    }
    computeSize(availWidth, availHeight) {
      if (this._options.transpose) {
        availWidth += availHeight;
        availHeight = availWidth - availHeight;
        availWidth -= availHeight;
      }
      let width = Math.floor(availWidth / this._spacingX) - 1;
      let height = Math.floor((availHeight - 2 * this._hexSize) / this._spacingY + 1);
      return [width, height];
    }
    computeFontSize(availWidth, availHeight) {
      if (this._options.transpose) {
        availWidth += availHeight;
        availHeight = availWidth - availHeight;
        availWidth -= availHeight;
      }
      let hexSizeWidth = 2 * availWidth / ((this._options.width + 1) * Math.sqrt(3)) - 1;
      let hexSizeHeight = availHeight / (2 + 1.5 * (this._options.height - 1));
      let hexSize = Math.min(hexSizeWidth, hexSizeHeight);
      let oldFont = this._ctx.font;
      this._ctx.font = "100px " + this._options.fontFamily;
      let width = Math.ceil(this._ctx.measureText("W").width);
      this._ctx.font = oldFont;
      let ratio = width / 100;
      hexSize = Math.floor(hexSize) + 1;
      let fontSize = 2 * hexSize / (this._options.spacing * (1 + ratio / Math.sqrt(3)));
      return Math.ceil(fontSize) - 1;
    }
    _normalizedEventToPosition(x, y) {
      let nodeSize;
      if (this._options.transpose) {
        x += y;
        y = x - y;
        x -= y;
        nodeSize = this._ctx.canvas.width;
      } else {
        nodeSize = this._ctx.canvas.height;
      }
      let size = nodeSize / this._options.height;
      y = Math.floor(y / size);
      if (mod(y, 2)) {
        x -= this._spacingX;
        x = 1 + 2 * Math.floor(x / (2 * this._spacingX));
      } else {
        x = 2 * Math.floor(x / (2 * this._spacingX));
      }
      return [x, y];
    }
    /**
     * Arguments are pixel values. If "transposed" mode is enabled, then these two are already swapped.
     */
    _fill(cx, cy) {
      let a = this._hexSize;
      let b = this._options.border;
      const ctx = this._ctx;
      ctx.beginPath();
      if (this._options.transpose) {
        ctx.moveTo(cx - a + b, cy);
        ctx.lineTo(cx - a / 2 + b, cy + this._spacingX - b);
        ctx.lineTo(cx + a / 2 - b, cy + this._spacingX - b);
        ctx.lineTo(cx + a - b, cy);
        ctx.lineTo(cx + a / 2 - b, cy - this._spacingX + b);
        ctx.lineTo(cx - a / 2 + b, cy - this._spacingX + b);
        ctx.lineTo(cx - a + b, cy);
      } else {
        ctx.moveTo(cx, cy - a + b);
        ctx.lineTo(cx + this._spacingX - b, cy - a / 2 + b);
        ctx.lineTo(cx + this._spacingX - b, cy + a / 2 - b);
        ctx.lineTo(cx, cy + a - b);
        ctx.lineTo(cx - this._spacingX + b, cy + a / 2 - b);
        ctx.lineTo(cx - this._spacingX + b, cy - a / 2 + b);
        ctx.lineTo(cx, cy - a + b);
      }
      ctx.fill();
    }
    _updateSize() {
      const opts = this._options;
      const charWidth = Math.ceil(this._ctx.measureText("W").width);
      this._hexSize = Math.floor(opts.spacing * (opts.fontSize + charWidth / Math.sqrt(3)) / 2);
      this._spacingX = this._hexSize * Math.sqrt(3) / 2;
      this._spacingY = this._hexSize * 1.5;
      let xprop;
      let yprop;
      if (opts.transpose) {
        xprop = "height";
        yprop = "width";
      } else {
        xprop = "width";
        yprop = "height";
      }
      this._ctx.canvas[xprop] = Math.ceil((opts.width + 1) * this._spacingX);
      this._ctx.canvas[yprop] = Math.ceil((opts.height - 1) * this._spacingY + 2 * this._hexSize);
    }
  };

  // node_modules/rot-js/lib/display/rect.js
  var Rect = class _Rect extends Canvas {
    constructor() {
      super();
      this._spacingX = 0;
      this._spacingY = 0;
      this._canvasCache = {};
    }
    setOptions(options) {
      super.setOptions(options);
      this._canvasCache = {};
    }
    draw(data, clearBefore) {
      if (_Rect.cache) {
        this._drawWithCache(data);
      } else {
        this._drawNoCache(data, clearBefore);
      }
    }
    _drawWithCache(data) {
      let [x, y, ch, fg, bg] = data;
      let hash = "" + ch + fg + bg;
      let canvas;
      if (hash in this._canvasCache) {
        canvas = this._canvasCache[hash];
      } else {
        let b = this._options.border;
        canvas = document.createElement("canvas");
        let ctx = canvas.getContext("2d");
        canvas.width = this._spacingX;
        canvas.height = this._spacingY;
        ctx.fillStyle = bg;
        ctx.fillRect(b, b, canvas.width - b, canvas.height - b);
        if (ch) {
          ctx.fillStyle = fg;
          ctx.font = this._ctx.font;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          let chars = [].concat(ch);
          for (let i = 0; i < chars.length; i++) {
            ctx.fillText(chars[i], this._spacingX / 2, Math.ceil(this._spacingY / 2));
          }
        }
        this._canvasCache[hash] = canvas;
      }
      this._ctx.drawImage(canvas, x * this._spacingX, y * this._spacingY);
    }
    _drawNoCache(data, clearBefore) {
      let [x, y, ch, fg, bg] = data;
      if (clearBefore) {
        let b = this._options.border;
        this._ctx.fillStyle = bg;
        this._ctx.fillRect(x * this._spacingX + b, y * this._spacingY + b, this._spacingX - b, this._spacingY - b);
      }
      if (!ch) {
        return;
      }
      this._ctx.fillStyle = fg;
      let chars = [].concat(ch);
      for (let i = 0; i < chars.length; i++) {
        this._ctx.fillText(chars[i], (x + 0.5) * this._spacingX, Math.ceil((y + 0.5) * this._spacingY));
      }
    }
    computeSize(availWidth, availHeight) {
      let width = Math.floor(availWidth / this._spacingX);
      let height = Math.floor(availHeight / this._spacingY);
      return [width, height];
    }
    computeFontSize(availWidth, availHeight) {
      let boxWidth = Math.floor(availWidth / this._options.width);
      let boxHeight = Math.floor(availHeight / this._options.height);
      let oldFont = this._ctx.font;
      this._ctx.font = "100px " + this._options.fontFamily;
      let width = Math.ceil(this._ctx.measureText("W").width);
      this._ctx.font = oldFont;
      let ratio = width / 100;
      let widthFraction = ratio * boxHeight / boxWidth;
      if (widthFraction > 1) {
        boxHeight = Math.floor(boxHeight / widthFraction);
      }
      return Math.floor(boxHeight / this._options.spacing);
    }
    _normalizedEventToPosition(x, y) {
      return [Math.floor(x / this._spacingX), Math.floor(y / this._spacingY)];
    }
    _updateSize() {
      const opts = this._options;
      const charWidth = Math.ceil(this._ctx.measureText("W").width);
      this._spacingX = Math.ceil(opts.spacing * charWidth);
      this._spacingY = Math.ceil(opts.spacing * opts.fontSize);
      if (opts.forceSquareRatio) {
        this._spacingX = this._spacingY = Math.max(this._spacingX, this._spacingY);
      }
      this._ctx.canvas.width = opts.width * this._spacingX;
      this._ctx.canvas.height = opts.height * this._spacingY;
    }
  };
  Rect.cache = false;

  // node_modules/rot-js/lib/display/tile.js
  var Tile = class extends Canvas {
    constructor() {
      super();
      this._colorCanvas = document.createElement("canvas");
    }
    draw(data, clearBefore) {
      let [x, y, ch, fg, bg] = data;
      let tileWidth = this._options.tileWidth;
      let tileHeight = this._options.tileHeight;
      if (clearBefore) {
        if (this._options.tileColorize) {
          this._ctx.clearRect(x * tileWidth, y * tileHeight, tileWidth, tileHeight);
        } else {
          this._ctx.fillStyle = bg;
          this._ctx.fillRect(x * tileWidth, y * tileHeight, tileWidth, tileHeight);
        }
      }
      if (!ch) {
        return;
      }
      let chars = [].concat(ch);
      let fgs = [].concat(fg);
      let bgs = [].concat(bg);
      for (let i = 0; i < chars.length; i++) {
        let tile = this._options.tileMap[chars[i]];
        if (!tile) {
          throw new Error(`Char "${chars[i]}" not found in tileMap`);
        }
        if (this._options.tileColorize) {
          let canvas = this._colorCanvas;
          let context = canvas.getContext("2d");
          context.globalCompositeOperation = "source-over";
          context.clearRect(0, 0, tileWidth, tileHeight);
          let fg2 = fgs[i];
          let bg2 = bgs[i];
          context.drawImage(this._options.tileSet, tile[0], tile[1], tileWidth, tileHeight, 0, 0, tileWidth, tileHeight);
          if (fg2 != "transparent") {
            context.fillStyle = fg2;
            context.globalCompositeOperation = "source-atop";
            context.fillRect(0, 0, tileWidth, tileHeight);
          }
          if (bg2 != "transparent") {
            context.fillStyle = bg2;
            context.globalCompositeOperation = "destination-over";
            context.fillRect(0, 0, tileWidth, tileHeight);
          }
          this._ctx.drawImage(canvas, x * tileWidth, y * tileHeight, tileWidth, tileHeight);
        } else {
          this._ctx.drawImage(this._options.tileSet, tile[0], tile[1], tileWidth, tileHeight, x * tileWidth, y * tileHeight, tileWidth, tileHeight);
        }
      }
    }
    computeSize(availWidth, availHeight) {
      let width = Math.floor(availWidth / this._options.tileWidth);
      let height = Math.floor(availHeight / this._options.tileHeight);
      return [width, height];
    }
    computeFontSize() {
      throw new Error("Tile backend does not understand font size");
    }
    _normalizedEventToPosition(x, y) {
      return [Math.floor(x / this._options.tileWidth), Math.floor(y / this._options.tileHeight)];
    }
    _updateSize() {
      const opts = this._options;
      this._ctx.canvas.width = opts.width * opts.tileWidth;
      this._ctx.canvas.height = opts.height * opts.tileHeight;
      this._colorCanvas.width = opts.tileWidth;
      this._colorCanvas.height = opts.tileHeight;
    }
  };

  // node_modules/rot-js/lib/color.js
  var color_exports = {};
  __export(color_exports, {
    add: () => add,
    add_: () => add_,
    fromString: () => fromString,
    hsl2rgb: () => hsl2rgb,
    interpolate: () => interpolate,
    interpolateHSL: () => interpolateHSL,
    lerp: () => lerp,
    lerpHSL: () => lerpHSL,
    multiply: () => multiply,
    multiply_: () => multiply_,
    randomize: () => randomize,
    rgb2hsl: () => rgb2hsl,
    toHex: () => toHex,
    toRGB: () => toRGB
  });
  function fromString(str) {
    let cached, r;
    if (str in CACHE) {
      cached = CACHE[str];
    } else {
      if (str.charAt(0) == "#") {
        let matched = str.match(/[0-9a-f]/gi) || [];
        let values = matched.map((x) => parseInt(x, 16));
        if (values.length == 3) {
          cached = values.map((x) => x * 17);
        } else {
          for (let i = 0; i < 3; i++) {
            values[i + 1] += 16 * values[i];
            values.splice(i, 1);
          }
          cached = values;
        }
      } else if (r = str.match(/rgb\(([0-9, ]+)\)/i)) {
        cached = r[1].split(/\s*,\s*/).map((x) => parseInt(x));
      } else {
        cached = [0, 0, 0];
      }
      CACHE[str] = cached;
    }
    return cached.slice();
  }
  function add(color1, ...colors) {
    let result = color1.slice();
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < colors.length; j++) {
        result[i] += colors[j][i];
      }
    }
    return result;
  }
  function add_(color1, ...colors) {
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < colors.length; j++) {
        color1[i] += colors[j][i];
      }
    }
    return color1;
  }
  function multiply(color1, ...colors) {
    let result = color1.slice();
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < colors.length; j++) {
        result[i] *= colors[j][i] / 255;
      }
      result[i] = Math.round(result[i]);
    }
    return result;
  }
  function multiply_(color1, ...colors) {
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < colors.length; j++) {
        color1[i] *= colors[j][i] / 255;
      }
      color1[i] = Math.round(color1[i]);
    }
    return color1;
  }
  function interpolate(color1, color2, factor = 0.5) {
    let result = color1.slice();
    for (let i = 0; i < 3; i++) {
      result[i] = Math.round(result[i] + factor * (color2[i] - color1[i]));
    }
    return result;
  }
  var lerp = interpolate;
  function interpolateHSL(color1, color2, factor = 0.5) {
    let hsl1 = rgb2hsl(color1);
    let hsl2 = rgb2hsl(color2);
    for (let i = 0; i < 3; i++) {
      hsl1[i] += factor * (hsl2[i] - hsl1[i]);
    }
    return hsl2rgb(hsl1);
  }
  var lerpHSL = interpolateHSL;
  function randomize(color, diff) {
    if (!(diff instanceof Array)) {
      diff = Math.round(rng_default.getNormal(0, diff));
    }
    let result = color.slice();
    for (let i = 0; i < 3; i++) {
      result[i] += diff instanceof Array ? Math.round(rng_default.getNormal(0, diff[i])) : diff;
    }
    return result;
  }
  function rgb2hsl(color) {
    let r = color[0] / 255;
    let g = color[1] / 255;
    let b = color[2] / 255;
    let max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h = 0, s, l = (max + min) / 2;
    if (max == min) {
      s = 0;
    } else {
      let d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch (max) {
        case r:
          h = (g - b) / d + (g < b ? 6 : 0);
          break;
        case g:
          h = (b - r) / d + 2;
          break;
        case b:
          h = (r - g) / d + 4;
          break;
      }
      h /= 6;
    }
    return [h, s, l];
  }
  function hue2rgb(p, q, t) {
    if (t < 0)
      t += 1;
    if (t > 1)
      t -= 1;
    if (t < 1 / 6)
      return p + (q - p) * 6 * t;
    if (t < 1 / 2)
      return q;
    if (t < 2 / 3)
      return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  }
  function hsl2rgb(color) {
    let l = color[2];
    if (color[1] == 0) {
      l = Math.round(l * 255);
      return [l, l, l];
    } else {
      let s = color[1];
      let q = l < 0.5 ? l * (1 + s) : l + s - l * s;
      let p = 2 * l - q;
      let r = hue2rgb(p, q, color[0] + 1 / 3);
      let g = hue2rgb(p, q, color[0]);
      let b = hue2rgb(p, q, color[0] - 1 / 3);
      return [Math.round(r * 255), Math.round(g * 255), Math.round(b * 255)];
    }
  }
  function toRGB(color) {
    let clamped = color.map((x) => clamp(x, 0, 255));
    return `rgb(${clamped.join(",")})`;
  }
  function toHex(color) {
    let clamped = color.map((x) => clamp(x, 0, 255).toString(16).padStart(2, "0"));
    return `#${clamped.join("")}`;
  }
  var CACHE = {
    "black": [0, 0, 0],
    "navy": [0, 0, 128],
    "darkblue": [0, 0, 139],
    "mediumblue": [0, 0, 205],
    "blue": [0, 0, 255],
    "darkgreen": [0, 100, 0],
    "green": [0, 128, 0],
    "teal": [0, 128, 128],
    "darkcyan": [0, 139, 139],
    "deepskyblue": [0, 191, 255],
    "darkturquoise": [0, 206, 209],
    "mediumspringgreen": [0, 250, 154],
    "lime": [0, 255, 0],
    "springgreen": [0, 255, 127],
    "aqua": [0, 255, 255],
    "cyan": [0, 255, 255],
    "midnightblue": [25, 25, 112],
    "dodgerblue": [30, 144, 255],
    "forestgreen": [34, 139, 34],
    "seagreen": [46, 139, 87],
    "darkslategray": [47, 79, 79],
    "darkslategrey": [47, 79, 79],
    "limegreen": [50, 205, 50],
    "mediumseagreen": [60, 179, 113],
    "turquoise": [64, 224, 208],
    "royalblue": [65, 105, 225],
    "steelblue": [70, 130, 180],
    "darkslateblue": [72, 61, 139],
    "mediumturquoise": [72, 209, 204],
    "indigo": [75, 0, 130],
    "darkolivegreen": [85, 107, 47],
    "cadetblue": [95, 158, 160],
    "cornflowerblue": [100, 149, 237],
    "mediumaquamarine": [102, 205, 170],
    "dimgray": [105, 105, 105],
    "dimgrey": [105, 105, 105],
    "slateblue": [106, 90, 205],
    "olivedrab": [107, 142, 35],
    "slategray": [112, 128, 144],
    "slategrey": [112, 128, 144],
    "lightslategray": [119, 136, 153],
    "lightslategrey": [119, 136, 153],
    "mediumslateblue": [123, 104, 238],
    "lawngreen": [124, 252, 0],
    "chartreuse": [127, 255, 0],
    "aquamarine": [127, 255, 212],
    "maroon": [128, 0, 0],
    "purple": [128, 0, 128],
    "olive": [128, 128, 0],
    "gray": [128, 128, 128],
    "grey": [128, 128, 128],
    "skyblue": [135, 206, 235],
    "lightskyblue": [135, 206, 250],
    "blueviolet": [138, 43, 226],
    "darkred": [139, 0, 0],
    "darkmagenta": [139, 0, 139],
    "saddlebrown": [139, 69, 19],
    "darkseagreen": [143, 188, 143],
    "lightgreen": [144, 238, 144],
    "mediumpurple": [147, 112, 216],
    "darkviolet": [148, 0, 211],
    "palegreen": [152, 251, 152],
    "darkorchid": [153, 50, 204],
    "yellowgreen": [154, 205, 50],
    "sienna": [160, 82, 45],
    "brown": [165, 42, 42],
    "darkgray": [169, 169, 169],
    "darkgrey": [169, 169, 169],
    "lightblue": [173, 216, 230],
    "greenyellow": [173, 255, 47],
    "paleturquoise": [175, 238, 238],
    "lightsteelblue": [176, 196, 222],
    "powderblue": [176, 224, 230],
    "firebrick": [178, 34, 34],
    "darkgoldenrod": [184, 134, 11],
    "mediumorchid": [186, 85, 211],
    "rosybrown": [188, 143, 143],
    "darkkhaki": [189, 183, 107],
    "silver": [192, 192, 192],
    "mediumvioletred": [199, 21, 133],
    "indianred": [205, 92, 92],
    "peru": [205, 133, 63],
    "chocolate": [210, 105, 30],
    "tan": [210, 180, 140],
    "lightgray": [211, 211, 211],
    "lightgrey": [211, 211, 211],
    "palevioletred": [216, 112, 147],
    "thistle": [216, 191, 216],
    "orchid": [218, 112, 214],
    "goldenrod": [218, 165, 32],
    "crimson": [220, 20, 60],
    "gainsboro": [220, 220, 220],
    "plum": [221, 160, 221],
    "burlywood": [222, 184, 135],
    "lightcyan": [224, 255, 255],
    "lavender": [230, 230, 250],
    "darksalmon": [233, 150, 122],
    "violet": [238, 130, 238],
    "palegoldenrod": [238, 232, 170],
    "lightcoral": [240, 128, 128],
    "khaki": [240, 230, 140],
    "aliceblue": [240, 248, 255],
    "honeydew": [240, 255, 240],
    "azure": [240, 255, 255],
    "sandybrown": [244, 164, 96],
    "wheat": [245, 222, 179],
    "beige": [245, 245, 220],
    "whitesmoke": [245, 245, 245],
    "mintcream": [245, 255, 250],
    "ghostwhite": [248, 248, 255],
    "salmon": [250, 128, 114],
    "antiquewhite": [250, 235, 215],
    "linen": [250, 240, 230],
    "lightgoldenrodyellow": [250, 250, 210],
    "oldlace": [253, 245, 230],
    "red": [255, 0, 0],
    "fuchsia": [255, 0, 255],
    "magenta": [255, 0, 255],
    "deeppink": [255, 20, 147],
    "orangered": [255, 69, 0],
    "tomato": [255, 99, 71],
    "hotpink": [255, 105, 180],
    "coral": [255, 127, 80],
    "darkorange": [255, 140, 0],
    "lightsalmon": [255, 160, 122],
    "orange": [255, 165, 0],
    "lightpink": [255, 182, 193],
    "pink": [255, 192, 203],
    "gold": [255, 215, 0],
    "peachpuff": [255, 218, 185],
    "navajowhite": [255, 222, 173],
    "moccasin": [255, 228, 181],
    "bisque": [255, 228, 196],
    "mistyrose": [255, 228, 225],
    "blanchedalmond": [255, 235, 205],
    "papayawhip": [255, 239, 213],
    "lavenderblush": [255, 240, 245],
    "seashell": [255, 245, 238],
    "cornsilk": [255, 248, 220],
    "lemonchiffon": [255, 250, 205],
    "floralwhite": [255, 250, 240],
    "snow": [255, 250, 250],
    "yellow": [255, 255, 0],
    "lightyellow": [255, 255, 224],
    "ivory": [255, 255, 240],
    "white": [255, 255, 255]
  };

  // node_modules/rot-js/lib/display/tile-gl.js
  var TileGL = class extends Backend {
    constructor() {
      super();
      this._uniforms = {};
      try {
        this._gl = this._initWebGL();
      } catch (e) {
        if (typeof e === "string") {
          alert(e);
        } else if (e instanceof Error) {
          alert(e.message);
        }
      }
    }
    static isSupported() {
      return !!document.createElement("canvas").getContext("webgl2", { preserveDrawingBuffer: true });
    }
    schedule(cb) {
      requestAnimationFrame(cb);
    }
    getContainer() {
      return this._gl.canvas;
    }
    setOptions(opts) {
      super.setOptions(opts);
      this._updateSize();
      let tileSet = this._options.tileSet;
      if (tileSet && "complete" in tileSet && !tileSet.complete) {
        tileSet.addEventListener("load", () => this._updateTexture(tileSet));
      } else {
        this._updateTexture(tileSet);
      }
    }
    draw(data, clearBefore) {
      const gl = this._gl;
      const opts = this._options;
      let [x, y, ch, fg, bg] = data;
      let scissorY = gl.canvas.height - (y + 1) * opts.tileHeight;
      gl.scissor(x * opts.tileWidth, scissorY, opts.tileWidth, opts.tileHeight);
      if (clearBefore) {
        if (opts.tileColorize) {
          gl.clearColor(0, 0, 0, 0);
        } else {
          gl.clearColor(...parseColor(bg));
        }
        gl.clear(gl.COLOR_BUFFER_BIT);
      }
      if (!ch) {
        return;
      }
      let chars = [].concat(ch);
      let bgs = [].concat(bg);
      let fgs = [].concat(fg);
      gl.uniform2fv(this._uniforms["targetPosRel"], [x, y]);
      for (let i = 0; i < chars.length; i++) {
        let tile = this._options.tileMap[chars[i]];
        if (!tile) {
          throw new Error(`Char "${chars[i]}" not found in tileMap`);
        }
        gl.uniform1f(this._uniforms["colorize"], opts.tileColorize ? 1 : 0);
        gl.uniform2fv(this._uniforms["tilesetPosAbs"], tile);
        if (opts.tileColorize) {
          gl.uniform4fv(this._uniforms["tint"], parseColor(fgs[i]));
          gl.uniform4fv(this._uniforms["bg"], parseColor(bgs[i]));
        }
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
    }
    clear() {
      const gl = this._gl;
      gl.clearColor(...parseColor(this._options.bg));
      gl.scissor(0, 0, gl.canvas.width, gl.canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT);
    }
    computeSize(availWidth, availHeight) {
      let width = Math.floor(availWidth / this._options.tileWidth);
      let height = Math.floor(availHeight / this._options.tileHeight);
      return [width, height];
    }
    computeFontSize() {
      throw new Error("Tile backend does not understand font size");
    }
    eventToPosition(x, y) {
      let canvas = this._gl.canvas;
      let rect = canvas.getBoundingClientRect();
      x -= rect.left;
      y -= rect.top;
      x *= canvas.width / rect.width;
      y *= canvas.height / rect.height;
      if (x < 0 || y < 0 || x >= canvas.width || y >= canvas.height) {
        return [-1, -1];
      }
      return this._normalizedEventToPosition(x, y);
    }
    _initWebGL() {
      let gl = document.createElement("canvas").getContext("webgl2", { preserveDrawingBuffer: true });
      window.gl = gl;
      let program = createProgram(gl, VS, FS);
      gl.useProgram(program);
      createQuad(gl);
      UNIFORMS.forEach((name) => this._uniforms[name] = gl.getUniformLocation(program, name));
      this._program = program;
      gl.enable(gl.BLEND);
      gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.enable(gl.SCISSOR_TEST);
      return gl;
    }
    _normalizedEventToPosition(x, y) {
      return [Math.floor(x / this._options.tileWidth), Math.floor(y / this._options.tileHeight)];
    }
    _updateSize() {
      const gl = this._gl;
      const opts = this._options;
      const canvasSize = [opts.width * opts.tileWidth, opts.height * opts.tileHeight];
      gl.canvas.width = canvasSize[0];
      gl.canvas.height = canvasSize[1];
      gl.viewport(0, 0, canvasSize[0], canvasSize[1]);
      gl.uniform2fv(this._uniforms["tileSize"], [opts.tileWidth, opts.tileHeight]);
      gl.uniform2fv(this._uniforms["targetSize"], canvasSize);
    }
    _updateTexture(tileSet) {
      createTexture(this._gl, tileSet);
    }
  };
  var UNIFORMS = ["targetPosRel", "tilesetPosAbs", "tileSize", "targetSize", "colorize", "bg", "tint"];
  var VS = `
#version 300 es

in vec2 tilePosRel;
out vec2 tilesetPosPx;

uniform vec2 tilesetPosAbs;
uniform vec2 tileSize;
uniform vec2 targetSize;
uniform vec2 targetPosRel;

void main() {
	vec2 targetPosPx = (targetPosRel + tilePosRel) * tileSize;
	vec2 targetPosNdc = ((targetPosPx / targetSize)-0.5)*2.0;
	targetPosNdc.y *= -1.0;

	gl_Position = vec4(targetPosNdc, 0.0, 1.0);
	tilesetPosPx = tilesetPosAbs + tilePosRel * tileSize;
}`.trim();
  var FS = `
#version 300 es
precision highp float;

in vec2 tilesetPosPx;
out vec4 fragColor;
uniform sampler2D image;
uniform bool colorize;
uniform vec4 bg;
uniform vec4 tint;

void main() {
	fragColor = vec4(0, 0, 0, 1);

	vec4 texel = texelFetch(image, ivec2(tilesetPosPx), 0);

	if (colorize) {
		texel.rgb = tint.a * tint.rgb + (1.0-tint.a) * texel.rgb;
		fragColor.rgb = texel.a*texel.rgb + (1.0-texel.a)*bg.rgb;
		fragColor.a = texel.a + (1.0-texel.a)*bg.a;
	} else {
		fragColor = texel;
	}
}`.trim();
  function createProgram(gl, vss, fss) {
    const vs = gl.createShader(gl.VERTEX_SHADER);
    gl.shaderSource(vs, vss);
    gl.compileShader(vs);
    if (!gl.getShaderParameter(vs, gl.COMPILE_STATUS)) {
      throw new Error(gl.getShaderInfoLog(vs) || "");
    }
    const fs = gl.createShader(gl.FRAGMENT_SHADER);
    gl.shaderSource(fs, fss);
    gl.compileShader(fs);
    if (!gl.getShaderParameter(fs, gl.COMPILE_STATUS)) {
      throw new Error(gl.getShaderInfoLog(fs) || "");
    }
    const p = gl.createProgram();
    gl.attachShader(p, vs);
    gl.attachShader(p, fs);
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(p) || "");
    }
    return p;
  }
  function createQuad(gl) {
    const pos = new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, pos, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  }
  function createTexture(gl, data) {
    let t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, data);
    return t;
  }
  var colorCache = {};
  function parseColor(color) {
    if (!(color in colorCache)) {
      let parsed;
      if (color == "transparent") {
        parsed = [0, 0, 0, 0];
      } else if (color.indexOf("rgba") > -1) {
        parsed = (color.match(/[\d.]+/g) || []).map(Number);
        for (let i = 0; i < 3; i++) {
          parsed[i] = parsed[i] / 255;
        }
      } else {
        parsed = fromString(color).map(($) => $ / 255);
        parsed.push(1);
      }
      colorCache[color] = parsed;
    }
    return colorCache[color];
  }

  // node_modules/rot-js/lib/display/term.js
  function clearToAnsi(bg) {
    return `\x1B[0;48;5;${termcolor(bg)}m\x1B[2J`;
  }
  function colorToAnsi(fg, bg) {
    return `\x1B[0;38;5;${termcolor(fg)};48;5;${termcolor(bg)}m`;
  }
  function positionToAnsi(x, y) {
    return `\x1B[${y + 1};${x + 1}H`;
  }
  function termcolor(color) {
    const SRC_COLORS = 256;
    const DST_COLORS = 6;
    const COLOR_RATIO = DST_COLORS / SRC_COLORS;
    let rgb = fromString(color);
    let r = Math.floor(rgb[0] * COLOR_RATIO);
    let g = Math.floor(rgb[1] * COLOR_RATIO);
    let b = Math.floor(rgb[2] * COLOR_RATIO);
    return r * 36 + g * 6 + b * 1 + 16;
  }
  var Term = class extends Backend {
    constructor() {
      super();
      this._offset = [0, 0];
      this._cursor = [-1, -1];
      this._lastColor = "";
    }
    schedule(cb) {
      setTimeout(cb, 1e3 / 60);
    }
    setOptions(options) {
      super.setOptions(options);
      let size = [options.width, options.height];
      let avail = this.computeSize();
      this._offset = avail.map((val, index) => Math.floor((val - size[index]) / 2));
    }
    clear() {
      process.stdout.write(clearToAnsi(this._options.bg));
    }
    draw(data, clearBefore) {
      let [x, y, ch, fg, bg] = data;
      let dx = this._offset[0] + x;
      let dy = this._offset[1] + y;
      let size = this.computeSize();
      if (dx < 0 || dx >= size[0]) {
        return;
      }
      if (dy < 0 || dy >= size[1]) {
        return;
      }
      if (dx !== this._cursor[0] || dy !== this._cursor[1]) {
        process.stdout.write(positionToAnsi(dx, dy));
        this._cursor[0] = dx;
        this._cursor[1] = dy;
      }
      if (clearBefore) {
        if (!ch) {
          ch = " ";
        }
      }
      if (!ch) {
        return;
      }
      let newColor = colorToAnsi(fg, bg);
      if (newColor !== this._lastColor) {
        process.stdout.write(newColor);
        this._lastColor = newColor;
      }
      if (ch != "	") {
        let chars = [].concat(ch);
        process.stdout.write(chars[0]);
      }
      this._cursor[0]++;
      if (this._cursor[0] >= size[0]) {
        this._cursor[0] = 0;
        this._cursor[1]++;
      }
    }
    computeFontSize() {
      throw new Error("Terminal backend has no notion of font size");
    }
    eventToPosition(x, y) {
      return [x, y];
    }
    computeSize() {
      return [process.stdout.columns, process.stdout.rows];
    }
  };

  // node_modules/rot-js/lib/text.js
  var text_exports = {};
  __export(text_exports, {
    TYPE_BG: () => TYPE_BG,
    TYPE_FG: () => TYPE_FG,
    TYPE_NEWLINE: () => TYPE_NEWLINE,
    TYPE_TEXT: () => TYPE_TEXT,
    measure: () => measure,
    tokenize: () => tokenize
  });
  var RE_COLORS = /%([bc]){([^}]*)}/g;
  var TYPE_TEXT = 0;
  var TYPE_NEWLINE = 1;
  var TYPE_FG = 2;
  var TYPE_BG = 3;
  function measure(str, maxWidth) {
    let result = { width: 0, height: 1 };
    let tokens = tokenize(str, maxWidth);
    let lineWidth = 0;
    for (let i = 0; i < tokens.length; i++) {
      let token = tokens[i];
      switch (token.type) {
        case TYPE_TEXT:
          lineWidth += token.value.length;
          break;
        case TYPE_NEWLINE:
          result.height++;
          result.width = Math.max(result.width, lineWidth);
          lineWidth = 0;
          break;
      }
    }
    result.width = Math.max(result.width, lineWidth);
    return result;
  }
  function tokenize(str, maxWidth) {
    let result = [];
    let offset = 0;
    str.replace(RE_COLORS, function(match, type, name, index) {
      let part2 = str.substring(offset, index);
      if (part2.length) {
        result.push({
          type: TYPE_TEXT,
          value: part2
        });
      }
      result.push({
        type: type == "c" ? TYPE_FG : TYPE_BG,
        value: name.trim()
      });
      offset = index + match.length;
      return "";
    });
    let part = str.substring(offset);
    if (part.length) {
      result.push({
        type: TYPE_TEXT,
        value: part
      });
    }
    return breakLines(result, maxWidth);
  }
  function breakLines(tokens, maxWidth) {
    if (!maxWidth) {
      maxWidth = Infinity;
    }
    let i = 0;
    let lineLength = 0;
    let lastTokenWithSpace = -1;
    while (i < tokens.length) {
      let token = tokens[i];
      if (token.type == TYPE_NEWLINE) {
        lineLength = 0;
        lastTokenWithSpace = -1;
      }
      if (token.type != TYPE_TEXT) {
        i++;
        continue;
      }
      while (lineLength == 0 && token.value.charAt(0) == " ") {
        token.value = token.value.substring(1);
      }
      let index = token.value.indexOf("\n");
      if (index != -1) {
        token.value = breakInsideToken(tokens, i, index, true);
        let arr = token.value.split("");
        while (arr.length && arr[arr.length - 1] == " ") {
          arr.pop();
        }
        token.value = arr.join("");
      }
      if (!token.value.length) {
        tokens.splice(i, 1);
        continue;
      }
      if (lineLength + token.value.length > maxWidth) {
        let index2 = -1;
        while (1) {
          let nextIndex = token.value.indexOf(" ", index2 + 1);
          if (nextIndex == -1) {
            break;
          }
          if (lineLength + nextIndex > maxWidth) {
            break;
          }
          index2 = nextIndex;
        }
        if (index2 != -1) {
          token.value = breakInsideToken(tokens, i, index2, true);
        } else if (lastTokenWithSpace != -1) {
          let token2 = tokens[lastTokenWithSpace];
          let breakIndex = token2.value.lastIndexOf(" ");
          token2.value = breakInsideToken(tokens, lastTokenWithSpace, breakIndex, true);
          i = lastTokenWithSpace;
        } else {
          token.value = breakInsideToken(tokens, i, maxWidth - lineLength, false);
        }
      } else {
        lineLength += token.value.length;
        if (token.value.indexOf(" ") != -1) {
          lastTokenWithSpace = i;
        }
      }
      i++;
    }
    tokens.push({ type: TYPE_NEWLINE });
    let lastTextToken = null;
    for (let i2 = 0; i2 < tokens.length; i2++) {
      let token = tokens[i2];
      switch (token.type) {
        case TYPE_TEXT:
          lastTextToken = token;
          break;
        case TYPE_NEWLINE:
          if (lastTextToken) {
            let arr = lastTextToken.value.split("");
            while (arr.length && arr[arr.length - 1] == " ") {
              arr.pop();
            }
            lastTextToken.value = arr.join("");
          }
          lastTextToken = null;
          break;
      }
    }
    tokens.pop();
    return tokens;
  }
  function breakInsideToken(tokens, tokenIndex, breakIndex, removeBreakChar) {
    let newBreakToken = {
      type: TYPE_NEWLINE
    };
    let newTextToken = {
      type: TYPE_TEXT,
      value: tokens[tokenIndex].value.substring(breakIndex + (removeBreakChar ? 1 : 0))
    };
    tokens.splice(tokenIndex + 1, 0, newBreakToken, newTextToken);
    return tokens[tokenIndex].value.substring(0, breakIndex);
  }

  // node_modules/rot-js/lib/constants.js
  var DEFAULT_WIDTH = 80;
  var DEFAULT_HEIGHT = 25;
  var DIRS = {
    4: [[0, -1], [1, 0], [0, 1], [-1, 0]],
    8: [[0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1]],
    6: [[-1, -1], [1, -1], [2, 0], [1, 1], [-1, 1], [-2, 0]]
  };
  var KEYS = {
    /** Cancel key. */
    VK_CANCEL: 3,
    /** Help key. */
    VK_HELP: 6,
    /** Backspace key. */
    VK_BACK_SPACE: 8,
    /** Tab key. */
    VK_TAB: 9,
    /** 5 key on Numpad when NumLock is unlocked. Or on Mac, clear key which is positioned at NumLock key. */
    VK_CLEAR: 12,
    /** Return/enter key on the main keyboard. */
    VK_RETURN: 13,
    /** Reserved, but not used. */
    VK_ENTER: 14,
    /** Shift key. */
    VK_SHIFT: 16,
    /** Control key. */
    VK_CONTROL: 17,
    /** Alt (Option on Mac) key. */
    VK_ALT: 18,
    /** Pause key. */
    VK_PAUSE: 19,
    /** Caps lock. */
    VK_CAPS_LOCK: 20,
    /** Escape key. */
    VK_ESCAPE: 27,
    /** Space bar. */
    VK_SPACE: 32,
    /** Page Up key. */
    VK_PAGE_UP: 33,
    /** Page Down key. */
    VK_PAGE_DOWN: 34,
    /** End key. */
    VK_END: 35,
    /** Home key. */
    VK_HOME: 36,
    /** Left arrow. */
    VK_LEFT: 37,
    /** Up arrow. */
    VK_UP: 38,
    /** Right arrow. */
    VK_RIGHT: 39,
    /** Down arrow. */
    VK_DOWN: 40,
    /** Print Screen key. */
    VK_PRINTSCREEN: 44,
    /** Ins(ert) key. */
    VK_INSERT: 45,
    /** Del(ete) key. */
    VK_DELETE: 46,
    /***/
    VK_0: 48,
    /***/
    VK_1: 49,
    /***/
    VK_2: 50,
    /***/
    VK_3: 51,
    /***/
    VK_4: 52,
    /***/
    VK_5: 53,
    /***/
    VK_6: 54,
    /***/
    VK_7: 55,
    /***/
    VK_8: 56,
    /***/
    VK_9: 57,
    /** Colon (:) key. Requires Gecko 15.0 */
    VK_COLON: 58,
    /** Semicolon (;) key. */
    VK_SEMICOLON: 59,
    /** Less-than (<) key. Requires Gecko 15.0 */
    VK_LESS_THAN: 60,
    /** Equals (=) key. */
    VK_EQUALS: 61,
    /** Greater-than (>) key. Requires Gecko 15.0 */
    VK_GREATER_THAN: 62,
    /** Question mark (?) key. Requires Gecko 15.0 */
    VK_QUESTION_MARK: 63,
    /** Atmark (@) key. Requires Gecko 15.0 */
    VK_AT: 64,
    /***/
    VK_A: 65,
    /***/
    VK_B: 66,
    /***/
    VK_C: 67,
    /***/
    VK_D: 68,
    /***/
    VK_E: 69,
    /***/
    VK_F: 70,
    /***/
    VK_G: 71,
    /***/
    VK_H: 72,
    /***/
    VK_I: 73,
    /***/
    VK_J: 74,
    /***/
    VK_K: 75,
    /***/
    VK_L: 76,
    /***/
    VK_M: 77,
    /***/
    VK_N: 78,
    /***/
    VK_O: 79,
    /***/
    VK_P: 80,
    /***/
    VK_Q: 81,
    /***/
    VK_R: 82,
    /***/
    VK_S: 83,
    /***/
    VK_T: 84,
    /***/
    VK_U: 85,
    /***/
    VK_V: 86,
    /***/
    VK_W: 87,
    /***/
    VK_X: 88,
    /***/
    VK_Y: 89,
    /***/
    VK_Z: 90,
    /***/
    VK_CONTEXT_MENU: 93,
    /** 0 on the numeric keypad. */
    VK_NUMPAD0: 96,
    /** 1 on the numeric keypad. */
    VK_NUMPAD1: 97,
    /** 2 on the numeric keypad. */
    VK_NUMPAD2: 98,
    /** 3 on the numeric keypad. */
    VK_NUMPAD3: 99,
    /** 4 on the numeric keypad. */
    VK_NUMPAD4: 100,
    /** 5 on the numeric keypad. */
    VK_NUMPAD5: 101,
    /** 6 on the numeric keypad. */
    VK_NUMPAD6: 102,
    /** 7 on the numeric keypad. */
    VK_NUMPAD7: 103,
    /** 8 on the numeric keypad. */
    VK_NUMPAD8: 104,
    /** 9 on the numeric keypad. */
    VK_NUMPAD9: 105,
    /** * on the numeric keypad. */
    VK_MULTIPLY: 106,
    /** + on the numeric keypad. */
    VK_ADD: 107,
    /***/
    VK_SEPARATOR: 108,
    /** - on the numeric keypad. */
    VK_SUBTRACT: 109,
    /** Decimal point on the numeric keypad. */
    VK_DECIMAL: 110,
    /** / on the numeric keypad. */
    VK_DIVIDE: 111,
    /** F1 key. */
    VK_F1: 112,
    /** F2 key. */
    VK_F2: 113,
    /** F3 key. */
    VK_F3: 114,
    /** F4 key. */
    VK_F4: 115,
    /** F5 key. */
    VK_F5: 116,
    /** F6 key. */
    VK_F6: 117,
    /** F7 key. */
    VK_F7: 118,
    /** F8 key. */
    VK_F8: 119,
    /** F9 key. */
    VK_F9: 120,
    /** F10 key. */
    VK_F10: 121,
    /** F11 key. */
    VK_F11: 122,
    /** F12 key. */
    VK_F12: 123,
    /** F13 key. */
    VK_F13: 124,
    /** F14 key. */
    VK_F14: 125,
    /** F15 key. */
    VK_F15: 126,
    /** F16 key. */
    VK_F16: 127,
    /** F17 key. */
    VK_F17: 128,
    /** F18 key. */
    VK_F18: 129,
    /** F19 key. */
    VK_F19: 130,
    /** F20 key. */
    VK_F20: 131,
    /** F21 key. */
    VK_F21: 132,
    /** F22 key. */
    VK_F22: 133,
    /** F23 key. */
    VK_F23: 134,
    /** F24 key. */
    VK_F24: 135,
    /** Num Lock key. */
    VK_NUM_LOCK: 144,
    /** Scroll Lock key. */
    VK_SCROLL_LOCK: 145,
    /** Circumflex (^) key. Requires Gecko 15.0 */
    VK_CIRCUMFLEX: 160,
    /** Exclamation (!) key. Requires Gecko 15.0 */
    VK_EXCLAMATION: 161,
    /** Double quote () key. Requires Gecko 15.0 */
    VK_DOUBLE_QUOTE: 162,
    /** Hash (#) key. Requires Gecko 15.0 */
    VK_HASH: 163,
    /** Dollar sign ($) key. Requires Gecko 15.0 */
    VK_DOLLAR: 164,
    /** Percent (%) key. Requires Gecko 15.0 */
    VK_PERCENT: 165,
    /** Ampersand (&) key. Requires Gecko 15.0 */
    VK_AMPERSAND: 166,
    /** Underscore (_) key. Requires Gecko 15.0 */
    VK_UNDERSCORE: 167,
    /** Open parenthesis (() key. Requires Gecko 15.0 */
    VK_OPEN_PAREN: 168,
    /** Close parenthesis ()) key. Requires Gecko 15.0 */
    VK_CLOSE_PAREN: 169,
    /* Asterisk (*) key. Requires Gecko 15.0 */
    VK_ASTERISK: 170,
    /** Plus (+) key. Requires Gecko 15.0 */
    VK_PLUS: 171,
    /** Pipe (|) key. Requires Gecko 15.0 */
    VK_PIPE: 172,
    /** Hyphen-US/docs/Minus (-) key. Requires Gecko 15.0 */
    VK_HYPHEN_MINUS: 173,
    /** Open curly bracket ({) key. Requires Gecko 15.0 */
    VK_OPEN_CURLY_BRACKET: 174,
    /** Close curly bracket (}) key. Requires Gecko 15.0 */
    VK_CLOSE_CURLY_BRACKET: 175,
    /** Tilde (~) key. Requires Gecko 15.0 */
    VK_TILDE: 176,
    /** Comma (,) key. */
    VK_COMMA: 188,
    /** Period (.) key. */
    VK_PERIOD: 190,
    /** Slash (/) key. */
    VK_SLASH: 191,
    /** Back tick (`) key. */
    VK_BACK_QUOTE: 192,
    /** Open square bracket ([) key. */
    VK_OPEN_BRACKET: 219,
    /** Back slash (\) key. */
    VK_BACK_SLASH: 220,
    /** Close square bracket (]) key. */
    VK_CLOSE_BRACKET: 221,
    /** Quote (''') key. */
    VK_QUOTE: 222,
    /** Meta key on Linux, Command key on Mac. */
    VK_META: 224,
    /** AltGr key on Linux. Requires Gecko 15.0 */
    VK_ALTGR: 225,
    /** Windows logo key on Windows. Or Super or Hyper key on Linux. Requires Gecko 15.0 */
    VK_WIN: 91,
    /** Linux support for this keycode was added in Gecko 4.0. */
    VK_KANA: 21,
    /** Linux support for this keycode was added in Gecko 4.0. */
    VK_HANGUL: 21,
    /** 英数 key on Japanese Mac keyboard. Requires Gecko 15.0 */
    VK_EISU: 22,
    /** Linux support for this keycode was added in Gecko 4.0. */
    VK_JUNJA: 23,
    /** Linux support for this keycode was added in Gecko 4.0. */
    VK_FINAL: 24,
    /** Linux support for this keycode was added in Gecko 4.0. */
    VK_HANJA: 25,
    /** Linux support for this keycode was added in Gecko 4.0. */
    VK_KANJI: 25,
    /** Linux support for this keycode was added in Gecko 4.0. */
    VK_CONVERT: 28,
    /** Linux support for this keycode was added in Gecko 4.0. */
    VK_NONCONVERT: 29,
    /** Linux support for this keycode was added in Gecko 4.0. */
    VK_ACCEPT: 30,
    /** Linux support for this keycode was added in Gecko 4.0. */
    VK_MODECHANGE: 31,
    /** Linux support for this keycode was added in Gecko 4.0. */
    VK_SELECT: 41,
    /** Linux support for this keycode was added in Gecko 4.0. */
    VK_PRINT: 42,
    /** Linux support for this keycode was added in Gecko 4.0. */
    VK_EXECUTE: 43,
    /** Linux support for this keycode was added in Gecko 4.0.	 */
    VK_SLEEP: 95
  };

  // node_modules/rot-js/lib/display/display.js
  var BACKENDS = {
    "hex": Hex,
    "rect": Rect,
    "tile": Tile,
    "tile-gl": TileGL,
    "term": Term
  };
  var DEFAULT_OPTIONS = {
    width: DEFAULT_WIDTH,
    height: DEFAULT_HEIGHT,
    transpose: false,
    layout: "rect",
    fontSize: 15,
    spacing: 1,
    border: 0,
    forceSquareRatio: false,
    fontFamily: "monospace",
    fontStyle: "",
    fg: "#ccc",
    bg: "#000",
    tileWidth: 32,
    tileHeight: 32,
    tileMap: {},
    tileSet: null,
    tileColorize: false
  };
  var Display = class {
    constructor(options = {}) {
      this._data = {};
      this._dirty = false;
      this._options = {};
      options = Object.assign({}, DEFAULT_OPTIONS, options);
      this.setOptions(options);
      this.DEBUG = this.DEBUG.bind(this);
      this._tick = this._tick.bind(this);
      this._backend.schedule(this._tick);
    }
    /**
     * Debug helper, ideal as a map generator callback. Always bound to this.
     * @param {int} x
     * @param {int} y
     * @param {int} what
     */
    DEBUG(x, y, what) {
      let colors = [this._options.bg, this._options.fg];
      this.draw(x, y, null, null, colors[what % colors.length]);
    }
    /**
     * Clear the whole display (cover it with background color)
     */
    clear() {
      this._data = {};
      this._dirty = true;
    }
    /**
     * @see ROT.Display
     */
    setOptions(options) {
      Object.assign(this._options, options);
      if (options.width || options.height || options.fontSize || options.fontFamily || options.spacing || options.layout) {
        if (options.layout) {
          let ctor = BACKENDS[options.layout];
          this._backend = new ctor();
        }
        this._backend.setOptions(this._options);
        this._dirty = true;
      }
      return this;
    }
    /**
     * Returns currently set options
     */
    getOptions() {
      return this._options;
    }
    /**
     * Returns the DOM node of this display
     */
    getContainer() {
      return this._backend.getContainer();
    }
    /**
     * Compute the maximum width/height to fit into a set of given constraints
     * @param {int} availWidth Maximum allowed pixel width
     * @param {int} availHeight Maximum allowed pixel height
     * @returns {int[2]} cellWidth,cellHeight
     */
    computeSize(availWidth, availHeight) {
      return this._backend.computeSize(availWidth, availHeight);
    }
    /**
     * Compute the maximum font size to fit into a set of given constraints
     * @param {int} availWidth Maximum allowed pixel width
     * @param {int} availHeight Maximum allowed pixel height
     * @returns {int} fontSize
     */
    computeFontSize(availWidth, availHeight) {
      return this._backend.computeFontSize(availWidth, availHeight);
    }
    computeTileSize(availWidth, availHeight) {
      let width = Math.floor(availWidth / this._options.width);
      let height = Math.floor(availHeight / this._options.height);
      return [width, height];
    }
    /**
     * Convert a DOM event (mouse or touch) to map coordinates. Uses first touch for multi-touch.
     * @param {Event} e event
     * @returns {int[2]} -1 for values outside of the canvas
     */
    eventToPosition(e) {
      let x, y;
      if ("touches" in e) {
        x = e.touches[0].clientX;
        y = e.touches[0].clientY;
      } else {
        x = e.clientX;
        y = e.clientY;
      }
      return this._backend.eventToPosition(x, y);
    }
    /**
     * @param {int} x
     * @param {int} y
     * @param {string || string[]} ch One or more chars (will be overlapping themselves)
     * @param {string} [fg] foreground color
     * @param {string} [bg] background color
     */
    draw(x, y, ch, fg, bg) {
      if (!fg) {
        fg = this._options.fg;
      }
      if (!bg) {
        bg = this._options.bg;
      }
      let key = `${x},${y}`;
      this._data[key] = [x, y, ch, fg, bg];
      if (this._dirty === true) {
        return;
      }
      if (!this._dirty) {
        this._dirty = {};
      }
      this._dirty[key] = true;
    }
    /**
     * @param {int} x
     * @param {int} y
     * @param {string || string[]} ch One or more chars (will be overlapping themselves)
     * @param {string || null} [fg] foreground color
     * @param {string || null} [bg] background color
     */
    drawOver(x, y, ch, fg, bg) {
      const key = `${x},${y}`;
      const existing = this._data[key];
      if (existing) {
        existing[2] = ch || existing[2];
        existing[3] = fg || existing[3];
        existing[4] = bg || existing[4];
      } else {
        this.draw(x, y, ch, fg, bg);
      }
    }
    /**
     * Draws a text at given position. Optionally wraps at a maximum length. Currently does not work with hex layout.
     * @param {int} x
     * @param {int} y
     * @param {string} text May contain color/background format specifiers, %c{name}/%b{name}, both optional. %c{}/%b{} resets to default.
     * @param {int} [maxWidth] wrap at what width?
     * @returns {int} lines drawn
     */
    drawText(x, y, text, maxWidth) {
      let fg = null;
      let bg = null;
      let cx = x;
      let cy = y;
      let lines = 1;
      if (!maxWidth) {
        maxWidth = this._options.width - x;
      }
      let tokens = tokenize(text, maxWidth);
      while (tokens.length) {
        let token = tokens.shift();
        switch (token.type) {
          case TYPE_TEXT:
            let isSpace = false, isPrevSpace = false, isFullWidth = false, isPrevFullWidth = false;
            for (let i = 0; i < token.value.length; i++) {
              let cc = token.value.charCodeAt(i);
              let c = token.value.charAt(i);
              if (this._options.layout === "term") {
                let cch = cc >> 8;
                let isCJK = cch === 17 || cch >= 46 && cch <= 159 || cch >= 172 && cch <= 215 || cc >= 43360 && cc <= 43391;
                if (isCJK) {
                  this.draw(cx + 0, cy, c, fg, bg);
                  this.draw(cx + 1, cy, "	", fg, bg);
                  cx += 2;
                  continue;
                }
              }
              isFullWidth = cc > 65280 && cc < 65377 || cc > 65500 && cc < 65512 || cc > 65518;
              isSpace = c.charCodeAt(0) == 32 || c.charCodeAt(0) == 12288;
              if (isPrevFullWidth && !isFullWidth && !isSpace) {
                cx++;
              }
              if (isFullWidth && !isPrevSpace) {
                cx++;
              }
              this.draw(cx++, cy, c, fg, bg);
              isPrevSpace = isSpace;
              isPrevFullWidth = isFullWidth;
            }
            break;
          case TYPE_FG:
            fg = token.value || null;
            break;
          case TYPE_BG:
            bg = token.value || null;
            break;
          case TYPE_NEWLINE:
            cx = x;
            cy++;
            lines++;
            break;
        }
      }
      return lines;
    }
    /**
     * Timer tick: update dirty parts
     */
    _tick() {
      this._backend.schedule(this._tick);
      if (!this._dirty) {
        return;
      }
      if (this._dirty === true) {
        this._backend.clear();
        for (let id in this._data) {
          this._draw(id, false);
        }
      } else {
        for (let key in this._dirty) {
          this._draw(key, true);
        }
      }
      this._dirty = false;
    }
    /**
     * @param {string} key What to draw
     * @param {bool} clearBefore Is it necessary to clean before?
     */
    _draw(key, clearBefore) {
      let data = this._data[key];
      if (data[4] != this._options.bg) {
        clearBefore = true;
      }
      this._backend.draw(data, clearBefore);
    }
  };
  Display.Rect = Rect;
  Display.Hex = Hex;
  Display.Tile = Tile;
  Display.TileGL = TileGL;
  Display.Term = Term;

  // node_modules/rot-js/lib/stringgenerator.js
  var StringGenerator = class {
    constructor(options) {
      this._options = {
        words: false,
        order: 3,
        prior: 1e-3
      };
      Object.assign(this._options, options);
      this._boundary = String.fromCharCode(0);
      this._suffix = this._boundary;
      this._prefix = [];
      for (let i = 0; i < this._options.order; i++) {
        this._prefix.push(this._boundary);
      }
      this._priorValues = {};
      this._priorValues[this._boundary] = this._options.prior;
      this._data = {};
    }
    /**
     * Remove all learning data
     */
    clear() {
      this._data = {};
      this._priorValues = {};
    }
    /**
     * @returns {string} Generated string
     */
    generate() {
      let result = [this._sample(this._prefix)];
      while (result[result.length - 1] != this._boundary) {
        result.push(this._sample(result));
      }
      return this._join(result.slice(0, -1));
    }
    /**
     * Observe (learn) a string from a training set
     */
    observe(string) {
      let tokens = this._split(string);
      for (let i = 0; i < tokens.length; i++) {
        this._priorValues[tokens[i]] = this._options.prior;
      }
      tokens = this._prefix.concat(tokens).concat(this._suffix);
      for (let i = this._options.order; i < tokens.length; i++) {
        let context = tokens.slice(i - this._options.order, i);
        let event = tokens[i];
        for (let j = 0; j < context.length; j++) {
          let subcontext = context.slice(j);
          this._observeEvent(subcontext, event);
        }
      }
    }
    getStats() {
      let parts = [];
      let priorCount = Object.keys(this._priorValues).length;
      priorCount--;
      parts.push("distinct samples: " + priorCount);
      let dataCount = Object.keys(this._data).length;
      let eventCount = 0;
      for (let p in this._data) {
        eventCount += Object.keys(this._data[p]).length;
      }
      parts.push("dictionary size (contexts): " + dataCount);
      parts.push("dictionary size (events): " + eventCount);
      return parts.join(", ");
    }
    /**
     * @param {string}
     * @returns {string[]}
     */
    _split(str) {
      return str.split(this._options.words ? /\s+/ : "");
    }
    /**
     * @param {string[]}
     * @returns {string}
     */
    _join(arr) {
      return arr.join(this._options.words ? " " : "");
    }
    /**
     * @param {string[]} context
     * @param {string} event
     */
    _observeEvent(context, event) {
      let key = this._join(context);
      if (!(key in this._data)) {
        this._data[key] = {};
      }
      let data = this._data[key];
      if (!(event in data)) {
        data[event] = 0;
      }
      data[event]++;
    }
    /**
     * @param {string[]}
     * @returns {string}
     */
    _sample(context) {
      context = this._backoff(context);
      let key = this._join(context);
      let data = this._data[key];
      let available = {};
      if (this._options.prior) {
        for (let event in this._priorValues) {
          available[event] = this._priorValues[event];
        }
        for (let event in data) {
          available[event] += data[event];
        }
      } else {
        available = data;
      }
      return rng_default.getWeightedValue(available);
    }
    /**
     * @param {string[]}
     * @returns {string[]}
     */
    _backoff(context) {
      if (context.length > this._options.order) {
        context = context.slice(-this._options.order);
      } else if (context.length < this._options.order) {
        context = this._prefix.slice(0, this._options.order - context.length).concat(context);
      }
      while (!(this._join(context) in this._data) && context.length > 0) {
        context = context.slice(1);
      }
      return context;
    }
  };

  // node_modules/rot-js/lib/MinHeap.js
  var MinHeap = class {
    constructor() {
      this.heap = [];
      this.timestamp = 0;
    }
    lessThan(a, b) {
      return a.key == b.key ? a.timestamp < b.timestamp : a.key < b.key;
    }
    shift(v) {
      this.heap = this.heap.map(({ key, value, timestamp }) => ({ key: key + v, value, timestamp }));
    }
    len() {
      return this.heap.length;
    }
    push(value, key) {
      this.timestamp += 1;
      const loc = this.len();
      this.heap.push({ value, timestamp: this.timestamp, key });
      this.updateUp(loc);
    }
    pop() {
      if (this.len() == 0) {
        throw new Error("no element to pop");
      }
      const top = this.heap[0];
      if (this.len() > 1) {
        this.heap[0] = this.heap.pop();
        this.updateDown(0);
      } else {
        this.heap.pop();
      }
      return top;
    }
    find(v) {
      for (let i = 0; i < this.len(); i++) {
        if (v == this.heap[i].value) {
          return this.heap[i];
        }
      }
      return null;
    }
    remove(v) {
      let index = null;
      for (let i = 0; i < this.len(); i++) {
        if (v == this.heap[i].value) {
          index = i;
        }
      }
      if (index === null) {
        return false;
      }
      if (this.len() > 1) {
        let last = this.heap.pop();
        if (last.value != v) {
          this.heap[index] = last;
          this.updateDown(index);
        }
        return true;
      } else {
        this.heap.pop();
      }
      return true;
    }
    parentNode(x) {
      return Math.floor((x - 1) / 2);
    }
    leftChildNode(x) {
      return 2 * x + 1;
    }
    rightChildNode(x) {
      return 2 * x + 2;
    }
    existNode(x) {
      return x >= 0 && x < this.heap.length;
    }
    swap(x, y) {
      const t = this.heap[x];
      this.heap[x] = this.heap[y];
      this.heap[y] = t;
    }
    minNode(numbers) {
      const validnumbers = numbers.filter(this.existNode.bind(this));
      let minimal = validnumbers[0];
      for (const i of validnumbers) {
        if (this.lessThan(this.heap[i], this.heap[minimal])) {
          minimal = i;
        }
      }
      return minimal;
    }
    updateUp(x) {
      if (x == 0) {
        return;
      }
      const parent = this.parentNode(x);
      if (this.existNode(parent) && this.lessThan(this.heap[x], this.heap[parent])) {
        this.swap(x, parent);
        this.updateUp(parent);
      }
    }
    updateDown(x) {
      const leftChild = this.leftChildNode(x);
      const rightChild = this.rightChildNode(x);
      if (!this.existNode(leftChild)) {
        return;
      }
      const m = this.minNode([x, leftChild, rightChild]);
      if (m != x) {
        this.swap(x, m);
        this.updateDown(m);
      }
    }
    debugPrint() {
      console.log(this.heap);
    }
  };

  // node_modules/rot-js/lib/eventqueue.js
  var EventQueue = class {
    /**
     * @class Generic event queue: stores events and retrieves them based on their time
     */
    constructor() {
      this._time = 0;
      this._events = new MinHeap();
    }
    /**
     * @returns {number} Elapsed time
     */
    getTime() {
      return this._time;
    }
    /**
     * Clear all scheduled events
     */
    clear() {
      this._events = new MinHeap();
      return this;
    }
    /**
     * @param {?} event
     * @param {number} time
     */
    add(event, time) {
      this._events.push(event, time);
    }
    /**
     * Locates the nearest event, advances time if necessary. Returns that event and removes it from the queue.
     * @returns {? || null} The event previously added by addEvent, null if no event available
     */
    get() {
      if (!this._events.len()) {
        return null;
      }
      let { key: time, value: event } = this._events.pop();
      if (time > 0) {
        this._time += time;
        this._events.shift(-time);
      }
      return event;
    }
    /**
     * Get the time associated with the given event
     * @param {?} event
     * @returns {number} time
     */
    getEventTime(event) {
      const r = this._events.find(event);
      if (r) {
        const { key } = r;
        return key;
      }
      return void 0;
    }
    /**
     * Remove an event from the queue
     * @param {?} event
     * @returns {bool} success?
     */
    remove(event) {
      return this._events.remove(event);
    }
  };

  // node_modules/rot-js/lib/scheduler/scheduler.js
  var Scheduler = class {
    /**
     * @class Abstract scheduler
     */
    constructor() {
      this._queue = new EventQueue();
      this._repeat = [];
      this._current = null;
    }
    /**
     * @see ROT.EventQueue#getTime
     */
    getTime() {
      return this._queue.getTime();
    }
    /**
     * @param {?} item
     * @param {bool} repeat
     */
    add(item, repeat) {
      if (repeat) {
        this._repeat.push(item);
      }
      return this;
    }
    /**
     * Get the time the given item is scheduled for
     * @param {?} item
     * @returns {number} time
     */
    getTimeOf(item) {
      return this._queue.getEventTime(item);
    }
    /**
     * Clear all items
     */
    clear() {
      this._queue.clear();
      this._repeat = [];
      this._current = null;
      return this;
    }
    /**
     * Remove a previously added item
     * @param {?} item
     * @returns {bool} successful?
     */
    remove(item) {
      let result = this._queue.remove(item);
      let index = this._repeat.indexOf(item);
      if (index != -1) {
        this._repeat.splice(index, 1);
      }
      if (this._current == item) {
        this._current = null;
      }
      return result;
    }
    /**
     * Schedule next item
     * @returns {?}
     */
    next() {
      this._current = this._queue.get();
      return this._current;
    }
  };

  // node_modules/rot-js/lib/scheduler/simple.js
  var Simple = class extends Scheduler {
    add(item, repeat) {
      this._queue.add(item, 0);
      return super.add(item, repeat);
    }
    next() {
      if (this._current !== null && this._repeat.indexOf(this._current) != -1) {
        this._queue.add(this._current, 0);
      }
      return super.next();
    }
  };

  // node_modules/rot-js/lib/scheduler/speed.js
  var Speed = class extends Scheduler {
    /**
     * @param {object} item anything with "getSpeed" method
     * @param {bool} repeat
     * @param {number} [time=1/item.getSpeed()]
     * @see ROT.Scheduler#add
     */
    add(item, repeat, time) {
      this._queue.add(item, time !== void 0 ? time : 1 / item.getSpeed());
      return super.add(item, repeat);
    }
    /**
     * @see ROT.Scheduler#next
     */
    next() {
      if (this._current && this._repeat.indexOf(this._current) != -1) {
        this._queue.add(this._current, 1 / this._current.getSpeed());
      }
      return super.next();
    }
  };

  // node_modules/rot-js/lib/scheduler/action.js
  var Action = class extends Scheduler {
    constructor() {
      super();
      this._defaultDuration = 1;
      this._duration = this._defaultDuration;
    }
    /**
     * @param {object} item
     * @param {bool} repeat
     * @param {number} [time=1]
     * @see ROT.Scheduler#add
     */
    add(item, repeat, time) {
      this._queue.add(item, time || this._defaultDuration);
      return super.add(item, repeat);
    }
    clear() {
      this._duration = this._defaultDuration;
      return super.clear();
    }
    remove(item) {
      if (item == this._current) {
        this._duration = this._defaultDuration;
      }
      return super.remove(item);
    }
    /**
     * @see ROT.Scheduler#next
     */
    next() {
      if (this._current !== null && this._repeat.indexOf(this._current) != -1) {
        this._queue.add(this._current, this._duration || this._defaultDuration);
        this._duration = this._defaultDuration;
      }
      return super.next();
    }
    /**
     * Set duration for the active item
     */
    setDuration(time) {
      if (this._current) {
        this._duration = time;
      }
      return this;
    }
  };

  // node_modules/rot-js/lib/scheduler/index.js
  var scheduler_default = { Simple, Speed, Action };

  // node_modules/rot-js/lib/fov/fov.js
  var FOV = class {
    /**
     * @class Abstract FOV algorithm
     * @param {function} lightPassesCallback Does the light pass through x,y?
     * @param {object} [options]
     * @param {int} [options.topology=8] 4/6/8
     */
    constructor(lightPassesCallback, options = {}) {
      this._lightPasses = lightPassesCallback;
      this._options = Object.assign({ topology: 8 }, options);
    }
    /**
     * Return all neighbors in a concentric ring
     * @param {int} cx center-x
     * @param {int} cy center-y
     * @param {int} r range
     */
    _getCircle(cx, cy, r) {
      let result = [];
      let dirs, countFactor, startOffset;
      switch (this._options.topology) {
        case 4:
          countFactor = 1;
          startOffset = [0, 1];
          dirs = [
            DIRS[8][7],
            DIRS[8][1],
            DIRS[8][3],
            DIRS[8][5]
          ];
          break;
        case 6:
          dirs = DIRS[6];
          countFactor = 1;
          startOffset = [-1, 1];
          break;
        case 8:
          dirs = DIRS[4];
          countFactor = 2;
          startOffset = [-1, 1];
          break;
        default:
          throw new Error("Incorrect topology for FOV computation");
          break;
      }
      let x = cx + startOffset[0] * r;
      let y = cy + startOffset[1] * r;
      for (let i = 0; i < dirs.length; i++) {
        for (let j = 0; j < r * countFactor; j++) {
          result.push([x, y]);
          x += dirs[i][0];
          y += dirs[i][1];
        }
      }
      return result;
    }
  };

  // node_modules/rot-js/lib/fov/discrete-shadowcasting.js
  var DiscreteShadowcasting = class extends FOV {
    compute(x, y, R, callback) {
      callback(x, y, 0, 1);
      if (!this._lightPasses(x, y)) {
        return;
      }
      let DATA = [];
      let A, B, cx, cy, blocks;
      for (let r = 1; r <= R; r++) {
        let neighbors = this._getCircle(x, y, r);
        let angle = 360 / neighbors.length;
        for (let i = 0; i < neighbors.length; i++) {
          cx = neighbors[i][0];
          cy = neighbors[i][1];
          A = angle * (i - 0.5);
          B = A + angle;
          blocks = !this._lightPasses(cx, cy);
          if (this._visibleCoords(Math.floor(A), Math.ceil(B), blocks, DATA)) {
            callback(cx, cy, r, 1);
          }
          if (DATA.length == 2 && DATA[0] == 0 && DATA[1] == 360) {
            return;
          }
        }
      }
    }
    /**
     * @param {int} A start angle
     * @param {int} B end angle
     * @param {bool} blocks Does current cell block visibility?
     * @param {int[][]} DATA shadowed angle pairs
     */
    _visibleCoords(A, B, blocks, DATA) {
      if (A < 0) {
        let v1 = this._visibleCoords(0, B, blocks, DATA);
        let v2 = this._visibleCoords(360 + A, 360, blocks, DATA);
        return v1 || v2;
      }
      let index = 0;
      while (index < DATA.length && DATA[index] < A) {
        index++;
      }
      if (index == DATA.length) {
        if (blocks) {
          DATA.push(A, B);
        }
        return true;
      }
      let count = 0;
      if (index % 2) {
        while (index < DATA.length && DATA[index] < B) {
          index++;
          count++;
        }
        if (count == 0) {
          return false;
        }
        if (blocks) {
          if (count % 2) {
            DATA.splice(index - count, count, B);
          } else {
            DATA.splice(index - count, count);
          }
        }
        return true;
      } else {
        while (index < DATA.length && DATA[index] < B) {
          index++;
          count++;
        }
        if (A == DATA[index - count] && count == 1) {
          return false;
        }
        if (blocks) {
          if (count % 2) {
            DATA.splice(index - count, count, A);
          } else {
            DATA.splice(index - count, count, A, B);
          }
        }
        return true;
      }
    }
  };

  // node_modules/rot-js/lib/fov/precise-shadowcasting.js
  var PreciseShadowcasting = class extends FOV {
    compute(x, y, R, callback) {
      callback(x, y, 0, 1);
      if (!this._lightPasses(x, y)) {
        return;
      }
      let SHADOWS = [];
      let cx, cy, blocks, A1, A2, visibility;
      for (let r = 1; r <= R; r++) {
        let neighbors = this._getCircle(x, y, r);
        let neighborCount = neighbors.length;
        for (let i = 0; i < neighborCount; i++) {
          cx = neighbors[i][0];
          cy = neighbors[i][1];
          A1 = [i ? 2 * i - 1 : 2 * neighborCount - 1, 2 * neighborCount];
          A2 = [2 * i + 1, 2 * neighborCount];
          blocks = !this._lightPasses(cx, cy);
          visibility = this._checkVisibility(A1, A2, blocks, SHADOWS);
          if (visibility) {
            callback(cx, cy, r, visibility);
          }
          if (SHADOWS.length == 2 && SHADOWS[0][0] == 0 && SHADOWS[1][0] == SHADOWS[1][1]) {
            return;
          }
        }
      }
    }
    /**
     * @param {int[2]} A1 arc start
     * @param {int[2]} A2 arc end
     * @param {bool} blocks Does current arc block visibility?
     * @param {int[][]} SHADOWS list of active shadows
     */
    _checkVisibility(A1, A2, blocks, SHADOWS) {
      if (A1[0] > A2[0]) {
        let v1 = this._checkVisibility(A1, [A1[1], A1[1]], blocks, SHADOWS);
        let v2 = this._checkVisibility([0, 1], A2, blocks, SHADOWS);
        return (v1 + v2) / 2;
      }
      let index1 = 0, edge1 = false;
      while (index1 < SHADOWS.length) {
        let old = SHADOWS[index1];
        let diff = old[0] * A1[1] - A1[0] * old[1];
        if (diff >= 0) {
          if (diff == 0 && !(index1 % 2)) {
            edge1 = true;
          }
          break;
        }
        index1++;
      }
      let index2 = SHADOWS.length, edge2 = false;
      while (index2--) {
        let old = SHADOWS[index2];
        let diff = A2[0] * old[1] - old[0] * A2[1];
        if (diff >= 0) {
          if (diff == 0 && index2 % 2) {
            edge2 = true;
          }
          break;
        }
      }
      let visible = true;
      if (index1 == index2 && (edge1 || edge2)) {
        visible = false;
      } else if (edge1 && edge2 && index1 + 1 == index2 && index2 % 2) {
        visible = false;
      } else if (index1 > index2 && index1 % 2) {
        visible = false;
      }
      if (!visible) {
        return 0;
      }
      let visibleLength;
      let remove = index2 - index1 + 1;
      if (remove % 2) {
        if (index1 % 2) {
          let P = SHADOWS[index1];
          visibleLength = (A2[0] * P[1] - P[0] * A2[1]) / (P[1] * A2[1]);
          if (blocks) {
            SHADOWS.splice(index1, remove, A2);
          }
        } else {
          let P = SHADOWS[index2];
          visibleLength = (P[0] * A1[1] - A1[0] * P[1]) / (A1[1] * P[1]);
          if (blocks) {
            SHADOWS.splice(index1, remove, A1);
          }
        }
      } else {
        if (index1 % 2) {
          let P1 = SHADOWS[index1];
          let P2 = SHADOWS[index2];
          visibleLength = (P2[0] * P1[1] - P1[0] * P2[1]) / (P1[1] * P2[1]);
          if (blocks) {
            SHADOWS.splice(index1, remove);
          }
        } else {
          if (blocks) {
            SHADOWS.splice(index1, remove, A1, A2);
          }
          return 1;
        }
      }
      let arcLength = (A2[0] * A1[1] - A1[0] * A2[1]) / (A1[1] * A2[1]);
      return visibleLength / arcLength;
    }
  };

  // node_modules/rot-js/lib/fov/recursive-shadowcasting.js
  var OCTANTS = [
    [-1, 0, 0, 1],
    [0, -1, 1, 0],
    [0, -1, -1, 0],
    [-1, 0, 0, -1],
    [1, 0, 0, -1],
    [0, 1, -1, 0],
    [0, 1, 1, 0],
    [1, 0, 0, 1]
  ];
  var RecursiveShadowcasting = class extends FOV {
    /**
     * Compute visibility for a 360-degree circle
     * @param {int} x
     * @param {int} y
     * @param {int} R Maximum visibility radius
     * @param {function} callback
     */
    compute(x, y, R, callback) {
      callback(x, y, 0, 1);
      for (let i = 0; i < OCTANTS.length; i++) {
        this._renderOctant(x, y, OCTANTS[i], R, callback);
      }
    }
    /**
     * Compute visibility for a 180-degree arc
     * @param {int} x
     * @param {int} y
     * @param {int} R Maximum visibility radius
     * @param {int} dir Direction to look in (expressed in a ROT.DIRS value);
     * @param {function} callback
     */
    compute180(x, y, R, dir, callback) {
      callback(x, y, 0, 1);
      let previousOctant = (dir - 1 + 8) % 8;
      let nextPreviousOctant = (dir - 2 + 8) % 8;
      let nextOctant = (dir + 1 + 8) % 8;
      this._renderOctant(x, y, OCTANTS[nextPreviousOctant], R, callback);
      this._renderOctant(x, y, OCTANTS[previousOctant], R, callback);
      this._renderOctant(x, y, OCTANTS[dir], R, callback);
      this._renderOctant(x, y, OCTANTS[nextOctant], R, callback);
    }
    /**
     * Compute visibility for a 90-degree arc
     * @param {int} x
     * @param {int} y
     * @param {int} R Maximum visibility radius
     * @param {int} dir Direction to look in (expressed in a ROT.DIRS value);
     * @param {function} callback
     */
    compute90(x, y, R, dir, callback) {
      callback(x, y, 0, 1);
      let previousOctant = (dir - 1 + 8) % 8;
      this._renderOctant(x, y, OCTANTS[dir], R, callback);
      this._renderOctant(x, y, OCTANTS[previousOctant], R, callback);
    }
    /**
     * Render one octant (45-degree arc) of the viewshed
     * @param {int} x
     * @param {int} y
     * @param {int} octant Octant to be rendered
     * @param {int} R Maximum visibility radius
     * @param {function} callback
     */
    _renderOctant(x, y, octant, R, callback) {
      this._castVisibility(x, y, 1, 1, 0, R + 1, octant[0], octant[1], octant[2], octant[3], callback);
    }
    /**
     * Actually calculates the visibility
     * @param {int} startX The starting X coordinate
     * @param {int} startY The starting Y coordinate
     * @param {int} row The row to render
     * @param {float} visSlopeStart The slope to start at
     * @param {float} visSlopeEnd The slope to end at
     * @param {int} radius The radius to reach out to
     * @param {int} xx
     * @param {int} xy
     * @param {int} yx
     * @param {int} yy
     * @param {function} callback The callback to use when we hit a block that is visible
     */
    _castVisibility(startX, startY, row, visSlopeStart, visSlopeEnd, radius, xx, xy, yx, yy, callback) {
      if (visSlopeStart < visSlopeEnd) {
        return;
      }
      for (let i = row; i <= radius; i++) {
        let dx = -i - 1;
        let dy = -i;
        let blocked = false;
        let newStart = 0;
        while (dx <= 0) {
          dx += 1;
          let mapX = startX + dx * xx + dy * xy;
          let mapY = startY + dx * yx + dy * yy;
          let slopeStart = (dx - 0.5) / (dy + 0.5);
          let slopeEnd = (dx + 0.5) / (dy - 0.5);
          if (slopeEnd > visSlopeStart) {
            continue;
          }
          if (slopeStart < visSlopeEnd) {
            break;
          }
          if (dx * dx + dy * dy < radius * radius) {
            callback(mapX, mapY, i, 1);
          }
          if (!blocked) {
            if (!this._lightPasses(mapX, mapY) && i < radius) {
              blocked = true;
              this._castVisibility(startX, startY, i + 1, visSlopeStart, slopeStart, radius, xx, xy, yx, yy, callback);
              newStart = slopeEnd;
            }
          } else {
            if (!this._lightPasses(mapX, mapY)) {
              newStart = slopeEnd;
              continue;
            }
            blocked = false;
            visSlopeStart = newStart;
          }
        }
        if (blocked) {
          break;
        }
      }
    }
  };

  // node_modules/rot-js/lib/fov/index.js
  var fov_default = { DiscreteShadowcasting, PreciseShadowcasting, RecursiveShadowcasting };

  // node_modules/rot-js/lib/map/map.js
  var Map = class {
    /**
     * @class Base map generator
     * @param {int} [width=ROT.DEFAULT_WIDTH]
     * @param {int} [height=ROT.DEFAULT_HEIGHT]
     */
    constructor(width = DEFAULT_WIDTH, height = DEFAULT_HEIGHT) {
      this._width = width;
      this._height = height;
    }
    _fillMap(value) {
      let map = [];
      for (let i = 0; i < this._width; i++) {
        map.push([]);
        for (let j = 0; j < this._height; j++) {
          map[i].push(value);
        }
      }
      return map;
    }
  };

  // node_modules/rot-js/lib/map/arena.js
  var Arena = class extends Map {
    create(callback) {
      let w = this._width - 1;
      let h = this._height - 1;
      for (let i = 0; i <= w; i++) {
        for (let j = 0; j <= h; j++) {
          let empty = i && j && i < w && j < h;
          callback(i, j, empty ? 0 : 1);
        }
      }
      return this;
    }
  };

  // node_modules/rot-js/lib/map/dungeon.js
  var Dungeon = class extends Map {
    constructor(width, height) {
      super(width, height);
      this._rooms = [];
      this._corridors = [];
    }
    /**
     * Get all generated rooms
     * @returns {ROT.Map.Feature.Room[]}
     */
    getRooms() {
      return this._rooms;
    }
    /**
     * Get all generated corridors
     * @returns {ROT.Map.Feature.Corridor[]}
     */
    getCorridors() {
      return this._corridors;
    }
  };

  // node_modules/rot-js/lib/map/features.js
  var Feature = class {
  };
  var Room = class extends Feature {
    constructor(x1, y1, x2, y2, doorX, doorY) {
      super();
      this._x1 = x1;
      this._y1 = y1;
      this._x2 = x2;
      this._y2 = y2;
      this._doors = {};
      if (doorX !== void 0 && doorY !== void 0) {
        this.addDoor(doorX, doorY);
      }
    }
    /**
     * Room of random size, with a given doors and direction
     */
    static createRandomAt(x, y, dx, dy, options) {
      let min = options.roomWidth[0];
      let max = options.roomWidth[1];
      let width = rng_default.getUniformInt(min, max);
      min = options.roomHeight[0];
      max = options.roomHeight[1];
      let height = rng_default.getUniformInt(min, max);
      if (dx == 1) {
        let y2 = y - Math.floor(rng_default.getUniform() * height);
        return new this(x + 1, y2, x + width, y2 + height - 1, x, y);
      }
      if (dx == -1) {
        let y2 = y - Math.floor(rng_default.getUniform() * height);
        return new this(x - width, y2, x - 1, y2 + height - 1, x, y);
      }
      if (dy == 1) {
        let x2 = x - Math.floor(rng_default.getUniform() * width);
        return new this(x2, y + 1, x2 + width - 1, y + height, x, y);
      }
      if (dy == -1) {
        let x2 = x - Math.floor(rng_default.getUniform() * width);
        return new this(x2, y - height, x2 + width - 1, y - 1, x, y);
      }
      throw new Error("dx or dy must be 1 or -1");
    }
    /**
     * Room of random size, positioned around center coords
     */
    static createRandomCenter(cx, cy, options) {
      let min = options.roomWidth[0];
      let max = options.roomWidth[1];
      let width = rng_default.getUniformInt(min, max);
      min = options.roomHeight[0];
      max = options.roomHeight[1];
      let height = rng_default.getUniformInt(min, max);
      let x1 = cx - Math.floor(rng_default.getUniform() * width);
      let y1 = cy - Math.floor(rng_default.getUniform() * height);
      let x2 = x1 + width - 1;
      let y2 = y1 + height - 1;
      return new this(x1, y1, x2, y2);
    }
    /**
     * Room of random size within a given dimensions
     */
    static createRandom(availWidth, availHeight, options) {
      let min = options.roomWidth[0];
      let max = options.roomWidth[1];
      let width = rng_default.getUniformInt(min, max);
      min = options.roomHeight[0];
      max = options.roomHeight[1];
      let height = rng_default.getUniformInt(min, max);
      let left = availWidth - width - 1;
      let top = availHeight - height - 1;
      let x1 = 1 + Math.floor(rng_default.getUniform() * left);
      let y1 = 1 + Math.floor(rng_default.getUniform() * top);
      let x2 = x1 + width - 1;
      let y2 = y1 + height - 1;
      return new this(x1, y1, x2, y2);
    }
    addDoor(x, y) {
      this._doors[x + "," + y] = 1;
      return this;
    }
    /**
     * @param {function}
     */
    getDoors(cb) {
      for (let key in this._doors) {
        let parts = key.split(",");
        cb(parseInt(parts[0]), parseInt(parts[1]));
      }
      return this;
    }
    clearDoors() {
      this._doors = {};
      return this;
    }
    addDoors(isWallCallback) {
      let left = this._x1 - 1;
      let right = this._x2 + 1;
      let top = this._y1 - 1;
      let bottom = this._y2 + 1;
      for (let x = left; x <= right; x++) {
        for (let y = top; y <= bottom; y++) {
          if (x != left && x != right && y != top && y != bottom) {
            continue;
          }
          if (isWallCallback(x, y)) {
            continue;
          }
          this.addDoor(x, y);
        }
      }
      return this;
    }
    debug() {
      console.log("room", this._x1, this._y1, this._x2, this._y2);
    }
    isValid(isWallCallback, canBeDugCallback) {
      let left = this._x1 - 1;
      let right = this._x2 + 1;
      let top = this._y1 - 1;
      let bottom = this._y2 + 1;
      for (let x = left; x <= right; x++) {
        for (let y = top; y <= bottom; y++) {
          if (x == left || x == right || y == top || y == bottom) {
            if (!isWallCallback(x, y)) {
              return false;
            }
          } else {
            if (!canBeDugCallback(x, y)) {
              return false;
            }
          }
        }
      }
      return true;
    }
    /**
     * @param {function} digCallback Dig callback with a signature (x, y, value). Values: 0 = empty, 1 = wall, 2 = door. Multiple doors are allowed.
     */
    create(digCallback) {
      let left = this._x1 - 1;
      let right = this._x2 + 1;
      let top = this._y1 - 1;
      let bottom = this._y2 + 1;
      let value = 0;
      for (let x = left; x <= right; x++) {
        for (let y = top; y <= bottom; y++) {
          if (x + "," + y in this._doors) {
            value = 2;
          } else if (x == left || x == right || y == top || y == bottom) {
            value = 1;
          } else {
            value = 0;
          }
          digCallback(x, y, value);
        }
      }
    }
    getCenter() {
      return [Math.round((this._x1 + this._x2) / 2), Math.round((this._y1 + this._y2) / 2)];
    }
    getLeft() {
      return this._x1;
    }
    getRight() {
      return this._x2;
    }
    getTop() {
      return this._y1;
    }
    getBottom() {
      return this._y2;
    }
  };
  var Corridor = class extends Feature {
    constructor(startX, startY, endX, endY) {
      super();
      this._startX = startX;
      this._startY = startY;
      this._endX = endX;
      this._endY = endY;
      this._endsWithAWall = true;
    }
    static createRandomAt(x, y, dx, dy, options) {
      let min = options.corridorLength[0];
      let max = options.corridorLength[1];
      let length = rng_default.getUniformInt(min, max);
      return new this(x, y, x + dx * length, y + dy * length);
    }
    debug() {
      console.log("corridor", this._startX, this._startY, this._endX, this._endY);
    }
    isValid(isWallCallback, canBeDugCallback) {
      let sx = this._startX;
      let sy = this._startY;
      let dx = this._endX - sx;
      let dy = this._endY - sy;
      let length = 1 + Math.max(Math.abs(dx), Math.abs(dy));
      if (dx) {
        dx = dx / Math.abs(dx);
      }
      if (dy) {
        dy = dy / Math.abs(dy);
      }
      let nx = dy;
      let ny = -dx;
      let ok = true;
      for (let i = 0; i < length; i++) {
        let x = sx + i * dx;
        let y = sy + i * dy;
        if (!canBeDugCallback(x, y)) {
          ok = false;
        }
        if (!isWallCallback(x + nx, y + ny)) {
          ok = false;
        }
        if (!isWallCallback(x - nx, y - ny)) {
          ok = false;
        }
        if (!ok) {
          length = i;
          this._endX = x - dx;
          this._endY = y - dy;
          break;
        }
      }
      if (length == 0) {
        return false;
      }
      if (length == 1 && isWallCallback(this._endX + dx, this._endY + dy)) {
        return false;
      }
      let firstCornerBad = !isWallCallback(this._endX + dx + nx, this._endY + dy + ny);
      let secondCornerBad = !isWallCallback(this._endX + dx - nx, this._endY + dy - ny);
      this._endsWithAWall = isWallCallback(this._endX + dx, this._endY + dy);
      if ((firstCornerBad || secondCornerBad) && this._endsWithAWall) {
        return false;
      }
      return true;
    }
    /**
     * @param {function} digCallback Dig callback with a signature (x, y, value). Values: 0 = empty.
     */
    create(digCallback) {
      let sx = this._startX;
      let sy = this._startY;
      let dx = this._endX - sx;
      let dy = this._endY - sy;
      let length = 1 + Math.max(Math.abs(dx), Math.abs(dy));
      if (dx) {
        dx = dx / Math.abs(dx);
      }
      if (dy) {
        dy = dy / Math.abs(dy);
      }
      for (let i = 0; i < length; i++) {
        let x = sx + i * dx;
        let y = sy + i * dy;
        digCallback(x, y, 0);
      }
      return true;
    }
    createPriorityWalls(priorityWallCallback) {
      if (!this._endsWithAWall) {
        return;
      }
      let sx = this._startX;
      let sy = this._startY;
      let dx = this._endX - sx;
      let dy = this._endY - sy;
      if (dx) {
        dx = dx / Math.abs(dx);
      }
      if (dy) {
        dy = dy / Math.abs(dy);
      }
      let nx = dy;
      let ny = -dx;
      priorityWallCallback(this._endX + dx, this._endY + dy);
      priorityWallCallback(this._endX + nx, this._endY + ny);
      priorityWallCallback(this._endX - nx, this._endY - ny);
    }
  };

  // node_modules/rot-js/lib/map/uniform.js
  var Uniform = class extends Dungeon {
    constructor(width, height, options) {
      super(width, height);
      this._options = {
        roomWidth: [3, 9],
        roomHeight: [3, 5],
        roomDugPercentage: 0.1,
        timeLimit: 1e3
        /* we stop after this much time has passed (msec) */
      };
      Object.assign(this._options, options);
      this._map = [];
      this._dug = 0;
      this._roomAttempts = 20;
      this._corridorAttempts = 20;
      this._connected = [];
      this._unconnected = [];
      this._digCallback = this._digCallback.bind(this);
      this._canBeDugCallback = this._canBeDugCallback.bind(this);
      this._isWallCallback = this._isWallCallback.bind(this);
    }
    /**
     * Create a map. If the time limit has been hit, returns null.
     * @see ROT.Map#create
     */
    create(callback) {
      let t1 = Date.now();
      while (1) {
        let t2 = Date.now();
        if (t2 - t1 > this._options.timeLimit) {
          return null;
        }
        this._map = this._fillMap(1);
        this._dug = 0;
        this._rooms = [];
        this._unconnected = [];
        this._generateRooms();
        if (this._rooms.length < 2) {
          continue;
        }
        if (this._generateCorridors()) {
          break;
        }
      }
      if (callback) {
        for (let i = 0; i < this._width; i++) {
          for (let j = 0; j < this._height; j++) {
            callback(i, j, this._map[i][j]);
          }
        }
      }
      return this;
    }
    /**
     * Generates a suitable amount of rooms
     */
    _generateRooms() {
      let w = this._width - 2;
      let h = this._height - 2;
      let room;
      do {
        room = this._generateRoom();
        if (this._dug / (w * h) > this._options.roomDugPercentage) {
          break;
        }
      } while (room);
    }
    /**
     * Try to generate one room
     */
    _generateRoom() {
      let count = 0;
      while (count < this._roomAttempts) {
        count++;
        let room = Room.createRandom(this._width, this._height, this._options);
        if (!room.isValid(this._isWallCallback, this._canBeDugCallback)) {
          continue;
        }
        room.create(this._digCallback);
        this._rooms.push(room);
        return room;
      }
      return null;
    }
    /**
     * Generates connectors beween rooms
     * @returns {bool} success Was this attempt successfull?
     */
    _generateCorridors() {
      let cnt = 0;
      while (cnt < this._corridorAttempts) {
        cnt++;
        this._corridors = [];
        this._map = this._fillMap(1);
        for (let i = 0; i < this._rooms.length; i++) {
          let room = this._rooms[i];
          room.clearDoors();
          room.create(this._digCallback);
        }
        this._unconnected = rng_default.shuffle(this._rooms.slice());
        this._connected = [];
        if (this._unconnected.length) {
          this._connected.push(this._unconnected.pop());
        }
        while (1) {
          let connected = rng_default.getItem(this._connected);
          if (!connected) {
            break;
          }
          let room1 = this._closestRoom(this._unconnected, connected);
          if (!room1) {
            break;
          }
          let room2 = this._closestRoom(this._connected, room1);
          if (!room2) {
            break;
          }
          let ok = this._connectRooms(room1, room2);
          if (!ok) {
            break;
          }
          if (!this._unconnected.length) {
            return true;
          }
        }
      }
      return false;
    }
    /**
     * For a given room, find the closest one from the list
     */
    _closestRoom(rooms, room) {
      let dist = Infinity;
      let center = room.getCenter();
      let result = null;
      for (let i = 0; i < rooms.length; i++) {
        let r = rooms[i];
        let c = r.getCenter();
        let dx = c[0] - center[0];
        let dy = c[1] - center[1];
        let d = dx * dx + dy * dy;
        if (d < dist) {
          dist = d;
          result = r;
        }
      }
      return result;
    }
    _connectRooms(room1, room2) {
      let center1 = room1.getCenter();
      let center2 = room2.getCenter();
      let diffX = center2[0] - center1[0];
      let diffY = center2[1] - center1[1];
      let start;
      let end;
      let dirIndex1, dirIndex2, min, max, index;
      if (Math.abs(diffX) < Math.abs(diffY)) {
        dirIndex1 = diffY > 0 ? 2 : 0;
        dirIndex2 = (dirIndex1 + 2) % 4;
        min = room2.getLeft();
        max = room2.getRight();
        index = 0;
      } else {
        dirIndex1 = diffX > 0 ? 1 : 3;
        dirIndex2 = (dirIndex1 + 2) % 4;
        min = room2.getTop();
        max = room2.getBottom();
        index = 1;
      }
      start = this._placeInWall(room1, dirIndex1);
      if (!start) {
        return false;
      }
      if (start[index] >= min && start[index] <= max) {
        end = start.slice();
        let value = 0;
        switch (dirIndex2) {
          case 0:
            value = room2.getTop() - 1;
            break;
          case 1:
            value = room2.getRight() + 1;
            break;
          case 2:
            value = room2.getBottom() + 1;
            break;
          case 3:
            value = room2.getLeft() - 1;
            break;
        }
        end[(index + 1) % 2] = value;
        this._digLine([start, end]);
      } else if (start[index] < min - 1 || start[index] > max + 1) {
        let diff = start[index] - center2[index];
        let rotation = 0;
        switch (dirIndex2) {
          case 0:
          case 1:
            rotation = diff < 0 ? 3 : 1;
            break;
          case 2:
          case 3:
            rotation = diff < 0 ? 1 : 3;
            break;
        }
        dirIndex2 = (dirIndex2 + rotation) % 4;
        end = this._placeInWall(room2, dirIndex2);
        if (!end) {
          return false;
        }
        let mid = [0, 0];
        mid[index] = start[index];
        let index2 = (index + 1) % 2;
        mid[index2] = end[index2];
        this._digLine([start, mid, end]);
      } else {
        let index2 = (index + 1) % 2;
        end = this._placeInWall(room2, dirIndex2);
        if (!end) {
          return false;
        }
        let mid = Math.round((end[index2] + start[index2]) / 2);
        let mid1 = [0, 0];
        let mid2 = [0, 0];
        mid1[index] = start[index];
        mid1[index2] = mid;
        mid2[index] = end[index];
        mid2[index2] = mid;
        this._digLine([start, mid1, mid2, end]);
      }
      room1.addDoor(start[0], start[1]);
      room2.addDoor(end[0], end[1]);
      index = this._unconnected.indexOf(room1);
      if (index != -1) {
        this._unconnected.splice(index, 1);
        this._connected.push(room1);
      }
      index = this._unconnected.indexOf(room2);
      if (index != -1) {
        this._unconnected.splice(index, 1);
        this._connected.push(room2);
      }
      return true;
    }
    _placeInWall(room, dirIndex) {
      let start = [0, 0];
      let dir = [0, 0];
      let length = 0;
      switch (dirIndex) {
        case 0:
          dir = [1, 0];
          start = [room.getLeft(), room.getTop() - 1];
          length = room.getRight() - room.getLeft() + 1;
          break;
        case 1:
          dir = [0, 1];
          start = [room.getRight() + 1, room.getTop()];
          length = room.getBottom() - room.getTop() + 1;
          break;
        case 2:
          dir = [1, 0];
          start = [room.getLeft(), room.getBottom() + 1];
          length = room.getRight() - room.getLeft() + 1;
          break;
        case 3:
          dir = [0, 1];
          start = [room.getLeft() - 1, room.getTop()];
          length = room.getBottom() - room.getTop() + 1;
          break;
      }
      let avail = [];
      let lastBadIndex = -2;
      for (let i = 0; i < length; i++) {
        let x = start[0] + i * dir[0];
        let y = start[1] + i * dir[1];
        avail.push(null);
        let isWall = this._map[x][y] == 1;
        if (isWall) {
          if (lastBadIndex != i - 1) {
            avail[i] = [x, y];
          }
        } else {
          lastBadIndex = i;
          if (i) {
            avail[i - 1] = null;
          }
        }
      }
      for (let i = avail.length - 1; i >= 0; i--) {
        if (!avail[i]) {
          avail.splice(i, 1);
        }
      }
      return avail.length ? rng_default.getItem(avail) : null;
    }
    /**
     * Dig a polyline.
     */
    _digLine(points) {
      for (let i = 1; i < points.length; i++) {
        let start = points[i - 1];
        let end = points[i];
        let corridor = new Corridor(start[0], start[1], end[0], end[1]);
        corridor.create(this._digCallback);
        this._corridors.push(corridor);
      }
    }
    _digCallback(x, y, value) {
      this._map[x][y] = value;
      if (value == 0) {
        this._dug++;
      }
    }
    _isWallCallback(x, y) {
      if (x < 0 || y < 0 || x >= this._width || y >= this._height) {
        return false;
      }
      return this._map[x][y] == 1;
    }
    _canBeDugCallback(x, y) {
      if (x < 1 || y < 1 || x + 1 >= this._width || y + 1 >= this._height) {
        return false;
      }
      return this._map[x][y] == 1;
    }
  };

  // node_modules/rot-js/lib/map/cellular.js
  var Cellular = class extends Map {
    constructor(width, height, options = {}) {
      super(width, height);
      this._options = {
        born: [5, 6, 7, 8],
        survive: [4, 5, 6, 7, 8],
        topology: 8
      };
      this.setOptions(options);
      this._dirs = DIRS[this._options.topology];
      this._map = this._fillMap(0);
    }
    /**
     * Fill the map with random values
     * @param {float} probability Probability for a cell to become alive; 0 = all empty, 1 = all full
     */
    randomize(probability) {
      for (let i = 0; i < this._width; i++) {
        for (let j = 0; j < this._height; j++) {
          this._map[i][j] = rng_default.getUniform() < probability ? 1 : 0;
        }
      }
      return this;
    }
    /**
     * Change options.
     * @see ROT.Map.Cellular
     */
    setOptions(options) {
      Object.assign(this._options, options);
    }
    set(x, y, value) {
      this._map[x][y] = value;
    }
    create(callback) {
      let newMap = this._fillMap(0);
      let born = this._options.born;
      let survive = this._options.survive;
      for (let j = 0; j < this._height; j++) {
        let widthStep = 1;
        let widthStart = 0;
        if (this._options.topology == 6) {
          widthStep = 2;
          widthStart = j % 2;
        }
        for (let i = widthStart; i < this._width; i += widthStep) {
          let cur = this._map[i][j];
          let ncount = this._getNeighbors(i, j);
          if (cur && survive.indexOf(ncount) != -1) {
            newMap[i][j] = 1;
          } else if (!cur && born.indexOf(ncount) != -1) {
            newMap[i][j] = 1;
          }
        }
      }
      this._map = newMap;
      callback && this._serviceCallback(callback);
    }
    _serviceCallback(callback) {
      for (let j = 0; j < this._height; j++) {
        let widthStep = 1;
        let widthStart = 0;
        if (this._options.topology == 6) {
          widthStep = 2;
          widthStart = j % 2;
        }
        for (let i = widthStart; i < this._width; i += widthStep) {
          callback(i, j, this._map[i][j]);
        }
      }
    }
    /**
     * Get neighbor count at [i,j] in this._map
     */
    _getNeighbors(cx, cy) {
      let result = 0;
      for (let i = 0; i < this._dirs.length; i++) {
        let dir = this._dirs[i];
        let x = cx + dir[0];
        let y = cy + dir[1];
        if (x < 0 || x >= this._width || y < 0 || y >= this._height) {
          continue;
        }
        result += this._map[x][y] == 1 ? 1 : 0;
      }
      return result;
    }
    /**
     * Make sure every non-wall space is accessible.
     * @param {function} callback to call to display map when do
     * @param {int} value to consider empty space - defaults to 0
     * @param {function} callback to call when a new connection is made
     */
    connect(callback, value, connectionCallback) {
      if (!value)
        value = 0;
      let allFreeSpace = [];
      let notConnected = {};
      let widthStep = 1;
      let widthStarts = [0, 0];
      if (this._options.topology == 6) {
        widthStep = 2;
        widthStarts = [0, 1];
      }
      for (let y = 0; y < this._height; y++) {
        for (let x = widthStarts[y % 2]; x < this._width; x += widthStep) {
          if (this._freeSpace(x, y, value)) {
            let p = [x, y];
            notConnected[this._pointKey(p)] = p;
            allFreeSpace.push([x, y]);
          }
        }
      }
      let start = allFreeSpace[rng_default.getUniformInt(0, allFreeSpace.length - 1)];
      let key = this._pointKey(start);
      let connected = {};
      connected[key] = start;
      delete notConnected[key];
      this._findConnected(connected, notConnected, [start], false, value);
      while (Object.keys(notConnected).length > 0) {
        let p = this._getFromTo(connected, notConnected);
        let from = p[0];
        let to = p[1];
        let local = {};
        local[this._pointKey(from)] = from;
        this._findConnected(local, notConnected, [from], true, value);
        let tunnelFn = this._options.topology == 6 ? this._tunnelToConnected6 : this._tunnelToConnected;
        tunnelFn.call(this, to, from, connected, notConnected, value, connectionCallback);
        for (let k in local) {
          let pp = local[k];
          this._map[pp[0]][pp[1]] = value;
          connected[k] = pp;
          delete notConnected[k];
        }
      }
      callback && this._serviceCallback(callback);
    }
    /**
     * Find random points to connect. Search for the closest point in the larger space.
     * This is to minimize the length of the passage while maintaining good performance.
     */
    _getFromTo(connected, notConnected) {
      let from = [0, 0], to = [0, 0], d;
      let connectedKeys = Object.keys(connected);
      let notConnectedKeys = Object.keys(notConnected);
      for (let i = 0; i < 5; i++) {
        if (connectedKeys.length < notConnectedKeys.length) {
          let keys = connectedKeys;
          to = connected[keys[rng_default.getUniformInt(0, keys.length - 1)]];
          from = this._getClosest(to, notConnected);
        } else {
          let keys = notConnectedKeys;
          from = notConnected[keys[rng_default.getUniformInt(0, keys.length - 1)]];
          to = this._getClosest(from, connected);
        }
        d = (from[0] - to[0]) * (from[0] - to[0]) + (from[1] - to[1]) * (from[1] - to[1]);
        if (d < 64) {
          break;
        }
      }
      return [from, to];
    }
    _getClosest(point, space) {
      let minPoint = null;
      let minDist = null;
      for (let k in space) {
        let p = space[k];
        let d = (p[0] - point[0]) * (p[0] - point[0]) + (p[1] - point[1]) * (p[1] - point[1]);
        if (minDist == null || d < minDist) {
          minDist = d;
          minPoint = p;
        }
      }
      return minPoint;
    }
    _findConnected(connected, notConnected, stack, keepNotConnected, value) {
      while (stack.length > 0) {
        let p = stack.splice(0, 1)[0];
        let tests;
        if (this._options.topology == 6) {
          tests = [
            [p[0] + 2, p[1]],
            [p[0] + 1, p[1] - 1],
            [p[0] - 1, p[1] - 1],
            [p[0] - 2, p[1]],
            [p[0] - 1, p[1] + 1],
            [p[0] + 1, p[1] + 1]
          ];
        } else {
          tests = [
            [p[0] + 1, p[1]],
            [p[0] - 1, p[1]],
            [p[0], p[1] + 1],
            [p[0], p[1] - 1]
          ];
        }
        for (let i = 0; i < tests.length; i++) {
          let key = this._pointKey(tests[i]);
          if (connected[key] == null && this._freeSpace(tests[i][0], tests[i][1], value)) {
            connected[key] = tests[i];
            if (!keepNotConnected) {
              delete notConnected[key];
            }
            stack.push(tests[i]);
          }
        }
      }
    }
    _tunnelToConnected(to, from, connected, notConnected, value, connectionCallback) {
      let a, b;
      if (from[0] < to[0]) {
        a = from;
        b = to;
      } else {
        a = to;
        b = from;
      }
      for (let xx = a[0]; xx <= b[0]; xx++) {
        this._map[xx][a[1]] = value;
        let p = [xx, a[1]];
        let pkey = this._pointKey(p);
        connected[pkey] = p;
        delete notConnected[pkey];
      }
      if (connectionCallback && a[0] < b[0]) {
        connectionCallback(a, [b[0], a[1]]);
      }
      let x = b[0];
      if (from[1] < to[1]) {
        a = from;
        b = to;
      } else {
        a = to;
        b = from;
      }
      for (let yy = a[1]; yy < b[1]; yy++) {
        this._map[x][yy] = value;
        let p = [x, yy];
        let pkey = this._pointKey(p);
        connected[pkey] = p;
        delete notConnected[pkey];
      }
      if (connectionCallback && a[1] < b[1]) {
        connectionCallback([b[0], a[1]], [b[0], b[1]]);
      }
    }
    _tunnelToConnected6(to, from, connected, notConnected, value, connectionCallback) {
      let a, b;
      if (from[0] < to[0]) {
        a = from;
        b = to;
      } else {
        a = to;
        b = from;
      }
      let xx = a[0];
      let yy = a[1];
      while (!(xx == b[0] && yy == b[1])) {
        let stepWidth = 2;
        if (yy < b[1]) {
          yy++;
          stepWidth = 1;
        } else if (yy > b[1]) {
          yy--;
          stepWidth = 1;
        }
        if (xx < b[0]) {
          xx += stepWidth;
        } else if (xx > b[0]) {
          xx -= stepWidth;
        } else if (b[1] % 2) {
          xx -= stepWidth;
        } else {
          xx += stepWidth;
        }
        this._map[xx][yy] = value;
        let p = [xx, yy];
        let pkey = this._pointKey(p);
        connected[pkey] = p;
        delete notConnected[pkey];
      }
      if (connectionCallback) {
        connectionCallback(from, to);
      }
    }
    _freeSpace(x, y, value) {
      return x >= 0 && x < this._width && y >= 0 && y < this._height && this._map[x][y] == value;
    }
    _pointKey(p) {
      return p[0] + "." + p[1];
    }
  };

  // node_modules/rot-js/lib/map/digger.js
  var FEATURES = {
    "room": Room,
    "corridor": Corridor
  };
  var Digger = class extends Dungeon {
    constructor(width, height, options = {}) {
      super(width, height);
      this._options = Object.assign({
        roomWidth: [3, 9],
        roomHeight: [3, 5],
        corridorLength: [3, 10],
        dugPercentage: 0.2,
        timeLimit: 1e3
        /* we stop after this much time has passed (msec) */
      }, options);
      this._features = {
        "room": 4,
        "corridor": 4
      };
      this._map = [];
      this._featureAttempts = 20;
      this._walls = {};
      this._dug = 0;
      this._digCallback = this._digCallback.bind(this);
      this._canBeDugCallback = this._canBeDugCallback.bind(this);
      this._isWallCallback = this._isWallCallback.bind(this);
      this._priorityWallCallback = this._priorityWallCallback.bind(this);
    }
    create(callback) {
      this._rooms = [];
      this._corridors = [];
      this._map = this._fillMap(1);
      this._walls = {};
      this._dug = 0;
      let area = (this._width - 2) * (this._height - 2);
      this._firstRoom();
      let t1 = Date.now();
      let priorityWalls;
      do {
        priorityWalls = 0;
        let t2 = Date.now();
        if (t2 - t1 > this._options.timeLimit) {
          break;
        }
        let wall = this._findWall();
        if (!wall) {
          break;
        }
        let parts = wall.split(",");
        let x = parseInt(parts[0]);
        let y = parseInt(parts[1]);
        let dir = this._getDiggingDirection(x, y);
        if (!dir) {
          continue;
        }
        let featureAttempts = 0;
        do {
          featureAttempts++;
          if (this._tryFeature(x, y, dir[0], dir[1])) {
            this._removeSurroundingWalls(x, y);
            this._removeSurroundingWalls(x - dir[0], y - dir[1]);
            break;
          }
        } while (featureAttempts < this._featureAttempts);
        for (let id in this._walls) {
          if (this._walls[id] > 1) {
            priorityWalls++;
          }
        }
      } while (this._dug / area < this._options.dugPercentage || priorityWalls);
      this._addDoors();
      if (callback) {
        for (let i = 0; i < this._width; i++) {
          for (let j = 0; j < this._height; j++) {
            callback(i, j, this._map[i][j]);
          }
        }
      }
      this._walls = {};
      this._map = [];
      return this;
    }
    _digCallback(x, y, value) {
      if (value == 0 || value == 2) {
        this._map[x][y] = 0;
        this._dug++;
      } else {
        this._walls[x + "," + y] = 1;
      }
    }
    _isWallCallback(x, y) {
      if (x < 0 || y < 0 || x >= this._width || y >= this._height) {
        return false;
      }
      return this._map[x][y] == 1;
    }
    _canBeDugCallback(x, y) {
      if (x < 1 || y < 1 || x + 1 >= this._width || y + 1 >= this._height) {
        return false;
      }
      return this._map[x][y] == 1;
    }
    _priorityWallCallback(x, y) {
      this._walls[x + "," + y] = 2;
    }
    _firstRoom() {
      let cx = Math.floor(this._width / 2);
      let cy = Math.floor(this._height / 2);
      let room = Room.createRandomCenter(cx, cy, this._options);
      this._rooms.push(room);
      room.create(this._digCallback);
    }
    /**
     * Get a suitable wall
     */
    _findWall() {
      let prio1 = [];
      let prio2 = [];
      for (let id2 in this._walls) {
        let prio = this._walls[id2];
        if (prio == 2) {
          prio2.push(id2);
        } else {
          prio1.push(id2);
        }
      }
      let arr = prio2.length ? prio2 : prio1;
      if (!arr.length) {
        return null;
      }
      let id = rng_default.getItem(arr.sort());
      delete this._walls[id];
      return id;
    }
    /**
     * Tries adding a feature
     * @returns {bool} was this a successful try?
     */
    _tryFeature(x, y, dx, dy) {
      let featureName = rng_default.getWeightedValue(this._features);
      let ctor = FEATURES[featureName];
      let feature = ctor.createRandomAt(x, y, dx, dy, this._options);
      if (!feature.isValid(this._isWallCallback, this._canBeDugCallback)) {
        return false;
      }
      feature.create(this._digCallback);
      if (feature instanceof Room) {
        this._rooms.push(feature);
      }
      if (feature instanceof Corridor) {
        feature.createPriorityWalls(this._priorityWallCallback);
        this._corridors.push(feature);
      }
      return true;
    }
    _removeSurroundingWalls(cx, cy) {
      let deltas = DIRS[4];
      for (let i = 0; i < deltas.length; i++) {
        let delta = deltas[i];
        let x = cx + delta[0];
        let y = cy + delta[1];
        delete this._walls[x + "," + y];
        x = cx + 2 * delta[0];
        y = cy + 2 * delta[1];
        delete this._walls[x + "," + y];
      }
    }
    /**
     * Returns vector in "digging" direction, or false, if this does not exist (or is not unique)
     */
    _getDiggingDirection(cx, cy) {
      if (cx <= 0 || cy <= 0 || cx >= this._width - 1 || cy >= this._height - 1) {
        return null;
      }
      let result = null;
      let deltas = DIRS[4];
      for (let i = 0; i < deltas.length; i++) {
        let delta = deltas[i];
        let x = cx + delta[0];
        let y = cy + delta[1];
        if (!this._map[x][y]) {
          if (result) {
            return null;
          }
          result = delta;
        }
      }
      if (!result) {
        return null;
      }
      return [-result[0], -result[1]];
    }
    /**
     * Find empty spaces surrounding rooms, and apply doors.
     */
    _addDoors() {
      let data = this._map;
      function isWallCallback(x, y) {
        return data[x][y] == 1;
      }
      ;
      for (let i = 0; i < this._rooms.length; i++) {
        let room = this._rooms[i];
        room.clearDoors();
        room.addDoors(isWallCallback);
      }
    }
  };

  // node_modules/rot-js/lib/map/ellermaze.js
  function addToList(i, L, R) {
    R[L[i + 1]] = R[i];
    L[R[i]] = L[i + 1];
    R[i] = i + 1;
    L[i + 1] = i;
  }
  function removeFromList(i, L, R) {
    R[L[i]] = R[i];
    L[R[i]] = L[i];
    R[i] = i;
    L[i] = i;
  }
  var EllerMaze = class extends Map {
    create(callback) {
      let map = this._fillMap(1);
      let w = Math.ceil((this._width - 2) / 2);
      let rand = 9 / 24;
      let L = [];
      let R = [];
      for (let i = 0; i < w; i++) {
        L.push(i);
        R.push(i);
      }
      L.push(w - 1);
      let j;
      for (j = 1; j + 3 < this._height; j += 2) {
        for (let i = 0; i < w; i++) {
          let x = 2 * i + 1;
          let y = j;
          map[x][y] = 0;
          if (i != L[i + 1] && rng_default.getUniform() > rand) {
            addToList(i, L, R);
            map[x + 1][y] = 0;
          }
          if (i != L[i] && rng_default.getUniform() > rand) {
            removeFromList(i, L, R);
          } else {
            map[x][y + 1] = 0;
          }
        }
      }
      for (let i = 0; i < w; i++) {
        let x = 2 * i + 1;
        let y = j;
        map[x][y] = 0;
        if (i != L[i + 1] && (i == L[i] || rng_default.getUniform() > rand)) {
          addToList(i, L, R);
          map[x + 1][y] = 0;
        }
        removeFromList(i, L, R);
      }
      for (let i = 0; i < this._width; i++) {
        for (let j2 = 0; j2 < this._height; j2++) {
          callback(i, j2, map[i][j2]);
        }
      }
      return this;
    }
  };

  // node_modules/rot-js/lib/map/dividedmaze.js
  var DividedMaze = class extends Map {
    constructor() {
      super(...arguments);
      this._stack = [];
      this._map = [];
    }
    create(callback) {
      let w = this._width;
      let h = this._height;
      this._map = [];
      for (let i = 0; i < w; i++) {
        this._map.push([]);
        for (let j = 0; j < h; j++) {
          let border = i == 0 || j == 0 || i + 1 == w || j + 1 == h;
          this._map[i].push(border ? 1 : 0);
        }
      }
      this._stack = [
        [1, 1, w - 2, h - 2]
      ];
      this._process();
      for (let i = 0; i < w; i++) {
        for (let j = 0; j < h; j++) {
          callback(i, j, this._map[i][j]);
        }
      }
      this._map = [];
      return this;
    }
    _process() {
      while (this._stack.length) {
        let room = this._stack.shift();
        this._partitionRoom(room);
      }
    }
    _partitionRoom(room) {
      let availX = [];
      let availY = [];
      for (let i = room[0] + 1; i < room[2]; i++) {
        let top = this._map[i][room[1] - 1];
        let bottom = this._map[i][room[3] + 1];
        if (top && bottom && !(i % 2)) {
          availX.push(i);
        }
      }
      for (let j = room[1] + 1; j < room[3]; j++) {
        let left = this._map[room[0] - 1][j];
        let right = this._map[room[2] + 1][j];
        if (left && right && !(j % 2)) {
          availY.push(j);
        }
      }
      if (!availX.length || !availY.length) {
        return;
      }
      let x = rng_default.getItem(availX);
      let y = rng_default.getItem(availY);
      this._map[x][y] = 1;
      let walls = [];
      let w = [];
      walls.push(w);
      for (let i = room[0]; i < x; i++) {
        this._map[i][y] = 1;
        if (i % 2)
          w.push([i, y]);
      }
      w = [];
      walls.push(w);
      for (let i = x + 1; i <= room[2]; i++) {
        this._map[i][y] = 1;
        if (i % 2)
          w.push([i, y]);
      }
      w = [];
      walls.push(w);
      for (let j = room[1]; j < y; j++) {
        this._map[x][j] = 1;
        if (j % 2)
          w.push([x, j]);
      }
      w = [];
      walls.push(w);
      for (let j = y + 1; j <= room[3]; j++) {
        this._map[x][j] = 1;
        if (j % 2)
          w.push([x, j]);
      }
      let solid = rng_default.getItem(walls);
      for (let i = 0; i < walls.length; i++) {
        let w2 = walls[i];
        if (w2 == solid) {
          continue;
        }
        let hole = rng_default.getItem(w2);
        this._map[hole[0]][hole[1]] = 0;
      }
      this._stack.push([room[0], room[1], x - 1, y - 1]);
      this._stack.push([x + 1, room[1], room[2], y - 1]);
      this._stack.push([room[0], y + 1, x - 1, room[3]]);
      this._stack.push([x + 1, y + 1, room[2], room[3]]);
    }
  };

  // node_modules/rot-js/lib/map/iceymaze.js
  var IceyMaze = class extends Map {
    constructor(width, height, regularity = 0) {
      super(width, height);
      this._regularity = regularity;
      this._map = [];
    }
    create(callback) {
      let width = this._width;
      let height = this._height;
      let map = this._fillMap(1);
      width -= width % 2 ? 1 : 2;
      height -= height % 2 ? 1 : 2;
      let cx = 0;
      let cy = 0;
      let nx = 0;
      let ny = 0;
      let done = 0;
      let blocked = false;
      let dirs = [
        [0, 0],
        [0, 0],
        [0, 0],
        [0, 0]
      ];
      do {
        cx = 1 + 2 * Math.floor(rng_default.getUniform() * (width - 1) / 2);
        cy = 1 + 2 * Math.floor(rng_default.getUniform() * (height - 1) / 2);
        if (!done) {
          map[cx][cy] = 0;
        }
        if (!map[cx][cy]) {
          this._randomize(dirs);
          do {
            if (Math.floor(rng_default.getUniform() * (this._regularity + 1)) == 0) {
              this._randomize(dirs);
            }
            blocked = true;
            for (let i = 0; i < 4; i++) {
              nx = cx + dirs[i][0] * 2;
              ny = cy + dirs[i][1] * 2;
              if (this._isFree(map, nx, ny, width, height)) {
                map[nx][ny] = 0;
                map[cx + dirs[i][0]][cy + dirs[i][1]] = 0;
                cx = nx;
                cy = ny;
                blocked = false;
                done++;
                break;
              }
            }
          } while (!blocked);
        }
      } while (done + 1 < width * height / 4);
      for (let i = 0; i < this._width; i++) {
        for (let j = 0; j < this._height; j++) {
          callback(i, j, map[i][j]);
        }
      }
      this._map = [];
      return this;
    }
    _randomize(dirs) {
      for (let i = 0; i < 4; i++) {
        dirs[i][0] = 0;
        dirs[i][1] = 0;
      }
      switch (Math.floor(rng_default.getUniform() * 4)) {
        case 0:
          dirs[0][0] = -1;
          dirs[1][0] = 1;
          dirs[2][1] = -1;
          dirs[3][1] = 1;
          break;
        case 1:
          dirs[3][0] = -1;
          dirs[2][0] = 1;
          dirs[1][1] = -1;
          dirs[0][1] = 1;
          break;
        case 2:
          dirs[2][0] = -1;
          dirs[3][0] = 1;
          dirs[0][1] = -1;
          dirs[1][1] = 1;
          break;
        case 3:
          dirs[1][0] = -1;
          dirs[0][0] = 1;
          dirs[3][1] = -1;
          dirs[2][1] = 1;
          break;
      }
    }
    _isFree(map, x, y, width, height) {
      if (x < 1 || y < 1 || x >= width || y >= height) {
        return false;
      }
      return map[x][y];
    }
  };

  // node_modules/rot-js/lib/map/rogue.js
  var Rogue = class extends Map {
    constructor(width, height, options) {
      super(width, height);
      this.map = [];
      this.rooms = [];
      this.connectedCells = [];
      options = Object.assign({
        cellWidth: 3,
        cellHeight: 3
        //     ie. as an array with min-max values for each direction....
      }, options);
      if (!options.hasOwnProperty("roomWidth")) {
        options["roomWidth"] = this._calculateRoomSize(this._width, options["cellWidth"]);
      }
      if (!options.hasOwnProperty("roomHeight")) {
        options["roomHeight"] = this._calculateRoomSize(this._height, options["cellHeight"]);
      }
      this._options = options;
    }
    create(callback) {
      this.map = this._fillMap(1);
      this.rooms = [];
      this.connectedCells = [];
      this._initRooms();
      this._connectRooms();
      this._connectUnconnectedRooms();
      this._createRandomRoomConnections();
      this._createRooms();
      this._createCorridors();
      if (callback) {
        for (let i = 0; i < this._width; i++) {
          for (let j = 0; j < this._height; j++) {
            callback(i, j, this.map[i][j]);
          }
        }
      }
      return this;
    }
    _calculateRoomSize(size, cell) {
      let max = Math.floor(size / cell * 0.8);
      let min = Math.floor(size / cell * 0.25);
      if (min < 2) {
        min = 2;
      }
      if (max < 2) {
        max = 2;
      }
      return [min, max];
    }
    _initRooms() {
      for (let i = 0; i < this._options.cellWidth; i++) {
        this.rooms.push([]);
        for (let j = 0; j < this._options.cellHeight; j++) {
          this.rooms[i].push({ "x": 0, "y": 0, "width": 0, "height": 0, "connections": [], "cellx": i, "celly": j });
        }
      }
    }
    _connectRooms() {
      let cgx = rng_default.getUniformInt(0, this._options.cellWidth - 1);
      let cgy = rng_default.getUniformInt(0, this._options.cellHeight - 1);
      let idx;
      let ncgx;
      let ncgy;
      let found = false;
      let room;
      let otherRoom;
      let dirToCheck;
      do {
        dirToCheck = [0, 2, 4, 6];
        dirToCheck = rng_default.shuffle(dirToCheck);
        do {
          found = false;
          idx = dirToCheck.pop();
          ncgx = cgx + DIRS[8][idx][0];
          ncgy = cgy + DIRS[8][idx][1];
          if (ncgx < 0 || ncgx >= this._options.cellWidth) {
            continue;
          }
          if (ncgy < 0 || ncgy >= this._options.cellHeight) {
            continue;
          }
          room = this.rooms[cgx][cgy];
          if (room["connections"].length > 0) {
            if (room["connections"][0][0] == ncgx && room["connections"][0][1] == ncgy) {
              break;
            }
          }
          otherRoom = this.rooms[ncgx][ncgy];
          if (otherRoom["connections"].length == 0) {
            otherRoom["connections"].push([cgx, cgy]);
            this.connectedCells.push([ncgx, ncgy]);
            cgx = ncgx;
            cgy = ncgy;
            found = true;
          }
        } while (dirToCheck.length > 0 && found == false);
      } while (dirToCheck.length > 0);
    }
    _connectUnconnectedRooms() {
      let cw = this._options.cellWidth;
      let ch = this._options.cellHeight;
      this.connectedCells = rng_default.shuffle(this.connectedCells);
      let room;
      let otherRoom;
      let validRoom;
      for (let i = 0; i < this._options.cellWidth; i++) {
        for (let j = 0; j < this._options.cellHeight; j++) {
          room = this.rooms[i][j];
          if (room["connections"].length == 0) {
            let directions = [0, 2, 4, 6];
            directions = rng_default.shuffle(directions);
            validRoom = false;
            do {
              let dirIdx = directions.pop();
              let newI = i + DIRS[8][dirIdx][0];
              let newJ = j + DIRS[8][dirIdx][1];
              if (newI < 0 || newI >= cw || newJ < 0 || newJ >= ch) {
                continue;
              }
              otherRoom = this.rooms[newI][newJ];
              validRoom = true;
              if (otherRoom["connections"].length == 0) {
                break;
              }
              for (let k = 0; k < otherRoom["connections"].length; k++) {
                if (otherRoom["connections"][k][0] == i && otherRoom["connections"][k][1] == j) {
                  validRoom = false;
                  break;
                }
              }
              if (validRoom) {
                break;
              }
            } while (directions.length);
            if (validRoom) {
              room["connections"].push([otherRoom["cellx"], otherRoom["celly"]]);
            } else {
              console.log("-- Unable to connect room.");
            }
          }
        }
      }
    }
    _createRandomRoomConnections() {
    }
    _createRooms() {
      let w = this._width;
      let h = this._height;
      let cw = this._options.cellWidth;
      let ch = this._options.cellHeight;
      let cwp = Math.floor(this._width / cw);
      let chp = Math.floor(this._height / ch);
      let roomw;
      let roomh;
      let roomWidth = this._options["roomWidth"];
      let roomHeight = this._options["roomHeight"];
      let sx;
      let sy;
      let otherRoom;
      for (let i = 0; i < cw; i++) {
        for (let j = 0; j < ch; j++) {
          sx = cwp * i;
          sy = chp * j;
          if (sx == 0) {
            sx = 1;
          }
          if (sy == 0) {
            sy = 1;
          }
          roomw = rng_default.getUniformInt(roomWidth[0], roomWidth[1]);
          roomh = rng_default.getUniformInt(roomHeight[0], roomHeight[1]);
          if (j > 0) {
            otherRoom = this.rooms[i][j - 1];
            while (sy - (otherRoom["y"] + otherRoom["height"]) < 3) {
              sy++;
            }
          }
          if (i > 0) {
            otherRoom = this.rooms[i - 1][j];
            while (sx - (otherRoom["x"] + otherRoom["width"]) < 3) {
              sx++;
            }
          }
          let sxOffset = Math.round(rng_default.getUniformInt(0, cwp - roomw) / 2);
          let syOffset = Math.round(rng_default.getUniformInt(0, chp - roomh) / 2);
          while (sx + sxOffset + roomw >= w) {
            if (sxOffset) {
              sxOffset--;
            } else {
              roomw--;
            }
          }
          while (sy + syOffset + roomh >= h) {
            if (syOffset) {
              syOffset--;
            } else {
              roomh--;
            }
          }
          sx = sx + sxOffset;
          sy = sy + syOffset;
          this.rooms[i][j]["x"] = sx;
          this.rooms[i][j]["y"] = sy;
          this.rooms[i][j]["width"] = roomw;
          this.rooms[i][j]["height"] = roomh;
          for (let ii = sx; ii < sx + roomw; ii++) {
            for (let jj = sy; jj < sy + roomh; jj++) {
              this.map[ii][jj] = 0;
            }
          }
        }
      }
    }
    _getWallPosition(aRoom, aDirection) {
      let rx;
      let ry;
      let door;
      if (aDirection == 1 || aDirection == 3) {
        rx = rng_default.getUniformInt(aRoom["x"] + 1, aRoom["x"] + aRoom["width"] - 2);
        if (aDirection == 1) {
          ry = aRoom["y"] - 2;
          door = ry + 1;
        } else {
          ry = aRoom["y"] + aRoom["height"] + 1;
          door = ry - 1;
        }
        this.map[rx][door] = 0;
      } else {
        ry = rng_default.getUniformInt(aRoom["y"] + 1, aRoom["y"] + aRoom["height"] - 2);
        if (aDirection == 2) {
          rx = aRoom["x"] + aRoom["width"] + 1;
          door = rx - 1;
        } else {
          rx = aRoom["x"] - 2;
          door = rx + 1;
        }
        this.map[door][ry] = 0;
      }
      return [rx, ry];
    }
    _drawCorridor(startPosition, endPosition) {
      let xOffset = endPosition[0] - startPosition[0];
      let yOffset = endPosition[1] - startPosition[1];
      let xpos = startPosition[0];
      let ypos = startPosition[1];
      let tempDist;
      let xDir;
      let yDir;
      let move;
      let moves = [];
      let xAbs = Math.abs(xOffset);
      let yAbs = Math.abs(yOffset);
      let percent = rng_default.getUniform();
      let firstHalf = percent;
      let secondHalf = 1 - percent;
      xDir = xOffset > 0 ? 2 : 6;
      yDir = yOffset > 0 ? 4 : 0;
      if (xAbs < yAbs) {
        tempDist = Math.ceil(yAbs * firstHalf);
        moves.push([yDir, tempDist]);
        moves.push([xDir, xAbs]);
        tempDist = Math.floor(yAbs * secondHalf);
        moves.push([yDir, tempDist]);
      } else {
        tempDist = Math.ceil(xAbs * firstHalf);
        moves.push([xDir, tempDist]);
        moves.push([yDir, yAbs]);
        tempDist = Math.floor(xAbs * secondHalf);
        moves.push([xDir, tempDist]);
      }
      this.map[xpos][ypos] = 0;
      while (moves.length > 0) {
        move = moves.pop();
        while (move[1] > 0) {
          xpos += DIRS[8][move[0]][0];
          ypos += DIRS[8][move[0]][1];
          this.map[xpos][ypos] = 0;
          move[1] = move[1] - 1;
        }
      }
    }
    _createCorridors() {
      let cw = this._options.cellWidth;
      let ch = this._options.cellHeight;
      let room;
      let connection;
      let otherRoom;
      let wall;
      let otherWall;
      for (let i = 0; i < cw; i++) {
        for (let j = 0; j < ch; j++) {
          room = this.rooms[i][j];
          for (let k = 0; k < room["connections"].length; k++) {
            connection = room["connections"][k];
            otherRoom = this.rooms[connection[0]][connection[1]];
            if (otherRoom["cellx"] > room["cellx"]) {
              wall = 2;
              otherWall = 4;
            } else if (otherRoom["cellx"] < room["cellx"]) {
              wall = 4;
              otherWall = 2;
            } else if (otherRoom["celly"] > room["celly"]) {
              wall = 3;
              otherWall = 1;
            } else {
              wall = 1;
              otherWall = 3;
            }
            this._drawCorridor(this._getWallPosition(room, wall), this._getWallPosition(otherRoom, otherWall));
          }
        }
      }
    }
  };

  // node_modules/rot-js/lib/map/index.js
  var map_default = { Arena, Uniform, Cellular, Digger, EllerMaze, DividedMaze, IceyMaze, Rogue };

  // node_modules/rot-js/lib/noise/noise.js
  var Noise = class {
  };

  // node_modules/rot-js/lib/noise/simplex.js
  var F2 = 0.5 * (Math.sqrt(3) - 1);
  var G2 = (3 - Math.sqrt(3)) / 6;
  var Simplex = class extends Noise {
    /**
     * @param gradients Random gradients
     */
    constructor(gradients = 256) {
      super();
      this._gradients = [
        [0, -1],
        [1, -1],
        [1, 0],
        [1, 1],
        [0, 1],
        [-1, 1],
        [-1, 0],
        [-1, -1]
      ];
      let permutations = [];
      for (let i = 0; i < gradients; i++) {
        permutations.push(i);
      }
      permutations = rng_default.shuffle(permutations);
      this._perms = [];
      this._indexes = [];
      for (let i = 0; i < 2 * gradients; i++) {
        this._perms.push(permutations[i % gradients]);
        this._indexes.push(this._perms[i] % this._gradients.length);
      }
    }
    get(xin, yin) {
      let perms = this._perms;
      let indexes = this._indexes;
      let count = perms.length / 2;
      let n0 = 0, n1 = 0, n2 = 0, gi;
      let s = (xin + yin) * F2;
      let i = Math.floor(xin + s);
      let j = Math.floor(yin + s);
      let t = (i + j) * G2;
      let X0 = i - t;
      let Y0 = j - t;
      let x0 = xin - X0;
      let y0 = yin - Y0;
      let i1, j1;
      if (x0 > y0) {
        i1 = 1;
        j1 = 0;
      } else {
        i1 = 0;
        j1 = 1;
      }
      let x1 = x0 - i1 + G2;
      let y1 = y0 - j1 + G2;
      let x2 = x0 - 1 + 2 * G2;
      let y2 = y0 - 1 + 2 * G2;
      let ii = mod(i, count);
      let jj = mod(j, count);
      let t0 = 0.5 - x0 * x0 - y0 * y0;
      if (t0 >= 0) {
        t0 *= t0;
        gi = indexes[ii + perms[jj]];
        let grad = this._gradients[gi];
        n0 = t0 * t0 * (grad[0] * x0 + grad[1] * y0);
      }
      let t1 = 0.5 - x1 * x1 - y1 * y1;
      if (t1 >= 0) {
        t1 *= t1;
        gi = indexes[ii + i1 + perms[jj + j1]];
        let grad = this._gradients[gi];
        n1 = t1 * t1 * (grad[0] * x1 + grad[1] * y1);
      }
      let t2 = 0.5 - x2 * x2 - y2 * y2;
      if (t2 >= 0) {
        t2 *= t2;
        gi = indexes[ii + 1 + perms[jj + 1]];
        let grad = this._gradients[gi];
        n2 = t2 * t2 * (grad[0] * x2 + grad[1] * y2);
      }
      return 70 * (n0 + n1 + n2);
    }
  };

  // node_modules/rot-js/lib/noise/index.js
  var noise_default = { Simplex };

  // node_modules/rot-js/lib/path/path.js
  var Path = class {
    constructor(toX, toY, passableCallback, options = {}) {
      this._toX = toX;
      this._toY = toY;
      this._passableCallback = passableCallback;
      this._options = Object.assign({
        topology: 8
      }, options);
      this._dirs = DIRS[this._options.topology];
      if (this._options.topology == 8) {
        this._dirs = [
          this._dirs[0],
          this._dirs[2],
          this._dirs[4],
          this._dirs[6],
          this._dirs[1],
          this._dirs[3],
          this._dirs[5],
          this._dirs[7]
        ];
      }
    }
    _getNeighbors(cx, cy) {
      let result = [];
      for (let i = 0; i < this._dirs.length; i++) {
        let dir = this._dirs[i];
        let x = cx + dir[0];
        let y = cy + dir[1];
        if (!this._passableCallback(x, y)) {
          continue;
        }
        result.push([x, y]);
      }
      return result;
    }
  };

  // node_modules/rot-js/lib/path/dijkstra.js
  var Dijkstra = class extends Path {
    constructor(toX, toY, passableCallback, options) {
      super(toX, toY, passableCallback, options);
      this._computed = {};
      this._todo = [];
      this._add(toX, toY, null);
    }
    /**
     * Compute a path from a given point
     * @see ROT.Path#compute
     */
    compute(fromX, fromY, callback) {
      let key = fromX + "," + fromY;
      if (!(key in this._computed)) {
        this._compute(fromX, fromY);
      }
      if (!(key in this._computed)) {
        return;
      }
      let item = this._computed[key];
      while (item) {
        callback(item.x, item.y);
        item = item.prev;
      }
    }
    /**
     * Compute a non-cached value
     */
    _compute(fromX, fromY) {
      while (this._todo.length) {
        let item = this._todo.shift();
        if (item.x == fromX && item.y == fromY) {
          return;
        }
        let neighbors = this._getNeighbors(item.x, item.y);
        for (let i = 0; i < neighbors.length; i++) {
          let neighbor = neighbors[i];
          let x = neighbor[0];
          let y = neighbor[1];
          let id = x + "," + y;
          if (id in this._computed) {
            continue;
          }
          this._add(x, y, item);
        }
      }
    }
    _add(x, y, prev) {
      let obj = {
        x,
        y,
        prev
      };
      this._computed[x + "," + y] = obj;
      this._todo.push(obj);
    }
  };

  // node_modules/rot-js/lib/path/astar.js
  var AStar = class extends Path {
    constructor(toX, toY, passableCallback, options = {}) {
      super(toX, toY, passableCallback, options);
      this._todo = [];
      this._done = {};
    }
    /**
     * Compute a path from a given point
     * @see ROT.Path#compute
     */
    compute(fromX, fromY, callback) {
      this._todo = [];
      this._done = {};
      this._fromX = fromX;
      this._fromY = fromY;
      this._add(this._toX, this._toY, null);
      while (this._todo.length) {
        let item2 = this._todo.shift();
        let id = item2.x + "," + item2.y;
        if (id in this._done) {
          continue;
        }
        this._done[id] = item2;
        if (item2.x == fromX && item2.y == fromY) {
          break;
        }
        let neighbors = this._getNeighbors(item2.x, item2.y);
        for (let i = 0; i < neighbors.length; i++) {
          let neighbor = neighbors[i];
          let x = neighbor[0];
          let y = neighbor[1];
          let id2 = x + "," + y;
          if (id2 in this._done) {
            continue;
          }
          this._add(x, y, item2);
        }
      }
      let item = this._done[fromX + "," + fromY];
      if (!item) {
        return;
      }
      while (item) {
        callback(item.x, item.y);
        item = item.prev;
      }
    }
    _add(x, y, prev) {
      let h = this._distance(x, y);
      let obj = {
        x,
        y,
        prev,
        g: prev ? prev.g + 1 : 0,
        h
      };
      let f = obj.g + obj.h;
      for (let i = 0; i < this._todo.length; i++) {
        let item = this._todo[i];
        let itemF = item.g + item.h;
        if (f < itemF || f == itemF && h < item.h) {
          this._todo.splice(i, 0, obj);
          return;
        }
      }
      this._todo.push(obj);
    }
    _distance(x, y) {
      switch (this._options.topology) {
        case 4:
          return Math.abs(x - this._fromX) + Math.abs(y - this._fromY);
          break;
        case 6:
          let dx = Math.abs(x - this._fromX);
          let dy = Math.abs(y - this._fromY);
          return dy + Math.max(0, (dx - dy) / 2);
          break;
        case 8:
          return Math.max(Math.abs(x - this._fromX), Math.abs(y - this._fromY));
          break;
      }
    }
  };

  // node_modules/rot-js/lib/path/index.js
  var path_default = { Dijkstra, AStar };

  // node_modules/rot-js/lib/engine.js
  var Engine = class {
    constructor(scheduler) {
      this._scheduler = scheduler;
      this._lock = 1;
    }
    /**
     * Start the main loop. When this call returns, the loop is locked.
     */
    start() {
      return this.unlock();
    }
    /**
     * Interrupt the engine by an asynchronous action
     */
    lock() {
      this._lock++;
      return this;
    }
    /**
     * Resume execution (paused by a previous lock)
     */
    unlock() {
      if (!this._lock) {
        throw new Error("Cannot unlock unlocked engine");
      }
      this._lock--;
      while (!this._lock) {
        let actor = this._scheduler.next();
        if (!actor) {
          return this.lock();
        }
        let result = actor.act();
        if (result && result.then) {
          this.lock();
          result.then(this.unlock.bind(this));
        }
      }
      return this;
    }
  };

  // node_modules/rot-js/lib/lighting.js
  var Lighting = class {
    constructor(reflectivityCallback, options = {}) {
      this._reflectivityCallback = reflectivityCallback;
      this._options = {};
      options = Object.assign({
        passes: 1,
        emissionThreshold: 100,
        range: 10
      }, options);
      this._lights = {};
      this._reflectivityCache = {};
      this._fovCache = {};
      this.setOptions(options);
    }
    /**
     * Adjust options at runtime
     */
    setOptions(options) {
      Object.assign(this._options, options);
      if (options && options.range) {
        this.reset();
      }
      return this;
    }
    /**
     * Set the used Field-Of-View algo
     */
    setFOV(fov) {
      this._fov = fov;
      this._fovCache = {};
      return this;
    }
    /**
     * Set (or remove) a light source
     */
    setLight(x, y, color) {
      let key = x + "," + y;
      if (color) {
        this._lights[key] = typeof color == "string" ? fromString(color) : color;
      } else {
        delete this._lights[key];
      }
      return this;
    }
    /**
     * Remove all light sources
     */
    clearLights() {
      this._lights = {};
    }
    /**
     * Reset the pre-computed topology values. Call whenever the underlying map changes its light-passability.
     */
    reset() {
      this._reflectivityCache = {};
      this._fovCache = {};
      return this;
    }
    /**
     * Compute the lighting
     */
    compute(lightingCallback) {
      let doneCells = {};
      let emittingCells = {};
      let litCells = {};
      for (let key in this._lights) {
        let light = this._lights[key];
        emittingCells[key] = [0, 0, 0];
        add_(emittingCells[key], light);
      }
      for (let i = 0; i < this._options.passes; i++) {
        this._emitLight(emittingCells, litCells, doneCells);
        if (i + 1 == this._options.passes) {
          continue;
        }
        emittingCells = this._computeEmitters(litCells, doneCells);
      }
      for (let litKey in litCells) {
        let parts = litKey.split(",");
        let x = parseInt(parts[0]);
        let y = parseInt(parts[1]);
        lightingCallback(x, y, litCells[litKey]);
      }
      return this;
    }
    /**
     * Compute one iteration from all emitting cells
     * @param emittingCells These emit light
     * @param litCells Add projected light to these
     * @param doneCells These already emitted, forbid them from further calculations
     */
    _emitLight(emittingCells, litCells, doneCells) {
      for (let key in emittingCells) {
        let parts = key.split(",");
        let x = parseInt(parts[0]);
        let y = parseInt(parts[1]);
        this._emitLightFromCell(x, y, emittingCells[key], litCells);
        doneCells[key] = 1;
      }
      return this;
    }
    /**
     * Prepare a list of emitters for next pass
     */
    _computeEmitters(litCells, doneCells) {
      let result = {};
      for (let key in litCells) {
        if (key in doneCells) {
          continue;
        }
        let color = litCells[key];
        let reflectivity;
        if (key in this._reflectivityCache) {
          reflectivity = this._reflectivityCache[key];
        } else {
          let parts = key.split(",");
          let x = parseInt(parts[0]);
          let y = parseInt(parts[1]);
          reflectivity = this._reflectivityCallback(x, y);
          this._reflectivityCache[key] = reflectivity;
        }
        if (reflectivity == 0) {
          continue;
        }
        let emission = [0, 0, 0];
        let intensity = 0;
        for (let i = 0; i < 3; i++) {
          let part = Math.round(color[i] * reflectivity);
          emission[i] = part;
          intensity += part;
        }
        if (intensity > this._options.emissionThreshold) {
          result[key] = emission;
        }
      }
      return result;
    }
    /**
     * Compute one iteration from one cell
     */
    _emitLightFromCell(x, y, color, litCells) {
      let key = x + "," + y;
      let fov;
      if (key in this._fovCache) {
        fov = this._fovCache[key];
      } else {
        fov = this._updateFOV(x, y);
      }
      for (let fovKey in fov) {
        let formFactor = fov[fovKey];
        let result;
        if (fovKey in litCells) {
          result = litCells[fovKey];
        } else {
          result = [0, 0, 0];
          litCells[fovKey] = result;
        }
        for (let i = 0; i < 3; i++) {
          result[i] += Math.round(color[i] * formFactor);
        }
      }
      return this;
    }
    /**
     * Compute FOV ("form factor") for a potential light source at [x,y]
     */
    _updateFOV(x, y) {
      let key1 = x + "," + y;
      let cache = {};
      this._fovCache[key1] = cache;
      let range = this._options.range;
      function cb(x2, y2, r, vis) {
        let key2 = x2 + "," + y2;
        let formFactor = vis * (1 - r / range);
        if (formFactor == 0) {
          return;
        }
        cache[key2] = formFactor;
      }
      ;
      this._fov.compute(x, y, range, cb.bind(this));
      return cache;
    }
  };

  // node_modules/rot-js/lib/index.js
  var Util = util_exports;
  var Color = color_exports;
  var Text = text_exports;

  // js/rot.js
  var ROT = { ...lib_exports };

  // js/compat.js
  (function() {
    Function.prototype.extend = function(parent) {
      this.prototype = Object.create(parent.prototype);
      this.prototype.constructor = this;
      return this;
    };
    function method(proto, name, fn) {
      Object.defineProperty(proto, name, { value: fn, writable: true, configurable: true });
    }
    method(Array.prototype, "random", function() {
      return ROT.RNG.getItem(this);
    });
    method(Array.prototype, "randomize", function() {
      var result = ROT.RNG.shuffle(this);
      this.length = 0;
      return result;
    });
    method(String.prototype, "capitalize", function() {
      return ROT.Util.capitalize(this);
    });
    method(String.prototype, "format", function() {
      return ROT.Util.format.apply(null, [String(this)].concat([].slice.call(arguments)));
    });
    String.format = ROT.Util.format;
    String.format.map = ROT.Util.format.map;
    Object.assign(ROT, ROT.KEYS);
    Game.TurnEngine = function() {
      this._scheduler = new ROT.Scheduler.Simple();
      this._lock = 1;
    };
    Object.assign(Game.TurnEngine.prototype, {
      addActor: function(actor) {
        this._scheduler.add(actor, true);
        return this;
      },
      removeActor: function(actor) {
        this._scheduler.remove(actor);
        return this;
      },
      clear: function() {
        this._scheduler.clear();
        return this;
      },
      start: function() {
        return this.unlock();
      },
      lock: function() {
        this._lock++;
      },
      unlock: function() {
        if (!this._lock) {
          throw new Error("Cannot unlock unlocked engine");
        }
        this._lock--;
        while (!this._lock) {
          var actor = this._scheduler.next();
          if (!actor) {
            return this.lock();
          }
          actor.act();
        }
        return this;
      }
    });
    Game.engine = new Game.TurnEngine();
  })();

  // js/promise.js
  Game.Promise = function() {
    this._state = 0;
    this._value = null;
    this._cb = {
      fulfilled: [],
      rejected: []
    };
    this._thenPromises = [];
  };
  Game.Promise.prototype.then = function(onFulfilled, onRejected) {
    this._cb.fulfilled.push(onFulfilled);
    this._cb.rejected.push(onRejected);
    var thenPromise = new Game.Promise();
    this._thenPromises.push(thenPromise);
    if (this._state > 0) {
      setTimeout(this._processQueue.bind(this), 0);
    }
    return thenPromise;
  };
  Game.Promise.prototype.fulfill = function(value) {
    if (this._state != 0) {
      return this;
    }
    this._state = 1;
    this._value = value;
    this._processQueue();
    return this;
  };
  Game.Promise.prototype.reject = function(value) {
    if (this._state != 0) {
      return this;
    }
    this._state = 2;
    this._value = value;
    this._processQueue();
    return this;
  };
  Game.Promise.prototype._processQueue = function() {
    while (this._thenPromises.length) {
      var onFulfilled = this._cb.fulfilled.shift();
      var onRejected = this._cb.rejected.shift();
      this._executeCallback(this._state == 1 ? onFulfilled : onRejected);
    }
  };
  Game.Promise.prototype._executeCallback = function(cb) {
    var thenPromise = this._thenPromises.shift();
    if (typeof cb != "function") {
      if (this._state == 1) {
        thenPromise.fulfill(this._value);
      } else {
        thenPromise.reject(this._value);
      }
      return;
    }
    try {
      var returned = cb(this._value);
      if (returned && typeof returned.then == "function") {
        var fulfillThenPromise = function(value) {
          thenPromise.fulfill(value);
        };
        var rejectThenPromise = function(value) {
          thenPromise.reject(value);
        };
        returned.then(fulfillThenPromise, rejectThenPromise);
      } else {
        thenPromise.fulfill(returned);
      }
    } catch (e) {
      thenPromise.reject(e);
    }
  };

  // js/levelmanager.js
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
      data = data.replace(/\r\n/g, "\n");
      var br = data.indexOf("\n\n");
      if (br == -1) {
        throw new Error("No section separator");
      }
      var map = data.substring(0, br).split("\n");
      var def = JSON.parse(data.substring(br));
      var ctorName = def.level.split(".");
      var ctor = window;
      while (ctorName.length) {
        ctor = ctor[ctorName.shift()];
      }
      return new ctor().fromTemplate(map, def);
    }
  };

  // js/level.js
  Game.Level = function() {
    this.cells = {};
    this.beings = {};
    this.items = {};
    this._display = new Game.Display({ fontFamily: "droid sans mono, monospace" });
    this._ambientLight = [130, 130, 130];
    this._sightRange = 10;
    this._lights = {};
    this._portals = {};
    this._visibleArea = {};
    this._seen = {};
    this._expected = {};
    this._rules = [];
    this._story = {};
    this._node = document.createElement("section");
    this._node.appendChild(this._display.getContainer());
    this._lighting = new ROT.Lighting(this._getReflectivity.bind(this), { passes: 1 });
    var fov = new ROT.FOV.PreciseShadowcasting(this._lightPasses.bind(this), { topology: 8 });
    this._lighting.setFOV(fov);
  };
  Game.Level.prototype.fromTemplate = function(map, def) {
    if ("light" in def) {
      this._ambientLight = def.light;
    }
    if ("sight" in def) {
      this._sightRange = def.sight;
    }
    if ("portals" in def) {
      this._portals = def.portals;
    }
    var width = 0, height = 0;
    for (var j = 0; j < map.length; j++) {
      var line = map[j];
      if (!line.length) {
        continue;
      }
      height++;
      width = Math.max(width, line.length);
      for (var i = 0; i < line.length; i++) {
        var ch = line.charAt(i);
        if (ch == " ") {
          continue;
        }
        this._fromChar(i, j, ch, def);
      }
    }
    return this.setSize(width, height);
  };
  Game.Level.prototype.setSize = function(width, height) {
    this._display.setOptions({ width, height });
    return this;
  };
  Game.Level.prototype._fromChar = function(x, y, ch, def) {
    var d = def[ch];
    if (!d) {
      throw new Error("Unknown character '" + ch + "'");
    }
    var cell = Game.Cells.createFromObject(d.cell);
    this.setCell(cell, x, y);
    if (d.being) {
      var being2 = Game.Beings.createFromObject(d.being);
      this.setBeing(being2, x, y);
    }
    if (d.item) {
      var item = Game.Items.createFromObject(d.item);
      this.setItem(item, x, y);
    }
    if (d.light) {
      this.addLight(x, y, d.light);
    }
  };
  Game.Level.prototype.getFontSize = function() {
    return this._display.getOptions().fontSize;
  };
  Game.Level.prototype.getContainer = function() {
    return this._node;
  };
  Game.Level.prototype.getVisibleArea = function() {
    return this._visibleArea;
  };
  Game.Level.prototype.getCellById = function(id) {
    for (var key in this.cells) {
      if (this.cells[key].getId() == id) {
        return this.cells[key];
      }
    }
    return null;
  };
  Game.Level.prototype.resetLighting = function() {
    this._lighting.reset();
  };
  Game.Level.prototype.addLight = function(x, y, light) {
    var key = x + "," + y;
    if (key in this._lights) {
      this._lights[key] = ROT.Color.add(this._lights[key], light);
    } else {
      this._lights[key] = light;
    }
    this._lighting.setLight(x, y, this._lights[key]);
  };
  Game.Level.prototype.removeLight = function(x, y, light) {
    var key = x + "," + y;
    var targetLight = ROT.Color.add(this._lights[key], [-light[0], -light[1], -light[2]]);
    if (targetLight[0] == 0 && targetLight[1] == 0 && targetLight[2] == 0) {
      delete this._lights[key];
    } else {
      this._lights[key] = targetLight;
    }
    this._lighting.setLight(x, y, this._lights[key]);
  };
  Game.Level.prototype.setCell = function(cell, x, y) {
    var key = x + "," + y;
    var oldBlocking = this.cells[key] ? this.cells[key].blocksLight() : null;
    this._setEntity(cell, x, y, "cells");
    var newBlocking = cell.blocksLight();
    if (oldBlocking != newBlocking) {
      this._lighting.reset();
    }
  };
  Game.Level.prototype.expectBeing = function(type) {
    this._expected[type] = true;
    return this;
  };
  Game.Level.prototype.setBeing = function(being2, x, y) {
    if (being2.getType() in this._expected) {
      delete this._expected[being2.getType()];
    }
    if (being2.getLevel() != this) {
      this._welcomeBeing(being2);
    }
    this._setEntity(being2, x, y, "beings");
    var id = this.cells[x + "," + y].getId();
    if (being2 == Game.player && id in this._portals) {
      this._enterPortal(id);
    }
  };
  Game.Level.prototype.setItem = function(item, x, y) {
    this._setEntity(item, x, y, "items");
  };
  Game.Level.prototype.removeBeing = function(being2) {
    this._removeEntity(being2, "beings");
  };
  Game.Level.prototype.removeItem = function(item) {
    this._removeEntity(item, "items");
  };
  Game.Level.prototype.resize = function(width, height) {
    var fontSize = this._display.computeFontSize(width, height);
    this._display.setOptions({ fontSize });
    var canvas = this._display.getContainer();
    canvas.style.top = Math.floor((height - canvas.height) / 2) + "px";
    return this;
  };
  Game.Level.prototype.updateLighting = function() {
    var dirty = {};
    var cells = this.cells;
    for (var key in cells) {
      var cell = cells[key];
      if (!cell.getTotalLight()) {
        continue;
      }
      dirty[key] = 1;
      cell.setTotalLight(null);
    }
    this._lighting.compute(function(x, y, color) {
      var key2 = x + "," + y;
      if (!cells[key2]) {
        return;
      }
      cells[key2].setTotalLight(color);
      dirty[key2] = 1;
    });
    for (var key in dirty) {
      var cell = cells[key];
      var light = cell.getTotalLight();
      cell.computeColor(this._ambientLight, light);
      if (this.items[key]) {
        this.items[key].computeColor(this._ambientLight, light);
      }
      if (this.beings[key]) {
        this.beings[key].computeColor(this._ambientLight, light);
      }
      var parts = key.split(",");
      this._draw(parseInt(parts[0]), parseInt(parts[1]));
    }
  };
  Game.Level.prototype.setVisibility = function(newVisible) {
    if (newVisible === true) {
      newVisible = {};
      for (var key in this.cells) {
        newVisible[key] = 1;
      }
    }
    var oldVisible = this._visibleArea;
    for (var key in oldVisible) {
      if (key in newVisible) {
        delete newVisible[key];
      } else {
        var parts = key.split(",");
        this._drawFog(parseInt(parts[0]), parseInt(parts[1]));
        delete oldVisible[key];
      }
    }
    for (var key in newVisible) {
      oldVisible[key] = newVisible[key];
      this._seen[key] = 1;
      var parts = key.split(",");
      this._draw(parseInt(parts[0]), parseInt(parts[1]));
    }
  };
  Game.Level.prototype.redrawView = function() {
    this._display.clear();
    for (var key in this._visibleArea) {
      var parts = key.split(",");
      this._draw(parseInt(parts[0]), parseInt(parts[1]));
    }
    for (var key in this._seen) {
      if (key in this._visibleArea) {
        continue;
      }
      var parts = key.split(",");
      this._drawFog(parseInt(parts[0]), parseInt(parts[1]));
    }
  };
  Game.Level.prototype.checkRules = function() {
    for (var i = 0; i < this._rules.length; i++) {
      var rule = this._rules[i];
      if (rule.conditions.call(this)) {
        var result = rule.actions.call(this);
        if (result) {
          this._rules.splice(i, 1);
          i--;
        }
      }
    }
  };
  Game.Level.prototype._addRule = function(conditions, actions) {
    var rule = { conditions, actions };
    this._rules.push(rule);
    return this;
  };
  Game.Level.prototype._setEntity = function(entity, x, y, type) {
    var key = x + "," + y;
    var oldPosition = entity.getPosition();
    if (oldPosition) {
      var oldKey = oldPosition.join(",");
      if (this[type][oldKey] == entity) {
        delete this[type][oldKey];
      } else {
        this._removeEntity(entity, type);
      }
      this._draw(oldPosition[0], oldPosition[1]);
    }
    this[type][key] = entity;
    entity.setPosition(x, y, this);
    var cell = this.cells[key];
    var light = cell ? cell.getTotalLight() : null;
    entity.computeColor(this._ambientLight, light);
    this._draw(x, y);
  };
  Game.Level.prototype._removeEntity = function(entity, type) {
    var oldPosition = entity.getPosition();
    if (!oldPosition) {
      return;
    }
    var oldKey = oldPosition.join(",");
    if (this[type][oldKey] == entity) {
      delete this[type][oldKey];
    }
    entity.setPosition(null);
    this._draw(oldPosition[0], oldPosition[1]);
  };
  Game.Level.prototype._draw = function(x, y) {
    var key = x + "," + y;
    if (!(key in this._visibleArea)) {
      return;
    }
    var entity = this.beings[key] || this.items[key] || this.cells[key];
    if (entity) {
      this._display.setRing(x, y, !!(entity.chattedWith && entity.chattedWith()));
      this._display.draw(x, y, entity.getChar(), ROT.Color.toRGB(entity.getColor()));
      if (entity == Game.player && entity.getHP()) {
        this._display.setCursor(x, y);
      }
    }
  };
  Game.Level.prototype._drawFog = function(x, y) {
    var key = x + "," + y;
    this._display.setRing(x, y, false);
    var entity = this.items[key] || this.cells[key];
    if (entity) {
      var color = entity.getColor();
      var gray = (Math.max.apply(null, color) + Math.min.apply(null, color)) / 2;
      var gray = 0.299 * color[0] + 0.587 * color[1] + 0.114 * color[2];
      var gray = (color[0] + color[1] + color[2]) / 3;
      var c1 = 0.4;
      var c2 = 1 - c1;
      color[0] = Math.round(c1 * color[0] + c2 * gray);
      color[1] = Math.round(c1 * color[1] + c2 * gray);
      color[2] = Math.round(c1 * color[2] + c2 * gray);
      this._display.draw(x, y, entity.getChar(), ROT.Color.toRGB(color));
    }
  };
  Game.Level.prototype._getReflectivity = function(x, y) {
    var key = x + "," + y;
    var cell = this.cells[key];
    if (!cell) {
      return 0;
    }
    return cell.blocksLight() ? 0 : 0.3;
  };
  Game.Level.prototype._lightPasses = function(x, y) {
    var key = x + "," + y;
    var cell = this.cells[key];
    if (!cell) {
      return false;
    }
    return !cell.blocksLight();
  };
  Game.Level.prototype._welcomeBeing = function(being2) {
    if (being2 == Game.player) {
      being2.setSightRange(this._sightRange);
    }
  };
  Game.Level.prototype._enterPortal = function(id) {
    var portal = this._portals[id];
    var level = portal.level || this;
    if (level === this) {
      var position = this.getCellById(portal.cell).getPosition();
      this.setBeing(being, position[0], position[1]);
    } else if (level instanceof Game.Level) {
      Game.switchLevel(level, portal.cell, portal.direction);
    } else {
      Game.engine.lock();
      Game.LevelManager.get(level).then(function(level2) {
        portal.level = level2;
        Game.switchLevel(level2, portal.cell, portal.direction);
        Game.engine.unlock();
      }.bind(this));
    }
  };

  // js/entity.js
  String.format.map.a = "describeA";
  String.format.map.the = "describeThe";
  String.format.map.verb = "describeVerb";
  String.format.map.he = "describeHe";
  String.format.map.him = "describeHim";
  Game.Entity = function(type) {
    this._type = type;
    this._id = null;
    this._char = "";
    this._name = "";
    this._countable = true;
    this._diffuse = [120, 120, 120];
    this._light = null;
    this._color = [0, 0, 0];
    this._level = null;
    this._position = null;
  };
  Game.Entity.prototype.fromTemplate = function(template) {
    if ("id" in template) {
      this._id = template.id;
    }
    if ("name" in template) {
      this._name = template.name;
    }
    if ("light" in template) {
      this._light = template.light;
    }
    if ("countable" in template) {
      this._countable = template.countable;
    }
    if ("char" in template) {
      if (template["char"] instanceof Array) {
        this._char = template["char"].random();
      } else {
        this._char = template["char"];
      }
    }
    if ("color" in template) {
      if ("colorVariation" in template) {
        this._diffuse = ROT.Color.randomize(template.color, template.colorVariation);
      } else {
        this._diffuse = template.color;
      }
    }
    if ("colors" in template) {
      this._diffuse = template.colors.random();
    }
    return this;
  };
  Game.Entity.prototype.setId = function(id) {
    this._id = id;
    return this;
  };
  Game.Entity.prototype.getId = function() {
    return this._id;
  };
  Game.Entity.prototype.computeColor = function(ambientLight, diffuseLight) {
    var totalLight = ambientLight;
    if (diffuseLight) {
      totalLight = ROT.Color.add(totalLight, diffuseLight);
    }
    this._color = ROT.Color.multiply(this._diffuse, totalLight);
    return this;
  };
  Game.Entity.prototype.getChar = function() {
    return this._char;
  };
  Game.Entity.prototype.getColor = function() {
    return this._color;
  };
  Game.Entity.prototype.getType = function() {
    return this._type;
  };
  Game.Entity.prototype.setPosition = function(x, y, level) {
    if (this._light && this._position) {
      this._level.removeLight(this._position[0], this._position[1], this._light);
    }
    this._level = level;
    this._position = x === null ? null : [x, y];
    if (this._light && x !== null) {
      this._level.addLight(this._position[0], this._position[1], this._light);
    }
    return this;
  };
  Game.Entity.prototype.getPosition = function() {
    return this._position;
  };
  Game.Entity.prototype.getLevel = function() {
    return this._level;
  };
  Game.Entity.prototype.describeA = function() {
    if (!this._countable) {
      return this.describe();
    }
    var first = this._name.charAt(0);
    if (first.match(/[aeiouy]/i)) {
      return "an " + this.describe();
    } else {
      return "a " + this.describe();
    }
  };
  Game.Entity.prototype.describeThe = function() {
    return "the " + this.describe();
  };
  Game.Entity.prototype.describe = function() {
    return this._name;
  };
  Game.Entity.prototype.toString = function() {
    return this.describe();
  };
  Game.Entity.prototype.setLight = function(light) {
    if (!this._level) {
      this._light = light;
      return this;
    }
    if (this._light) {
      this._level.removeLight(this._position[0], this._position[1], this._light);
    }
    this._light = light;
    if (this._light) {
      this._level.addLight(this._position[0], this._position[1], this._light);
    }
    return this;
  };

  // js/repository.js
  Game.Repository = function(ctor) {
    this._storage = {};
    this._factoryOptions = {};
    this._defaultCtor = ctor;
  };
  Game.Repository.prototype.is = function(type, parent) {
    while (type) {
      if (type == parent) {
        return true;
      }
      type = this._storage[type].extend;
    }
    return false;
  };
  Game.Repository.prototype.define = function(type, template, factoryOptions) {
    if ("extend" in template) {
      if (!(template.extend in this._storage)) {
        throw new Error("Repository type '" + type + "' cannot extend '" + template.extend + "'");
      }
      var parentTemplate = this._storage[template.extend];
      var newTemplate = Object.create(parentTemplate);
      for (var p in template) {
        newTemplate[p] = template[p];
      }
      template = newTemplate;
    }
    this._storage[type] = template;
    this._factoryOptions[type] = factoryOptions || {};
  };
  Game.Repository.prototype.create = function(type, template) {
    if (!(type in this._storage)) {
      throw new Error("Repository does not contain '" + type + "'");
    }
    var finalTemplate = Object.create(this._storage[type]);
    for (var p in template) {
      finalTemplate[p] = template[p];
    }
    var ctor = "ctor" in finalTemplate ? finalTemplate.ctor : this._defaultCtor;
    return new ctor(type).fromTemplate(finalTemplate);
  };
  Game.Repository.prototype.createRandom = function(options) {
    var o = {
      include: "*",
      exclude: [],
      level: 1 / 0
    };
    for (var p in options) {
      o[p] = options[p];
    }
    var types = {};
    var count = 0;
    var include = [].concat(o.include);
    var exclude = [].concat(o.exclude);
    for (var type in this._factoryOptions) {
      var fO = this._factoryOptions[type];
      var level = "level" in fO ? fO.level : 1;
      if (level > o.level) {
        continue;
      }
      var weight = "weight" in fO ? fO.weight : 1;
      var includeOK = false;
      var excludeOK = true;
      for (var i = 0; i < include.length; i++) {
        if (this.is(type, include[i]) || include[i] == "*") {
          includeOK = true;
        }
      }
      for (var i = 0; i < exclude.length; i++) {
        if (this.is(type, exclude[i])) {
          excludeOK = false;
        }
      }
      if (includeOK && excludeOK) {
        types[type] = weight;
        count++;
      }
    }
    if (!count) {
      throw new Error("Repository does not contain any available types");
    }
    var type = ROT.RNG.getWeightedValue(types);
    return this.create(type);
  };
  Game.Repository.prototype.createFromObject = function(data) {
    if (typeof data == "string") {
      var type = data;
      var template = null;
    } else {
      var type = data.type;
      var template = data;
    }
    return this.create(type, template);
  };

  // js/being.js
  Game.Being = function(type) {
    Game.Entity.call(this, type);
    this._speed = 100;
    this._ai = new Game.AI(this);
    this._tasks = [];
    this._sightRange = 8;
    this._hostile = false;
    this._chats = null;
    this._sex = 0;
    this._weapon = null;
    this._armor = null;
    this._kills = 0;
    this._hp = 1;
    this._maxHP = this._hp;
    this._damage = 1;
    this._pv = 1;
    this._chattedWith = false;
  };
  Game.Being.extend(Game.Entity);
  Game.Being.prototype.fromTemplate = function(template) {
    Game.Entity.prototype.fromTemplate.call(this, template);
    if ("ai" in template) {
      var ctor = Game.AI[template.ai.capitalize()];
      if (!ctor) throw new Error("AI '" + template.ai + "' not available");
      this._ai = new ctor(this);
    }
    if ("sex" in template) {
      this._sex = template.sex instanceof Array ? template.sex.random() : template.sex;
    }
    if ("speed" in template) {
      this._speed = template.speed;
      ;
    }
    if ("tasks" in template) {
      this._tasks = template.tasks.slice();
    }
    if ("hostile" in template) {
      this.setHostile(template.hostile);
    }
    if ("chats" in template) {
      this._chats = template.chats;
    }
    if ("sight" in template) {
      this._sightRange = template.sight;
    }
    if ("hp" in template) {
      this._hp = template.hp;
    }
    if ("pv" in template) {
      this._pv = template.pv;
    }
    if ("damage" in template) {
      this._damage = template.damage;
    }
    this._maxHP = this._hp;
    return this;
  };
  Game.Being.prototype.getAttackSpeed = function() {
    var speed = this._speed;
    var count = 1;
    if (this._weapon) {
      speed += this._weapon.getSpeed();
      count++;
    }
    if (this._armor) {
      speed += this._armor.getSpeed();
      count++;
    }
    return speed / count;
  };
  Game.Being.prototype.getDefenseSpeed = function() {
    var speed = this._speed;
    var count = 1;
    if (this._armor) {
      speed += this._armor.getSpeed();
      count++;
    }
    return speed / count;
  };
  Game.Being.prototype.getSpeed = function() {
    return this.getDefenseSpeed();
  };
  Game.Being.prototype.act = function() {
    if (!this._ai) {
      return;
    }
    this._ai.act(this._tasks);
  };
  Game.Being.prototype.getTasks = function() {
    return this._tasks;
  };
  Game.Being.prototype.setTasks = function(tasks) {
    this._tasks = tasks;
    return this;
  };
  Game.Being.prototype.getSightRange = function() {
    return this._sightRange;
  };
  Game.Being.prototype.setSightRange = function(range) {
    this._sightRange = range;
    return this;
  };
  Game.Being.prototype.isHostile = function() {
    return this._hostile;
  };
  Game.Being.prototype.setHostile = function(hostile) {
    this._hostile = !!hostile;
    var index = this._tasks.indexOf("attack");
    if (index > -1) {
      this._tasks.splice(index, 1);
    }
    if (this._hostile) {
      this._tasks.push("attack");
    }
    return this;
  };
  Game.Being.prototype.chat = function(being2) {
    this._chattedWith = true;
    var response = "Pas de r\xE9ponse.";
    if (this._chats) {
      response = Game.FR.cap(this.describeThe()) + " r\xE9pond : \xAB " + this._chats.random() + " \xBB";
    }
    Game.status.show(response);
    return this;
  };
  Game.Being.prototype.chattedWith = function() {
    return this._chattedWith;
  };
  Game.Being.prototype.getChats = function() {
    return this._chats;
  };
  Game.Being.prototype.setChats = function(chats) {
    this._chats = chats;
    this._chattedWith = false;
    return this;
  };
  Game.Being.prototype.getDamage = function() {
    return this._damage + (this._weapon ? this._weapon.getDamage() : 0);
  };
  Game.Being.prototype.getPV = function() {
    return this._pv + (this._armor ? this._armor.getPV() : 0);
  };
  Game.Being.prototype.getHP = function() {
    return this._hp;
  };
  Game.Being.prototype.getMaxHP = function() {
    return this._maxHP;
  };
  Game.Being.prototype.adjustHP = function(diff) {
    this._hp += diff;
    this._hp = Math.max(this._hp, 0);
    this._hp = Math.min(this._hp, this._maxHP);
    if (!this._hp) {
      this.die();
    }
    return this;
  };
  Game.Being.prototype.getWeapon = function() {
    return this._weapon;
  };
  Game.Being.prototype.attack = function(target) {
    var speed1 = this.getAttackSpeed() + ROT.RNG.getNormal(5, 5);
    var speed2 = target.getDefenseSpeed() + ROT.RNG.getNormal(0, 5);
    if (speed1 < speed2) {
      this._say("miss", target);
      return;
    }
    var dmg = this.getDamage() + ROT.RNG.getNormal(0, 1);
    var pv = target.getPV() + ROT.RNG.getNormal(0, 1);
    dmg = Math.round(dmg - pv);
    if (dmg <= 0) {
      this._say("fail", target);
      return;
    }
    target.adjustHP(-dmg);
    var ratio = target.getHP() / target.getMaxHP();
    if (!ratio) {
      this._kills++;
    }
    this._say("hit", target, ratio);
  };
  Game.Being.prototype._say = function(outcome, target, ratio) {
    var me = this === Game.player, youAre = target === Game.player;
    var who = me ? "Vous" : Game.FR.cap(this.describeThe());
    var other = target.describeThe();
    var them = Game.FR.entry(target._name || "")[1] == "f" ? "la" : "le";
    var text;
    if (outcome == "miss") {
      text = me ? "Vous manquez " + other : who + (youAre ? " vous manque" : " manque " + other);
    } else if (outcome == "fail") {
      text = me ? "Vous ne parvenez pas \xE0 blesser " + other : who + " ne parvient pas \xE0 " + (youAre ? "vous blesser" : "blesser " + other);
    } else {
      var levels = ["\xE0 peine", "mod\xE9r\xE9ment", "gri\xE8vement", "tr\xE8s gri\xE8vement"].reverse();
      text = me ? "Vous touchez " + other : who + (youAre ? " vous touche" : " touche " + other);
      var pronoun = youAre ? "vous" : them;
      if (ratio > 0) {
        text += (me ? " et " + pronoun + " blessez " : " et " + pronoun + " blesse ") + levels[Math.ceil(ratio * levels.length) - 1];
      } else {
        text += me ? " et " + (them == "la" ? "la" : "le") + " tuez" : " et " + pronoun + " tue";
      }
    }
    Game.status.show(text + ".");
  };
  Game.Being.prototype.die = function() {
    if (!this._level.items[this._position.join(",")]) {
      var corpse = Game.Items.create("corpse", { color: this._diffuse, name: this._name + " corpse" });
      this._level.setItem(corpse, this._position[0], this._position[1]);
    }
    this._level.removeBeing(this);
    Game.engine.removeActor(this);
    return this;
  };
  Game.Being.prototype.describeVerb = function(verb) {
    return verb + (verb.charAt(verb.length - 1) == "s" ? "e" : "") + "s";
  };
  Game.Being.prototype.describeHim = function() {
    return ["it", "him", "her"][this._sex];
  };
  Game.Being.prototype.describeHe = function() {
    return ["it", "he", "she"][this._sex];
  };

  // js/cell.js
  Game.Cell = function(type) {
    Game.Entity.call(this, type);
    this._blocksLight = false;
    this._blocksMovement = false;
    this._totalLight = null;
    this._portal = null;
  };
  Game.Cell.extend(Game.Entity);
  Game.Cell.prototype.fromTemplate = function(template) {
    Game.Entity.prototype.fromTemplate.call(this, template);
    if ("blocksLight" in template) {
      this._blocksLight = template.blocksLight;
    }
    if ("blocksMovement" in template) {
      this._blocksMovement = template.blocksMovement;
    }
    return this;
  };
  Game.Cell.prototype.getTotalLight = function() {
    return this._totalLight;
  };
  Game.Cell.prototype.setTotalLight = function(light) {
    this._totalLight = light;
    return this;
  };
  Game.Cell.prototype.bumpInto = function(being2) {
    if (being2 == Game.player) {
      Game.status.show("Impossible de passer : %the.", this);
    }
  };
  Game.Cell.prototype.blocksLight = function() {
    return this._blocksLight;
  };
  Game.Cell.prototype.blocksMovement = function() {
    return this._blocksMovement;
  };

  // js/item.js
  Game.Item = function(type) {
    Game.Entity.call(this, type);
  };
  Game.Item.extend(Game.Entity);

  // js/base-healingpotion.js
  Game.Item.HealingPotion = function(type) {
    Game.Item.call(this, type);
  };
  Game.Item.HealingPotion.extend(Game.Item);
  Game.Item.HealingPotion.prototype.drink = function(being2) {
    Game.status.show("Vous buvez %the.", this);
    if (being2.getHP() == being2.getMaxHP()) {
      Game.status.show("Rien ne se passe.");
    } else {
      being2.adjustHP(4);
      if (being2.getHP() == being2.getMaxHP()) {
        Game.status.show("Vous \xEAtes enti\xE8rement gu\xE9ri.");
      } else {
        Game.status.show("Vous \xEAtes en partie gu\xE9ri.");
      }
    }
  };

  // js/base-food.js
  Game.Item.Food = function(type) {
    Game.Item.call(this, type);
  };
  Game.Item.Food.extend(Game.Item);
  Game.Item.Food.prototype.eat = function(being2) {
    Game.status.show("Vous mangez %the.", this);
    if (being2.getHP() == being2.getMaxHP()) {
      Game.status.show("D\xE9licieux.");
    } else {
      being2.adjustHP(2);
      if (being2.getHP() == being2.getMaxHP()) {
        Game.status.show("Excellent : vous \xEAtes enti\xE8rement gu\xE9ri.");
      } else {
        Game.status.show("Bon : vous \xEAtes en partie gu\xE9ri.");
      }
    }
  };

  // js/base-door.js
  Game.Cell.Door = function(type) {
    Game.Cell.call(this, type);
    this._closed = false;
    this._locked = false;
    this._name = "door";
    this.open();
  };
  Game.Cell.Door.extend(Game.Cell);
  Game.Cell.Door.prototype.fromTemplate = function(template) {
    Game.Cell.prototype.fromTemplate.call(this, template);
    if ("closed" in template) {
      if (template.closed) {
        this.close();
      } else {
        this.open();
      }
    }
    if (template.locked) {
      this.lock();
    }
    return this;
  };
  Game.Cell.Door.prototype.isClosed = function() {
    return this._closed;
  };
  Game.Cell.Door.prototype.isLocked = function() {
    return this._locked;
  };
  Game.Cell.Door.prototype.close = function() {
    this._closed = true;
    this._char = "+";
    if (this._level) {
      this._level.resetLighting();
      Game.player.updateVisibility();
    }
  };
  Game.Cell.Door.prototype.open = function() {
    this.unlock();
    this._closed = false;
    this._char = "/";
    if (this._level) {
      this._level.resetLighting();
      Game.player.updateVisibility();
    }
  };
  Game.Cell.Door.prototype.lock = function() {
    this.close();
    this._locked = true;
  };
  Game.Cell.Door.prototype.unlock = function() {
    this._locked = false;
  };
  Game.Cell.Door.prototype.blocksLight = function() {
    return this._closed;
  };
  Game.Cell.Door.prototype.blocksMovement = function() {
    return this._closed;
  };
  Game.Cell.Door.prototype.describe = function() {
    return (this._closed ? "closed" : "open") + " " + Game.Cell.prototype.describe.call(this);
  };
  Game.Cell.Door.prototype.bumpInto = function(being2) {
    if (being2 == Game.player) {
      if (this._locked) {
        Game.status.show("%s : c\u2019est verrouill\xE9 !", Game.FR.cap(this.describeThe()));
      } else {
        Game.status.show("Vous ouvrez %s.", this.describeThe());
        this.open();
      }
    } else {
      if (!this._locked) {
        this.open();
      }
    }
  };

  // js/base-weapon.js
  Game.Item.Weapon = function(type) {
    Game.Item.call(this, type);
    this._description = null;
    this._damage = 1;
    this._speed = 100;
  };
  Game.Item.Weapon.extend(Game.Item);
  Game.Item.Weapon.prototype.fromTemplate = function(template) {
    Game.Item.prototype.fromTemplate.call(this, template);
    if ("speed" in template) {
      this._speed = template.speed;
    }
    if ("damage" in template) {
      this._damage = template.damage;
    }
    if ("description" in template) {
      this._description = template.description;
    }
    return this;
  };
  Game.Item.Weapon.prototype.getDamage = function() {
    return this._damage;
  };
  Game.Item.Weapon.prototype.getSpeed = function() {
    return this._speed;
  };
  Game.Item.Weapon.prototype.getDescription = function() {
    return this._description;
  };

  // js/base-armor.js
  Game.Item.Armor = function(type) {
    Game.Item.call(this, type);
    this._description = null;
    this._speed = 100;
    this._pv = 1;
  };
  Game.Item.Armor.extend(Game.Item);
  Game.Item.Armor.prototype.fromTemplate = function(template) {
    Game.Item.prototype.fromTemplate.call(this, template);
    if ("description" in template) {
      this._description = template.description;
    }
    if ("speed" in template) {
      this._speed = template.speed;
    }
    return this;
  };
  Game.Item.Armor.prototype.getDescription = function() {
    return this._description;
  };
  Game.Item.Armor.prototype.getSpeed = function() {
    return this._speed;
  };
  Game.Item.Armor.prototype.getPV = function() {
    return this._pv;
  };

  // js/base-beings.js
  Game.Beings = new Game.Repository(Game.Being);
  Game.Beings.define("animal", {
    tasks: ["wander"]
  }, {
    weight: 0
  });
  Game.Beings.define("humanoid", {
    tasks: ["wander"],
    "char": "@"
  }, {
    weight: 0
  });
  Game.Beings.define("dog", {
    extend: "animal",
    name: "dog",
    hp: 2,
    color: [204, 204, 102],
    "char": "d"
  });
  Game.Beings.define("rat", {
    extend: "animal",
    speed: 105,
    name: "rat",
    color: [160, 160, 160],
    "char": "r"
  });
  Game.Beings.define("bat", {
    extend: "animal",
    name: "large bat",
    color: [160, 120, 30],
    "char": "B"
  });
  Game.Beings.define("mugger", {
    extend: "humanoid",
    name: "mugger",
    color: [160, 100, 100],
    chats: [
      "Piti\xE9 pour les pauvres !",
      "Une petite pi\xE8ce d\u2019or ?",
      "J\u2019ai tellement faim."
    ]
  }, {
    weight: 0
  });
  Game.Beings.define("orc", {
    "char": "o",
    name: "orc",
    hp: 3,
    damage: 2,
    extend: "humanoid",
    color: [30, 240, 30]
  });
  Game.Beings.define("goblin", {
    "char": "g",
    name: "goblin",
    hp: 2,
    damage: 2,
    extend: "humanoid",
    color: [30, 30, 240]
  });
  Game.Beings.define("kobold", {
    "char": "k",
    name: "kobold",
    hp: 2,
    damage: 2,
    extend: "humanoid",
    color: [30, 240, 30]
  });
  Game.Beings.define("orc chieftain", {
    extend: "orc",
    name: "orc chieftain",
    hp: 4,
    speed: 105,
    pv: 2,
    damage: 3,
    "char": "O"
  }, {
    level: 2
  });
  Game.Beings.define("goblin chieftain", {
    extend: "goblin",
    name: "goblin chieftain",
    hp: 5,
    speed: 110,
    pv: 2,
    damage: 2,
    color: [30, 30, 160]
  }, {
    level: 2
  });
  Game.Beings.define("undead", {
    tasks: ["wander"]
  }, {
    weight: 0
  });
  Game.Beings.define("skeleton", {
    extend: "undead",
    name: "skeleton",
    hp: 2,
    damage: 2,
    speed: 100,
    "char": "s",
    color: [220, 220, 220]
  }, {
    level: 2
  });
  Game.Beings.define("zombie", {
    extend: "undead",
    name: "zombie",
    hp: 2,
    speed: 100,
    damage: 2,
    "char": "z",
    color: [150, 200, 30]
  }, {
    level: 2
  });

  // js/base-cells.js
  Game.Cells = new Game.Repository(Game.Cell);
  Game.Cells.define("stonewall", {
    blocksMovement: 1,
    blocksLight: 1,
    "char": "#",
    color: [80, 80, 80],
    colorVariation: 10,
    name: "stone wall"
  });
  Game.Cells.define("window", {
    blocksMovement: 1,
    blocksLight: 1,
    "char": "=",
    color: [100, 100, 200],
    name: "window"
  });
  Game.Cells.define("floor", {
    "char": ".",
    color: [130, 130, 130],
    name: "plain floor"
  });
  Game.Cells.define("ground", {
    "char": ".",
    color: [150, 100, 50],
    name: "plain ground"
  });
  Game.Cells.define("path", {
    extend: "ground",
    name: "path"
  });
  Game.Cells.define("pier", {
    "char": "#",
    color: [130, 90, 30],
    name: "wooden pier"
  });
  Game.Cells.define("water", {
    "char": "\u2248",
    name: "water",
    countable: 0,
    blocksMovement: 1,
    color: [50, 50, 240],
    colorVariation: 20
  });
  Game.Cells.define("grass", {
    "char": ".",
    color: [100, 150, 50],
    name: "grassy ground"
  });
  Game.Cells.define("highgrass", {
    "char": ['"', '"', '"', "'"],
    color: [150, 220, 50],
    colorVariation: [30, 30, 10],
    name: "high grass"
  });
  Game.Cells.define("tree", {
    "char": ["\u2660", "\u2663"],
    color: [50, 220, 20],
    colorVariation: 20,
    blocksMovement: 1,
    blocksLight: 1,
    name: "tree"
  });
  Game.Cells.define("staircase-up", {
    "char": "<",
    name: "staircase leading up"
  });
  Game.Cells.define("staircase-down", {
    "char": ">",
    name: "staircase leading down"
  });
  Game.Cells.define("well", {
    "char": "O",
    name: "well",
    blocksMovement: 1,
    color: [120, 120, 120]
  });
  Game.Cells.define("tombstone", {
    "char": "+",
    name: "tombstone",
    blocksMovement: 1,
    color: [120, 120, 120]
  });
  Game.Cells.define("statue", {
    "char": "Y",
    name: "status",
    blocksMovement: 1,
    color: [100, 100, 100]
  });
  Game.Cells.define("bench", {
    "char": "|",
    name: "bench",
    color: [150, 100, 50]
  });
  Game.Cells.define("altar", {
    "char": "\xB1",
    name: "altar",
    blocksMovement: 1,
    color: [200, 200, 200]
  });
  Game.Cells.define("door", {
    ctor: Game.Cell.Door,
    color: [153, 102, 51]
  });
  Game.Cells.define("torch", {
    "char": "^",
    name: "torch",
    light: [240, 240, 30],
    color: [240, 240, 30]
  });

  // js/base-items.js
  Game.Items = new Game.Repository(Game.Item);
  Game.Items.define("gold", {
    "char": "$",
    color: [255, 255, 30],
    name: "piece of gold"
  });
  Game.Items.define("corpse", {
    "char": "%"
  }, {
    weight: 0
  });
  Game.Items.define("weapon", {
    "char": "(",
    ctor: Game.Item.Weapon,
    color: [100, 100, 100]
  }, {
    weight: 0
  });
  Game.Items.define("dagger", {
    extend: "weapon",
    name: "dagger",
    description: "une arme rapide et l\xE9g\xE8re",
    color: [150, 80, 80],
    speed: 160,
    damage: 3
  });
  Game.Items.define("sword", {
    extend: "weapon",
    name: "sword",
    description: "une arme polyvalente",
    color: [150, 150, 150],
    speed: 130,
    damage: 4
  });
  Game.Items.define("axe", {
    extend: "weapon",
    name: "axe",
    description: "une arme lente qui frappe fort",
    color: [150, 150, 100],
    speed: 100,
    damage: 5
  });
  Game.Items.define("armor", {
    "char": "[",
    ctor: Game.Item.Armor,
    color: [100, 100, 100]
  }, {
    weight: 0
  });
  Game.Items.define("leather-armor", {
    extend: "armor",
    name: "leather armor",
    description: "une armure simple et l\xE9g\xE8re",
    color: [150, 80, 30],
    speed: 100,
    pv: 1
  });
  Game.Items.define("chain-mail", {
    extend: "armor",
    name: "chain mail",
    description: "une armure solide mais portable",
    color: [150, 150, 150],
    speed: 80,
    pv: 2
  });
  Game.Items.define("plate-mail", {
    extend: "armor",
    name: "plate mail",
    description: "une armure tr\xE8s lourde mais r\xE9sistante",
    color: [180, 180, 200],
    speed: 50,
    pv: 3
  });
  Game.Items.define("gem", {
    "char": "*"
  }, {
    weight: 0
  });
  Game.Items.define("ruby", {
    extend: "gem",
    name: "ruby",
    color: [255, 30, 30]
  });
  Game.Items.define("sapphire", {
    extend: "gem",
    name: "sapphire",
    color: [30, 30, 255]
  });
  Game.Items.define("diamond", {
    extend: "gem",
    name: "diamond",
    color: [255, 255, 255]
  });
  Game.Items.define("opal", {
    extend: "gem",
    name: "opal",
    color: [255, 30, 255]
  });
  Game.Items.define("turquoise", {
    extend: "gem",
    name: "turquoise",
    color: [50, 200, 200]
  });
  Game.Items.define("potion", {
    "char": "!"
  }, {
    weight: 0
  });
  Game.Items.define("healing-potion", {
    extend: "potion",
    ctor: Game.Item.HealingPotion,
    color: [240, 30, 30],
    name: "healing potion"
  });
  Game.Items.define("food", {
    "char": "%",
    ctor: Game.Item.Food
  }, {
    weight: 0
  });
  Game.Items.define("apple", {
    extend: "food",
    color: [80, 240, 30],
    name: "apple"
  });
  Game.Items.define("iron-ration", {
    extend: "food",
    color: [180, 100, 30],
    name: "iron ration"
  });
  Game.Items.define("lutefisk", {
    extend: "food",
    color: [160, 160, 220],
    name: "lutefisk"
  });

  // js/fr.js
  Game.FR = {
    "you": ["vous", "m"],
    "guard": ["garde", "m"],
    "gate guard": ["garde de la porte", "m"],
    "jester": ["bouffon", "m"],
    "gardener": ["jardinier", "m"],
    "bride": ["mari\xE9e", "f"],
    "groom": ["mari\xE9", "m"],
    "priest": ["pr\xEAtre", "m"],
    "wedding guest": ["invit\xE9 de la noce", "m"],
    "dog": ["chien", "m"],
    "rat": ["rat", "m"],
    "mugger": ["d\xE9trousseur", "m"],
    "goblin": ["gobelin", "m"],
    "goblin chieftain": ["chef gobelin", "m"],
    "kobold": ["kobold", "m"],
    "large bat": ["grande chauve-souris", "f"],
    "orc": ["orc", "m"],
    "orc chieftain": ["chef orc", "m"],
    "skeleton": ["squelette", "m"],
    "zombie": ["zombie", "m"],
    "piece of gold": ["pi\xE8ce d\u2019or", "f"],
    "flower": ["fleur", "f"],
    "dagger": ["dague", "f"],
    "sword": ["\xE9p\xE9e", "f"],
    "axe": ["hache", "f"],
    "leather armor": ["armure de cuir", "f"],
    "chain mail": ["cotte de mailles", "f"],
    "plate mail": ["armure de plates", "f"],
    "ruby": ["rubis", "m"],
    "sapphire": ["saphir", "m"],
    "diamond": ["diamant", "m"],
    "opal": ["opale", "f"],
    "turquoise": ["turquoise", "f"],
    "healing potion": ["potion de soin", "f"],
    "apple": ["pomme", "f"],
    "iron ration": ["ration de voyage", "f"],
    "lutefisk": ["lutefisk", "m"],
    "stone wall": ["mur de pierre", "m"],
    "window": ["fen\xEAtre", "f"],
    "plain floor": ["sol", "m"],
    "plain ground": ["terre nue", "f"],
    "path": ["chemin", "m"],
    "wooden pier": ["jet\xE9e en bois", "f"],
    "water": ["eau", "f"],
    "sea water": ["eau de mer", "f"],
    "grassy ground": ["sol herbeux", "m"],
    "high grass": ["hautes herbes", "p"],
    "tree": ["arbre", "m"],
    "blood": ["sang", "m"],
    "staircase leading up": ["escalier montant", "m"],
    "staircase leading down": ["escalier descendant", "m"],
    "to the dungeon": ["escalier du donjon", "m"],
    "well": ["puits", "m"],
    "tombstone": ["pierre tombale", "f"],
    "status": ["statue", "f"],
    "statue": ["statue", "f"],
    "bench": ["banc", "m"],
    "altar": ["autel", "m"],
    "torch": ["torche", "f"],
    "armored statue": ["statue en armure", "f"],
    "religious statue": ["statue religieuse", "f"],
    "painting": ["tableau", "m"],
    "bridge": ["pont", "m"],
    "moat": ["douves", "p"],
    "throne": ["tr\xF4ne", "m"],
    "stained glass window": ["vitrail", "m"],
    "castle gate": ["porte du ch\xE2teau", "f"],
    "secret door": ["porte secr\xE8te", "f"],
    "door": ["porte", "f"]
  };
  Game.FR.entry = function(name) {
    var corpse = name.match(/^(.*) corpse$/);
    if (corpse) {
      var victim = this.entry(corpse[1])[0];
      return ["cadavre " + (this.vowel(victim) ? "d\u2019" : "de ") + victim, "m"];
    }
    if (!(name in this)) {
      this.missing[name] = true;
      return [name, "m"];
    }
    return this[name];
  };
  Game.FR.missing = {};
  Game.FR.vowel = function(word) {
    return /^[aeiouéèêàâîôh]/i.test(word) && !/^ha(che|ute)/i.test(word);
  };
  Game.FR.cap = function(text) {
    return text.charAt(0).toUpperCase() + text.slice(1);
  };
  Game.Entity.prototype.describe = function() {
    return Game.FR.entry(this._name)[0];
  };
  Game.Entity.prototype.describeA = function() {
    var gender = Game.FR.entry(this._name)[1];
    if (!this._countable) {
      return this.describe();
    }
    return { m: "un ", f: "une ", p: "des " }[gender] + this.describe();
  };
  Game.Entity.prototype.describeThe = function() {
    var gender = Game.FR.entry(this._name)[1], word = this.describe();
    if (gender == "p") {
      return "les " + word;
    }
    if (Game.FR.vowel(word)) {
      return "l\u2019" + word;
    }
    return (gender == "f" ? "la " : "le ") + word;
  };

  // js/display.js
  Game.Display = function(options) {
    var display = new ROT.Display(options || {});
    var cursor = "";
    var rings = {};
    var draw = display._draw.bind(display);
    display.setCursor = function(x, y) {
      cursor = x + "," + y;
    };
    display.setRing = function(x, y, on) {
      var key = x + "," + y;
      if (on) {
        rings[key] = true;
      } else {
        delete rings[key];
      }
    };
    display.clearRings = function() {
      rings = {};
    };
    display._draw = function(key, clearBefore) {
      draw(key, clearBefore);
      var data = this._data[key], backend = this._backend;
      if (!data || !backend || !backend._ctx) {
        return;
      }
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
      if (key != cursor) {
        return;
      }
      var height = Math.round(backend._spacingY / 10);
      backend._ctx.fillStyle = [].concat(data[3])[0];
      backend._ctx.fillRect(data[0] * backend._spacingX, (data[1] + 1) * backend._spacingY - height, backend._spacingX, height);
    };
    return display;
  };

  // js/ai.js
  Game.AI = function(being2) {
    this._being = being2;
    this._escapePath = null;
  };
  Game.AI.prototype.act = function() {
    var tasks = this._being.getTasks();
    var i = tasks.length;
    if (!i) {
      return;
    }
    while (i--) {
      var result = this._performTask(tasks[i]);
      if (result) {
        return;
      }
    }
  };
  Game.AI.prototype._performTask = function(task) {
    switch (task) {
      case "wander":
        return this._wander();
        break;
      case "slowwander":
        return ROT.RNG.getUniform() > 0.67 ? this._wander() : true;
        break;
      case "attack":
        return this._attack();
        break;
      case "escape":
        return this._escape();
        break;
      default:
        throw new Error("Unknown task '" + task + "'");
        break;
    }
  };
  Game.AI.prototype._wander = function() {
    var level = this._being.getLevel();
    var pos = this._being.getPosition();
    var dirs = ROT.DIRS[8];
    var avail = [];
    for (var i = 0; i < dirs.length; i++) {
      var x = pos[0] + dirs[i][0];
      var y = pos[1] + dirs[i][1];
      if (this._isPassable(level, x, y)) {
        avail.push(dirs[i]);
      }
    }
    if (avail.length) {
      var dir = avail.random();
      var x = pos[0] + dir[0];
      var y = pos[1] + dir[1];
      level.setBeing(this._being, x, y);
    }
    return true;
  };
  Game.AI.prototype._attack = function() {
    var level = this._being.getLevel();
    var thisPosition = this._being.getPosition();
    var targetPosition = Game.player.getPosition();
    var dist = this._distance(thisPosition[0], thisPosition[1], targetPosition[0], targetPosition[1]);
    if (dist > this._being.getSightRange()) {
      return false;
    }
    if (dist == 1) {
      this._being.attack(Game.player);
      return true;
    }
    var bestDist = 1 / 0;
    var avail = [];
    var dirs = ROT.DIRS[8];
    for (var i = 0; i < dirs.length; i++) {
      var dir = dirs[i];
      var x = thisPosition[0] + dir[0];
      var y = thisPosition[1] + dir[1];
      if (!this._isPassable(level, x, y)) {
        continue;
      }
      var dist = this._distance(x, y, targetPosition[0], targetPosition[1]);
      if (dist < bestDist) {
        avail = [];
        bestDist = dist;
      }
      if (dist == bestDist) {
        avail.push([x, y]);
      }
    }
    if (!avail.length) {
      return true;
    }
    var pos = avail.random();
    level.setBeing(this._being, pos[0], pos[1]);
    return true;
  };
  Game.AI.prototype._distance = function(x1, y1, x2, y2) {
    return Math.max(Math.abs(x1 - x2), Math.abs(y1 - y2));
  };
  Game.AI.prototype._isPassable = function(level, x, y) {
    var key = x + "," + y;
    if (key in level.beings) {
      return false;
    }
    var cell = level.cells[key];
    if (!cell) {
      return false;
    }
    return !cell.blocksMovement();
  };
  Game.AI.prototype._escape = function() {
    if (!this._escapePath) {
      this._computeEscapePath();
    }
    if (!this._escapePath.length) {
      return;
    }
    var pos = this._escapePath.shift();
    this._being.getLevel().setBeing(this._being, pos[0], pos[1]);
  };
  Game.AI.prototype._computeEscapePath = function() {
    var level = this._being.getLevel();
    var pos = level.getCellById("start").getPosition();
    var passable = function(x, y) {
      var cell = level.cells[x + "," + y];
      return cell && !cell.blocksMovement();
    };
    var pathfinder = new ROT.Path.AStar(pos[0], pos[1], passable);
    pos = this._being.getPosition();
    var path = [];
    var callback = function(x, y) {
      path.push([x, y]);
    };
    pathfinder.compute(pos[0], pos[1], callback);
    path.shift();
    this._escapePath = path;
  };

  // js/intro.js
  Game.Intro = function() {
    this._node = document.querySelector("#intro");
    this._promise = new Game.Promise();
    window.addEventListener("keydown", this);
    this._node.addEventListener("click", this);
  };
  Game.Intro.prototype.then = function() {
    return this._promise.then.apply(this._promise, arguments);
  };
  Game.Intro.prototype.handleEvent = function(e) {
    window.removeEventListener("keydown", this);
    this._node.parentNode.removeChild(this._node);
    e.preventDefault();
    this._promise.fulfill();
  };

  // js/story.js
  Game.Story = function(node) {
    this._chapters = [];
    this._tasks = [];
    this._index = -1;
    this._dom = {
      current: node.querySelector("#current"),
      task: node.querySelector("#task"),
      prev: node.querySelector("#story #prev"),
      next: node.querySelector("#next")
    };
    this._dom.prev.addEventListener("click", this);
    this._dom.next.addEventListener("click", this);
  };
  Game.Story.prototype.handleEvent = function(e) {
    e.preventDefault();
    var diff = e.target == this._dom.next ? 1 : -1;
    var index = this._index + diff;
    if (index < 0 || index >= this._chapters.length) {
      return;
    }
    this._showChapter(index);
    this._showTask();
  };
  Game.Story.prototype.newChapter = function(text) {
    this._chapters.push([]);
    this._tasks.push(null);
    this.addChapter(text);
    this._showTask();
  };
  Game.Story.prototype.addChapter = function(text) {
    var node = this._buildNode(text);
    this._chapters[this._chapters.length - 1].push(node);
    this._showChapter(this._chapters.length - 1);
    node.offsetWidth;
    node.className = "";
  };
  Game.Story.prototype.setTask = function(task) {
    var node = this._buildNode("Objectif : " + task);
    this._tasks[this._tasks.length - 1] = node;
    if (this._index + 1 != this._chapters.length) {
      this._showChapter(this._chapters.length - 1);
    }
    this._showTask();
    node.offsetWidth;
    node.className = "";
  };
  Game.Story.prototype._buildNode = function(text) {
    var node = document.createElement("p");
    node.innerHTML = text;
    node.className = "fade";
    return node;
  };
  Game.Story.prototype._showChapter = function(index) {
    this._index = index;
    this._dom.prev.style.opacity = index > 0 ? "" : 0;
    this._dom.next.style.opacity = index + 1 < this._chapters.length ? "" : 0;
    this._dom.current.innerHTML = "";
    var nodes = this._chapters[this._index];
    for (var i = 0; i < nodes.length; i++) {
      this._dom.current.appendChild(nodes[i]);
    }
  };
  Game.Story.prototype._showTask = function() {
    this._dom.task.innerHTML = "";
    var task = this._tasks[this._index];
    if (task) {
      this._dom.task.appendChild(task);
    }
  };

  // js/status.js
  Game.Status = function(node) {
    this._node = node;
  };
  Game.Status.prototype.clear = function() {
    this._node.innerHTML = "";
    return this;
  };
  Game.Status.prototype.show = function(text) {
    var args = [];
    for (var i = 1; i < arguments.length; i++) {
      args.push(arguments[i]);
    }
    this._node.innerHTML += text.format.apply(text, args) + " ";
  };

  // js/stats.js
  Game.Stats = function(node) {
    this._node = node;
  };
  Game.Stats.prototype.update = function(weapon, armor, hp, maxhp) {
    var parts = [];
    if (weapon) {
      parts.push("Arme : %a.".format(weapon));
    }
    if (armor) {
      parts.push("Armure : %a.".format(armor));
    }
    var className = hp <= maxhp / 3 ? "crit" : "";
    parts.push("Sant\xE9 : <span class='%s'>%s</span>/%s".format(className, hp, maxhp));
    parts.push("<meter min='0' max='%s' value='%s' low='%s' optimum='%s'></meter>".format(maxhp, hp, Math.ceil(maxhp / 3), maxhp));
    this._node.innerHTML = parts.join("<br/>");
  };

  // js/legend.js
  Game.Legend = function(node) {
    this._node = node;
  };
  Game.Legend.prototype.update = function() {
    var level = Game.level;
    if (!level) {
      return;
    }
    var groups = {};
    for (var key in level.beings) {
      var being2 = level.beings[key];
      if (being2 == Game.player) {
        continue;
      }
      var id = being2.getChar() + being2.describe();
      if (!(id in groups)) {
        groups[id] = { entity: being2, count: 0 };
      }
      var known = groups[id];
      known.count++;
      if (being2.chattedWith && being2.chattedWith() && !(known.entity.chattedWith && known.entity.chattedWith())) {
        known.entity = being2;
      }
    }
    var present = [];
    for (var id in groups) {
      present.push(groups[id]);
    }
    var expected = [];
    for (var type in level._expected) {
      var being2 = null;
      try {
        being2 = Game.Beings.create(type);
      } catch (e) {
        continue;
      }
      expected.push(being2);
    }
    var byName = function(a, b) {
      return a.entity.describe().localeCompare(b.entity.describe());
    };
    present.sort(byName);
    expected.sort(function(a, b) {
      return a.describe().localeCompare(b.describe());
    });
    var fontSize = level.getFontSize();
    this._node.style.fontSize = fontSize + "px";
    this._node.innerHTML = "";
    if (!present.length && !expected.length) {
      this._node.innerHTML = "<span>Personne en vue.</span>";
      return;
    }
    for (var i = 0; i < present.length; i++) {
      this._node.appendChild(this._buildItem(present[i].entity, fontSize, false, present[i].count));
    }
    for (var i = 0; i < expected.length; i++) {
      var item = this._buildItem(expected[i], fontSize, true);
      item.className = "attendu";
      this._node.appendChild(item);
    }
  };
  Game.Legend.prototype._buildItem = function(entity, fontSize, expected, count) {
    var node = document.createElement("p");
    var ch = document.createElement("span");
    ch.innerHTML = entity.getChar();
    ch.style.color = ROT.Color.toRGB(entity._diffuse || entity.getColor());
    node.appendChild(ch);
    var span = document.createElement("span");
    span.style.fontSize = Math.round(fontSize / 1.3) + "px";
    var label = entity.describe();
    if (expected) {
      label += " (pas encore l\xE0)";
    } else if (count > 1) {
      label += " \xD7" + count;
    }
    span.innerHTML = " " + label;
    node.appendChild(span);
    if (!expected && entity.chattedWith && entity.chattedWith()) {
      node.className = "aborde";
    }
    return node;
  };

  // js/player.js
  Game.Player = function(type) {
    this._ended = false;
    Game.Being.call(this, type);
    this._light = [30, 30, 30];
    this._name = "you";
    this._secretGold = 0;
    this._gold = 0;
    this._gems = 0;
    this._turns = 0;
    this._knownTypes = [];
    this._directionKeys = {};
    this._directionKeys[ROT.VK_K] = 0;
    this._directionKeys[ROT.VK_UP] = 0;
    this._directionKeys[ROT.VK_NUMPAD8] = 0;
    this._directionKeys[ROT.VK_U] = 1;
    this._directionKeys[ROT.VK_NUMPAD9] = 1;
    this._directionKeys[ROT.VK_L] = 2;
    this._directionKeys[ROT.VK_RIGHT] = 2;
    this._directionKeys[ROT.VK_NUMPAD6] = 2;
    this._directionKeys[ROT.VK_N] = 3;
    this._directionKeys[ROT.VK_NUMPAD3] = 3;
    this._directionKeys[ROT.VK_J] = 4;
    this._directionKeys[ROT.VK_DOWN] = 4;
    this._directionKeys[ROT.VK_NUMPAD2] = 4;
    this._directionKeys[ROT.VK_B] = 5;
    this._directionKeys[ROT.VK_NUMPAD1] = 5;
    this._directionKeys[ROT.VK_H] = 6;
    this._directionKeys[ROT.VK_LEFT] = 6;
    this._directionKeys[ROT.VK_NUMPAD4] = 6;
    this._directionKeys[ROT.VK_Y] = 7;
    this._directionKeys[ROT.VK_NUMPAD7] = 7;
    this._directionKeys[ROT.VK_PERIOD] = -1;
    this._directionKeys[ROT.VK_CLEAR] = -1;
    this._directionKeys[ROT.VK_NUMPAD5] = -1;
  };
  Game.Player.extend(Game.Being);
  Game.Player.prototype.act = function() {
    this._turns++;
    this._level.updateLighting();
    Game.legend.update(this._position[0], this._position[1]);
    Game.engine.lock();
    window.addEventListener("keydown", this);
  };
  Game.Player.prototype.handleEvent = function(e) {
    var code = e.keyCode;
    var keyHandled = this._handleKey(e.keyCode);
    if (keyHandled) {
      window.removeEventListener("keydown", this);
      this._level.checkRules();
      Game.engine.unlock();
    }
  };
  Game.Player.prototype._handleKey = function(code) {
    if (this._ended) {
      this._endGame();
      return true;
    }
    if (code in this._directionKeys) {
      Game.status.clear();
      var direction = this._directionKeys[code];
      if (direction == -1) {
        Game.status.show("Vous attendez.");
        return true;
      }
      var dir = ROT.DIRS[8][direction];
      var x = this._position[0] + dir[0];
      var y = this._position[1] + dir[1];
      return this._tryMovingTo(x, y);
    }
    return false;
  };
  Game.Player.prototype.setPosition = function(x, y, level) {
    Game.Being.prototype.setPosition.call(this, x, y, level);
    if (x !== null) {
      this.updateVisibility();
    }
    return this;
  };
  Game.Player.prototype.updateVisibility = function() {
    var visibility = this._getVisibleArea();
    this._level.setVisibility(this._debug || visibility);
  };
  Game.Player.prototype._getVisibleArea = function() {
    var RANGE = this._sightRange;
    var result = {};
    var level = this._level;
    var pos = this._position;
    var lightPasses = function(x, y) {
      var cell = level.cells[x + "," + y];
      return cell && !cell.blocksLight();
    };
    var callback = function(x, y, R, amount) {
      var dx = x - pos[0];
      var dy = y - pos[1];
      if (dx * dx + dy * dy * Math.sqrt(3) > RANGE * RANGE) {
        return;
      }
      result[x + "," + y] = amount;
    };
    var fov = new ROT.FOV.PreciseShadowcasting(lightPasses);
    fov.compute(pos[0], pos[1], RANGE, callback);
    return result;
  };
  Game.Player.prototype._tryMovingTo = function(x, y) {
    var key = x + "," + y;
    var being2 = this._level.beings[key];
    if (being2) {
      if (being2.isHostile()) {
        this.attack(being2);
      } else if (being2.getType() == "bride" && Game.storyFlags.gardenerDead) {
        this._victory(being2);
      } else {
        this._chat(being2);
      }
      return true;
    }
    var cell = this._level.cells[key];
    if (cell) {
      if (cell.blocksMovement()) {
        cell.bumpInto(this);
      } else {
        this._level.setBeing(this, x, y);
        var item = this._level.items[key];
        if (item) {
          this._pickItem(x, y);
        }
      }
      return true;
    }
    return false;
  };
  Game.Player.prototype._chat = function(being2) {
    Game.status.show("Vous engagez la conversation avec %the.", being2);
    being2.chat(this);
    var pos = being2.getPosition();
    if (pos) {
      this._level._draw(pos[0], pos[1]);
    }
  };
  Game.Player.prototype._pickItem = function(x, y) {
    var item = this._level.items[x + "," + y];
    var type = item.getType();
    if (type == "secret-gold") {
      this._level.removeItem(item);
      this._secretGold++;
      Game.status.show("Vous ramassez %a.", item);
      return;
    }
    if (type == "gold") {
      this._level.removeItem(item);
      this._gold++;
      Game.status.show("Vous ramassez %a.", item);
      return;
    }
    if ((Game.Items.is(type, "potion") || Game.Items.is(type, "food")) && this.getHP() == this.getMaxHP()) {
      Game.status.show("Il y a ici %a. Vous n\u2019en avez pas besoin pour l\u2019instant.", item);
      return;
    }
    if (Game.Items.is(type, "potion")) {
      this._level.removeItem(item);
      item.drink(this);
      return;
    }
    if (Game.Items.is(type, "food")) {
      this._level.removeItem(item);
      item.eat(this);
      return;
    }
    if (Game.Items.is(type, "gem")) {
      this._level.removeItem(item);
      this._gems++;
      Game.status.show("Vous ramassez %a.", item);
      return;
    }
    if (Game.Items.is(type, "weapon") && (type != "flower" || Game.storyFlags.wantsFlower)) {
      this._level.removeItem(item);
      if (this._weapon) {
        this._level.setItem(this._weapon, x, y);
        Game.status.show("Vous posez %a et ramassez %a.", this._weapon, item);
      } else {
        Game.status.show("Vous ramassez %a.", item);
      }
      this._weapon = item;
      var description = item.getDescription();
      if (this._knownTypes.indexOf(type) == -1 && description) {
        this._knownTypes.push(type);
        Game.status.show(Game.FR.cap(item.describeThe()) + " : " + description + ".");
      }
      this._updateStats();
      return;
    }
    if (Game.Items.is(type, "armor")) {
      this._level.removeItem(item);
      if (this._armor) {
        this._level.setItem(this._armor, x, y);
        Game.status.show("Vous posez %a et ramassez %a.", this._armor, item);
      } else {
        Game.status.show("Vous ramassez %a.", item);
      }
      this._armor = item;
      var description = item.getDescription();
      if (this._knownTypes.indexOf(type) == -1 && description) {
        this._knownTypes.push(type);
        Game.status.show(Game.FR.cap(item.describeThe()) + " : " + description + ".");
      }
      this._updateStats();
      return;
    }
    Game.status.show("Il y a ici %a.", item);
  };
  Game.Player.prototype._updateStats = function() {
    Game.stats.update(this._weapon, this._armor, this._hp, this._maxHP);
  };
  Game.Player.prototype.adjustHP = function(diff) {
    Game.Being.prototype.adjustHP.call(this, diff);
    this._updateStats();
  };
  Game.Player.prototype.die = function() {
    Game.Being.prototype.die.call(this);
    this._char = "\u2620";
    this._color = [255, 255, 255];
    Game.over();
  };
  Game.Player.prototype.describeVerb = function(verb) {
    return verb;
  };
  Game.Player.prototype.describe = function() {
    return "vous";
  };
  Game.Player.prototype.describeA = function() {
    return this.describe();
  };
  Game.Player.prototype.describeThe = function() {
    return this.describe();
  };
  Game.Player.prototype.describeHim = function() {
    return "vous";
  };
  Game.Player.prototype._victory = function(being2) {
    Game.status.show("Vous approchez lentement de la mari\xE9e. Elle tente de reculer\u2026");
    Game.status.show("<br/><br/>");
    Game.status.show("\u2026 mais son pied glisse sur la jet\xE9e mouill\xE9e et elle tombe dans l\u2019eau profonde !");
    Game.status.show("<br/><br/>");
    Game.status.show("(appuyez sur une touche pour continuer)");
    this._level.removeBeing(being2);
    Game.engine.removeActor(being2);
    this._ended = true;
  };
  Game.Player.prototype._endGame = function() {
    Game.engine.lock();
    Game.story.newChapter("Mon histoire s\u2019arr\xEAte ici : justice est faite, et le sort m\u2019a \xE9pargn\xE9 tout choix moral. Tout le monde y gagne !");
    Game.ended = true;
    Game.story.addChapter("(Le jeu s\u2019arr\xEAte aussi. Appuyez sur R pour rejouer.)");
    Game.status.clear();
    Game.status.show("Bilan :<br/><br/>");
    Game.status.show(this._gold + " pi\xE8ces d\u2019or trouv\xE9es<br/>");
    Game.status.show(this._secretGold + " cachettes d\u2019or secr\xE8tes trouv\xE9es<br/>");
    Game.status.show(this._gems + " pierres pr\xE9cieuses trouv\xE9es<br/>");
    Game.status.show(this._kills + " ennemis tu\xE9s<br/>");
    Game.status.show(this._turns + " tours jou\xE9s");
  };

  // js/noce-gate.js
  Game.Cell.Gate = function(type) {
    Game.Cell.Door.call(this, type);
    this._bumpedInto = false;
    this._name = "castle gate";
    this.close();
    this.lock();
  };
  Game.Cell.Gate.extend(Game.Cell.Door);
  Game.Cell.Gate.prototype.bumpInto = function(being2) {
    this._bumpedInto = true;
    return Game.Cell.Door.prototype.bumpInto.call(this, being2);
  };
  Game.Cell.Gate.prototype.bumpedInto = function() {
    return this._bumpedInto;
  };

  // js/noce-bride.js
  Game.Being.Bride = function(type) {
    Game.Being.call(this, type);
  };
  Game.Being.Bride.extend(Game.Being);
  Game.Being.Bride.prototype.chat = function(being2) {
    if (Game.storyFlags.gardenerDead) {
    } else {
      Game.status.show("La mari\xE9e, assise dans un coin, sanglote doucement.");
    }
  };
  Game.Being.Bride.prototype.getSpeed = function() {
    return Game.player.getSpeed();
  };
  Game.Being.Bride.prototype.describeA = Game.Being.Bride.prototype.describeThe;

  // js/noce-beings.js
  Game.Beings.define("player", {
    extend: "humanoid",
    pv: 2,
    hp: 20,
    damage: 2,
    ctor: Game.Player,
    color: [200, 200, 200]
  }, {
    weight: 0
  });
  Game.Beings.define("guard", {
    extend: "humanoid",
    name: "guard",
    speed: 110,
    damage: 2.5,
    hp: 3,
    sex: 1,
    tasks: [],
    color: [220, 140, 140]
  }, {
    weight: 0
  });
  Game.Beings.define("jester", {
    extend: "humanoid",
    chats: ["Un passage secret m\xE8ne \xE0 la cuisine depuis la salle du tr\xF4ne. Mais seul le roi doit le conna\xEEtre !"],
    name: "jester",
    sex: 1,
    color: [240, 100, 100]
  }, {
    weight: 0
  });
  Game.Beings.define("gardener", {
    extend: "humanoid",
    name: "gardener",
    sex: 1,
    hp: 3,
    speed: 115,
    damage: 3,
    chats: ["Bien le bonjour, messire !", "Voyez comme ces fleurs s\u2019\xE9panouissent !", "Ce jardin r\xE9clame mes soins."],
    color: [100, 240, 100]
  }, {
    weight: 0
  });
  Game.Beings.define("bride", {
    extend: "humanoid",
    ctor: Game.Being.Bride,
    sex: 2,
    tasks: [],
    name: "bride",
    color: [255, 255, 255]
  }, {
    weight: 0
  });
  Game.Beings.define("groom", {
    extend: "humanoid",
    tasks: [],
    name: "groom",
    color: [80, 80, 80]
  }, {
    weight: 0
  });
  Game.Beings.define("guest", {
    extend: "humanoid",
    tasks: ["slowwander"],
    chats: ["Quelle noce magnifique !", "Allez donc voir les mari\xE9s.", "Beau temps, n\u2019est-ce pas ?", "Enchant\xE9 de faire votre connaissance."],
    name: "wedding guest",
    sex: [1, 2],
    color: [140, 140, 140],
    colorVariation: [30, 30, 30]
  }, {
    weight: 0
  });
  Game.Beings.define("priest", {
    extend: "humanoid",
    tasks: [],
    chats: ["Vous voulez parler \xE0 la mari\xE9e sans rien lui offrir ? Quelle honte !"],
    sex: 1,
    name: "priest",
    color: [200, 30, 200]
  }, {
    weight: 0
  });

  // js/noce-cells.js
  Game.Cells.define("gate", {
    extend: "door",
    ctor: Game.Cell.Gate
  });
  Game.Cells.define("blood", {
    extend: "floor",
    name: "blood",
    color: [200, 30, 30]
  });

  // js/noce-items.js
  Game.Items.define("flower", {
    extend: "weapon",
    damage: 0,
    "char": "*",
    colors: [
      [240, 60, 60],
      [60, 60, 240],
      [240, 120, 30],
      [240, 120, 120],
      [240, 240, 30],
      [240, 30, 240],
      [240, 240, 240]
    ],
    name: "flower"
  }, {
    weight: 0
  });
  Game.Items.define("secret-gold", {
    extend: "gold"
  }, {
    weight: 0
  });

  // js/niveau-data.js
  Game.LevelData = { "chapel": '=======================1=====================================\n============----------@-=====================================\n=======------================================================\n=====----====================================================\n====--=======================================================\n===--===####ww####ww####ww####ww####ww####ww###==============\n==--===##.............................#.......##=============\n=--====#....................................\xB1..#=============\n=--====#..............................#........#$============\n=--====#....##..##..##..##..##..##..######//##########=======\n==---==#.......................................P....2###=====\n===----/.........|g|.|g|.|g|.|g|.|g|.|g|.|.....\xB1B......##====\n=====--/.........|g|.|g|.|g|.|g|.|g|.|g|.|.....\xB1G......##====\n=======#.......................................Y.....###=====\n=======#....##..##..##..##..##..##..######//##########=======\n=======#..............................#........#=======+==+==\n=======#....................................\xB1..#=============\n=======##.............................#.......##===+=========\n========####ww####ww####ww####ww####ww####Ww###========+===+=\n=============================================================\n===============================+===+======+=========+========\n================================================+=======+====\n=============================+===========3>==+===============\n=================================+===+===============+=====+=\n=============================================================\n\n{\n	"level": "Game.Level.Chapel",\n	"light": [240, 240, 180],\n	"sight": 12,\n	"portals": {\n		"castle": {\n			"level": "castle",\n			"cell": "from-chapel",\n			"direction": "north"\n		}\n	},\n\n	"#": {\n		"cell": "stonewall"\n	},\n	".": {\n		"cell": "floor"\n	},\n	"-": {\n		"cell": "path"\n	},\n	"=": {\n		"cell": "grass"\n	},\n	"|": {\n		"cell": "bench"\n	},\n	"@": {\n		"cell": {\n			"type": "path",\n			"id": "start"\n		}\n	},\n	"+": {\n		"cell": "tombstone"\n	},\n	">": {\n		"cell": {\n			"type": "grass",\n			"id": "exit"\n		}\n	},\n	"\xB1": {\n		"cell": "altar"\n	},\n	"/": {\n		"cell": {\n			"type": "door",\n			"closed": 0\n		}\n	},\n	"$": {\n		"cell": "grass",\n		"item": "secret-gold"\n	},\n	"w": {\n		"cell": {\n			"type": "window",\n			"color": [130, 100, 130],\n			"colorVariation": [50, 40, 50],\n			"name": "stained glass window"\n		}\n	},\n	"W": {\n		"cell": {\n			"type": "window",\n			"id": "window",\n			"color": [150, 120, 150],\n			"colorVariation": [50, 40, 50],\n			"name": "stained glass window"\n		}\n	},\n	"Y": {\n		"cell": {\n			"type": "statue",\n			"name": "religious statue",\n			"color": [180, 180, 180]\n		}\n	},\n	"g": {\n		"cell": "floor",\n		"being": "guest"\n	},\n	"B": {\n		"cell": "floor",\n		"being": "bride"\n	},\n	"G": {\n		"cell": "floor",\n		"being": "groom"\n	},\n	"P": {\n		"cell": "floor",\n		"being": "priest"\n	},\n	"1": {\n		"cell": {\n			"type": "path",\n			"id": "castle"\n		}\n	},\n	"2": {\n		"cell": {\n			"type": "floor",\n			"id": "bride"\n		}\n	},\n	"3": {\n		"cell": {\n			"type": "grass",\n			"id": "from-dungeon"\n		}\n	}\n}\n', "forest": `                                                  
=========..'''?????????????????????????????????TTT
=========...''?????????????????????????????????B32
========#....'?????????????????????????????????TTT
===#1####....'?????????????????????????????????...
===#====^....'?????????????????????????????????...
===@====.....'?????????????????????????????????...
========....'T?????????????????????????????????...
=======''....T?????????????????????????????????...
======''....'T?????????????????????????????????...
======.......'?????????????????????????????????...
====.........'?????????????????????????????????...
===....''....'?????????????????????????????????...
=...........''?????????????????????????????????...
.........'.''T?????????????????????????????????...
'......'..'''^?????????????????????????????????...
''.........''A?????????????????????????????????...
''''.......''^?????????????????????????????????...
                                                  

{
	"level": "Game.Level.Forest",
	"light": [50, 50, 50],
	"sight": 8,
	"portals": {
		"exit": {
			"level": "castle",
			"direction": "east"
		}
	},

	"#": {
		"cell": "pier"
	},
	"=": {
		"cell": {
			"type": "water",
			"name": "sea water"
		}
	},
	".": {
		"cell": "ground"
	},
	"'": {
		"cell": "highgrass"
	},
	"T": {
		"cell": "tree"
	},
	"^": {
		"cell": "torch"
	},
	"1": {
		"cell": {
			"type": "pier",
			"id": "1"
		}
	},
	"@": {
		"cell": {
			"id": "start",
			"type": "pier"
		}
	},
	"A": {
		"cell": {
			"type": "ground",
			"id": "maze1"
		}
	},
	"B": {
		"cell": {
			"type": "ground",
			"id": "maze2"
		}
	},
	"2": {
		"cell": {
			"type": "ground",
			"id": "exit"
		}
	},
	"3": {
		"cell": {
			"type": "ground",
			"id": "from-castle"
		}
	}
}
`, "castle": '                                                           \nT========w#                                   #############\nT======www#  ##########                     ###$=========T#\nT====M=w###  #........#   ###       #########P######======#\nT======w#G####1######+#####^#########^.........J..^#======#\nT======w#-#______###p..............##......##.....s#=T==ff#\nT======w--|_______#.....##...##.....#......##......#====ff#\nT====-bBb-|_______L.................2............t.#==W=ff#\nT=---==w--|_______#.....##...##.....#......##......#====ff#\n6@=====w#-#______###...............##......##.....s#====ff#\nT======w#G####L######L#####^#########^............^#======#\nT======w###       #r......###s.xyz.s#######\\#P######======#\nT======www#       #r........4..........3....###======T====#\nT==d=====w#       #r......###s.....s#########===========ff#\nT========w##      #.#################==========------===ff#\nT========ww#      #................!+----------======-==ff#\nT=========w#      ###################ffffff======T====-=ff#\nT=========ww#                       #ffffff==g========7=ff#\nT==========w#                       ##################5####\n                                                           \n\n{\n	"level": "Game.Level.Castle",\n	"light": [220, 220, 180],\n	"sight": 10,\n	"portals": {\n		"chapel": {\n			"level": "chapel",\n			"direction": "south"\n		},\n		"forest": {\n			"level": "forest",\n			"direction": "west",\n			"cell": "from-castle"\n		}\n	},\n\n	"#": {\n		"cell": "stonewall"\n	},\n	"s": {\n		"cell": {\n			"type": "statue",\n			"name": "armored statue",\n			"color": [80, 80, 80]\n		}\n	},\n	"P": {\n		"cell": {\n			"type": "stonewall",\n			"name": "painting",\n			"char": "=",\n			"color": [180, 180, 180],\n			"colorVariation": [50, 50, 50]\n		}\n	},\n	"\\\\": {\n		"cell": {\n			"type": "stonewall",\n			"id": "secretdoor"\n		}\n	},\n	".": {\n		"cell": "floor"\n	},\n	"_": {\n		"cell": "ground"\n	},\n	"-": {\n		"cell": "path"\n	},\n	"b": {\n		"cell": {\n			"type": "pier",\n			"name": "bridge"\n		}\n	},\n	"B": {\n		"cell": {\n			"type": "pier",\n			"name": "bridge",\n			"id": "bridge"\n		}\n	},\n	"=": {\n		"cell": "grass"\n	},\n	"$": {\n		"cell": "grass",\n		"item": "secret-gold"\n	},\n	"f": {\n		"cell": "grass",\n		"item": "flower"\n	},\n	"W": {\n		"cell": "well"\n	},\n	"w": {\n		"cell": {\n			"type": "water",\n			"countable": 1,\n			"name": "moat"\n		}\n	},\n	"T": {\n		"cell": "tree"\n	},\n	"@": {\n		"cell": {\n			"type": "path",\n			"id": "start"\n		}\n	},\n	"G": {\n		"cell": "path",\n		"being": {\n			"type": "guard",\n			"name": "gate guard",\n			"chats": ["Votre invitation semble valable. Vous pouvez passer."]\n		}\n	},\n	"d": {\n		"cell": "grass",\n		"being": "dog"\n	},\n	"t": {\n		"cell": {\n			"type": "floor",\n			"name": "throne",\n			"color": [120, 80, 30],\n			"id": "throne",\n			"char": "&"\n		}\n	},\n	"r": {\n		"cell": "floor",\n		"being": {\n			"type": "rat",\n			"hostile": true,\n			"sight": 4\n		}\n	},\n	"M": {\n		"cell": "grass",\n		"being": "mugger"\n	},\n	"g": {\n		"cell": "grass",\n		"being": "gardener"\n	},\n	"J": {\n		"cell": "floor",\n		"being": "jester"\n	},\n	"L": {\n		"cell": {\n			"type": "door",\n			"closed": 1,\n			"locked": 1\n		}\n	},\n	"+": {\n		"cell": {\n			"type": "door",\n			"closed": 1\n		}\n	},\n	"/": {\n		"cell": {\n			"type": "door",\n			"closed": 0\n		}\n	},\n	"1": {\n		"cell": {\n			"type": "door",\n			"closed": 1,\n			"id": "entry"\n		}\n	},\n	"2": {\n		"cell": {\n			"type": "door",\n			"closed": 1,\n			"id": "throneroom"\n		}\n	},\n	"3": {\n		"cell": {\n			"type": "floor",\n			"id": "armory"\n		}\n	},\n	"4": {\n		"cell": {\n			"type": "door",\n			"closed": 1,\n			"id": "kitchen"\n		}\n	},\n	"5": {\n		"cell": {\n			"type": "path",\n			"id": "chapel"\n		}\n	},\n	"6": {\n		"cell": {\n			"type": "path",\n			"id": "forest"\n		}\n	},\n	"7": {\n		"cell": {\n			"type": "path",\n			"id": "from-chapel"\n		}\n	},\n	"|": {\n		"cell": "gate"\n	},\n	"^": {\n		"cell": {\n			"type": "torch",\n			"light": [100, 80, 30],\n			"color": [200, 160, 60]\n		}\n	},\n	"x": {\n		"cell": "floor",\n		"item": "dagger"\n	},\n	"y": {\n		"cell": "floor",\n		"item": "sword"\n	},\n	"z": {\n		"cell": "floor",\n		"item": "axe"\n	},\n	"p": {\n		"cell": {\n			"type": "floor",\n			"id": "potion"\n		}\n	},\n	"!": {\n		"cell": "floor",\n		"item": "healing-potion"\n	}\n}\n' };

  // js/niveau-forest.js
  Game.Level.Forest = function() {
    Game.Level.call(this);
    this._lighting.setOptions({ range: 6 });
    this.expectBeing("bride");
  };
  Game.Level.Forest.extend(Game.Level);
  Game.Level.Forest.prototype.fromTemplate = function(map, def) {
    this._minMaze = [Infinity, Infinity];
    this._maxMaze = [-Infinity, -Infinity];
    Game.Level.prototype.fromTemplate.call(this, map, def);
    var width = this._maxMaze[0] - this._minMaze[0] + 1;
    var height = this._maxMaze[1] - this._minMaze[1] + 1;
    var maze = new ROT.Map.EllerMaze(width, height);
    maze.create(function(x, y, type) {
      var cellType = type == 1 ? "tree" : "ground";
      var cell = Game.Cells.create(cellType);
      this.setCell(cell, x + this._minMaze[0], y + this._minMaze[1]);
    }.bind(this));
    var entry = this.getCellById("maze1").getPosition();
    this.setCell(Game.Cells.create("ground"), entry[0] + 1, entry[1]);
    var exit = this.getCellById("maze2").getPosition();
    this.setCell(Game.Cells.create("ground"), exit[0] - 1, exit[1]);
    var gold = Game.Items.create("secret-gold");
    this.setItem(gold, this._minMaze[0] + 1, this._minMaze[1] + 1);
    this._initStory();
    return this;
  };
  Game.Level.Forest.prototype._fromChar = function(x, y, ch, def) {
    if (ch == "?") {
      this._minMaze[0] = Math.min(this._minMaze[0], x);
      this._minMaze[1] = Math.min(this._minMaze[1], y);
      this._maxMaze[0] = Math.max(this._maxMaze[0], x);
      this._maxMaze[1] = Math.max(this._maxMaze[1], y);
      return;
    }
    return Game.Level.prototype._fromChar.call(this, x, y, ch, def);
  };
  Game.Level.Forest.prototype._initStory = function() {
    this._addRule(function() {
      return true;
    }, function() {
      Game.story.newChapter("Quelle chance : je suis invit\xE9 \xE0 une noce royale ! Il est t\xF4t, je viens de quitter mon navire et le ciel est encore noir. Je dois atteindre le ch\xE2teau avant la c\xE9r\xE9monie.");
      return true;
    });
    this._addRule(function() {
      var key = Game.player.getPosition().join(",");
      return this.cells[key].getId() == "1";
    }, function() {
      Game.story.addChapter("Diable, qu\u2019il fait sombre. Il me faut une flamme pour allumer ma torche.");
      Game.story.setTask("Rejoignez l\u2019endroit o\xF9 br\xFBle une torche.");
      return true;
    });
    this._addRule(function() {
      var key = Game.player.getPosition().join(",");
      return !Game.storyFlags.nightEnded && this.cells[key].getType() == "torch";
    }, function() {
      this._story.hasTorch = true;
      Game.player.setLight([150, 150, 80]);
      Game.story.newChapter("Cette torche est ma seule lumi\xE8re. Pourvu qu\u2019elle tienne jusqu\u2019au ch\xE2teau, de l\u2019autre c\xF4t\xE9 de la for\xEAt.");
      Game.story.setTask("Traversez la for\xEAt.");
      return true;
    });
    this._addRule(function() {
      var x = Game.player.getPosition()[0];
      return x > (this._minMaze[0] + this._maxMaze[0]) / 2;
    }, function() {
      Game.story.addChapter("Ce labyrinthe d\u2019arbres me retient plus que pr\xE9vu. Si je ne me h\xE2te pas, je manquerai la noce !");
      return true;
    });
    this._addRule(function() {
      return Game.storyFlags.nightEnded;
    }, function() {
      this._ambientLight = [130, 130, 130];
      this._lighting.setOptions({ range: 8 });
      this._sightRange = 10;
      Game.player.setSightRange(this._sightRange);
      return true;
    });
    this._addRule(function() {
      return Game.storyFlags.gardenerDead;
    }, function() {
      var bride = Game.Beings.create("bride");
      bride.setTasks(["escape"]);
      var pos = this.getCellById("maze2").getPosition();
      this.setBeing(bride, pos[0] - 2, pos[1]);
      Game.engine.addActor(bride);
      return true;
    });
  };

  // js/niveau-castle.js
  Game.Level.Castle = function() {
    Game.Level.call(this);
    this._lighting.setOptions({ range: 8 });
    this._playerLight = [30, 30, 30];
    this._gates = [];
    this._guards = [];
    this._jester = null;
    this._gardener = null;
    this._rats = [];
  };
  Game.Level.Castle.extend(Game.Level);
  Game.Level.Castle.prototype.fromTemplate = function(map, def) {
    Game.Level.prototype.fromTemplate.call(this, map, def);
    for (var key in this.cells) {
      var cell = this.cells[key];
      if (cell.getType() == "gate") {
        this._gates.push(cell);
      }
    }
    for (var key in this.beings) {
      var being2 = this.beings[key];
      if (being2.getType() == "guard") {
        this._guards.push(being2);
      }
      if (being2.getType() == "jester") {
        this._jester = being2;
      }
      if (being2.getType() == "rat") {
        this._rats.push(being2);
      }
      if (being2.getType() == "gardener") {
        this._gardener = being2;
      }
    }
    this._initStory();
    return this;
  };
  Game.Level.Castle.prototype._initStory = function() {
    this._addRule(function() {
      return true;
    }, function() {
      Game.storyFlags.nightEnded = true;
      Game.story.newChapter("Le ch\xE2teau est en vue. Y entrer devrait \xEAtre simple\u2026");
      return true;
    });
    this._addRule(function() {
      for (var i = 0; i < this._gates.length; i++) {
        if (this._gates[i].bumpedInto()) {
          return true;
        }
      }
      return false;
    }, function() {
      Game.story.setTask("Parlez \xE0 un garde de la porte.");
      return true;
    });
    this._addRule(function() {
      for (var i = 0; i < this._guards.length; i++) {
        if (this._guards[i].chattedWith()) {
          return true;
        }
      }
      return false;
    }, function() {
      for (var i = 0; i < this._gates.length; i++) {
        this._gates[i].open();
      }
      return true;
    });
    this._addRule(function() {
      var key = Game.player.getPosition().join(",");
      return this.cells[key].getId() == "entry";
    }, function() {
      Game.story.newChapter("M\u2019y voici ! Le ch\xE2teau est bien silencieux. Je suis en retard, les invit\xE9s doivent d\xE9j\xE0 \xEAtre \xE0 la chapelle. Passons par la salle du tr\xF4ne.");
      return true;
    });
    this._addRule(function() {
      var key = Game.player.getPosition().join(",");
      return this.cells[key].getId() == "throneroom";
    }, function() {
      Game.story.newChapter("La salle du tr\xF4ne est vide elle aussi. Comment rejoindre la chapelle avec toutes ces portes closes ? Ce dr\xF4le de bouffon le sait peut-\xEAtre.");
      return true;
    });
    this._addRule(function() {
      var key = Game.player.getPosition().join(",");
      return this.cells[key].getId() == "throne" && this._jester.chattedWith();
    }, function() {
      Game.status.show("Vous vous asseyez sur le tr\xF4ne et le bouffon s\u2019\xE9crie : \xAB Le roi ! Nous avons un roi ! Quelle majest\xE9 ! Il conna\xEEt s\xFBrement le passage secret du mur sud. \xBB");
      this._jester.setChats(["Hol\xE0 ! Comment se porte votre majest\xE9 ?"]);
      var pos = this.getCellById("secretdoor").getPosition();
      var door = Game.Cells.create("door", { name: "secret door", "closed": 1 });
      this.setCell(door, pos[0], pos[1]);
      return true;
    });
    this._addRule(function() {
      var key = Game.player.getPosition().join(",");
      return this.cells[key].getId() == "armory";
    }, function() {
      Game.story.newChapter("Gr\xE2ce au bouffon, j\u2019avance dans le ch\xE2teau. La cuisine est proche, mais on y couine. Mieux vaut m\u2019armer dans cette petite armurerie.");
      return true;
    });
    this._addRule(function() {
      var key = Game.player.getPosition().join(",");
      return this.cells[key].getId() == "kitchen";
    }, function() {
      Game.story.newChapter("En effet : de vilains rats affam\xE9s occupent la cuisine. Voil\xE0 un exercice de combat facile.");
      Game.story.setTask("Tuez tous les rats.");
      return true;
    });
    this._addRule(function() {
      for (var i = 0; i < this._rats.length; i++) {
        if (this._rats[i].getHP() > 0) {
          return false;
        }
      }
      return true;
    }, function() {
      Game.story.newChapter("Moi contre les rats : 3 \xE0 0. Vite, \xE0 la chapelle avant la fin de la noce !");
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
      this._jester.setChats(["Sa majest\xE9 vient de quitter le ch\xE2teau ! O\xF9 peut-elle bien aller ? Moi, je l\u2019ignore !"]);
      var guardChat = ["Sa majest\xE9 dit que vous avez fait irruption \xE0 la noce et assassin\xE9 son \xE9poux ! Pr\xE9parez-vous \xE0 mourir, tra\xEEtre !"];
      for (var i = 0; i < this._guards.length; i++) {
        this._guards[i].setChats(guardChat);
      }
      var pos = this.getCellById("bridge").getPosition();
      this.setBeing(this._guards[0], pos[0], pos[1]);
      return true;
    });
    this._addRule(function() {
      return Game.storyFlags.gardenerDead && this._jester.chattedWith();
    }, function() {
      Game.story.addChapter("Ma principale suspecte, sa majest\xE9, a quitt\xE9 le ch\xE2teau. En courant, je peux la rattraper avant le port.");
      Game.story.setTask("Suivez la mari\xE9e \xE0 travers le ch\xE2teau et la for\xEAt.");
      return true;
    });
    this._addRule(function() {
      if (!Game.storyFlags.gardenerDead) {
        return false;
      }
      for (var i = 0; i < this._guards.length; i++) {
        if (this._guards[i].chattedWith()) {
          return true;
        }
      }
      return false;
    }, function() {
      for (var i = 0; i < this._guards.length; i++) {
        this._guards[i].setHostile(true);
      }
      return true;
    });
  };
  Game.Level.Castle.prototype._welcomeBeing = function(being2) {
    Game.Level.prototype._welcomeBeing.call(this, being2);
    if (being2 == Game.player) {
      being2.setLight(this._playerLight);
    }
  };

  // js/niveau-chapel.js
  Game.Level.Chapel = function() {
    Game.Level.call(this);
    this._lighting.setOptions({ range: 8 });
    this._playerLight = [30, 30, 30];
    this._priest = null;
    this._bride = null;
    this._groom = null;
    this._guests = [];
  };
  Game.Level.Chapel.extend(Game.Level);
  Game.Level.Chapel.prototype.fromTemplate = function(map, def) {
    Game.Level.prototype.fromTemplate.call(this, map, def);
    for (var key in this.beings) {
      var being2 = this.beings[key];
      if (being2.getType() == "guest") {
        this._guests.push(being2);
      }
      if (being2.getType() == "priest") {
        this._priest = being2;
      }
      if (being2.getType() == "bride") {
        this._bride = being2;
      }
      if (being2.getType() == "groom") {
        this._groom = being2;
      }
    }
    this._initStory();
    return this;
  };
  Game.Level.Chapel.prototype._initStory = function() {
    this._addRule(function() {
      return true;
    }, function() {
      Game.story.newChapter("Me voici enfin \xE0 la chapelle. La c\xE9r\xE9monie doit \xEAtre finie : entrons au moins pr\xE9senter nos v\u0153ux. Il doit y avoir foule\u2026");
      return true;
    });
    this._addRule(function() {
      return this._priest.chattedWith();
    }, function() {
      Game.story.addChapter("La politesse veut qu\u2019on offre un pr\xE9sent \xE0 la mari\xE9e, et je suis venu les mains vides. Heureusement, le jardin du ch\xE2teau est en fleurs.");
      Game.story.setTask("Retournez au jardin du ch\xE2teau et cueillez une fleur.");
      Game.storyFlags.wantsFlower = 1;
      return true;
    });
    this._addRule(function() {
      var weapon = Game.player.getWeapon();
      return weapon && weapon.getType() == "flower";
    }, function() {
      this._murderGroom();
      Game.story.newChapter("Des cris montent de la chapelle. Que se passe-t-il l\xE0-dedans ? Allons voir.");
      return true;
    });
    this._addRule(function() {
      return Game.storyFlags.groomDead && this._priest.chattedWith();
    }, function() {
      Game.story.addChapter("Je ne me suis absent\xE9 qu\u2019un instant, et un crime a \xE9t\xE9 commis au pied de l\u2019autel ! Le mari\xE9 g\xEEt dans son sang. L\u2019assassin s\u2019est enfui par la fen\xEAtre : suivons-le.");
      Game.story.setTask("Poursuivez l\u2019assassin.");
      return true;
    });
    this._addRule(function() {
      return Game.storyFlags.gardenerDead;
    }, function() {
      var player = Game.player.getPosition();
      var free = [];
      for (var key in this.cells) {
        if (this.cells[key].getType() != "tombstone") {
          continue;
        }
        var tomb = this.cells[key].getPosition();
        ROT.DIRS[8].forEach(function(d) {
          var x = tomb[0] + d[0], y = tomb[1] + d[1], k = x + "," + y, c = this.cells[k];
          if (c && !c.blocksMovement() && !this.beings[k] && free.indexOf(k) == -1 && Math.max(Math.abs(x - player[0]), Math.abs(y - player[1])) > 4) {
            free.push(k);
          }
        }, this);
      }
      var count = Math.min(free.length, 3 + Math.floor(ROT.RNG.getUniform() * 4));
      for (var i = 0; i < count; i++) {
        var pos = free.splice(Math.floor(ROT.RNG.getUniform() * free.length), 1)[0].split(",");
        var undead = Game.Beings.createRandom({ include: "undead" }).setHostile(true);
        this.setBeing(undead, Number(pos[0]), Number(pos[1]));
        Game.engine.addActor(undead);
      }
      this._priest.setChats(["Vous cherchez la mari\xE9e ? Elle est repartie au ch\xE2teau, tr\xE8s press\xE9e. \xC9trange."]);
      Game.engine.removeActor(this._bride);
      this.removeBeing(this._bride);
      return true;
    });
  };
  Game.Level.Chapel.prototype._murderGroom = function() {
    Game.storyFlags.groomDead = true;
    var pos = this._groom.getPosition();
    this._groom.die();
    for (var i = 0; i < ROT.DIRS[8].length; i++) {
      var x = pos[0] + ROT.DIRS[8][i][0];
      var y = pos[1] + ROT.DIRS[8][i][1];
      var cell = this.cells[x + "," + y];
      if (cell.getType() == "floor" && ROT.RNG.getUniform() > 0.5) {
        this.setCell(Game.Cells.create("blood"), x, y);
      }
    }
    var pos = this.getCellById("window").getPosition();
    this.setCell(Game.Cells.create("floor"), pos[0], pos[1]);
    var pos = this.getCellById("exit").getPosition();
    var staircase = Game.Cells.create("staircase-down", { id: "dungeon", name: "to the dungeon" });
    this.setCell(staircase, pos[0], pos[1]);
    var dungeon = new Game.Level.Dungeon(1, this, "from-dungeon");
    this._portals["dungeon"] = {
      level: dungeon,
      direction: "fade"
    };
    for (var i = 0; i < this._guests.length; i++) {
      var guest = this._guests[i];
      guest.setTasks(["wander"]);
      guest.setChats(["Vous avez vu ? Le mari\xE9 a \xE9t\xE9 poignard\xE9 !", "On dit que le mari\xE9 a \xE9t\xE9 assassin\xE9 !", "Une silhouette encapuchonn\xE9e a surgi et tu\xE9 le mari\xE9 !", "Mon Dieu, mon Dieu !", "Il a saut\xE9 par cette fen\xEAtre !"]);
    }
    var pos = this._priest.getPosition();
    var x = pos[0] - 2;
    var y = pos[1];
    var being2 = this.beings[x + "," + y];
    if (being2) {
      Game.engine.removeActor(being2);
      this.removeBeing(being2);
    }
    this.setBeing(this._priest, x, y);
    this._priest.setChats(["Le mari\xE9 est mort ! Son meurtrier a saut\xE9 par la fen\xEAtre ; de gr\xE2ce, rattrapez-le !"]);
    var pos = this.getCellById("bride").getPosition();
    this.setBeing(this._bride, pos[0], pos[1]);
  };
  Game.Level.Chapel.prototype._welcomeBeing = function(being2) {
    Game.Level.prototype._welcomeBeing.call(this, being2);
    if (being2 == Game.player) {
      being2.setLight(this._playerLight);
    }
  };

  // js/niveau-dungeon.js
  Game.Level.Dungeon = function(depth, previousLevel, previousCell) {
    Game.Level.call(this);
    this._depth = depth;
    this._maxDepth = 3;
    this._gardener = null;
    if (this._depth == this._maxDepth) {
      this._gardener = Game.Beings.create("gardener");
      this._gardener.setChats(["D\u2019accord, je l\u2019ai tu\xE9. Mais l\u2019id\xE9e n\u2019\xE9tait pas de moi ! Elle m\u2019a promis de l\u2019or !"]);
    }
    this._playerLight = [140, 110, 60];
    this._rooms = [];
    this._build(previousLevel, previousCell);
    this._initStory();
  };
  Game.Level.Dungeon.extend(Game.Level);
  Game.Level.Dungeon.prototype._build = function(previousLevel, previousCell) {
    var w = 60, h = 26;
    var generator = new ROT.Map.Uniform(w, h);
    var bitMap = [];
    for (var i = 0; i < w; i++) {
      bitMap[i] = [];
    }
    generator.create(function(x, y, type) {
      bitMap[x][y] = type;
    });
    this._rooms = generator.getRooms();
    var diffx = ROT.RNG.getUniform() > 0.5 ? 1 : -1;
    var diffy = ROT.RNG.getUniform() > 0.5 ? 1 : -1;
    var sort = function(a, b) {
      var ca = a.getCenter();
      var cb = b.getCenter();
      var dx = (ca[0] - cb[0]) * diffx;
      var dy = (ca[1] - cb[1]) * diffy;
      return dx + dy;
    };
    this._rooms.sort(sort);
    this._buildFromBitMap(bitMap, w, h);
    this._buildStaircases(previousLevel, previousCell);
    this._buildDoors();
    this._buildItems();
    this._buildBeings();
    this.setSize(w, h);
  };
  Game.Level.Dungeon.prototype._buildStaircases = function(previousLevel, previousCell) {
    var center = this._rooms[0].getCenter();
    var startCell = Game.Cells.create("staircase-up", { id: "previous" });
    this.setCell(startCell, center[0], center[1]);
    this._portals["previous"] = {
      level: previousLevel,
      cell: previousCell
    };
    this.cells[center[0] - 1 + "," + center[1]].setId("start");
    var center = this._rooms[this._rooms.length - 1].getCenter();
    if (this._depth == this._maxDepth) {
      this.setBeing(this._gardener, center[0], center[1]);
    } else {
      var endCell = Game.Cells.create("staircase-down", { id: "exit" });
      this.setCell(endCell, center[0], center[1]);
      this.cells[center[0] - 1 + "," + center[1]].setId("from-dungeon");
    }
  };
  Game.Level.Dungeon.prototype._buildFromBitMap = function(bitMap, w, h) {
    for (var i = 0; i < w; i++) {
      for (var j = 0; j < h; j++) {
        var value = bitMap[i][j];
        switch (value) {
          case 0:
            var floor = Game.Cells.create("floor");
            this.setCell(floor, i, j);
            break;
          case 1:
            var neighborCount = this._getNeighborCount(bitMap, i, j, 0);
            if (neighborCount > 0) {
              var wall = Game.Cells.create("stonewall");
              this.setCell(wall, i, j);
            }
            break;
        }
      }
    }
  };
  Game.Level.Dungeon.prototype._getNeighborCount = function(bitMap, x, y, value) {
    var result = 0;
    for (var dx = -1; dx <= 1; dx++) {
      for (var dy = -1; dy <= 1; dy++) {
        if (!dx && !dy) {
          continue;
        }
        var i = x + dx;
        var j = y + dy;
        if (!bitMap[i]) {
          continue;
        }
        if (bitMap[i][j] === value) {
          result++;
        }
      }
    }
    return result;
  };
  Game.Level.Dungeon.prototype._buildDoors = function() {
    var callback = function(x, y) {
      var door = Game.Cells.create("door", { closed: ROT.RNG.getUniform() > 0.5 });
      this.setCell(door, x, y);
    };
    for (var i = 0; i < this._rooms.length; i++) {
      this._rooms[i].getDoors(callback.bind(this));
    }
  };
  Game.Level.Dungeon.prototype._buildBeings = function() {
    var cells = this._getFreeCells().randomize();
    var beingCount = 3 + Math.floor(ROT.RNG.getUniform() * 3);
    for (var i = 0; i < beingCount; i++) {
      var being2 = Game.Beings.createRandom({ level: this._depth }).setHostile(true);
      var pos = cells[i].getPosition();
      this.setBeing(being2, pos[0], pos[1]);
    }
  };
  Game.Level.Dungeon.prototype._buildItems = function() {
    var cells = this._getFreeCells().randomize();
    var itemCount = 3 + Math.floor(ROT.RNG.getUniform() * 3);
    for (var i = 0; i < itemCount; i++) {
      var item = Game.Items.createRandom();
      var pos = cells[i].getPosition();
      this.setItem(item, pos[0], pos[1]);
    }
  };
  Game.Level.Dungeon.prototype._getFreeCells = function() {
    var result = [];
    for (var key in this.cells) {
      var cell = this.cells[key];
      if (cell.getType() == "floor" && !this.items[key] && !this.beings[key]) {
        result.push(cell);
      }
    }
    return result;
  };
  Game.Level.Dungeon.prototype._initStory = function() {
    if (this._depth == 1) {
      this._addRule(function() {
        return true;
      }, function() {
        Game.story.newChapter("Un donjon, \xE9videmment. Que serait un ch\xE2teau sans donjon ? Couloirs \xE9troits, odeur de moisi, on n\u2019y voit goutte. Attends un peu, assassin, j\u2019arrive !");
        Game.story.setTask("Traversez le donjon et trouvez l\u2019assassin.");
        return true;
      });
    }
    if (this._depth == this._maxDepth) {
      this._addRule(function() {
        return this._gardener.chattedWith();
      }, function() {
        this._gardener.setHostile(true);
        return true;
      });
      this._addRule(function() {
        return !this._gardener.getHP();
      }, function() {
        Game.storyFlags.gardenerDead = true;
        Game.story.newChapter("Le jardinier est mort et le mari\xE9 veng\xE9. Mais ma t\xE2che n\u2019est pas finie : s\u2019il a dit vrai, quelqu\u2019un d\u2019autre est derri\xE8re tout cela, et je crois savoir qui.");
        Game.story.setTask("Retournez au ch\xE2teau et trouvez la mari\xE9e.");
        return true;
      });
    } else {
      this._addRule(function() {
        var key = Game.player.getPosition().join(",");
        return this.cells[key].getId() == "exit";
      }, function() {
        var dungeon = new Game.Level.Dungeon(this._depth + 1, this, "from-dungeon");
        this._portals["exit"] = {
          level: dungeon,
          direction: "fade"
        };
        this._enterPortal("exit");
        return true;
      });
    }
  };
  Game.Level.Dungeon.prototype._welcomeBeing = function(being2) {
    Game.Level.prototype._welcomeBeing.call(this, being2);
    if (being2 == Game.player) {
      being2.setLight(this._playerLight);
    }
  };

  // js/extras.js
  (function() {
    var SAVE = "noce-royale:v2", asked = Number(new URLSearchParams(location.search).get("graine")), saved = null;
    try {
      saved = JSON.parse(localStorage.getItem(SAVE));
    } catch (e) {
    }
    if (saved && (!Array.isArray(saved.log) || asked && asked != saved.seed)) {
      saved = null;
    }
    var seed = saved ? saved.seed : asked || Date.now() % 1e6 + 1;
    ROT.RNG.setSeed(seed);
    var log = saved ? saved.log : [], queue = log.slice(), replaying = false, waiting = false;
    function store() {
      try {
        if (Game.ended) {
          localStorage.removeItem(SAVE);
        } else {
          localStorage.setItem(SAVE, JSON.stringify({ seed, log }));
        }
      } catch (e) {
      }
    }
    function record(entry) {
      if (!replaying && !queue.length) {
        log.push(entry);
        store();
      }
    }
    var P = Game.Player.prototype, clues = {}, cheat = { god: false, map: false, used: false };
    function say(text) {
      Game.status.show(text);
    }
    var chat = Game.Being.prototype.chat;
    function clue(id, text) {
      if (!clues[id]) {
        clues[id] = true;
        text += "<br/><strong>Indice not\xE9 (" + Object.keys(clues).length + "/5).</strong>";
      }
      say(text);
    }
    Game.Being.prototype.chat = function(who) {
      var type = this.getType();
      if (Game.storyFlags.gardenerDead && type == "jester") {
        this._chattedWith = true;
        clue("barque", "Le bouffon baisse la voix : \xAB Une barque attend au port depuis hier. On pr\xE9pare sa fuite avant ses noces, pas apr\xE8s un deuil ! \xBB");
      } else if (Game.storyFlags.gardenerDead && type == "priest") {
        this._chattedWith = true;
        clue("secret", "Fr\xE8re Anselme bl\xEAmit : \xAB Son p\xE8re \xE9tait ruin\xE9. Ce mariage, elle l\u2019a subi ; elle en avait jur\xE9 un autre, devant moi. \xBB");
      } else {
        chat.call(this, who);
        if (type == "gardener") {
          clue("or", "Une bourse aux armes de la mari\xE9e d\xE9passe de sa ceinture.");
        }
      }
      return this;
    };
    var victory = P._victory, handle = P._handleKey, endGame = P._endGame;
    P._victory = function(bride) {
      victory.call(this, bride);
      this._ended = false;
      this._choosing = true;
      var n = Object.keys(clues).length;
      Game.status.clear();
      say("La mari\xE9e tr\xE9buche au bord de la jet\xE9e. Vous tenez " + n + " indice(s) sur 5.<br/><br/>1. La laisser tomber.<br/>");
      if (clues.secret) {
        say("2. La retenir et la laisser fuir : vous garderez son secret.<br/>");
      }
      if (n >= 3) {
        say("3. La retenir et la conduire devant ses juges.<br/>");
      }
    };
    var endings = [
      "La chute. L\u2019eau se referme sur elle, et sur la v\xE9rit\xE9. On chantera longtemps la pauvre veuve.",
      "La cl\xE9mence. La barque s\u2019\xE9loigne \xE0 l\u2019aube. Au ch\xE2teau, on accuse toujours le jardinier. Vous seul savez, et cela p\xE8se plus qu\u2019un pr\xE9sent de noces.",
      "La justice. Vos preuves parlent pour vous. La reine avoue ; le royaume d\xE9couvre une dette, un serment et un crime."
    ];
    var epilogue = "";
    var trial = [
      [
        "<strong>Le proc\xE8s.</strong> La reine vous toise : \xAB Pourquoi une mari\xE9e tuerait-elle son \xE9poux ? \xBB",
        ["Elle d\xE9testait les fleurs.", "La ruine de son p\xE8re et un serment d\xE9j\xE0 donn\xE9.", "Le bouffon l\u2019a r\xEAv\xE9."],
        1
      ],
      [
        "\xAB Et qui a tenu la lame ? \xBB",
        ["Le jardinier, contre son or.", "Fr\xE8re Anselme.", "Un gobelin du donjon."],
        0
      ]
    ];
    var step = -1;
    function ask() {
      Game.status.clear();
      say(trial[step][0] + "<br/><br/>" + trial[step][1].map(function(a, i) {
        return i + 1 + ". " + a;
      }).join("<br/>"));
    }
    function finish(player, text) {
      player._choosing = false;
      player._ended = true;
      epilogue = text;
      player._endGame();
      return true;
    }
    function onKey(code) {
      if (!this._choosing) {
        return handle.call(this, code);
      }
      var choice = code >= 97 ? code - 97 : code - 49;
      if (step >= 0) {
        if ([0, 1, 2].indexOf(choice) == -1) {
          return false;
        }
        if (choice != trial[step][2]) {
          return finish(this, "Le proc\xE8s tourne court. Votre r\xE9cit ne tient pas, la mari\xE9e repart libre et l\u2019on vous prie de reprendre la mer.");
        }
        if (++step < trial.length) {
          ask();
          return true;
        }
        return finish(this, endings[2]);
      }
      var allowed = [true, clues.secret, Object.keys(clues).length >= 3][choice];
      if (!allowed) {
        return false;
      }
      if (choice == 2) {
        step = 0;
        ask();
        return true;
      }
      return finish(this, endings[choice]);
    }
    P._handleKey = function(code) {
      var done = onKey.call(this, code);
      if (done) {
        record(code);
      }
      return done;
    };
    P._endGame = function() {
      endGame.call(this);
      Game.story.newChapter(epilogue);
      Game.story.addChapter("(Appuyez sur R pour rejouer.)");
      if (cheat.used) {
        say("<br/>Partie jou\xE9e avec triche.");
      }
    };
    Object.assign(Game.FR, {
      "burnt letters": ["lettres br\xFBl\xE9es", "p"],
      "register": ["registre", "m"],
      "library": ["escalier de la biblioth\xE8que", "m"],
      "crypt": ["escalier de la crypte", "m"]
    });
    function room(castle, evidence, name, text) {
      var level = new Game.Level().setSize(11, 7);
      for (var x = 0; x < 11; x++) for (var y = 0; y < 7; y++) {
        level.setCell(Game.Cells.create(x % 10 && y % 6 ? "floor" : "stonewall"), x, y);
      }
      level.setCell(Game.Cells.create("staircase-up", { id: "start" }), 1, 3);
      level.cells["2,3"].setId("entry");
      level._portals.start = { level: castle, cell: name + "-back", direction: "fade" };
      var item = Game.Items.create("corpse", { char: "?", color: [220, 220, 120], name: evidence });
      item.clue = [name, text];
      level.setItem(item, 8, 3);
      level._welcomeBeing = function(being2) {
        Game.Level.prototype._welcomeBeing.call(this, being2);
        if (being2 == Game.player) {
          being2.setLight([140, 130, 100]);
        }
      };
      return level;
    }
    function open(castle, name, evidence, text) {
      var t = castle.getCellById("throne").getPosition();
      for (var r = 1; r < 8; r++) for (var dx = -r; dx <= r; dx++) for (var dy = -r; dy <= r; dy++) {
        var x = t[0] + dx, y = t[1] + dy, k = x + "," + y, c = castle.cells[k];
        var back = castle.cells[x + 1 + "," + y];
        if (c && c.getType() == "floor" && !c.getId() && !castle.beings[k] && !castle.items[k] && back && back.getType() == "floor" && !back.getId()) {
          back.setId(name + "-back");
          castle.setCell(Game.Cells.create("staircase-down", { id: name, name }), x, y);
          castle._portals[name] = { level: room(castle, evidence, name, text), cell: "entry", direction: "fade" };
          return;
        }
      }
    }
    var switchLevel = Game.switchLevel, opened = false;
    Game.switchLevel = function(level) {
      if (!opened && Game.storyFlags.gardenerDead && level instanceof Game.Level.Castle) {
        opened = true;
        open(level, "library", "burnt letters", "Dans les lettres \xE0 demi br\xFBl\xE9es, la mari\xE9e promet de l\u2019or \xAB quand je serai veuve \xBB.");
        open(level, "crypt", "register", "Le registre de la crypte garde un premier serment : la mari\xE9e s\u2019\xE9tait d\xE9j\xE0 promise \xE0 un autre.");
        Game.story.addChapter("Deux escaliers s\u2019ouvrent pr\xE8s du tr\xF4ne : la biblioth\xE8que et la crypte. Des preuves y dorment peut-\xEAtre.");
      }
      return switchLevel.apply(this, arguments);
    };
    var pick = P._pickItem;
    P._pickItem = function(x, y) {
      var item = this._level.items[x + "," + y];
      if (!item.clue) {
        return pick.call(this, x, y);
      }
      this._level.removeItem(item);
      clue(item.clue[0], item.clue[1]);
    };
    var adjust = P.adjustHP, visible = P.updateVisibility;
    P.adjustHP = function(diff) {
      if (cheat.god && diff < 0) {
        return this;
      }
      return adjust.call(this, diff);
    };
    P.updateVisibility = function() {
      if (!cheat.map) {
        return visible.call(this);
      }
      var all = {};
      for (var key in this._level.cells) {
        all[key] = 1;
      }
      this._level.setVisibility(all);
    };
    var cheats = {
      "Invincibilit\xE9": function() {
        cheat.god = !cheat.god;
        return cheat.god;
      },
      "Voir la carte": function() {
        cheat.map = !cheat.map;
        Game.player.updateVisibility();
        return cheat.map;
      },
      "Soin complet": function() {
        adjust.call(Game.player, Game.player.getMaxHP());
        return true;
      }
    };
    var act = P.act, event = P.handleEvent;
    function next() {
      if (!queue.length || !waiting || Game.ended) {
        return;
      }
      var entry = queue.shift();
      replaying = true;
      if (typeof entry == "string") {
        cheat.used = true;
        cheats[entry]();
      } else {
        waiting = false;
        event.call(Game.player, { keyCode: entry });
        if (!Game.ended && !queue.length) {
          say("<br/>Partie reprise.");
        }
      }
      replaying = false;
      if (typeof entry == "string" || waiting) {
        setTimeout(next, 0);
      }
    }
    P.act = function() {
      act.call(this);
      waiting = true;
      if (queue.length) {
        setTimeout(next, 0);
      }
    };
    P.handleEvent = function(e) {
      if (queue.length) {
        return;
      }
      event.call(this, e);
      if (Game.ended) {
        store();
      }
    };
    window.addEventListener("keydown", function(e) {
      if (e.key && e.key.indexOf("Arrow") == 0) {
        e.preventDefault();
      }
    });
    window.addEventListener("DOMContentLoaded", function() {
      var bar = document.createElement("div");
      bar.id = "menu";
      function button(label, action, parent) {
        var b = document.createElement("button");
        b.textContent = label;
        b.onclick = function() {
          action(b);
          b.blur();
        };
        parent.appendChild(b);
      }
      var panel = document.createElement("div");
      panel.hidden = true;
      Object.keys(cheats).forEach(function(name) {
        button(name, function(b) {
          if (!Game.player || !Game.level || Game.ended || queue.length) {
            return;
          }
          cheat.used = true;
          var on = cheats[name]();
          record(name);
          if (name != "Soin complet") {
            b.textContent = name + (on ? " \u2713" : "");
          }
        }, panel);
      });
      button("Nouvelle partie", function() {
        try {
          localStorage.removeItem(SAVE);
        } catch (e) {
        }
        location.reload();
      }, panel);
      bar.appendChild(panel);
      button("Menu et triche", function() {
        panel.hidden = !panel.hidden;
      }, bar);
      function press(code) {
        return function() {
          window.dispatchEvent(new KeyboardEvent("keydown", { keyCode: code, code: code == 82 ? "KeyR" : "" }));
        };
      }
      if (matchMedia("(pointer: coarse)").matches || /tactile/.test(location.search)) {
        var pad = document.createElement("div");
        pad.id = "pad";
        [["\u2196", 89], ["\u2191", 38], ["\u2197", 85], ["\u2190", 37], ["\u2193", 40], ["\u2192", 39], ["\u2199", 66], ["\xB7", 190], ["\u2198", 78], ["1", 49], ["2", 50], ["3", 51], ["R", 82]].forEach(function(k, i) {
          button(k[0], press(k[1]), pad);
        });
        bar.appendChild(pad);
      }
      document.body.appendChild(bar);
    });
  })();

  // js/carte.js
  (function() {
    var open = false, hint = null;
    function beings(level, type) {
      var result = [];
      for (var key in level.beings) {
        if (level.beings[key].getType() == type) {
          result.push(level.beings[key]);
        }
      }
      return result;
    }
    function firstBeing(level, type) {
      return beings(level, type)[0] || null;
    }
    function cellPos(level, id) {
      var cell = level.getCellById(id);
      return cell ? cell.getPosition() : null;
    }
    function itemOfType(level, type) {
      for (var key in level.items) {
        if (level.items[key].getType() == type) {
          return level.items[key];
        }
      }
      return null;
    }
    function firstItem(level) {
      for (var key in level.items) {
        return level.items[key];
      }
      return null;
    }
    function cached(name) {
      return Game.LevelManager && Game.LevelManager._cache ? Game.LevelManager._cache[name] : null;
    }
    function exitToward(level, name) {
      for (var id in level._portals) {
        var dest = level._portals[id].level, match = false;
        if (typeof dest == "string") {
          match = dest == name;
        } else if (dest) {
          match = dest === cached(name);
        }
        if (!match) {
          continue;
        }
        var cell = level.getCellById(id);
        if (cell) {
          return cell.getPosition();
        }
      }
      return null;
    }
    function torchCell(level) {
      for (var key in level.cells) {
        if (level.cells[key].getType() == "torch") {
          return level.cells[key].getPosition();
        }
      }
      return null;
    }
    function local(level, pos) {
      return pos ? { level, pos } : null;
    }
    function localBeing(being2) {
      return being2 ? { level: being2.getLevel(), being: being2 } : null;
    }
    Game.objective = function() {
      var L = Game.level, P = Game.player, SF = Game.storyFlags;
      if (!L || !P) {
        return null;
      }
      if (L instanceof Game.Level.Forest) {
        if (SF.gardenerDead) {
          var bride = firstBeing(L, "bride");
          return bride ? localBeing(bride) : local(L, cellPos(L, "exit"));
        }
        if (!L._story.hasTorch) {
          return local(L, torchCell(L));
        }
        return local(L, cellPos(L, "exit"));
      }
      if (L instanceof Game.Level.Castle) {
        if (SF.gardenerDead) {
          return local(L, cellPos(L, "forest"));
        }
        if (SF.groomDead) {
          return local(L, cellPos(L, "chapel"));
        }
        if (SF.wantsFlower) {
          var flower = itemOfType(L, "flower");
          return flower ? local(L, flower.getPosition()) : local(L, cellPos(L, "chapel"));
        }
        var guards = beings(L, "guard"), talked = false;
        for (var i = 0; i < guards.length; i++) {
          if (guards[i].chattedWith()) {
            talked = true;
          }
        }
        if (!talked) {
          return localBeing(guards[0] || null);
        }
        if (L._jester && !L._jester.chattedWith()) {
          return localBeing(L._jester);
        }
        if (L.getCellById("secretdoor")) {
          return local(L, cellPos(L, "throne"));
        }
        var rats = beings(L, "rat");
        for (var i = 0; i < rats.length; i++) {
          if (rats[i].getHP() > 0) {
            return localBeing(rats[i]);
          }
        }
        return local(L, cellPos(L, "chapel"));
      }
      if (L instanceof Game.Level.Chapel) {
        if (SF.gardenerDead) {
          return local(L, cellPos(L, "castle"));
        }
        if (SF.groomDead) {
          return local(L, cellPos(L, "dungeon") || cellPos(L, "exit"));
        }
        if (SF.wantsFlower) {
          var weapon = P.getWeapon();
          if (weapon && weapon.getType() == "flower") {
            return local(L, cellPos(L, "exit"));
          }
          var castle = cached("castle");
          var flower = castle ? itemOfType(castle, "flower") : null;
          if (flower) {
            return { name: "castle", pos: flower.getPosition() };
          }
          return { name: "castle" };
        }
        return localBeing(L._priest);
      }
      if (L instanceof Game.Level.Dungeon) {
        if (L._gardener) {
          return localBeing(L._gardener);
        }
        return local(L, cellPos(L, "exit"));
      }
      var clue = firstItem(L);
      if (clue) {
        return local(L, clue.getPosition());
      }
      return local(L, cellPos(L, "start"));
    };
    function objectiveOnMap(goal, L) {
      if (!goal) {
        return null;
      }
      if (goal.level === L) {
        if (goal.being) {
          var pos = goal.being.getPosition();
          return pos ? { pos } : null;
        }
        return goal.pos ? { pos: goal.pos } : null;
      }
      if (goal.name) {
        var pos = exitToward(L, goal.name);
        return pos ? { pos, exit: true } : null;
      }
      return null;
    }
    function colorOf(entity) {
      return ROT.Color.toRGB(entity._diffuse || entity.getColor());
    }
    function computePath(L, from, to) {
      var passable = function(x, y) {
        var cell = L.cells[x + "," + y];
        if (!cell) {
          return false;
        }
        if (!cell.blocksMovement()) {
          return true;
        }
        return !!(cell instanceof Game.Cell.Door && !cell.isLocked());
      };
      var result = [];
      var finder = new ROT.Path.AStar(to[0], to[1], passable, { topology: 8 });
      finder.compute(from[0], from[1], function(x, y) {
        result.push([x, y]);
      });
      if (!result.length) {
        return null;
      }
      result.shift();
      return result;
    }
    function drawMap(showPath) {
      var L = Game.level, d = L._display;
      if (!L || !d) {
        return;
      }
      d.clear();
      d.clearRings();
      for (var key in L.cells) {
        var parts = key.split(",");
        d.draw(Number(parts[0]), Number(parts[1]), L.cells[key].getChar(), colorOf(L.cells[key]));
      }
      var target = objectiveOnMap(Game.objective(), L);
      var playerPos = Game.player.getPosition();
      var path = null;
      if (showPath && target) {
        path = computePath(L, playerPos, target.pos);
        if (path) {
          for (var i = 0; i < path.length; i++) {
            d.draw(path[i][0], path[i][1], "\u2022", "#ff69b4");
          }
        }
      }
      d.draw(playerPos[0], playerPos[1], "@", "#ffffff");
      if (target) {
        d.draw(target.pos[0], target.pos[1], "!", "#ffd24a");
      }
      if (showPath && !target) {
        Game.status.show("Aucun objectif \xE0 tracer.");
      } else if (showPath && !path) {
        Game.status.show("Aucun chemin vers l\u2019objectif.");
      }
    }
    function showHint() {
      if (!Game.status || !Game.status._node) {
        return;
      }
      hint = Game.status._node.innerHTML;
      Game.status.clear();
      Game.status.show("Carte \u2014 \xC9chap : fermer \xB7 Espace : tracer le chemin en rose.");
    }
    function restoreHint() {
      if (hint === null) {
        return;
      }
      if (Game.status && Game.status._node) {
        Game.status._node.innerHTML = hint;
      }
      hint = null;
    }
    function openMap() {
      open = true;
      showHint();
    }
    function closeMap() {
      open = false;
      restoreHint();
      if (Game.level) {
        Game.level.redrawView();
      }
    }
    var previousKey = Game.Player.prototype._handleKey;
    Game.Player.prototype._handleKey = function(code) {
      if (this._choosing) {
        return previousKey.call(this, code);
      }
      if (code == 27) {
        if (open) {
          closeMap();
        } else {
          openMap();
          drawMap(false);
        }
        return false;
      }
      if (code == 32) {
        if (!open) {
          openMap();
        }
        drawMap(true);
        return false;
      }
      if (open) {
        closeMap();
        return previousKey.call(this, code);
      }
      return previousKey.call(this, code);
    };
  })();

  // js/main.js
  Object.assign(window, { Game, ROT });
})();
