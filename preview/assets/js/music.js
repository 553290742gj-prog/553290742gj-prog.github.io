// One player for this tab. Page changes replace the controls, never the audio.
(() => {
  const sound = document.getElementById("beat");
  sound.src = sound.src; // Resolve before the first change between /, /ai/ and /projects/.
  const tracks = [
    {id:"gj-beat",name:"GJ Beat",style:"Groove",src:sound.src},
    {id:"window-seat",name:"Window Seat",style:"Lo-fi"},
    {id:"afterglow",name:"Afterglow",style:"City pop"}
  ];
  // Each original stereo loop is in 4/4 at 120. The quieter track plays half-time.
  for (const track of tracks) {
    track.src ||= new URL("../records/"+track.id+".mp3",document.currentScript.src).href;
  }
  let record = tracks[0];
  try {
    const id = localStorage.getItem("gj-preview-record");
    record = tracks.find(track => track.id === id) || record;
    if (sound.src !== record.src) sound.src = record.src;
  } catch {}
  let interruptedBy = null, ducked = false, switching = false;
  const duckVolume = .14;
  const listeningLevel = () => ducked ? duckVolume : 1;
  let blocked = false, running = false, loading = false, delay;

  // Some browsers reserve volume control for the hardware buttons. Probe the
  // paused element once, before applying the saved level, rather than sniffing iOS.
  const adjustable = (() => {
    try {
      const original = sound.volume;
      sound.volume = original === .5 ? .25 : .5;
      if (sound.volume === original) return false;
      sound.volume = original;
      return true;
    } catch { return false; }
  })();
  if (adjustable) {
    try {
      const saved = localStorage.getItem("gj-preview-volume");
      if (saved !== null && +saved >= 0 && +saved <= 1) sound.volume = +saved;
    } catch {}
  }
  // The slider and mute button represent the listener's level, not the
  // transient fade. Keep one audio element across navigation and interruptions.
  let volume = sound.volume, lastVolume = volume || .5;
  let gain = 1, fadeTask, audio, bus;
  function applyGain(value) {
    gain = value;
    if (adjustable) sound.volume = volume * gain;
    else if (bus) bus.gain.value = gain;
  }
  function setVolume(level) {
    volume = level;
    if (level) lastVolume = level;
    applyGain(gain);
    try { localStorage.setItem("gj-preview-volume", String(level)); } catch {}
    sync();
  }
  // Hardware-only volume (notably iPhone): set up a gain node lazily in
  // the song-selection gesture. Leave native playback intact if unavailable.
  function prepareFade() {
    if (adjustable || bus) return true;
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return false;
    try {
      audio = new Audio();
      const gainNode = audio.createGain();
      gainNode.connect(audio.destination);
      audio.createMediaElementSource(sound).connect(gainNode);
      bus = gainNode;
      audio.resume().catch(()=>{});
      return true;
    } catch {
      audio?.close().catch(()=>{});
      audio = null;
      return false;
    }
  }
  function fadeTo(to,duration,done) {
    clearTimeout(fadeTask);
    const from = gain;
    const start = performance.now();
    function tick() {
      const t = Math.min(1,(performance.now()-start)/duration);
      applyGain(t === 1 ? to : from + (to-from) * (1-Math.cos(Math.PI*t))/2);
      if (t < 1) fadeTask = setTimeout(tick,16);
      else done?.();
    }
    tick();
  }
  function resetFade() {
    clearTimeout(fadeTask);
    if (gain !== 1) applyGain(1);
  }

  function sync() {
    const ja = document.documentElement.lang === "ja";
    const failed = sound.error || blocked;
    const pending = !failed && !sound.paused && !running;
    if (!pending) {
      clearTimeout(delay);
      delay = null;
      loading = false;
    } else if (!delay) {
      delay = setTimeout(() => { loading = true; sync(); },300);
    }
    const silent = volume === 0;
    const playing = !failed && running && !sound.paused && !silent;
    const action = ja ? (failed ? "再試行" : pending ? "読み込み中止" : playing ? "一時停止" : "再生")
      : (failed ? "重试播放" : pending ? "取消加载" : playing ? "暂停" : "播放");
    document.body.classList.toggle("playing", playing);
    const status = document.querySelector(".beat-status");
    const stateText = failed ? (ja ? "再試行" : "重试") : loading ? (ja ? "読込中" : "加载中") :
      silent ? (ja ? "消音" : "静音") : playing ? "Sound on" : "Sound off";
    if (status) status.querySelector(".beat-title").textContent = failed ? (ja ? "再生できません" : "音乐加载失败") :
      playing ? record.name + " · 120 BPM" : stateText;
    for (const option of document.querySelectorAll(".record-rack button")) {
      const selected = option.dataset.record === record.id;
      const name = option.querySelector("strong").textContent;
      option.setAttribute("aria-pressed",String(selected && playing));
      option.classList.toggle("record-selected",selected);
      const verb = selected ? action : ja ? "再生" : "播放";
      option.setAttribute("aria-label",ja ? name+" を"+verb : verb+" "+name);
    }
    for (const button of document.querySelectorAll("[data-audio]")) {
      button.hidden = false;
      const nav = button.classList.contains("nav-sound");
      const label = ja ? (loading ? "読み込みを中止" : (nav ? "BGMを" : "オリジナルビートを") + action)
        : (loading ? "加载中，点此取消" : action + (nav ? "背景音乐" : "本站原创节拍"));
      button.setAttribute("aria-pressed", String(playing));
      button.setAttribute("aria-busy", String(loading));
      button.setAttribute("aria-label", label);
      if (nav) button.title = failed ? (ja ? "再生できませんでした。押して再試行" : "未能播放，点此重试") : label;
      const text = button.querySelector(".listen-label");
      if (text) {
        text.textContent = ja ? record.name+" を"+action : action+" "+record.name;
        button.setAttribute("aria-label",text.textContent);
      }
    }
  }
  let nearEnd = false;
  sound.addEventListener("timeupdate",() => {
    // The final timeupdate can already report zero before WebKit sends pause.
    if (!sound.paused && sound.currentTime > .1) nearEnd = sound.duration - sound.currentTime < 1;
  });
  function pauseMusic() {
    nearEnd = false;
    switching = false;
    sound.pause();
  }
  async function play() {
    blocked = false;
    try {
      if (!adjustable && !bus) prepareFade();
      if (audio && audio.state !== "running") audio.resume().catch(()=>{});
      if (sound.src !== record.src) {
        running = false;
        sound.src = record.src;
      } else if (sound.error) sound.load();
      await sound.play();
    } catch (error) {
      if (error.name === "AbortError") return;
      resetFade();
      blocked = true;
      sync();
    }
  }
  document.addEventListener("click", e => {
    const button = e.target.closest("[data-audio],.record-rack [data-record]");
    if (!button) return;
    const next = tracks.find(track => track.id === button.dataset.record);
    const changing = next && next !== record;
    if (changing) {
      record = next;
      try { localStorage.setItem("gj-preview-record",record.id); } catch {}
    }
    if (adjustable && !volume) setVolume(lastVolume);
    else if (!changing && !sound.paused && !sound.error) {
      pauseMusic();
      return;
    }
    interruptedBy = null;
    switching = false;
    // The listener may start or switch the soundtrack while a movie is open.
    // Preserve the movie's playhead and leave its volume alone.
    if (!adjustable && !bus) prepareFade();
    ducked = !!audibleVideo() && (adjustable || !!bus);
    if (sound.paused) applyGain(listeningLevel());
    if (changing && running && !sound.paused && prepareFade()) {
      sync();
      // A second selection supersedes the first. Re-selecting the audible
      // song before the swap simply restores its level without restarting it.
      if (sound.src === record.src) return fadeTo(listeningLevel(),230);
      switching = true;
      fadeTo(0,210,() => {
        switching = false;
        if (!sound.paused && !interruptedBy) play();
      });
    } else {
      clearTimeout(fadeTask);
      play();
    }
  });
  // play signals intent. Wait for playing to spin both records, including
  // after a buffering pause, and keep a pending request cancellable.
  for (const event of ["play","playing","waiting","pause","error","emptied"]) {
    sound.addEventListener(event,() => {
      // Some WebKit builds pause as the native loop seeks back to zero.
      // Only recover that seek, never a listener's pause or a video interruption.
      const wrapped = event === "pause" && nearEnd && sound.loop && sound.paused && sound.currentTime < .05;
      if (event === "pause" || event === "emptied" || event === "error") nearEnd = false;
      if (wrapped && !document.hidden && !interruptedBy && !sound.error && sound.src === record.src) {
        play();
        return;
      }
      if (event === "playing" && gain !== listeningLevel() && sound.src === record.src) fadeTo(listeningLevel(),340);
      if (sound.paused || event === "error") resetFade();
      running = event === "playing";
      sync();
    });
  }
  sound.addEventListener("volumechange",() => {
    if (!adjustable || Math.abs(sound.volume - gain*volume) < .000001) return;
    volume = sound.volume;
    if (volume) lastVolume = volume;
    sync();
  });
  addEventListener("pageshow",sync);
  addEventListener("pagehide",() => {
    interruptedBy = null;
    ducked = false;
    pauseMusic();
  });

  // Muted hovers and silent demos must never dip the soundtrack. A change in
  // program gain never changes, or persists over, the listener's chosen level.
  function audibleVideo(){
    return [...document.querySelectorAll("video")].find(video=>
      !video.paused && !video.ended && !video.muted && video.volume>0 && !video.error &&
      !video.closest("[hidden],dialog:not([open])") && !video.closest(".thumb"));
  }
  function balance(video) {
    if (video && !adjustable && !bus) {
      // Hardware-only devices without Web Audio still give speech priority.
      if (!sound.paused || interruptedBy) {
        interruptedBy = video;
        pauseMusic();
      }
      return;
    }
    const resume = interruptedBy;
    interruptedBy = null;
    if (ducked !== !!video) {
      ducked = !!video;
      if (!switching && !sound.paused) fadeTo(listeningLevel(),ducked?170:420);
    }
    if (resume && !document.hidden && sound.paused) play();
  }
  function videoChanged(event) {
    if (event.target instanceof HTMLVideoElement) balance(audibleVideo());
  }
  for (const name of ["play","playing","pause","ended","volumechange","error","emptied","abort"]) {
    document.addEventListener(name,videoChanged,true);
  }
  document.addEventListener("close",()=>balance(audibleVideo()),true);
  document.addEventListener("visibilitychange",()=>{if(!document.hidden)balance(audibleVideo())});

  function mountVolume(signal) {
    const ja = document.documentElement.lang === "ja";
    const button = document.querySelector(".nav-sound");
    if (!button) return;
    const control = document.createElement("div");
    control.className = "sound-control";
    const panel = document.createElement("div");
    panel.id = "volume-panel";
    panel.hidden = true;
    panel.innerHTML = adjustable
      ? `<div>${ja ? "音量" : "音乐音量"}<span aria-hidden="true"></span></div><input type="range" min="0" max="100" aria-label="${ja ? "BGMの音量" : "背景音乐音量"}">`
      : (ja ? "端末の音量ボタンで調整してください" : "请用设备音量键调节");
    button.before(control);
    control.append(button,panel);
    button.setAttribute("aria-controls","beat volume-panel");
    button.setAttribute("aria-expanded","false");
    button.setAttribute("aria-description",adjustable ? (ja ? "長押しか矢印キーで音量を調整" : "长按或按下方向键调节音量") : panel.textContent);
    const slider = panel.querySelector("input");
    if (slider) {
      const value = panel.querySelector("span");
      const update = () => {
        const level = Math.round(100 * volume);
        if (slider.valueAsNumber === level && value.textContent) return;
        slider.value = level;
        slider.setAttribute("aria-valuetext",level + "%");
        slider.style.setProperty("--level",level + "%");
        value.textContent = level + "%";
      };
      update();
      slider.oninput = () => setVolume(slider.valueAsNumber / 100);
      sound.addEventListener("volumechange",update,{signal});
    }

    let hold, hide, hoverIntent, start, held = false;
    // A closing menu may uncover the sound icon below the pointer. Never
    // interpret that as a request for the slider on a touch-only screen.
    const hoverCapable = matchMedia("(any-hover:hover) and (any-pointer:fine)");
    function show() {
      clearTimeout(hoverIntent);
      clearTimeout(hide);
      panel.hidden = false;
      button.setAttribute("aria-expanded","true");
    }
    function release() {
      clearTimeout(hold);
      start = null;
    }
    function close() {
      release();
      clearTimeout(hoverIntent);
      clearTimeout(hide);
      panel.hidden = true;
      button.setAttribute("aria-expanded","false");
    }
    control.onpointerenter = e => {
      if (e.pointerType !== "mouse" || !hoverCapable.matches) return;
      clearTimeout(hide);
      if (panel.hidden) hoverIntent = setTimeout(show,145);
    };
    control.onpointerleave = e => {
      clearTimeout(hoverIntent);
      if (e.pointerType === "mouse" && !control.querySelector(":focus-visible")) hide = setTimeout(close,200);
    };
    control.addEventListener("focusin",e => { if (e.target.matches(":focus-visible")) show(); });
    control.addEventListener("focusout",e => { if (!control.contains(e.relatedTarget)) close(); });
    button.onkeydown = e => {
      if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
      e.preventDefault();
      show();
      slider?.focus({preventScroll:true});
    };
    document.addEventListener("keydown",e => {
      if (e.key !== "Escape" || panel.hidden) return;
      if (panel.contains(document.activeElement)) button.focus({preventScroll:true});
      close();
    },{signal});

    // A hold opens the level without toggling the song. The same finger can
    // slide down onto the rail, or lift and use the native range normally.
    button.onpointerdown = e => {
      if (!e.isPrimary || e.button) return;
      held = false;
      if (e.pointerType === "mouse") return;
      start = e;
      hold = setTimeout(() => { held = true; show(); },440);
    };
    button.onpointermove = e => {
      if (start?.pointerId !== e.pointerId) return;
      if (!held) {
        if (Math.hypot(e.clientX-start.clientX,e.clientY-start.clientY) > 10) release();
      } else if (slider) {
        const rail = slider.getBoundingClientRect();
        if (e.clientY < rail.top) return;
        const fraction = (e.clientX - rail.left - 8) / (rail.width - 16);
        setVolume(Math.max(0, Math.min(100, Math.round(fraction*100))) / 100);
      }
    };
    button.onpointerup = button.onpointercancel = release;
    button.oncontextmenu = e => { if (start || held) e.preventDefault(); };
    button.onclick = e => {
      if (held && e.detail) {
        held = false;
        e.preventDefault();
        e.stopPropagation();
      } else if (e.pointerType === "touch") close();
    };
    document.addEventListener("pointerdown",e => {
      if (!control.contains(e.target)) close();
    },{signal,passive:true});
    addEventListener("blur",close,{signal});
    signal.addEventListener("abort",close);
  }

  // The desk bell has its own short-lived output, independent of song changes.
  function mountBell(signal) {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio || !document.querySelector(".hero")) return;
    let context, output, nextStrike = 0;
    const audible = () => running && !document.hidden && !interruptedBy && !sound.paused &&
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
    const music = document.getElementById("track-music");
    if (music) {
      const ja = document.documentElement.lang === "ja";
      const rack = document.createElement("div");
      rack.className = "record-rack";
      rack.setAttribute("role","group");
      rack.setAttribute("aria-label",ja ? "オリジナルBGMを選ぶ" : "选择原创背景音乐");
      rack.innerHTML = `<div class="rack-label">${ja?"オリジナル BGM":"原创背景音乐"} <small>120 BPM</small></div>`+
        tracks.map(track => `<button type="button" data-record="${track.id}">
          <i aria-hidden="true"></i><strong>${track.name}</strong><small>${track.style}</small>
        </button>`).join("");
      music.append(rack);
    }
    mountVolume(signal);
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
    signal.addEventListener("abort",()=>balance(null),{once:true});
  });
})();
