(function () {
  "use strict";

  // ------------------------------------------------------- 3D Scene Constants
  const TREE_H = 2.85;
  const BASE_Y = -1.32;
  const CAM_DIST = 8.4;
  const TILT = 0.16;
  const TAU = Math.PI * 2;
  const Y0 = 0.3;
  const Y1 = 2.62;
  const STAR_START = 3.9;
  const STAR_Y = (Y1 + 0.12) * TREE_H / Y1 + BASE_Y;
  const MATERIALS = {
    trunk:   { glyphs: ":-=+#%",    ambient: 0.27, diffuse: 0.79 },
    needle:  { glyphs: "+*x##%%@@", ambient: 0.44, diffuse: 0.89 },
    snow:    { glyphs: ".-=*#",     ambient: 0.43, diffuse: 0.50, bias: 0.034 },
    garland: { glyphs: "-=~*",      ambient: 0.39, diffuse: 0.75, bias: 0.055 },
    ball:    { glyphs: ".:o*#%@@",  ambient: 0.21, diffuse: 0.95, bias: 0.06, shine: 36 },
    light:   { glyphs: "*o@",       ambient: 0.66, diffuse: 0.48, bias: 0.115 },
    gift:    { glyphs: "=+*##%%",   ambient: 0.57, diffuse: 0.70 }
  };
  const PARTS = Object.keys(MATERIALS);
  const materials = Object.values(MATERIALS);
  const BALL = PARTS.indexOf("ball");
  const LIGHT = PARTS.indexOf("light");
  // Deterministic PRNG (Mulberry32)
  function createRng(seed) {
    let s = seed >>> 0;
    function random() {
      s = (s + 0x6d2b79f5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }
    function normal() {
      const u1 = Math.max(1e-12, random());
      const u2 = random();
      return Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);
    }
    return Object.assign(random, { normal });
  }

  const rng = createRng(7);

  function clamp(v, min, max) {
    return v < min ? min : v > max ? max : v;
  }

  // Tree geometry adapted from ASCII Christmas Tree by JooJhome.
  const TREE_TIMING = {
    trunk: [0, 0.55],
    needles: [0.4, 2.75],
    snow: [2.4, 3.0],
    garland: [2.7, 3.5],
    ornaments: [2.9, 3.6],
    lights: [3.2, 3.9],
    gifts: [3.0, 4.0]
  };

  function buildTree(add, rng) {
    // --- trunk
    let [a0, a1] = TREE_TIMING.trunk;
    for (let i = 0; i < 650; i++) {
      const h = rng() * 1.9, a = rng() * TAU, rad = 0.16 - 0.08 * h / 1.9;
      const bark = 0.7 + 0.3 * Math.sin(h * 90 + a * 3);
      const p = [rad * Math.cos(a), h, rad * Math.sin(a)];
      add(p, [Math.cos(a), 0, Math.sin(a)], [0.66 * bark, 0.4 * bark, 0.2 * bark],
        'trunk', a0 + (a1 - a0) * h / 1.9);
    }

    // --- needles: whorls of drooping branches, dense at the tips
    [a0, a1] = TREE_TIMING.needles;
    const tips = [];
    for (let i = 0; i < 24; i++) {
      const y = Y0 + (Y1 - Y0 - 0.05) * i / 24, R = envelope(y);
      const nb = Math.round(7 + 12 * R), t0 = a0 + (a1 - a0) * i / 24;
      for (let b = 0; b < nb; b++) {
        const a = TAU * b / nb + i * 0.618 * TAU + 0.12 * rng.normal();
        const L = R * (0.82 + 0.24 * rng()), n = Math.round(85 + 270 * L);
        const d = [Math.cos(a), 0, Math.sin(a)], side = [-d[2], 0, d[0]];
        for (let k = 0; k < n; k++) {
          const s = rng() ** 0.65, spread = (0.035 + 0.11 * s) * rng.normal();
          const yy = y + 0.07 * s * L - 0.22 * (s * L) ** 2 + 0.03 * rng.normal();
          const p = [d[0] * s * L + side[0] * spread, yy, d[2] * s * L + side[2] * spread];
          const nrm = [d[0] * 0.75 + 0.3 * rng.normal(), 0.55 + 0.3 * rng.normal(), d[2] * 0.75 + 0.3 * rng.normal()];
          const tone = (0.35 + 0.65 * s ** 1.3) * (0.75 + 0.35 * rng());
          const col = [0.11 + 0.13 * tone + 0.03 * rng(), 0.43 + 0.43 * tone, 0.20 + 0.20 * tone];
          add(p, nrm, col, 'needle', t0 + 0.3 * s);
        }
        tips.push([d[0], d[2], y, L]);
      }
    }

    // --- snow settles on the branches
    [a0, a1] = TREE_TIMING.snow;
    for (const [dx, dz, y, L] of tips) {
      for (let k = 0; k < 7; k++) {
        const f = 0.5 + 0.5 * rng(), j = () => 0.03 * rng.normal();
        const yy = y + 0.07 * f * L - 0.22 * (f * L) ** 2 + 0.035;
        add([dx * f * L + j(), yy + j(), dz * f * L + j()], [0, 1, 0],
          [0.9, 0.94, 1], 'snow', a0 + (a1 - a0) * rng());
      }
    }

    // --- garland: a gold spiral that swags between the turns
    [a0, a1] = TREE_TIMING.garland;
    for (let i = 0; i < 1450; i++) {
      const u = i / 1450, a = TAU * 3.6 * u;
      const y = Y0 + 0.1 + (Y1 - Y0 - 0.45) * u - 0.07 * Math.abs(Math.sin(a * 2.5));
      const r = envelope(y) * 0.98 + 0.03, w = 0.012 * rng.normal();
      add([r * Math.cos(a), y + w, r * Math.sin(a)], [Math.cos(a), 0.4, Math.sin(a)],
        [1, 0.76, 0.28], 'garland', a0 + (a1 - a0) * u);
    }

    // --- ornaments: shiny red and gold balls
    [a0, a1] = TREE_TIMING.ornaments;
    const ball = fib(82);
    const paint = [[0.86, 0.1, 0.1], [0.95, 0.7, 0.22], [0.8, 0.07, 0.09], [0.9, 0.14, 0.12]];
    for (let i = 0; i < 26; i++) {
      const y = Y0 + 0.08 + (Y1 - Y0 - 0.5) * (1 - Math.sqrt(1 - (i + rng()) / 26));
      const a = i * 2.4 + rng(), r = envelope(y) * 0.95, size = 0.075 + 0.035 * rng();
      const c = [r * Math.cos(a), y - 0.05, r * Math.sin(a)], t0 = a0 + (a1 - a0) * i / 26;
      for (const v of ball) {
        add(c.map((x, j) => x + v[j] * size), v, paint[i % 4], 'ball', t0);
      }
    }

    // --- lights: 170 warm bulbs that twinkle
    [a0, a1] = TREE_TIMING.lights;
    const bulb = [[1, 0.8, 0.38], [1, 0.88, 0.55], [1, 0.7, 0.3], [1, 0.94, 0.7]];
    for (let i = 0; i < 170; i++) {
      const y = Y0 + 0.04 + (Y1 - Y0 - 0.2) * (1 - Math.sqrt(1 - (i + rng()) / 170));
      const a = i * 2.39996 + 0.6 * rng(), r = envelope(y) * (0.9 + 0.12 * rng()) + 0.02;
      const k = i % 4;
      add([r * Math.cos(a), y, r * Math.sin(a)], [Math.cos(a), 0.3, Math.sin(a)],
        bulb[k], 'light', a0 + (a1 - a0) * i / 170);
    }

    // --- gifts under the tree
    [a0, a1] = TREE_TIMING.gifts;
    const red = [0.78, 0.07, 0.1], gold = [0.95, 0.78, 0.3], blue = [0.12, 0.25, 0.8];
    const boxes = [[0.62, 0.78, 0.3, 0.26, red, gold], [-0.82, 0.6, 0.26, 0.32, blue, gold],
      [1.0, -0.25, 0.24, 0.22, gold, red], [-0.18, 1.02, 0.22, 0.18, [0.9, 0.9, 0.95], red],
      [-0.98, -0.42, 0.28, 0.26, red, [0.95, 0.95, 1]], [0.2, -1.0, 0.26, 0.22, [0.1, 0.5, 0.3], gold]];
    boxes.forEach(([x, z, w, h, col, rib], i) => {
      const t0 = a0 + (a1 - a0) * i / boxes.length;
      for (let k = 0; k < 850; k++) {
        const f = Math.floor(rng() * 5), u = rng() - 0.5, v = rng();
        const c = Math.cos(f * TAU / 4), s = Math.sin(f * TAU / 4);
        const p = f === 4 ? [x + u * w, h, z + (v - 0.5) * w]
          : [x + c * w / 2 - s * u * w, v * h, z + s * w / 2 + c * u * w];
        const tie = Math.abs(p[0] - x) < w * 0.09 || Math.abs(p[2] - z) < w * 0.09;
        add(p, f === 4 ? [0, 1, 0] : [c, 0, s], tie ? rib : col, 'gift', t0);
      }
    });
  }

  function envelope(y) {
    const f = Math.min(1, Math.max(0, (y - Y0) / (Y1 - Y0)));
    return 0.03 + 0.86 * (1 - f) ** 1.08;
  }

  function fib(n) {
    return Array.from({ length: n }, (_, i) => {
      const y = 1 - 2 * (i + 0.5) / n, r = Math.sqrt(1 - y * y);
      const th = Math.PI * (3 - Math.sqrt(5)) * i;
      return [r * Math.cos(th), y, r * Math.sin(th)];
    });
  }

  function buildScene() {
    const positions = [];
    const normals = [];
    const colors = [];
    const times = [];
    const parts = [];

    buildTree(([x, y, z], [nx, ny, nz], color, part, start) => {
      const normalLength = Math.hypot(nx, ny, nz) || 1;
      positions.push(x * 1.20, y * TREE_H / Y1 + BASE_Y, z * 1.20);
      normals.push(nx / normalLength, ny / normalLength, nz / normalLength);
      for (const channel of color) colors.push(channel * 255);
      times.push(start);
      parts.push(PARTS.indexOf(part));
    }, rng);

    return {
      count: times.length,
      pos: new Float32Array(positions),
      norm: new Float32Array(normals),
      col: new Uint8Array(colors),
      t0: new Float32Array(times),
      part: new Uint8Array(parts)
    };
  }

  // ------------------------------------------------------- Canvas & Layout
  const canvas = document.getElementById("tree-canvas");
  const ctx = canvas.getContext("2d", { alpha: false });
  const ground = createGround();

  const view = {
    w: window.innerWidth,
    h: window.innerHeight,
    dpr: 1,
    cellW: 8,
    cellH: 11,
    cols: 160,
    rows: 80,
    fontSize: 10,
    centerX: 640,
    centerY: 360,
    focal: 1600
  };

  let zbuf = new Float32Array(0);
  let visiblePoint = new Int32Array(0);

  function resizeCanvas() {
    view.dpr = Math.min(window.devicePixelRatio || 1, 2);
    view.w = window.innerWidth;
    view.h = window.innerHeight;

    canvas.width = Math.floor(view.w * view.dpr);
    canvas.height = Math.floor(view.h * view.dpr);

    view.focal = Math.min(view.w * 2.25, view.h * 1.65);
    view.fontSize = clamp(view.focal / 146, 5.7, 12);
    view.cellW = view.fontSize * 0.56;
    view.cellH = view.fontSize * 0.87;
    view.cols = Math.ceil(view.w / view.cellW);
    view.rows = Math.ceil(view.h / view.cellH);

    view.centerX = view.w * 0.5;
    view.centerY = view.h * 0.53;

    const numCells = view.cols * view.rows;
    zbuf = new Float32Array(numCells);
    visiblePoint = new Int32Array(numCells);
    state.previousPointer = null;
    ground.resize(view);
    snowman.resize(view);
    giftBox.resize(view, ground.surfaceY);
    resetSnow();
  }

  const scene = buildScene();
  const drawSleigh = createSleigh();
  const snowman = createSnowman();
  const giftBox = createGiftBox(document.querySelector(".gift-box"));

  let snow = [];

  function randomizeFlake(flake) {
    const depth = Math.random() ** 1.65;
    const brightness = Math.round(193 + 62 * Math.random() ** 0.55);
    const opacity = 0.24 + 0.75 * Math.random() ** 0.6;
    flake.x = Math.random();
    flake.speedY = 0.045 + 0.075 * Math.random() + 0.19 * depth;
    flake.drift = 0.012 + depth * 0.042;
    flake.phase = Math.random() * TAU;
    flake.radius = 0.42 + 2.6 * depth + 0.44 * Math.random();
    flake.color = `rgba(${brightness},${Math.min(255, brightness + 5)},${Math.min(255, brightness + 11)},${opacity})`;
  }

  function resetSnow() {
    const density = clamp(Math.round(view.w * view.h / 2500), 160, 500);
    snow = Array.from({ length: density }, () => {
      const flake = { y: Math.random() };
      randomizeFlake(flake);
      return flake;
    });
  }

  const state = {
    t: 0.0,
    angle: 0.0,
    paused: false,
    rotationPointer: null,
    previousPointer: null,
    lastMs: performance.now()
  };

  function createGround() {
    const fresh = document.createElement("canvas");
    const tracks = document.createElement("canvas");
    const freshContext = fresh.getContext("2d");
    const trackContext = tracks.getContext("2d");
    let width, height, crest, drop, brush, surface, topY, sweepArea;
    // Track ages stay in floating point so fading never accumulates colour rounding errors.
    const spacing = 4;
    let depth, pixels, fadeLimit;
    let recovery = 0;

    function surfaceY(x) {
      return crest + drop * (2 * x / width - 1) ** 2;
    }

    function contains(x, y) {
      return x >= 0 && x < width && y >= surfaceY(x) && y < height
        && freshContext.isPointInPath(sweepArea, x, y, "evenodd");
    }

    function resize({ w, h, centerX, centerY, focal, fontSize }) {
      width = w;
      height = h;
      const base = centerY - BASE_Y * Math.cos(TILT) * focal / (CAM_DIST - BASE_Y * Math.sin(TILT));
      const unit = focal / CAM_DIST;
      // The far edge of the rotating gift ring projects above the trunk base.
      crest = base - 0.48 * unit;
      drop = Math.min(h * 0.09, w * 0.105, (h - crest) * 0.53);
      brush = clamp(Math.min(w, h) * 0.041, 21, 46);
      fresh.width = Math.max(1, w);
      topY = Math.floor(crest);
      fresh.height = Math.max(1, h - topY);
      tracks.width = Math.ceil(fresh.width / spacing);
      tracks.height = Math.ceil(fresh.height / spacing);
      pixels = trackContext.createImageData(tracks.width, tracks.height);
      depth = new Float32Array(tracks.width * tracks.height);
      fadeLimit = new Float32Array(depth.length);
      freshContext.translate(0, -topY);
      recovery = 0;
      surface = new Path2D();
      surface.moveTo(0, crest + drop);
      surface.quadraticCurveTo(width / 2, crest - drop, width, crest + drop);
      surface.lineTo(width, height);
      surface.lineTo(0, height);
      surface.closePath();

      // Reserve the entire orbit for the tree and gifts. Only the brush uses this clip.
      const radiusX = 1.78 * unit + fontSize;
      const radiusY = 0.76 * unit + fontSize;
      const footprintY = base + 0.10 * unit;
      sweepArea = new Path2D();
      sweepArea.rect(0, 0, width, height);
      sweepArea.moveTo(centerX + radiusX, footprintY);
      sweepArea.ellipse(centerX, footprintY, radiusX, radiusY, 0, 0, TAU);
      sweepArea.closePath();

      // Feather the edge of the protected area and keep the centre fully untouched.
      for (let i = 0; i < depth.length; i++) {
        const x = (i % tracks.width + 0.5) * spacing;
        const y = topY + (Math.floor(i / tracks.width) + 0.5) * spacing;
        const distance = Math.hypot((x - centerX) / radiusX, (y - footprintY) / radiusY);
        const edge = clamp((distance - 1 - 2 * spacing / radiusY) / 0.35, 0, 1);
        fadeLimit[i] = edge * edge * (3 - 2 * edge);
        pixels.data[i * 4] = 65;
        pixels.data[i * 4 + 1] = 98;
        pixels.data[i * 4 + 2] = 139;
      }

      const snowColor = freshContext.createLinearGradient(0, crest, 0, height);
      snowColor.addColorStop(0, "#829ab3");
      snowColor.addColorStop(0.22, "#a2b7ca");
      snowColor.addColorStop(0.68, "#c6d6e4");
      snowColor.addColorStop(1, "#e0eaf1");
      freshContext.fillStyle = snowColor;
      freshContext.fill(surface);

      const grain = createRng(29);
      for (let i = 0; i < Math.min(1500, w * h / 180); i++) {
        const x = grain() * w;
        const top = surfaceY(x) + 3;
        const y = top + grain() * (h - top);
        freshContext.fillStyle = grain() > 0.44 ? "rgba(255,255,255,0.24)" : "rgba(78,105,137,0.20)";
        freshContext.fillRect(x, y, 1 + grain() * 4, 0.6 + grain() * 0.65);
      }
      // Bake a soft contact shadow into the snow once per layout.
      freshContext.save();
      freshContext.clip(surface);
      freshContext.translate(centerX, footprintY);
      freshContext.scale(radiusX * 1.25, radiusY * 1.18);
      const shade = freshContext.createRadialGradient(0, 0, 0, 0, 0, 1);
      shade.addColorStop(0, "rgba(12,24,44,0.90)");
      shade.addColorStop(0.48, "rgba(19,37,64,0.65)");
      shade.addColorStop(0.78, "rgba(32,55,86,0.17)");
      shade.addColorStop(1, "rgba(32,55,86,0)");
      freshContext.fillStyle = shade;
      freshContext.fillRect(-1, -1, 2, 2);
      freshContext.restore();
    }

    function sweep(from, to) {
      if (Math.max(from.y, to.y) + brush < crest) return;
      if (!contains(from.x, from.y) && !contains(to.x, to.y)) return;
      const dx = to.x - from.x, dy = to.y - from.y;
      const lengthSquared = dx * dx + dy * dy;
      if (!lengthSquared) return;

      // Distance to the whole stroke segment gives a smooth trail even on fast swipes.
      const left = Math.max(0, Math.floor((Math.min(from.x, to.x) - brush) / spacing));
      const right = Math.min(tracks.width, Math.ceil((Math.max(from.x, to.x) + brush) / spacing));
      const first = Math.max(0, Math.floor((Math.min(from.y, to.y) - brush - topY) / spacing));
      const last = Math.min(tracks.height, Math.ceil((Math.max(from.y, to.y) + brush - topY) / spacing));
      for (let row = first; row < last; row++) {
        const y = topY + (row + 0.5) * spacing - from.y;
        for (let col = left; col < right; col++) {
          const x = (col + 0.5) * spacing - from.x;
          const u = clamp((x * dx + y * dy) / lengthSquared, 0, 1);
          const d2 = (x - u * dx) ** 2 + (y - u * dy) ** 2;
          const weight = Math.max(0, 1 - d2 / (brush * brush));
          const i = row * tracks.width + col;
          depth[i] = Math.max(depth[i], weight * weight * fadeLimit[i]);
        }
      }
      recovery = 12;
    }

    function render(target, dt) {
      target.drawImage(fresh, 0, topY);
      if (recovery <= 0) return;
      recovery = Math.max(0, recovery - dt);
      const fade = Math.exp(-0.49 * dt);
      for (let i = 0; i < depth.length; i++) {
        depth[i] *= fade;
        pixels.data[i * 4 + 3] = Math.round(128 * depth[i]);
      }
      trackContext.putImageData(pixels, 0, 0);
      target.save();
      target.clip(surface);
      target.drawImage(tracks, 0, topY, tracks.width * spacing, tracks.height * spacing);
      target.restore();
    }

    return { resize, render, sweep, contains, surfaceY };
  }

  function createSnowman() {
    // Cache the finished figure so each frame needs only a single cropped image.
    const image = document.createElement("canvas");
    const pen = image.getContext("2d");
    const columns = 39, rows = 32;
    const stepX = 8, stepY = 12;
    image.width = columns * stepX;
    image.height = rows * stepY;
    pen.font = 'bold 13px Consolas, "Courier New", monospace';
    pen.textBaseline = "top";
    pen.textAlign = "center";

    function write(x, y, text, color) {
      pen.fillStyle = color;
      pen.fillText(text, image.width / 2 + x * stepX, y * stepY);
    }

    for (const side of [-1, 1]) {
      for (let i = 0; i < 6; i++) {
        write(side * (7 + i * 2), 18 - i, side < 0 ? "\\\\" : "//", "#c18958");
      }
      write(side * 15, 12, "|", "#d69a63");
      write(side * 17, 14, "--", "#c18958");
    }

    const grain = createRng(41);
    const tones = ["#517297", "#86aacb", "#b8d7f0", "#e2f4ff", "#ffffff"];
    for (const [cy, rx, ry] of [[25, 12, 6.2], [17, 9, 5], [9, 7, 4.3]]) {
      for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
        for (let x = -rx; x <= rx; x++) {
          const dx = x / rx, dy = (y - cy) / ry;
          const distance = dx * dx + dy * dy;
          if (distance > 1) continue;
          const light = 0.65 * Math.sqrt(1 - distance) - 0.36 * dx - 0.34 * dy;
          const tone = clamp(Math.floor(1.4 + light * 4), 0, 4);
          const glyph = distance > 0.86 ? "#" : "+*%@"[Math.floor(grain() * 4)];
          write(x, y, glyph, tones[tone]);
        }
      }
    }
    write(0, 0, "###########", "#9cb4d4");
    for (let y = 1; y <= 4; y++) write(0, y, "###########", y === 4 ? "#ff5357" : "#51678c");
    write(0, 5, "===================", "#a2bcda");
    write(-3, 8, "@", "#10223b");
    write(2, 8, "@", "#10223b");
    write(-2, 9, "<==", "#f47c19");
    write(0, 10, ".     .", "#18253e");
    write(0, 11, "***", "#18253e");
    write(0, 13, "###############", "#ff5151");
    write(0, 14, "===============", "#ba253c");
    for (let y = 15; y <= 20; y++) write(5, y, "###", y % 4 ? "#ee3447" : "#ffd176");
    for (const y of [16, 19, 23, 26]) write(-1, y, "@", "#18314e");

    let left, bottom, width, height;
    function resize({ w, h, focal }) {
      const unit = focal / CAM_DIST;
      const besideTree = w / 2 >= 2.4 * unit;
      const sideHeight = Math.min(unit * 1.52, (w / 2 - 1.72 * unit) * image.height / image.width);
      const x = besideTree ? w / 2 + 1.62 * unit + sideHeight * image.width / image.height / 2 : w * 0.81;
      bottom = besideTree ? ground.surfaceY(x) + unit * 0.65 : h * 0.97;
      // In portrait the foreground tree can partly hide the snowman's left arm.
      height = besideTree ? sideHeight : Math.min(unit * 1.16, w * 0.34, h * 0.17);
      width = height * image.width / image.height;
      left = x - width / 2;
    }

    function draw(t) {
      const progress = clamp((t - 4) / 26, 0, 1);
      if (!progress || height <= 0) return;
      const visible = image.height * progress;
      ctx.drawImage(image, 0, image.height - visible, image.width, visible,
        left, bottom - height * progress, width, height * progress);
    }

    return { resize, draw };
  }

  function glow(x, y, radius, rgb, alpha) {
    const halo = ctx.createRadialGradient(x, y, 0, x, y, radius);
    halo.addColorStop(0, `rgba(${rgb},${alpha})`);
    halo.addColorStop(0.34, `rgba(${rgb},${alpha * 0.28})`);
    halo.addColorStop(1, `rgba(${rgb},0)`);
    ctx.fillStyle = halo;
    ctx.fillRect(x - radius, y - radius, 2 * radius, 2 * radius);
  }

  // The star uses a finer ASCII grid so its five points stay visible above the tree.
  const starFacets = (() => {
    const vertices = Array.from({ length: 10 }, (_, i) => {
      const a = -Math.PI / 2 + TAU * i / 10;
      const r = i % 2 ? 0.415 : 1;
      return [Math.cos(a) * r, Math.sin(a) * r];
    });
    const cells = [];
    const glyphs = ":=+*#%@";
    for (let row = -10; row <= 9; row++) {
      for (let col = -17; col <= 17; col++) {
        const x = col / 17, y = row / 10;
        for (let i = 0; i < vertices.length; i++) {
          const [ax, ay] = vertices[i];
          const [bx, by] = vertices[(i + 1) % vertices.length];
          const cross = ax * by - ay * bx;
          const u = (x * by - y * bx) / cross;
          const v = (ax * y - ay * x) / cross;
          if (u < 0 || v < 0 || u + v > 1) continue;
          const facet = 0.58 - (ax + bx) * 0.27 - (ay + by) * 0.09 + (i % 2) * 0.16;
          const light = clamp(facet + 0.42 * (1 - u - v), 0, 1);
          const glyph = glyphs[Math.min(glyphs.length - 1, Math.floor(light * glyphs.length))];
          cells.push({ x, y, glyph, light });
          break;
        }
      }
    }
    return cells;
  })();

  function drawStar(t, ct, st) {
    if (t < STAR_START) return;
    const projection = view.focal / (CAM_DIST - STAR_Y * st);
    const x = view.centerX;
    const y = view.centerY - STAR_Y * ct * projection;
    const radius = projection * 0.175;
    const pulse = 0.90 + 0.10 * Math.sin(t * 2.4);
    const fade = clamp((t - STAR_START) / 0.65, 0, 1);

    ctx.save();
    ctx.globalAlpha = fade;
    ctx.globalCompositeOperation = "lighter";
    glow(x, y, radius * 3.7, "255,181,68", 0.34 * pulse);
    glow(x, y, radius * 1.32, "255,211,112", 0.23 * pulse);
    ctx.globalCompositeOperation = "source-over";
    ctx.font = `600 ${Math.max(2.6, radius * 0.107)}px Consolas, "Courier New", monospace`;

    const rays = [2.5, 2.13, 1.42, 1.87, 2.5, 2.02, 3.15, 2.15];
    const rayGlyphs = ["-", "\\", "|", "/", "-", "\\", "|", "/"];
    for (let i = 0; i < rays.length; i++) {
      const angle = TAU * i / rays.length;
      const length = rays[i];
      for (let d = 0.64; d < length; d += 0.095) {
        const intensity = (1 - d / length) ** 1.7;
        ctx.fillStyle = `rgba(255,205,115,${intensity * pulse * 0.85})`;
        ctx.fillText(rayGlyphs[i], x + Math.cos(angle) * d * radius, y + Math.sin(angle) * d * radius);
      }
    }

    for (const cell of starFacets) {
      const light = cell.light * pulse;
      ctx.fillStyle = `rgb(255,${Math.round(126 + 125 * light)},${Math.round(33 + 190 * light)})`;
      ctx.fillText(cell.glyph, x + cell.x * radius, y + cell.y * radius);
    }
    ctx.restore();
  }

  function renderFrame(t, angle, dt) {
    const { w, h, dpr, cellW, cellH, cols, rows, centerX, centerY, focal } = view;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, "#060a16");
    sky.addColorStop(0.62, "#0b1325");
    sky.addColorStop(1, "#080e1b");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);
    ground.render(ctx, dt);

    ctx.font = `600 ${view.fontSize}px Consolas, "Courier New", monospace`;
    ctx.textBaseline = "middle";
    ctx.textAlign = "center";

    const ca = Math.cos(angle);
    const sa = Math.sin(angle);
    const ct = Math.cos(TILT);
    const st = Math.sin(TILT);

    zbuf.fill(-1e9);
    visiblePoint.fill(-1);

    const { count, pos, norm, col, t0, part } = scene;

    // 1. Project & depth-buffer into character grid
    for (let i = 0; i < count; i++) {
      if (t0[i] > t) continue;

      const pIdx = i * 3;
      const px0 = pos[pIdx];
      const py0 = pos[pIdx + 1];
      const pz0 = pos[pIdx + 2];

      const rx = px0 * ca + pz0 * sa;
      const rz = -px0 * sa + pz0 * ca;
      const y = py0 * ct - rz * st;
      const z = py0 * st + rz * ct;
      const k = focal / (CAM_DIST - z);

      const sx = centerX + rx * k;
      const sy = centerY - y * k;

      const cx = Math.floor(sx / cellW);
      const cy = Math.floor(sy / cellH);
      if (cx < 0 || cx >= cols || cy < 0 || cy >= rows) continue;

      const cell = cy * cols + cx;
      const depth = z + (materials[part[i]].bias || 0);
      if (depth < zbuf[cell]) continue;
      zbuf[cell] = depth;
      visiblePoint[cell] = i;
    }

    // Draw the sky and snow behind the ASCII foreground.
    for (const flake of snow) {
      const x = flake.x * w;
      const y = flake.y * h;
      const cell = Math.floor(y / cellH) * cols + Math.floor(x / cellW);
      if (visiblePoint[cell] >= 0) continue;
      ctx.fillStyle = flake.color;
      ctx.beginPath();
      ctx.arc(x, y, flake.radius, 0, TAU);
      ctx.fill();
    }
    drawSleigh(ctx, view, visiblePoint, t);
    snowman.draw(t);

    // Shade only the nearest point in each character cell.
    ctx.strokeStyle = "#081326";
    ctx.lineWidth = Math.max(1.25, cellH * 0.17);
    ctx.lineJoin = "round";
    for (let cell = 0; cell < visiblePoint.length; cell++) {
      const i = visiblePoint[cell];
      if (i < 0) continue;
      const kind = part[i];
      const material = materials[kind];
      const pIdx = i * 3;
      // The key light stays upper-left as the branches rotate through it.
      const nx = norm[pIdx] * ca + norm[pIdx + 2] * sa;
      const nz = -norm[pIdx] * sa + norm[pIdx + 2] * ca;
      const ny = norm[pIdx + 1];
      const light = Math.max(0, -0.68 * nx + 0.58 * ny + 0.45 * nz);
      const specular = kind === BALL ? Math.max(0, -0.37 * nx + 0.48 * ny + 0.794 * nz) ** material.shine : 0;
      const twinkle = kind === LIGHT ? 0.52 + 0.53 * Math.sin(t * (2.8 + i % 7 * 0.23) + i * 1.618) : 0;
      const shade = material.ambient + material.diffuse * light + twinkle;
      const highlight = 208 * specular;
      const glyphLight = kind === LIGHT ? 0.42 + 0.53 * twinkle : 0.10 + 0.85 * light + specular;
      const ramp = material.glyphs;
      const glyph = ramp[Math.min(ramp.length - 1, Math.floor(glyphLight * ramp.length))];
      const r = Math.min(255, col[pIdx] * shade + highlight) | 0;
      const g = Math.min(255, col[pIdx + 1] * shade + highlight) | 0;
      const b = Math.min(255, col[pIdx + 2] * shade + highlight * 0.88) | 0;
      const x = (cell % cols + 0.5) * cellW;
      const y = (Math.floor(cell / cols) + 0.55) * cellH;
      const rgb = r + "," + g + "," + b;
      if (y + cellH >= ground.surfaceY(x)) ctx.strokeText(glyph, x, y);
      ctx.fillStyle = "rgb(" + rgb + ")";
      ctx.fillText(glyph, x, y);
      const intensity = kind === LIGHT ? 0.13 + 0.65 * Math.max(0, twinkle) : 0.4 * specular;
      if (intensity > 0.10) {
        ctx.globalCompositeOperation = "lighter";
        glow(x, y, cellH * (1 + intensity), rgb, intensity * 0.75);
        ctx.globalCompositeOperation = "source-over";
      }
    }

    drawStar(t, ct, st);
  }

  // Controls: SPACE = pause, R = replay build-up, Drag = rotate
  window.addEventListener("keydown", function (e) {
    if (e.code === "Space") {
      if (e.target instanceof HTMLButtonElement) return;
      e.preventDefault();
      state.paused = !state.paused;
    } else if (e.key === "r" || e.key === "R") {
      state.t = 0.0;
      state.paused = false;
    }
  });

  canvas.addEventListener("pointerdown", function (e) {
    state.previousPointer = { x: e.clientX, y: e.clientY, id: e.pointerId };
    if (!ground.contains(e.clientX, e.clientY)) state.rotationPointer = e.pointerId;
    canvas.setPointerCapture(e.pointerId);
  });

  canvas.addEventListener("pointermove", function (e) {
    const point = { x: e.clientX, y: e.clientY, id: e.pointerId };
    const previous = state.previousPointer;
    state.previousPointer = point;
    if (!previous || previous.id !== point.id) return;
    if (state.rotationPointer === point.id) {
      state.angle += (point.x - previous.x) * 0.008;
    } else {
      ground.sweep(previous, point);
    }
  });

  canvas.addEventListener("pointerleave", function () {
    state.previousPointer = null;
  });

  canvas.addEventListener("lostpointercapture", function (e) {
    if (state.rotationPointer === e.pointerId) state.rotationPointer = null;
    state.previousPointer = null;
  });

  const FRAME_INTERVAL = 1000 / 30;
  let lastRenderMs = 0;

  function tick(now) {
    requestAnimationFrame(tick);
    if (now - lastRenderMs < FRAME_INTERVAL) return;
    lastRenderMs = now - ((now - lastRenderMs) % FRAME_INTERVAL);

    const dt = state.paused ? 0.0 : Math.min(0.1, (now - state.lastMs) * 0.001);
    state.lastMs = now;

    state.t += dt;
    if (state.rotationPointer === null) {
      state.angle += dt * 0.20;
    }

    if (!state.paused) {
      for (const flake of snow) {
        flake.y += flake.speedY * dt;
        flake.x += (0.44 + Math.sin(state.t * 1.35 + flake.phase)) * flake.drift * dt;

        if (flake.y > 1.02) {
          flake.y = -0.02;
          randomizeFlake(flake);
        }
        if (flake.x < 0) flake.x += 1;
        else if (flake.x > 1) flake.x -= 1;
      }
    }

    renderFrame(state.t, state.angle, dt);
  }

  window.addEventListener("resize", resizeCanvas);
  resizeCanvas();
  requestAnimationFrame(tick);
})();
