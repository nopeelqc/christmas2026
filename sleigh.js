// Sleigh, reindeer and waving rider adapted from ASCII Christmas Tree by JooJhome.
function createSleigh() {
  "use strict";

  const TAU = Math.PI * 2;
  const SPRITE_WIDTH = 460;
  const SPRITE_HEIGHT = 252;
  const COLUMNS = 92;
  const ROWS = 42;
  const RAMP = ".:-=+*#%@";
  const PASS_START = 1;
  const PASS_DURATION = 9;
  const PASS_PERIOD = 14;
  const GREETING = "Merry Christmas";

  const sprite = document.createElement("canvas");
  sprite.width = SPRITE_WIDTH;
  sprite.height = SPRITE_HEIGHT;
  const spriteContext = sprite.getContext("2d");

  const sample = document.createElement("canvas");
  sample.width = COLUMNS;
  sample.height = ROWS;
  const sampleContext = sample.getContext("2d", { willReadFrequently: true });
  sampleContext.imageSmoothingQuality = "high";

  const rider = new Image();
  const riderSvg = "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"290\" height=\"470\" class=\"jc pose-wave face-happy\" viewBox=\"62 -16 290 470\" role=\"img\" aria-label=\"JooJhome โบกมือ\"><ellipse cx=\"206\" cy=\"432\" rx=\"64\" ry=\"8\" fill=\"#2A1E1A\" opacity=\"0.14\"/><g class=\"jc-body\" transform=\"translate(0 0)\"><g transform=\"translate(204 262) scale(.84) translate(-204 -262)\"><path d=\"M184.0,384.0 L183.0,416.0 L182.0,446.0\" fill=\"none\" stroke=\"#7A574B\" stroke-width=\"27.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M184.0,384.0 L183.0,416.0 L182.0,446.0\" fill=\"none\" stroke=\"#FBD3B7\" stroke-width=\"22\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M182.3,438.2 L182.0,445.1\" stroke=\"#FAF5F2\" stroke-width=\"22\"/><g transform=\"translate(182 451) rotate(0) scale(-1 1)\"><path d=\"M-16,-8 C-22,-6 -24,8 -18,12 L24,12 C26,2 16,-8 4,-8 Z\" fill=\"#DD7A51\" stroke=\"#7A574B\" stroke-width=\"2.70\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M-17,10.5 L23,10.5\" stroke=\"#FAF5F2\" stroke-width=\"4\" stroke-linecap=\"round\"/></g><path d=\"M222.0,384.0 L223.0,416.0 L224.0,446.0\" fill=\"none\" stroke=\"#7A574B\" stroke-width=\"27.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M222.0,384.0 L223.0,416.0 L224.0,446.0\" fill=\"none\" stroke=\"#FBD3B7\" stroke-width=\"22\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M223.7,438.2 L224.0,445.1\" stroke=\"#FAF5F2\" stroke-width=\"22\"/><g transform=\"translate(224 451) rotate(0) scale(1 1)\"><path d=\"M-16,-8 C-22,-6 -24,8 -18,12 L24,12 C26,2 16,-8 4,-8 Z\" fill=\"#DD7A51\" stroke=\"#7A574B\" stroke-width=\"2.70\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M-17,10.5 L23,10.5\" stroke=\"#FAF5F2\" stroke-width=\"4\" stroke-linecap=\"round\"/></g><path d=\"M152,350 L252,350 L256,390 L208,394 L204,376 L200,394 L148,390 Z\" fill=\"#34405A\" stroke=\"#7A574B\" stroke-width=\"2.70\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M158,262 C150,292 148,324 152,360 L252,360 C256,324 254,292 246,262 Z\" fill=\"#B4B0AA\" stroke=\"#7A574B\" stroke-width=\"2.70\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M152,348 L252,348\" stroke=\"#97948f\" stroke-width=\"9\"/><path d=\"M170,268 Q202,290 234,268\" fill=\"none\" stroke=\"#97948f\" stroke-width=\"11\" stroke-linecap=\"round\"/><path d=\"M152,360 L252,360\" stroke=\"#7A574B\" stroke-width=\"2.70\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M158.0,284.0 L141.3,318.1 L144.0,352.0\" fill=\"none\" stroke=\"#7A574B\" stroke-width=\"25.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M158.0,284.0 L141.3,318.1 L144.0,352.0\" fill=\"none\" stroke=\"#B4B0AA\" stroke-width=\"20\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M143.3,343.2 L143.6,346.6\" stroke=\"#97948f\" stroke-width=\"20.5\"/><g transform=\"rotate(-18 136 346)\"><rect x=\"122\" y=\"322\" width=\"28\" height=\"46\" rx=\"6\" fill=\"#2B2D36\" stroke=\"#7A574B\" stroke-width=\"2.10\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><rect x=\"127\" y=\"328\" width=\"18\" height=\"32\" rx=\"3\" fill=\"#9CC6EE\"/></g><g transform=\"translate(144.0,352.0)\"><circle cx=\"0\" cy=\"0\" r=\"13\" fill=\"#7A574B\" stroke=\"#7A574B\" stroke-width=\"3.60\" stroke-linejoin=\"round\"/><circle cx=\"0\" cy=\"0\" r=\"13\" fill=\"#FBD3B7\"/></g></g><g class=\"jc-head\"><path d=\"M122,168 C104,160 98,184 108,196 C114,204 124,204 128,198\" fill=\"#FBD3B7\" stroke=\"#7A574B\" stroke-width=\"2.70\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M114,178 C110,184 112,190 118,192\" fill=\"none\" stroke=\"#7A574B\" stroke-width=\"1.80\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M124,120 C124,82 158,58 204,58 C256,58 290,88 292,130 C294,160 292,182 302,198 C320,226 306,262 270,264 C250,265 232,272 204,272 C164,272 132,258 122,228 C114,204 124,170 124,120 Z\" fill=\"#FBD3B7\" stroke=\"#7A574B\" stroke-width=\"3.00\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><ellipse cx=\"148\" cy=\"210\" rx=\"17\" ry=\"11\" fill=\"#F5A39A\" opacity=\".7\"/><ellipse cx=\"278\" cy=\"206\" rx=\"17\" ry=\"11\" fill=\"#F5A39A\" opacity=\".7\"/><g class=\"eyes\"><path d=\"M154,174 Q170,152 186,174\" fill=\"none\" stroke=\"#7A574B\" stroke-width=\"4.20\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M222,172 Q238,150 254,172\" fill=\"none\" stroke=\"#7A574B\" stroke-width=\"4.20\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/></g><g class=\"brows\" transform=\"translate(0 10)\"><path d=\"M146,124 C156,112 176,110 192,118 C194,124 192,130 186,130 C174,124 160,126 152,132 C146,134 142,128 146,124 Z\" fill=\"#1F1A1A\" stroke=\"#7A574B\" stroke-width=\"1.80\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M216,118 C232,108 254,110 264,122 C268,128 262,134 256,130 C248,124 234,122 222,128 C214,130 212,122 216,118 Z\" fill=\"#1F1A1A\" stroke=\"#7A574B\" stroke-width=\"1.80\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/></g><g class=\"mouth\"><path d=\"M198,218 C202,240 224,240 228,216 Z\" fill=\"#B2443F\" stroke=\"#7A574B\" stroke-width=\"2.10\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M204,232 C210,238 218,238 224,230\" fill=\"#E9787A\"/></g><path d=\"M112,172 C92,150 94,120 104,104 C92,86 104,60 126,58 C126,36 152,22 172,30 C182,12 214,10 226,26 C244,12 274,20 280,40 C302,40 316,62 308,82 C322,98 316,124 302,132 C304,146 300,154 294,162 C290,140 284,124 274,114 C268,120 256,120 250,112 C244,118 232,118 226,110 C218,118 204,118 198,108 C190,116 176,114 172,106 C164,112 154,112 150,106 C142,116 136,130 132,146 C126,156 120,164 112,172 Z\" fill=\"#1F1A1A\" stroke=\"#7A574B\" stroke-width=\"3.00\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M140,62 C150,52 162,48 172,50\" fill=\"none\" stroke=\"#3A3133\" stroke-width=\"5\" stroke-linecap=\"round\"/><path d=\"M200,34 C212,30 222,32 230,38\" fill=\"none\" stroke=\"#3A3133\" stroke-width=\"5\" stroke-linecap=\"round\"/><path d=\"M258,44 C272,46 282,54 286,64\" fill=\"none\" stroke=\"#3A3133\" stroke-width=\"5\" stroke-linecap=\"round\"/><path d=\"M180,80 C210,70 240,72 264,86\" fill=\"none\" stroke=\"#3A3133\" stroke-width=\"4\" stroke-linecap=\"round\"/></g><g transform=\"translate(204 262) scale(.84) translate(-204 -262)\"><g><path d=\"M246.0,284.0 L276.6,261.4 L298.4,235.3\" fill=\"none\" stroke=\"#7A574B\" stroke-width=\"25.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M246.0,284.0 L276.6,261.4 L298.4,235.3\" fill=\"none\" stroke=\"#B4B0AA\" stroke-width=\"20\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M292.7,242.1 L294.9,239.5\" stroke=\"#97948f\" stroke-width=\"20.5\"/><g transform=\"translate(298.4,235.3) rotate(-140.0)\"><rect x=\"-11.5\" y=\"2\" width=\"7\" height=\"18\" rx=\"3.5\" transform=\"rotate(-16 -8 4)\" fill=\"#7A574B\" stroke=\"#7A574B\" stroke-width=\"3.60\" stroke-linejoin=\"round\"/><rect x=\"-6.2\" y=\"2\" width=\"7\" height=\"22\" rx=\"3.5\" transform=\"rotate(-5 -2.7 4)\" fill=\"#7A574B\" stroke=\"#7A574B\" stroke-width=\"3.60\" stroke-linejoin=\"round\"/><rect x=\"-0.7999999999999998\" y=\"2\" width=\"7\" height=\"22\" rx=\"3.5\" transform=\"rotate(5 2.7 4)\" fill=\"#7A574B\" stroke=\"#7A574B\" stroke-width=\"3.60\" stroke-linejoin=\"round\"/><rect x=\"4.5\" y=\"2\" width=\"7\" height=\"18\" rx=\"3.5\" transform=\"rotate(16 8 4)\" fill=\"#7A574B\" stroke=\"#7A574B\" stroke-width=\"3.60\" stroke-linejoin=\"round\"/><ellipse cx=\"12\" cy=\"-2\" rx=\"4.8\" ry=\"9\" transform=\"rotate(-40 12 -2)\" fill=\"#7A574B\" stroke=\"#7A574B\" stroke-width=\"3.60\" stroke-linejoin=\"round\"/><ellipse cx=\"0\" cy=\"-1\" rx=\"11.5\" ry=\"10.5\" fill=\"#7A574B\" stroke=\"#7A574B\" stroke-width=\"3.60\" stroke-linejoin=\"round\"/><rect x=\"-11.5\" y=\"2\" width=\"7\" height=\"18\" rx=\"3.5\" transform=\"rotate(-16 -8 4)\" fill=\"#FBD3B7\"/><rect x=\"-6.2\" y=\"2\" width=\"7\" height=\"22\" rx=\"3.5\" transform=\"rotate(-5 -2.7 4)\" fill=\"#FBD3B7\"/><rect x=\"-0.7999999999999998\" y=\"2\" width=\"7\" height=\"22\" rx=\"3.5\" transform=\"rotate(5 2.7 4)\" fill=\"#FBD3B7\"/><rect x=\"4.5\" y=\"2\" width=\"7\" height=\"18\" rx=\"3.5\" transform=\"rotate(16 8 4)\" fill=\"#FBD3B7\"/><ellipse cx=\"12\" cy=\"-2\" rx=\"4.8\" ry=\"9\" transform=\"rotate(-40 12 -2)\" fill=\"#FBD3B7\"/><ellipse cx=\"0\" cy=\"-1\" rx=\"11.5\" ry=\"10.5\" fill=\"#FBD3B7\"/><path d=\"M-5.3,9 L-7.1,19\" fill=\"none\" stroke=\"#C98F74\" stroke-width=\"1.7\" stroke-linecap=\"round\"/><path d=\"M0,9 L0.0,19\" fill=\"none\" stroke=\"#C98F74\" stroke-width=\"1.7\" stroke-linecap=\"round\"/><path d=\"M5.3,9 L7.1,19\" fill=\"none\" stroke=\"#C98F74\" stroke-width=\"1.7\" stroke-linecap=\"round\"/></g><animateTransform attributeName=\"transform\" type=\"rotate\" values=\"-8 246.0,284.0;12 246.0,284.0;-8 246.0,284.0\" dur=\".7s\" repeatCount=\"indefinite\"/></g></g></g></svg>";
  rider.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(riderSvg);

  const riderX = 70;
  const riderY = 34;
  const riderScale = 0.45;
  const jx = x => riderX + (x - 62) * riderScale;
  const jy = y => riderY + (y + 16) * riderScale;
  const nose = { x: 0, y: 0 };

  function paintSleigh(t) {
    const c = spriteContext, bob = Math.sin(t * 6) * 3;
    c.clearRect(0, 0, SPRITE_WIDTH, SPRITE_HEIGHT);
    c.lineCap = 'round'; c.lineJoin = 'round';
    // reins
    c.strokeStyle = '#e8b94a'; c.lineWidth = 2.5;
    c.beginPath(); c.moveTo(214, 150); c.quadraticCurveTo(270, 140 + bob, 318, 136 + bob); c.lineTo(400, 128 - bob); c.stroke();
    // two reindeer, the lead one has the red nose
    [[300, bob], [384, -bob]].forEach(([rx, rb], k) => {
      const ry = 160 + rb - k * 8, leg = Math.sin(t * 11 + k * 1.4);
      c.strokeStyle = '#6e4428'; c.lineWidth = 6;
      [[-18, 1], [-8, -1], [14, 1], [24, -1]].forEach(([lx, s]) => {
        c.beginPath(); c.moveTo(rx + lx, ry + 6); c.lineTo(rx + lx + s * leg * 10 - 4, ry + 32); c.stroke();
      });
      c.fillStyle = '#9a6238'; c.beginPath(); c.ellipse(rx, ry, 34, 15, -0.06, 0, TAU); c.fill();
      c.fillStyle = '#d9b48a'; c.beginPath(); c.ellipse(rx + 2, ry + 7, 22, 6, 0, 0, TAU); c.fill();
      c.fillStyle = '#f2ece2'; c.beginPath(); c.ellipse(rx - 34, ry - 6, 6, 4, -0.5, 0, TAU); c.fill();
      c.fillStyle = '#9a6238'; c.beginPath(); c.moveTo(rx + 18, ry - 8); c.quadraticCurveTo(rx + 30, ry - 24, rx + 36, ry - 38);
      c.lineTo(rx + 46, ry - 34); c.quadraticCurveTo(rx + 40, ry - 14, rx + 30, ry + 2); c.fill();
      c.beginPath(); c.ellipse(rx + 46, ry - 40, 13, 9, 0.25, 0, TAU); c.fill();
      c.fillStyle = '#2a1d16'; c.beginPath(); c.arc(rx + 47, ry - 43, 2, 0, TAU); c.fill();
      c.strokeStyle = '#d8b07a'; c.lineWidth = 3.5; c.beginPath();
      c.moveTo(rx + 40, ry - 48); c.lineTo(rx + 34, ry - 66); c.lineTo(rx + 26, ry - 72);
      c.moveTo(rx + 35, ry - 62); c.lineTo(rx + 42, ry - 72);
      c.moveTo(rx + 46, ry - 49); c.lineTo(rx + 50, ry - 66); c.lineTo(rx + 58, ry - 70); c.stroke();
      if (k === 1) { nose.x = rx + 58; nose.y = ry - 37; c.fillStyle = '#ff3b30'; c.beginPath(); c.arc(nose.x, nose.y, 6, 0, TAU); c.fill(); }
      else { c.fillStyle = '#3a2418'; c.beginPath(); c.arc(rx + 58, ry - 37, 4, 0, TAU); c.fill(); }
    });
    // gift sack behind JooJhome
    c.fillStyle = '#7a3fc0'; c.beginPath(); c.ellipse(52, 118, 30, 36, -0.3, 0, TAU); c.fill();
    c.fillStyle = '#e8b94a'; c.fillRect(30, 70, 22, 22); c.fillStyle = '#2f6fd0'; c.fillRect(54, 64, 20, 26);
    // JooJhome waving, in a Santa hat
    c.save();
    c.beginPath();
    c.rect(0, 0, SPRITE_WIDTH, 180);
    c.clip();
    c.drawImage(rider, riderX, riderY + bob * 0.3, 290 * riderScale, 470 * riderScale);
    c.restore();
    const hy = bob * 0.3;
    c.fillStyle = '#d62a2a'; c.beginPath();
    c.moveTo(jx(118), jy(118) + hy); c.quadraticCurveTo(jx(170), jy(-10) + hy, jx(250), jy(14) + hy);
    c.quadraticCurveTo(jx(318), jy(30) + hy, jx(330), jy(108) + hy);
    c.quadraticCurveTo(jx(300), jy(70) + hy, jx(296), jy(104) + hy); c.closePath(); c.fill();
    c.fillStyle = '#f6f2ea';
    c.beginPath(); c.ellipse(jx(208), jy(108) + hy, 98 * riderScale, 20 * riderScale, -0.05, 0, TAU); c.fill();
    c.beginPath(); c.arc(jx(332), jy(114) + hy, 17 * riderScale, 0, TAU); c.fill();
    // the sleigh in front
    c.fillStyle = '#c4202a'; c.beginPath();
    c.moveTo(36, 104); c.quadraticCurveTo(26, 186, 70, 196); c.lineTo(196, 196);
    c.quadraticCurveTo(240, 192, 240, 146); c.quadraticCurveTo(240, 126, 222, 130);
    c.quadraticCurveTo(206, 156, 172, 158); c.lineTo(76, 158); c.quadraticCurveTo(58, 154, 56, 112); c.closePath(); c.fill();
    c.strokeStyle = '#f0c24f'; c.lineWidth = 4;
    c.beginPath(); c.moveTo(56, 112); c.quadraticCurveTo(58, 154, 76, 158); c.lineTo(172, 158); c.quadraticCurveTo(206, 156, 222, 130); c.stroke();
    c.beginPath(); c.moveTo(40, 178); c.lineTo(226, 178); c.stroke();
    c.lineWidth = 5; c.beginPath();
    c.moveTo(60, 214); c.lineTo(222, 214); c.quadraticCurveTo(250, 212, 250, 194); c.quadraticCurveTo(250, 182, 240, 186);
    c.moveTo(86, 196); c.lineTo(86, 214); c.moveTo(180, 196); c.lineTo(180, 214); c.stroke();
  }

  return function drawSleigh(ctx, view, occupiedCells, time) {
    const phase = time % PASS_PERIOD - PASS_START;
    if (phase < 0 || !rider.complete || !rider.naturalWidth) return;

    const { w, h, centerY, focal, cellW, cellH, cols } = view;
    const width = Math.min(380, Math.min(w, h) * 0.63);
    const scale = width / SPRITE_WIDTH;
    const height = SPRITE_HEIGHT * scale;
    const progress = phase / PASS_DURATION;
    const pathX = u => -width + (w + width) * u;
    const pathY = u => Math.max(-height * 0.08, centerY - focal * 0.14 - height * 0.55)
      - height * 0.22 * Math.sin(Math.PI * u) + height * 0.05 * Math.sin(2 * TAU * u);
    const left = pathX(progress);
    const top = pathY(progress);

    // Let the last letters finish crossing the screen after the runners exit.
    const fontSize = Math.min(32, width * 0.083);
    const textRight = left - 6 * scale;
    if (textRight > 0 && textRight < w + fontSize * GREETING.length) {
      ctx.save();
      ctx.font = `bold ${fontSize}px Consolas, "Courier New", monospace`;
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#ffe6a0";
      ctx.shadowColor = "rgba(255, 168, 48, 0.85)";
      ctx.shadowBlur = fontSize * 0.34;
      ctx.fillText(GREETING, textRight, top + 158 * scale);
      ctx.restore();
    }
    if (phase > PASS_DURATION) return;

    function visible(x, y) {
      return x >= 0 && x < w && y >= 0 && y < h
        && occupiedCells[Math.floor(y / cellH) * cols + Math.floor(x / cellW)] < 0;
    }

    paintSleigh(time);
    sampleContext.clearRect(0, 0, COLUMNS, ROWS);
    sampleContext.drawImage(sprite, 0, 0, COLUMNS, ROWS);
    const { data } = sampleContext.getImageData(0, 0, COLUMNS, ROWS);
    const stepX = width / COLUMNS;
    const stepY = height / ROWS;

    ctx.save();
    ctx.font = `700 ${Math.max(3.4, stepX * 1.65)}px Consolas, "Courier New", monospace`;
    for (let row = 0; row < ROWS; row++) {
      const y = top + (row + 0.5) * stepY;
      for (let col = 0; col < COLUMNS; col++) {
        const i = (row * COLUMNS + col) * 4;
        if (data[i + 3] < 80) continue;
        const x = left + (col + 0.5) * stepX;
        if (!visible(x, y)) continue;

        const r = data[i], g = data[i + 1], b = data[i + 2];
        const light = 0.3 * r + 0.59 * g + 0.11 * b;
        const boost = Math.min(1.8, Math.max(1, 125 / Math.max(1, light)));
        const glyph = RAMP[Math.floor(2 + 6 * light / 255)];
        ctx.fillStyle = `rgb(${Math.round(r * boost)},${Math.round(g * boost)},${Math.round(b * boost)})`;
        ctx.fillText(glyph, x, y);
      }
    }

    for (let i = 1; i <= 27; i++) {
      const behind = (phase - i * 0.045) / PASS_DURATION;
      if (behind < 0) break;
      const x = pathX(behind) + scale * (48 + 12 * Math.sin(i * 4.7));
      const y = pathY(behind) + scale * (208 + i + 12 * Math.cos(i * 3.1));
      if (!visible(x, y)) continue;
      ctx.fillStyle = `rgba(255,210,108,${0.8 * (1 - i / 28)})`;
      ctx.fillText(i % 4 === 0 ? "+" : ".", x, y);
    }

    const nx = left + scale * nose.x;
    const ny = top + scale * nose.y;
    if (visible(nx, ny)) {
      const radius = 18 * scale;
      const glow = ctx.createRadialGradient(nx, ny, 0, nx, ny, radius);
      glow.addColorStop(0, "rgba(255,70,45,0.65)");
      glow.addColorStop(1, "rgba(255,45,30,0)");
      ctx.fillStyle = glow;
      ctx.fillRect(nx - radius, ny - radius, radius * 2, radius * 2);
    }
    ctx.restore();
  };
}
