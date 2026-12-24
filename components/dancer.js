"use strict";

function createDancers(gift) {
  const dancer = createDancer("assets/khabanh", { x: 240, y: 40, w: 472, h: 536 }, 164);
  const dog = createDancer("assets/concho", { x: 64, y: 192, w: 448, h: 672 }, 125, 496);

  function resize({ w, h, focal, dpr }, surfaceY) {
    const space = w / 2 - focal * 0.34;
    const box = gift.getBoundingClientRect();
    if (space >= 0.14 * h) {
      const x = Math.min(w * 0.90, w / 2 + focal * 0.345 + space / 2);
      dancer.resize(x, surfaceY(x) + h * 0.15, Math.min(0.27 * h, space * 0.95), dpr);
      const dogX = Math.max(box.left / 2, box.left - h * 0.18);
      dog.resize(dogX, surfaceY(dogX) + h * 0.15, Math.min(0.18 * h, box.left), dpr);
    } else if (w < 0.64 * h) {
      const height = Math.min(0.44 * w, h * 0.97 - surfaceY(w / 2) - focal * 0.13);
      dancer.resize(w / 2, h * 0.97, height, dpr);
      const gap = w / 2 - height * 0.40 - box.right;
      if (gap > w * 0.15) {
        dog.resize(box.right + gap / 2, h * 0.975, Math.min(w * 0.22, gap * 1.08), dpr);
      } else {
        dog.resize(box.left + box.width / 2, box.top - h * 0.015, w * 0.24, dpr);
      }
    } else {
      const x = (w / 2 - focal * 0.17) / 2;
      dancer.resize(x, surfaceY(x) + h * 0.055, Math.min(0.245 * h, x * 2), dpr);
      dog.resize((box.right + w / 2) / 2, h * 0.974, h * 0.125, dpr);
    }
  }

  function setPlaying(active) {
    dancer.setPlaying(active);
    dog.setPlaying(active);
  }

  function draw(ctx) {
    dancer.draw(ctx);
    dog.draw(ctx);
  }

  return { resize, setPlaying, draw };
}

function createDancer(src, crop, greenLimit, frameHeight = crop.h) {
  const video = document.createElement("video");
  video.muted = true;
  video.loop = true;
  video.playsInline = true;
  let keyed = !!video.canPlayType('video/webm; codecs="vp9"');
  video.src = src + (keyed ? ".webm" : ".mp4");

  const frame = document.createElement("canvas");
  const pen = frame.getContext("2d", { willReadFrequently: true });
  const aspect = crop.w / frameHeight;
  const alignFeet = frameHeight !== crop.h;
  let x, bottom, width, height;
  let playing = false;
  let lastFrame = -1;

  function useOriginal() {
    if (!keyed || location.protocol === "file:") return;
    keyed = false;
    video.src = src + ".mp4";
    if (playing) start();
  }

  video.addEventListener("error", useOriginal);
  video.addEventListener("loadeddata", () => {
    if (!keyed || location.protocol === "file:") return;
    pen.drawImage(video, 0, 0, 1, 1, 0, 0, 1, 1);
    if (pen.getImageData(0, 0, 1, 1).data[3] > 128) useOriginal();
  }, { once: true });

  function resize(center, base, size, dpr) {
    x = center;
    bottom = base;
    height = size;
    width = height * aspect;
    frame.height = Math.max(1, Math.min(360, Math.ceil(height * dpr * 1.2 * crop.h / frameHeight)));
    frame.width = Math.max(1, Math.round(frame.height * crop.w / crop.h));
    lastFrame = -1;
  }

  function start() {
    video.play().catch(error => {
      if (error.name === "NotAllowedError") {
        document.addEventListener("click", () => {
          if (playing) start();
        }, { once: true });
      }
    });
  }

  function setPlaying(active) {
    if (active === playing) return;
    playing = active;
    if (active) start();
    else video.pause();
  }

  function updateFrame() {
    pen.drawImage(video, crop.x, crop.y, crop.w, crop.h, 0, 0, frame.width, frame.height);
    const image = pen.getImageData(0, 0, frame.width, frame.height);
    const data = image.data;
    let foot = 0;
    for (let i = 0; i < data.length; i += 4) {
      const other = Math.max(data[i], data[i + 2]);
      const green = data[i + 1] - other;
      if (green >= greenLimit) {
        data[i + 3] = 0;
      } else if (green > 8) {
        data[i + 1] = other + 8;
        if (green > 28) data[i + 3] = (greenLimit - green) * (255 / (greenLimit - 28));
      }
      if (alignFeet && data[i + 3] >= 128) foot = i;
    }
    if (alignFeet) {
      const shift = frame.height - 1 - Math.floor(foot / (4 * frame.width));
      pen.clearRect(0, 0, frame.width, frame.height);
      pen.putImageData(image, 0, shift);
    } else {
      pen.putImageData(image, 0, 0);
    }
  }

  function draw(ctx) {
    if (video.readyState < 2 || (!keyed && location.protocol === "file:")) return;
    const current = Math.floor(video.currentTime * 30);
    if (!keyed && lastFrame !== current) {
      updateFrame();
      lastFrame = current;
    }
    ctx.save();
    ctx.translate(x, bottom);
    ctx.scale(width, height);
    ctx.save();
    ctx.scale(0.4, 0.055);
    const shade = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    shade.addColorStop(0, "rgba(18, 38, 72, 0.44)");
    shade.addColorStop(1, "rgba(18, 38, 72, 0)");
    ctx.fillStyle = shade;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
    const ratio = keyed ? 1 : crop.h / frameHeight;
    ctx.drawImage(keyed ? video : frame, -0.5, (keyed && alignFeet ? 0.024 : 0) - ratio, 1, ratio);
    ctx.restore();
  }

  return { resize, setPlaying, draw };
}
