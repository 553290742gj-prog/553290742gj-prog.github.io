// One player for this tab. Page changes replace the controls, never the audio.
(() => {
  const sound = document.getElementById("beat");
  sound.src = sound.src; // Resolve before the first change between /, /ai/ and /projects/.
  let interruptedBy = null;

  function sync() {
    const playing = !sound.paused;
    const action = playing ? "暂停" : "播放";
    document.body.classList.toggle("playing", playing);
    for (const button of document.querySelectorAll("[data-audio]")) {
      button.hidden = false;
      const nav = button.classList.contains("nav-sound");
      const label = action + (nav ? "背景音乐" : "本站原创节拍");
      button.setAttribute("aria-pressed", String(playing));
      button.setAttribute("aria-label", label);
      if (nav) button.title = label;
      const state = button.querySelector(".sound-state");
      if (state) state.textContent = playing ? "Sound on" : "Sound off";
      const text = button.querySelector(".listen-label");
      if (text) text.textContent = label;
    }
  }
  async function play() {
    try { await sound.play(); }
    catch (error) {
      if (error.name === "AbortError") return;
      sync();
      const nav = document.querySelector(".nav-sound");
      nav.title = "未能播放，点此重试";
      const text = document.querySelector(".listen-label");
      if (text) text.textContent = nav.title;
    }
  }
  document.addEventListener("click", e => {
    if (!e.target.closest("[data-audio]")) return;
    if (!sound.paused) return sound.pause();
    interruptedBy = null;
    for (const video of document.querySelectorAll("video")) {
      if (!video.muted && video.volume) video.pause();
    }
    play();
  });
  sound.addEventListener("play",sync);
  sound.addEventListener("pause",sync);
  addEventListener("pageshow",sync);
  addEventListener("pagehide",() => {
    interruptedBy = null;
    sound.pause();
  });

  // Only a video that interrupted the song may restart it. A manual pause sticks.
  function restoreMusic() {
    if (!interruptedBy) return;
    interruptedBy = null;
    play();
  }
  function videoChanged(event) {
    const video = event.target;
    if (!(video instanceof HTMLVideoElement)) return;
    if (video.paused || video.ended || video.muted || !video.volume || video.error) {
      if (interruptedBy === video) restoreMusic();
    } else if (!sound.paused || interruptedBy) {
      interruptedBy = video;
      sound.pause();
    }
  }
  for (const name of ["play","pause","ended","volumechange","error"]) {
    document.addEventListener(name,videoChanged,true);
  }
  window.portfolio.music = {play};
  window.portfolio.mount(signal => {
    sync();
    signal.addEventListener("abort",restoreMusic);
  });
})();
