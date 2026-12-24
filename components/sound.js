(() => {
  "use strict";

  const sound = document.getElementById("sound");
  const toggle = document.querySelector(".sound-toggle");
  const dialogToggle = toggle.cloneNode(true);
  document.getElementById("bouquet").append(dialogToggle);
  const buttons = [toggle, dialogToggle];
  let context;
  let playing = false;

  function syncButtons(active) {
    playing = active;
    const label = active ? "Tắt nhạc" : "Bật nhạc";
    for (const button of buttons) {
      button.classList.toggle("playing", active);
      button.setAttribute("aria-label", label);
      button.title = label;
    }
  }

  async function startLoop() {
    try {
      context = new AudioContext();
      await context.resume();
      const response = await fetch(sound.src);
      if (!response.ok) throw new Error("Audio unavailable");
      const buffer = await context.decodeAudioData(await response.arrayBuffer());
      const source = context.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      source.connect(context.destination);
      source.start();
    } catch {
      context?.close();
      context = null;
      if (playing) sound.play().catch(() => syncButtons(false));
    }
  }

  function toggleMusic() {
    syncButtons(!playing);
    if (context) {
      if (playing) context.resume();
      else context.suspend();
    } else if (!playing) {
      sound.pause();
    } else if (window.AudioContext && location.protocol !== "file:") {
      startLoop();
    } else {
      sound.play().catch(() => syncButtons(false));
    }
  }

  for (const button of buttons) button.addEventListener("click", toggleMusic);
  document.addEventListener("click", event => {
    if (!event.target.closest(".sound-toggle")) toggleMusic();
  }, { once: true, capture: true });
})();
