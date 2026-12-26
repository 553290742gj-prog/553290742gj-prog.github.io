// Prototype notes live in the document so the evidence remains readable without JS.
window.portfolio.mount(signal => {
  const note = document.getElementById("making");
  if (!note) return;
  const ja = document.documentElement.lang === "ja";
  const sample = note.querySelector(".pressure-sample");
  const raw = sample?.querySelector("input");
  function refreshReading() {
    const value = 1023 - raw.valueAsNumber;
    const enabled = value >= 300;
    const state = enabled ? (ja ? "移動できる" : "允许移动") : (ja ? "設定値未満" : "未达到门槛");
    sample.classList.toggle("ready",enabled);
    sample.querySelectorAll("[data-force]").forEach(button => {
      button.setAttribute("aria-pressed",String(Number(button.dataset.force)===value));
    });
    raw.style.setProperty("--pressure", (100 * raw.valueAsNumber / 1023) + "%");
    sample.querySelector("output").textContent = "1023 − " + raw.value + " = " + value;
    sample.querySelector("strong").textContent = state;
    raw.setAttribute("aria-valuetext",ja ? "読み取り値 " + raw.value + "、変換後 " + value + "、" + state :
      "原始读数 " + raw.value + "，换算后 " + value + "，" + state);
  }
  const foldable = note.matches("details");
  const saved = history.state?.makingNote;
  let adjusted = !!saved?.adjusted;
  if (foldable && (location.hash === "#making" || saved?.open || history.state?.portfolioLayer?.trigger === "making-source")) note.open = true;
  function remember() {
    if(signal.aborted) return;
    try {
      const makingNote = {open:note.open, value:raw?.value, adjusted};
      history.replaceState({...history.state,makingNote},"");
    } catch {}
  }
  if(raw){
    if (saved?.value != null) raw.value=saved.value;
    raw.addEventListener("input",()=>{adjusted=true;refreshReading();remember()},{signal});
    sample.querySelectorAll("[data-force]").forEach(button => {
      button.addEventListener("click", () => {
        adjusted=true;
        raw.value = 1023 - Number(button.dataset.force);
        refreshReading(); remember();
      }, {signal});
    });
    if (!ja) sample.querySelector(".reading").setAttribute("role","status");
    sample.hidden=false;
    refreshReading();
  }
  if (!foldable) return;
  note.addEventListener("toggle", remember, {signal});
  window.addEventListener("hashchange", () => {
    if(location.hash === "#making") note.open=true;
  },{signal});
});
