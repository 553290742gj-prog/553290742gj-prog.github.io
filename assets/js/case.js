// A self-contained replay of one correction. No timer, microphone or network.
window.portfolio.mount(signal => {
  const form = document.querySelector(".order-note");
  if (!form) return;
  const ja = document.documentElement.lang === "ja";
  const panels = form.querySelectorAll("[data-step]");
  const temp = form.elements.namedItem("temp");
  const text = form.querySelector("#order-text");
  const help = form.querySelector("#order-help");
  const hint = form.querySelector("[data-hint]");
  const prompt = hint.textContent, instruction = help.textContent;
  let step = "edit";
  // Accept familiar requests and polite endings without guessing when the
  // phrase contains a negation, two temperatures or a different drink.
  function temperature(raw) {
    if (ja) {
      const jp = raw.normalize("NFKC").replace(/[\s。，！,.!、？?~～]/g, "");
      const choice = /^(?:すみません|ごめんなさい)?(?:紅茶[はを])?(アイス|あいす|冷たい|つめたい|ホット|ほっと|温かい|暖かい|あたたかい|熱い)(?:紅茶|ティー|ティ|の|方|ほう)?(?:を|で|に)?(?:変えて|変更して|して)?(?:ください|下さい|お願いします|おねがいします|ほしいです|欲しいです|です|もらえますか|いただけますか)?$/.exec(jp);
      if (choice) return /^(?:アイス|あいす|冷たい|つめたい)$/.test(choice[1]) ? "冰" : "热";
    }
    const value = raw.normalize("NFKC").replace(/[\s。，！,.!、？?~～]/g, "")
      .replace(/換/g,"换").replace(/熱/g,"热").replace(/紅/g,"红").replace(/飲/g,"饮")
      .replace(/^(?:您好|你好)?(?:麻烦你?|麻煩你?|请|請|拜托)?(?:帮我|給我|给我)?/, "")
      .replace(/(?:谢谢你?|謝謝你?|多谢)$/, "")
      .replace(/(?:好吗|可以吗|行吗|就好|就行|吧|哦|啦|呀)$/, "");
    const match = ja ? /^(?:我)?(?:想要|想喝|想|要喝|要|喝|来)?(?:换成|换|改成|改为|改)?(?:一?杯)?(?:红茶要)?([冰冷凉热])(?:的)?(?:红茶|茶|饮)?$/.exec(value)
        : /^(?:我)?(?:想要|想喝|想|要喝|要|喝|来)?(?:把)?(?:咖啡(?:要|请)?)?(?:换成|换|改成|改为|改)?(?:一?杯)?([冰冷凉热])(?:的)?(?:咖啡|饮)?$/.exec(value);
    return match ? (match[1] === "热" ? "热" : "冰") : null;
  }
  // Store the selection and panel only. The written order stays private.
  const progress = window.portfolio.progress();
  function remember() {
    progress.save({step, temp:temp.value});
  }
  const refresh = (changed = false) => {
    hint.textContent = temp.value === "冰" ? (ja ? "アイスに変更しました。注文を確認しましょう。" : "已改成冰咖啡，再确认一下吧。") :
      changed ? (ja ? "今はホットです。「アイス」を選ぶと変更できます。" : "便签上是热咖啡，选「冰饮」就能改成冰咖啡。") : prompt;
    form.classList.toggle("iced",temp.value === "冰");
  };
  function show(next, restoring = false) {
    if (next === "reset") {
      form.reset();
      refresh();
      next = "edit";
    }
    step = next;
    form.classList.toggle("stamped",step === "done" && !restoring);
    help.textContent = instruction;
    text.removeAttribute("aria-invalid");
    for (const panel of panels) panel.hidden = panel.dataset.step !== step;
    if (next === "done") progress.earned("cafe");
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
      refresh(true);
      remember();
    }
  }, {signal});
  form.addEventListener("submit", event => {
    event.preventDefault();
    if (step === "write") {
      const choice = temperature(text.value);
      if (!choice) {
        help.textContent = ja ? "「アイス」か「ホット」を入力してください。" : "这杯咖啡要冰的还是热的？可以只写「冰」或「热」。";
        text.setAttribute("aria-invalid","true");
        text.focus();
        text.select();
        if (help.getBoundingClientRect().top < document.querySelector(".nav").offsetHeight) {
          help.scrollIntoView({block:"center",behavior:"instant"});
        }
        return;
      }
      temp.value = choice;
      text.value = "";
      refresh(true);
      show("edit");
    } else if (step === "edit") {
      if (temp.value === "冰") show("done");
      else {
        hint.textContent = ja ? "まだホットです。「アイス」を選んでください。" : "便签上还是热饮。想喝冰的，选「冰饮」就好。";
        form.querySelector('[value="冰"]').focus({preventScroll:true});
      }
    }
  }, {signal});
  form.reset();
  const saved = progress.saved ?? history.state?.cafeOrder;
  if (saved && [...panels].some(panel => panel.dataset.step === saved.step)) {
    temp.value = saved.temp === "冰" ? "冰" : "热";
    refresh();
    show(saved.step, true);
  }
  form.hidden = false;
  form.parentNode.querySelector(".order-fallback").hidden = true;
});
