// A self-contained replay of one correction. No timer, microphone or network.
window.portfolio.mount(signal => {
  const form = document.querySelector(".order-note");
  if (!form) return;
  const panels = form.querySelectorAll("[data-step]");
  const temp = form.elements.namedItem("temp");
  const text = form.querySelector("#order-text");
  const help = form.querySelector("#order-help");
  const hint = form.querySelector("[data-hint]");
  const prompt = hint.textContent, instruction = help.textContent;
  let step = "edit";
  // Store just the selection and panel on this history entry. Never persist
  // the visitor's typed text or carry it into another visit to the project.
  function remember() {
    const cafeOrder = {step, temp:temp.value};
    try { history.replaceState({...history.state, cafeOrder}, ""); } catch {}
  }
  const refresh = () => {
    hint.textContent = temp.value === "冰" ? "已经改成冰饮了，确认一下吧。" : prompt;
  };
  function show(next, restoring = false) {
    if (next === "reset") {
      form.reset();
      refresh();
      next = "edit";
    }
    step = next;
    help.textContent = instruction;
    text.removeAttribute("aria-invalid");
    for (const panel of panels) panel.hidden = panel.dataset.step !== step;
    if (restoring) return;
    remember();
    const target = step === "write" ? text : form.querySelector("section:not([hidden]) h2");
    target.focus({preventScroll:true});
    if (step === "write") text.select();
  }
  form.addEventListener("click", event => {
    const action = event.target.closest("[data-go]");
    if (action) show(action.dataset.go);
  }, {signal});
  form.addEventListener("change", event => {
    if (event.target.name === "temp") {
      refresh();
      remember();
    }
  }, {signal});
  form.addEventListener("submit", event => {
    event.preventDefault();
    if (step === "write") {
      // This is a two-choice text alternative, not natural-language ordering.
      const value = text.value.replace(/[\s。，！,.!]/g, "");
      const match = /^(?:请给我|我想要|我要|改成|换成|来)?(?:一杯)?([冰冷凉热])(?:的)?(?:红茶|茶|饮|飲)?$/.exec(value);
      if (!match) {
        help.textContent = "这里可以填「冰」或「热」，例如「冰红茶」。";
        text.setAttribute("aria-invalid","true");
        text.focus();
        return;
      }
      temp.value = match[1] === "热" ? "热" : "冰";
      text.value = "";
      refresh();
      show("edit");
    } else if (step === "edit") {
      if (temp.value === "冰") show("done");
      else {
        hint.textContent = "便签上还是热饮。想喝冰的，选「冰饮」就好。";
        form.querySelector('[value="冰"]').focus({preventScroll:true});
      }
    }
  }, {signal});
  form.reset();
  const saved = history.state?.cafeOrder;
  if (saved && [...panels].some(panel => panel.dataset.step === saved.step)) {
    temp.value = saved.temp === "冰" ? "冰" : "热";
    refresh();
    show(saved.step, true);
  }
  form.hidden = false;
  form.parentNode.querySelector(".order-fallback").hidden = true;
});
