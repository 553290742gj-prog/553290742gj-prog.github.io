// One player for this tab. Page changes replace the controls, never the audio.
(() => {
  const sound = document.getElementById("beat");
  sound.src = sound.src; // Resolve before the first change between /, /ai/ and /projects/.
  let interruptedBy = null;
  let blocked = false;

  function sync() {
    const failed = sound.error || blocked;
    const playing = !failed && !sound.paused;
    const action = failed ? "重试播放" : playing ? "暂停" : "播放";
    document.body.classList.toggle("playing", playing);
    const status = document.querySelector(".beat-status");
    if (status) status.querySelector(".beat-title").textContent = failed ? "音乐加载失败" : playing ? "GJ Beat · 120 BPM" : "Sound off";
    for (const button of document.querySelectorAll("[data-audio]")) {
      button.hidden = false;
      const nav = button.classList.contains("nav-sound");
      const label = action + (nav ? "背景音乐" : "本站原创节拍");
      button.setAttribute("aria-pressed", String(playing));
      button.setAttribute("aria-label", label);
      if (nav) button.title = failed ? "未能播放，点此重试" : label;
      const state = button.querySelector(".sound-state");
      if (state) state.textContent = failed ? "重试" : playing ? "Sound on" : "Sound off";
      const text = button.querySelector(".listen-label");
      if (text) text.textContent = label;
    }
  }
  async function play() {
    blocked = false;
    try {
      // A failed media request stays failed until load() resets the element.
      if (sound.error) sound.load();
      await sound.play();
    } catch (error) {
      if (error.name === "AbortError") return;
      blocked = true;
      sync();
    }
  }
  document.addEventListener("click", e => {
    if (!e.target.closest("[data-audio]")) return;
    if (!sound.paused && !sound.error) return sound.pause();
    interruptedBy = null;
    for (const video of document.querySelectorAll("video")) {
      if (!video.muted && video.volume) video.pause();
    }
    play();
  });
  sound.addEventListener("play",sync);
  sound.addEventListener("pause",sync);
  sound.addEventListener("error",sync);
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

  // The desk bell has its own output. Never route the persistent song through Web Audio.
  function mountBell(signal) {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio || !document.querySelector(".hero")) return;
    let context, output, nextStrike = 0;
    const audible = () => !document.hidden && !interruptedBy && !sound.paused &&
      !sound.muted && sound.volume > 0 && sound.readyState >= sound.HAVE_CURRENT_DATA;
    function stop() {
      if (!context) return;
      const audio = context;
      if (output) output.gain.setTargetAtTime(0,audio.currentTime,.005);
      context = output = null;
      setTimeout(() => audio.close().catch(() => {}),35);
    }
    async function ring() {
      if (!audible() || performance.now() < nextStrike || output) return;
      nextStrike = performance.now() + 1000;
      try {
        const audio = context ||= new Audio();
        const bus = output = audio.createGain();
        if (audio.state !== "running") await audio.resume();
        if (output !== bus) return;
        if (!audible()) return stop();
        bus.gain.value = sound.volume;
        bus.connect(audio.destination);
        const start = audio.currentTime + .005;
        // E6 to B5, half a beat apart at 120 BPM. The bright inharmonic overtones die away first.
        for (const [pitch,offset] of [[1318.51,0],[987.77,.25]]) {
          const t = start + offset;
          for (const [ratio,level,tail] of [[1,.058,.68],[2.42,.012,.24],[3.86,.004,.10]]) {
            const osc = audio.createOscillator();
            const env = audio.createGain();
            osc.frequency.value = pitch * ratio;
            env.gain.setValueAtTime(0,t);
            env.gain.linearRampToValueAtTime(level,t+.004);
            env.gain.exponentialRampToValueAtTime(.00001,t+tail);
            osc.connect(env).connect(bus);
            if (offset && ratio === 1) osc.onended = () => {
              bus.disconnect();
              if (output !== bus) return;
              output = null;
              audio.suspend().catch(() => {});
            };
            osc.start(t);
            osc.stop(t+tail);
          }
        }
      } catch { stop(); }
    }
    document.addEventListener("portfolio:chime",ring,{signal});
    sound.addEventListener("pause",stop,{signal});
    sound.addEventListener("volumechange",() => {
      if (!audible()) stop();
      else output?.gain.setTargetAtTime(sound.volume,context.currentTime,.005);
    },{signal});
    document.addEventListener("visibilitychange",() => { if (document.hidden) stop(); },{signal});
    addEventListener("pagehide",stop,{signal});
    signal.addEventListener("abort",stop);
  }
  window.portfolio.music = {play};
  window.portfolio.mount(signal => {
    mountBell(signal);
    const status = document.querySelector(".beat-status");
    if (status) {
      const track = status.querySelector(".beat-track");
      for (const [i,height] of [5,10,16,8,14,20,12,7,16,10,6].entries()) {
        const bar = document.createElement("i");
        bar.style.setProperty("--level",height+"px");
        bar.style.setProperty("--phase",(-i*95)+"ms");
        track.append(bar);
      }
      status.hidden = false;
      if ("IntersectionObserver" in window) {
        const observer = new IntersectionObserver(([entry]) => status.classList.toggle("in-view",entry.isIntersecting));
        observer.observe(status);
        signal.addEventListener("abort",() => observer.disconnect());
      } else status.classList.add("in-view");
    }
    sync();
    signal.addEventListener("abort",restoreMusic);
  });
})();
