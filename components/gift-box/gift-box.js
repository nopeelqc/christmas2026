function createGiftBox(button) {
  "use strict";

  const canvas = button.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  const front = { glyph: "#", paper: "#ed2432", ribbon: "#ffffff" };
  const side = { glyph: "#", paper: "#bd1b2a", ribbon: "#899cb9" };
  const lid = { glyph: "%", paper: "#ff5656", ribbon: "#f4f9ff" };

  function drawCell(x, y, face, ribbon) {
    const glyph = ribbon ? "#" : face.glyph;
    ctx.fillStyle = ribbon ? face.ribbon : face.paper;
    ctx.strokeText(glyph, x, y);
    ctx.fillText(glyph, x, y);
  }

  function resize({ w, h, focal, dpr, fontSize }, surfaceY) {
    const size = Math.max(6, fontSize * 0.9);
    const cell = size * 0.56;
    const width = Math.ceil(18 * cell);
    const height = Math.ceil(10 * size);
    const x = Math.max(width / 2 + 10, w >= h ? w / 2 - focal * 0.32 : w * 0.14);
    const base = w >= h ? Math.min(h * 0.98, surfaceY(x) + h * 0.165) : h * 0.98;
    button.style.left = x + "px";
    button.style.top = base + "px";
    canvas.width = Math.ceil(width * dpr);
    canvas.height = Math.ceil(height * dpr);
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.font = `600 ${size}px Consolas, "Courier New", monospace`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.strokeStyle = "#081326";
    ctx.lineWidth = Math.max(1.25, size * 0.17);
    ctx.lineJoin = "round";

    // A finer grid keeps the two crossing ribbons on the foreshortened lid.
    ctx.save();
    ctx.scale(0.4, 0.4);
    for (let row = 0; row < 5; row++) {
      const offset = (4.5 - row) * 2.5;
      for (let col = 0; col < 32; col++) {
        const ribbon = row === 2 || (col >= 15 && col <= 18);
        drawCell((col + offset + 0.5) * cell, (row + 0.5) * size, lid, ribbon);
      }
    }
    ctx.restore();

    // Back the narrow side with dark red so snow cannot show through the glyphs.
    ctx.beginPath();
    ctx.moveTo(13 * cell, 2 * size);
    ctx.lineTo(18 * cell, 0);
    ctx.lineTo(18 * cell, 8 * size);
    ctx.lineTo(13 * cell, 10 * size);
    ctx.closePath();
    ctx.fillStyle = "#510f1d";
    ctx.fill();

    for (let row = 0; row < 8; row++) {
      const y = (row + 2.5) * size;
      for (let col = 0; col < 13; col++) {
        drawCell((col + 0.5) * cell, y, front, col === 6 || col === 7);
      }
      for (let col = 0; col < 5; col++) {
        const rise = (col + 0.5) * 2 * size / 5;
        drawCell((13.5 + col) * cell, y - rise, side, col === 2);
      }
    }
  }

  button.addEventListener("click", () => {
    button.dispatchEvent(new CustomEvent("gift-open", { bubbles: true }));
  });

  return { resize };
}
