(() => {
  "use strict";

  const dialog = document.getElementById("bouquet");
  const stage = dialog.querySelector(".bouquet-stage");
  const letter = dialog.querySelector(".letter");
  const seal = letter.querySelector(".letter-seal");
  const paper = letter.querySelector(".letter-paper");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const width = 1280;
  const height = 1920;
  const tau = 2 * Math.PI;
  const spiralStart = 0.24;
  const spiralDuration = 1.8;
  const stagger = 0.68;
  const burstTime = spiralStart + spiralDuration;
  const burstDuration = 0.68;
  const fallSpeed = 0.75;
  const order = [1, 2, 3, 6, 7, 4, 5, 8, 10, 9, 11, 12];
  const firstStem = 0.24;
  const interval = 0.09;
  const descent = 0.69;
  const settle = 0.12;
  const finish = firstStem + (order.length - 1) * interval + descent;
  const layers = new Map();
  const petals = [];
  let frame;
  let started;
  let stageWidth, stageHeight, viewportWidth, viewportHeight;

  function progress(value) {
    return Math.max(0, Math.min(1, value));
  }

  function smooth(value) {
    const t = progress(value);
    return t * t * (3 - 2 * t);
  }

  function paintLayer(points, id) {
    const canvas = document.createElement("canvas");
    const left = Math.min(...points.map(p => p.x));
    const top = Math.min(...points.map(p => p.y));
    const w = Math.max(...points.map(p => p.x)) + 5 - left;
    const h = Math.max(...points.map(p => p.y)) + 9 - top;
    const loose = id >= 13 && id <= 42;
    const scale = loose || id === 45 ? 2 : 1;
    canvas.width = w * scale;
    canvas.height = h * scale;
    canvas.style.width = 100 * w / width + "%";
    const ctx = canvas.getContext("2d");
    ctx.setTransform(scale, 0, 0, scale, -left * scale, -top * scale);
    ctx.font = 'bold 9px Consolas, "Courier New", monospace';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (const { x, y, r, g, b, glyph } of points) {
      ctx.fillStyle = `rgb(${r * 0.56},${g * 0.56},${b * 0.56})`;
      ctx.fillRect(x, y, 5, 9);
      ctx.fillStyle = `rgb(${r},${g},${b})`;
      ctx.fillText(glyph, x + 2.5, y + 4.5, 5);
    }

    if (loose) {
      canvas.className = "loose-petal";
      petals.push({ canvas, x: left / width, y: top / height });
    } else {
      canvas.style.left = left / width * 100 + "%";
      canvas.style.top = top / height * 100 + "%";
      canvas.className = id === 45 ? "finished-bouquet" : "assembly-layer";
      layers.set(id, { canvas, bottom: (top + h) / height });
    }
    stage.append(canvas);
  }

  function paintBouquet() {
    const cells = atob(bouquetCells);
    const groups = new Map();
    for (let i = 0; i < cells.length; i += 7) {
      const id = cells.charCodeAt(i + 6);
      if (!groups.has(id)) groups.set(id, []);
      groups.get(id).push({
        x: cells.charCodeAt(i) * 5,
        y: cells.charCodeAt(i + 1) * 9,
        glyph: cells[i + 2],
        r: cells.charCodeAt(i + 3),
        g: cells.charCodeAt(i + 4),
        b: cells.charCodeAt(i + 5)
      });
    }
    [0, 44, ...order, 43, 45].forEach(id => paintLayer(groups.get(id), id));
    for (const [id, points] of groups) {
      if (id >= 13 && id <= 42) paintLayer(points, id);
    }
    for (const original of petals.slice()) {
      for (let i = 0; i < 2; i++) {
        const canvas = original.canvas.cloneNode(false);
        canvas.getContext("2d").drawImage(original.canvas, 0, 0);
        petals.push({ canvas, extra: true });
        stage.append(canvas);
      }
    }
  }

  function measure() {
    stageWidth = stage.clientWidth;
    stageHeight = stage.clientHeight;
    viewportWidth = dialog.clientWidth;
    viewportHeight = dialog.clientHeight;
    const maxWidth = viewportWidth * 0.56;
    stage.style.setProperty("--bouquet-scale", Math.min(1, maxWidth / stageWidth));
  }

  function assemble(time) {
    const paper = smooth(time / spiralStart);
    layers.get(0).canvas.style.opacity = paper;
    layers.get(43).canvas.style.opacity = paper;
    layers.get(44).canvas.style.opacity = smooth((time - firstStem - 0.3) / 0.85);

    order.forEach((id, index) => {
      const { canvas, bottom } = layers.get(id);
      const t = progress((time - firstStem - interval * index) / descent);
      const distance = viewportHeight / 2 + (bottom - 0.5) * stageHeight;
      const remaining = (1 - t) ** 2 * (1 + 1.25 * t);
      canvas.style.opacity = smooth(t / 0.16);
      canvas.style.transform = `translateY(${-distance * remaining}px)`;
    });
    layers.get(45).canvas.style.opacity = smooth((time - finish) / settle);
    stage.classList.toggle("assembled", time >= finish + settle);
  }

  function movePetal({ canvas }, index, time) {
    const pair = Math.floor(index / 2);
    const side = index % 2 === 0 ? 1 : -1;
    const delay = stagger * pair / Math.floor((petals.length - 1) / 2);
    const age = Math.min(time, burstTime) - spiralStart - delay;

    if (age < 0) {
      canvas.style.opacity = 0;
      return;
    }

    const rise = age / (spiralDuration - stagger);
    const angle = tau * 1.65 * rise;
    const radius = 0.18 + 0.27 * smooth(rise) - 0.17 * smooth((rise - 0.9) / 0.7);
    let depth = side * Math.sin(angle);
    let x = side * Math.cos(angle) * radius * stageWidth;
    let y = (0.46 - 0.68 * Math.min(1, rise) - 0.19 * smooth((rise - 1) / 0.6)) * stageHeight;
    let spin = angle * side;
    let opacity = smooth(age / 0.12);

    if (time >= burstTime) {
      const duration = 2.8 + (index * 1.73) % 3.2;
      const sinceBurst = time - burstTime;
      const elapsed = Math.min(sinceBurst, burstDuration) + Math.max(0, sinceBurst - burstDuration) * fallSpeed;
      const cycle = Math.floor(elapsed / duration);
      const u = elapsed / duration - cycle;
      const phase = index * 1.137 + cycle * 1.7;
      const spread = 1 - (1 - progress(elapsed / burstDuration)) ** 3;
      const position = ((index * 0.618034 + cycle * 0.414214) % 1 - 0.5) * 0.94;
      const drift = Math.sin(tau * u * (1.1 + index % 4 * 0.25) + phase);
      const target = position * viewportWidth + drift * Math.min(55, viewportWidth * 0.045);
      x += (target - x) * spread;
      if (cycle === 0) {
        const launchY = ((index * 0.414214) % 1 * 0.79 - 0.49) * viewportHeight;
        y += (launchY - y) * spread;
        y += (0.55 * viewportHeight - y) * u;
      } else {
        y = (u - 0.5) * 1.1 * viewportHeight;
      }
      spin += side * u * tau * (1.1 + index % 5 * 0.22);
      depth += (Math.cos(tau * u + phase) - depth) * spread;
      opacity = smooth((1 - u) / 0.09);
      if (cycle > 0) opacity *= smooth(u / 0.08);
    }

    const scale = 0.96 + depth * 0.2;
    canvas.style.zIndex = depth < 0 ? -1 : 1;
    canvas.style.opacity = opacity * (0.86 + 0.14 * depth);
    canvas.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) rotate(${spin}rad) scale(${scale})`;
  }

  function animate(now) {
    if (!dialog.open) return;
    const time = (now - started) / 1000;
    if (!stage.classList.contains("assembled")) assemble(time);
    if (time >= burstTime + burstDuration) dialog.classList.add("show-letter");
    petals.forEach((petal, i) => movePetal(petal, i, time));
    frame = requestAnimationFrame(animate);
  }

  function play() {
    cancelAnimationFrame(frame);
    measure();
    dialog.classList.toggle("show-letter", reducedMotion.matches);
    if (reducedMotion.matches) {
      assemble(finish + 1);
      for (const { canvas, x, y, extra } of petals) {
        if (extra) {
          canvas.style.opacity = 0;
          continue;
        }
        canvas.style.opacity = 1;
        canvas.style.zIndex = -1;
        canvas.style.transform = `translate(${(x - 0.5) * stageWidth}px, ${(y - 0.5) * stageHeight}px)`;
      }
      return;
    }
    stage.classList.remove("assembled");
    started = performance.now();
    animate(started);
  }

  seal.addEventListener("click", () => {
    dialog.classList.add("reading");
    paper.focus({ preventScroll: true });
  });

  document.addEventListener("gift-open", () => {
    if (dialog.open) return;
    dialog.classList.remove("reading");
    if (!stage.childElementCount) paintBouquet();
    dialog.showModal();
    play();
  });

  window.addEventListener("resize", () => {
    if (!dialog.open) return;
    if (reducedMotion.matches) play();
    else measure();
  });
  reducedMotion.addEventListener("change", () => {
    if (dialog.open) play();
  });
  dialog.addEventListener("close", () => {
    if (!dialog.open) cancelAnimationFrame(frame);
  });
  dialog.addEventListener("cancel", event => event.preventDefault());
  dialog.querySelector(".bouquet-close").addEventListener("click", () => dialog.close());
})();
