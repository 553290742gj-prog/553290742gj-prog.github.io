// Small, local browser simulations. No camera or hardware permissions required.
(() => {
  const media = new URL("../playables/", document.currentScript.src);
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
  const repeat = (n, draw) => Array.from({length:n}, (_, i) => draw(i)).join("");
  const svg = (body, width = 640, height = 336) =>
    `<svg viewBox="0 0 ${width} ${height}" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
  const chevron = svg('<path d="M6 2l8 8-8 8" fill="none" stroke="currentColor" stroke-width="2"/>',20,20);
  const again = svg('<path d="M4.5 6a7 7 0 1 1-1.2 6M4 2v5h5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>',20,20);
  window.portfolio.mount(signal => {
    const anchor = document.querySelector("#overview.case-feature");
    if (!anchor || document.getElementById("playable")) return;
    const setup = anchor.classList.contains("speechplay") ? track :
      anchor.classList.contains("ar-soul") ? photo :
      anchor.classList.contains("ar-pressure-quest") ? pressure : null;
    if (!setup) return;
    const ja = document.documentElement.lang === "ja";
    const t = (zh, jp) => ja ? jp : zh;
    const section = document.createElement("section");
    section.id = "playable";
    section.className = "gj-demo";
    section.setAttribute("aria-labelledby","gj-demo-title");
    const get = selector => section.querySelector(selector);
    const on = (target, event, fn) => target.addEventListener(event, fn, {signal});
    let frame;
    const stop = () => cancelAnimationFrame(frame);
    const run = (ms, update, finish) => {
      stop();
      const start = performance.now();
      function tick(now) {
        const p = clamp((now - start) / ms,0,1);
        if (update(p) === false) return;
        if (p < 1) frame = requestAnimationFrame(tick);
        else finish();
      }
      frame = requestAnimationFrame(tick);
    };
    const layout = (kind, title, intro, art, action, extra = "") => {
      section.dataset.demo = kind;
      section.innerHTML = `
        <div class="gj-demo-copy">
          <div class="kicker">${t("网页模拟","ブラウザ体験")} <span> / </span> ${kind}</div>
          <h2 id="gj-demo-title">${title}</h2>
          <p>${intro}</p>
          ${extra}
        </div>
        <div class="gj-demo-stage">${art}</div>
        <div class="gj-demo-controls">
          <div class="gj-demo-feedback" role="status" aria-atomic="true"></div>
          <div class="gj-demo-row">
            <button type="button" class="gj-demo-action">${action}</button>
            <button type="button" class="gj-demo-reset">${again}${t("重来","リセット")}</button>
          </div>
        </div>`;
      anchor.after(section);
      return {
        stage:get(".gj-demo-stage"), button:get(".gj-demo-action"),
        reset:get(".gj-demo-reset"), say:message => { get(".gj-demo-feedback").textContent = message; }
      };
    };
    setup({on, get, t, run, stop, layout, ja, progress:window.portfolio.progress()});
    signal.addEventListener("abort", () => { stop(); section.remove(); }, {once:true});
  });

  function track({on, get, t, run, stop, layout, progress}) {
    const arc = "M0 88 C58 88 54 36 112 36", down = "M0 36 C58 36 54 88 112 88";
    const groove = path => `<path d="${path}" fill="none" stroke="#875335" stroke-width="40"/>
      <path d="${path}" fill="none" stroke="#ba8259" stroke-width="34" transform="translate(0 2)"/>
      <path d="${path}" fill="none" stroke="#ffe7ba" stroke-width="2" stroke-dasharray="5 6" opacity=".72"/>`;
    const tile = (i, d) => `<button class="gj-piece" type="button" aria-pressed="false" data-piece="${i}" aria-label="${i ? t("右侧弯轨","右のカーブ") : t("左侧弯轨","左のカーブ")}">
      ${svg(`<rect y="6" rx="9" width="112" height="124" fill="#a7582a"/><rect y="0" width="112" height="124" rx="9" fill="#ffd797"/>
      <path d="M9 15q42 -5 93 0M16 109q24 3 71 0M15 115q17 3 64 0" fill="none" stroke="#ce833c" opacity=".32" stroke-width="2"/>
      ${groove(d)}
      <path d="M52 97l4 -4 4 4m-8 7 4-4 4 4" fill="none" stroke="#8b491f" stroke-width="3" stroke-linecap="round"/>`,112,130)}
    </button>`;
    const art = svg(`<defs>
      <linearGradient id="gj-oak" x1="0" y1="0" x2=".22" y2="1"><stop stop-color="#f9ddb8"/><stop offset="1" stop-color="#eabc86"/></linearGradient>
      <radialGradient id="gj-ball" cx=".32" cy=".2" r=".78"><stop stop-color="#fff1af"/><stop offset=".32" stop-color="#ff9c48"/><stop offset=".8" stop-color="#d44913"/><stop offset="1" stop-color="#ab310e"/></radialGradient>
    </defs>
    <rect width="640" height="336" fill="url(#gj-oak)"/>
    <g fill="none" stroke="#be7543" opacity=".21">
      ${repeat(49,i=>`<path d="M0 ${i*8-10} q140 ${Math.sin(i*.3)*12} 300 -4 T640 ${i*8 + Math.cos(i*.4)*9}" stroke-width="${1+(i%4)*.29}"/>`)}
    </g>
    <rect x="15" y="14" width="610" height="167" rx="19" fill="#bb7950"/>
    <rect x="15" y="8" width="610" height="167" rx="19" fill="#fee5c1"/>
    ${groove("M63 124H154 M266 72H374 M486 124H573")}
    ${[154,374].map((x,i)=>`<g transform="translate(${x} 36)">
      <rect width="112" height="124" rx="10" fill="#ba865c" stroke="#8d5935" stroke-width="2" stroke-dasharray="6 5"/>
      <path d="${i?down:arc}" stroke="#fce5c3" stroke-width="8" stroke-linecap="round" stroke-dasharray="1 15" fill="none"/>
    </g>`).join("")}
    <g fill="#835236" text-anchor="middle" font-family="Arial,sans-serif" font-size="17" font-weight="bold" letter-spacing="1">
      <text x="77" y="65">START</text><text x="560" y="65">GOAL</text>
    </g>
    <circle cx="63" cy="124" r="24" fill="#926140"/><circle cx="573" cy="124" r="26" fill="#734329"/>
    <circle cx="573" cy="124" r="19" fill="none" stroke="#dca57d" stroke-width="2" stroke-dasharray="3 5"/>
    <g fill="#c67d48">${[154,374].map(x=>`<rect x="${x}" y="193" width="112" height="130" rx="10" opacity=".36"/>`).join("")}</g>
    <path id="gj-route" fill="none" d="M63 124 H154 C212 124 208 72 266 72 H374 C432 72 428 124 486 124 H573"/>`)
      + tile(0,arc) + tile(1,down)
      + svg(`<g class="gj-ball" transform="translate(63 124)"><ellipse cy="8" rx="19" ry="14" fill="#531708" opacity=".34"/><circle cy="-2" r="17" fill="url(#gj-ball)"/></g>`);
    const {button,reset,say,stage} = layout("speechplay", t("拼一条新路线","自分でつなぐコース"),
      t("把两块弯轨拖进上方缺口，试试小球能不能滚到终点。也可以直接点按弯轨。","カーブを上の空きにドラッグするかタップして、ボールをゴールまで転がしてみよう。"),
      art,"",`<div class="gj-prototype"><img loading="lazy" src="${media}prototype.webp" width="150" height="84" alt=""><span>${t("原型参考 · 唇力关卡","元のデザイン · 口唇のステージ")}</span></div>`);
    const pieces = [get('[data-piece="0"]'), get('[data-piece="1"]')];
    const ball = get(".gj-ball"), path = get("#gj-route"), length = path.getTotalLength();
    let moving = false, won = false, drag;
    const count = () => pieces.filter(p=>p.getAttribute("aria-pressed")==="true").length;
    const remember = () => progress.save({pieces:pieces.map(el=>el.getAttribute("aria-pressed")==="true"),won});
    function prompt() {
      say(count() === 2 ? t("2 / 2 · 轨道已接通","2 / 2 · 開通しました") :
        t(`${count()} / 2 · 已装入弯轨`,`${count()} / 2 · 設置済み`));
      button.textContent = count() === 2 ? t("试跑小球","ボールを転がす") : t("装入一块","1 枚はめる");
    }
    const move = p => {
      const {x,y} = path.getPointAtLength(p*length);
      ball.setAttribute("transform",`translate(${x} ${y})`);
    };
    const toggle = el => {
      if (moving || drag) return;
      won = false;
      move(0);
      el.setAttribute("aria-pressed", String(el.getAttribute("aria-pressed")!=="true"));
      prompt();
      remember();
    };
    const cancelDrag = () => {
      if (!drag) return;
      drag.el.classList.remove("dragging");
      drag.el.style.transform = "";
      drag = null;
    };
    pieces.forEach(el => {
      on(el, "pointerdown", e => {
        if (moving || drag || e.button !== 0 || !e.isPrimary) return;
        const {left,top,width,height} = el.getBoundingClientRect();
        drag = {el,id:e.pointerId,x:e.clientX,y:e.clientY,cx:left+width/2,cy:top+height/2};
        el.setPointerCapture(e.pointerId);
      });
      on(el,"pointermove",e=>{
        if (drag?.id !== e.pointerId) return;
        const dx=e.clientX-drag.x, dy=e.clientY-drag.y;
        if (Math.hypot(dx,dy)>6) {
          el.classList.add("dragging");
          el.style.transform = `translate(${dx}px,${dy}px) scale(1.035)`;
        }
      });
      on(el,"pointerup", e => {
        if (drag?.id !== e.pointerId) return;
        const rect = stage.getBoundingClientRect(), dx=e.clientX-drag.x, dy=e.clientY-drag.y;
        const x=(drag.cx+dx-rect.left)/rect.width*640, y=(drag.cy+dy-rect.top)/rect.height*336;
        const valid = Math.hypot(dx,dy)<7 || (Math.abs(x - (el===pieces[0]?210:430))<95 &&
          Math.abs(y - (el.getAttribute("aria-pressed")==="true" ? 258 : 101))<91);
        cancelDrag();
        if (valid) toggle(el);
        else say(t("对准同一侧的缺口，或点按弯轨。","同じ側の空きに合わせるか、タップしてください。"));
      });
      on(el, "lostpointercapture", e=> { if (drag?.id === e.pointerId) cancelDrag(); });
      on(el, "click", e => { if (!e.detail) toggle(el); });
    });
    function finish() {
      move(1);
      moving=false;
      won=true;
      button.removeAttribute("aria-disabled");
      say(t("到达终点！两段弯轨都接上了。","ゴール！カーブをうまく通れました。"));
      button.textContent=t("再跑一次","もう一度転がす");
      progress.earned("track");
    }
    on(button,"click",()=>{
      if (moving || drag) return;
      if (count()<2) return toggle(pieces.find(el=>el.getAttribute("aria-pressed")==="false"));
      if (won) move(0);
      moving=true;
      button.setAttribute("aria-disabled","true");
      say(t("小球出发了…","スタート！"));
      run(still.matches ? 220 : 1900,p=>{ if (!still.matches) move(.5-.5*Math.cos(p*Math.PI)); },()=>{
        finish();
        remember();
      });
    });
    on(reset,"click",()=>{
      stop(); cancelDrag(); moving=won=false;
      button.removeAttribute("aria-disabled");
      move(0);
      pieces.forEach(el=>el.setAttribute("aria-pressed","false"));
      prompt();
      remember();
    });
    pieces.forEach((el,i)=>el.setAttribute("aria-pressed",String(progress.saved?.pieces?.[i]===true)));
    if (progress.saved?.won && count()===2) finish();
    else prompt();
  }
  // The little guide's screen uses the smiling face from the portfolio's AR character.
  function street() {
    const stores = [
      ["FLOWERS", "#e4ae9a", "#417d69", "#285f56", "#d1d496"],
      ["BOOKS", "#96bdd4", "#495984", "#363957", "#fedb8e"],
      ["BREAD", "#efc477", "#d66237", "#764733", "#fce7ab"]
    ];
    const building = ([name,wall,trim,deep,light], i) => `
      <g transform="translate(${640*i})">
        <rect x="26" y="53" width="577" height="222" fill="${wall}"/>
        <path fill="${deep}" d="M17 40h594v18H17z M26 58h578v7H26z" opacity=".58"/>
        <path fill="#fff0d6" d="M17 35h594v13H17z M26 127h577v9H26z"/>
        <path fill="#724b40" opacity=".16" d="M26 58l138 217H26z M490 58h113v217H337z"/>
        ${repeat(5,j=>`<g transform="translate(${58+109*j},73)">
          <rect width="74" height="45" rx="2" fill="#fbecd8"/>
          <path d="M6 4h28v37H6zM38 4h30v37H38z" fill="${deep}"/>
          <path d="M6 4h62v10H6zM38 41L68 11v15L53 41z" fill="#fff7dc" opacity=".24"/>
          <path d="M-3 40h81v5H-3z" fill="${trim}"/>
        </g>`)}
        <rect x="59" y="142" width="512" height="132" fill="${deep}"/>
        <path d="M69 153h307v102H69z M409 149h97v125h-97z" fill="${trim}"/>
        <path d="M74 177h297v54H74z M418 171h79v63h-79z" fill="${deep}"/>
        <path d="M119 231l61-54h32l-61 54zm46 0 61-54h17l-61 54zm258 0 60-54h13l-60 54z" opacity=".14" fill="#fff"/>
        ${repeat(8,j=>`<g transform="translate(${91+j*34},222)">
          ${i===0?'<path d="M5 0L-7 -18L4 -13L13 -30L20 -11L28 -21L16 0Z" fill="#8cbb90"/><circle cx="5" cy="-18" r="6" fill="#ffad8e"/><path d="M-1 -9h24l-4 18H3z" fill="#fbd89a"/>':
            i===1?`<path d="M0 9v-${19+j%3*6}h10v${19+j%3*6}z" fill="#f4a982"/><rect x="12" y="-11" width="8" height="20" fill="#fff1ce"/><path d="M24 9L18 -21h8l6 30z" fill="#9cbcba"/>`:
            '<rect x="0" y="-10" width="30" height="17" rx="8" fill="#f8bc5d"/><path d="M4 -11l5 9m3 -9 5 9m3 -9 5 9" stroke="#ffe6ae" stroke-width="3"/>'}
        </g>`)}
        <path d="M65 229h310v4H65zM409 219h12v4h-12z" fill="#ecbb83"/>
        <path d="M65 174h310v39H65z" fill="#24172c" opacity=".18"/>
        ${repeat(15,j=>`<path d="M${57+j*34} 139h34l${j*1.4-8} 29v5q-16 16-35.4 0v-5z" fill="${j%2?"#fff3da":trim}"/>`)}
        <rect x="203" y="116" width="213" height="39" rx="5" fill="${deep}"/>
        <rect x="207" y="120" width="205" height="31" rx="4" fill="none" stroke="${light}"/>
        <text x="312" y="144" fill="#fff4d8" text-anchor="middle" font-family="Georgia,serif" font-weight="bold" font-size="23" letter-spacing="4">${name}</text>
        <g transform="translate(540 224) skewX(-8)"><rect width="37" height="52" rx="3" fill="#ffd49e"/><rect x="3" y="3" width="31" height="40" fill="#425653"/>
          <path d="M8 13h20m-18 7h15m-15 8h17" stroke="#f5deb6" stroke-width="2"/></g>
        <path d="M0 48q383 56 640 -12M0 16Q369 89 640 3" fill="none" stroke="#514547" opacity=".65" stroke-width="1.6"/>
        <use href="#gj-lime" x="17" y="96"/><use href="#gj-lime" x="602" y="99"/>
      </g>`;
    return svg(`<defs>
      <g id="gj-lime">
        <ellipse cy="184" rx="62" ry="9" fill="#51474b" opacity=".23"/>
        <path d="M-7 179l5-111h8l5 111Z" fill="#785341"/>
        <path d="M2 150l24-36m-24 5-29-37" fill="none" stroke="#785341" stroke-width="6"/>
        <ellipse cy="55" rx="54" ry="79" fill="#4f7858"/><ellipse cx="-22" cy="25" rx="45" ry="75" fill="#7fa875"/>
        <ellipse cx="25" cy="28" rx="42" ry="63" fill="#98b877"/><ellipse cx="-5" cy="-22" rx="46" ry="53" fill="#adc97d"/>
        <path d="M-40 86l6 4m22-99 8 5m39 64-5 7M15 -35l5 -4M22 20l6 -5" stroke="#fff0aa" stroke-width="5" stroke-linecap="round" opacity=".65"/>
      </g>
    </defs>
    <rect width="1920" height="336" fill="#acd5e7"/>
    <path d="M0 220h1920v116H0z" fill="#f7dec1"/><path d="M0 296h1920v40H0z" fill="#7d7d88"/>
    <path d="M0 297h1920M0 321h1920" fill="none" stroke="#f6ebd8" stroke-width="5" stroke-dasharray="83 62"/>
    ${stores.map(building).join("")}`,1920);
  }

  function photo({on, get, t, layout, progress}) {
    const guide = svg(`<defs><linearGradient id="gj-guard" x2=".18" y2="1"><stop stop-color="#ffe575"/><stop offset="1" stop-color="#ffac0a"/></linearGradient></defs>
      <ellipse cx="90" cy="153" rx="45" ry="5" fill="#391827" opacity=".25"/>
      <g transform="rotate(-7 90 80)">
        <path d="M90 36V18M65 122l-7 14m54-14 3 14" stroke="#533132" stroke-width="8"/>
        <g fill="#ef6532"><circle cx="90" cy="17" r="15"/><rect x="43" y="132" width="23" height="10" rx="5"/><rect x="106" y="132" width="24" height="10" rx="5"/></g>
        <circle cx="84" cy="11" r="5" fill="#ffb06a"/>
        <path d="M40 96Q-3 105 22 53M142 94q22 22 26-9" fill="none" stroke="#f69323" stroke-linecap="round" stroke-width="12"/>
        <circle cx="23" cy="52" r="13" fill="#ffca49"/><circle cx="165" cy="82" r="11" fill="#ffca49"/>
        <rect x="31" y="38" width="117" height="91" rx="12" fill="#d1700e"/>
        <rect x="34" y="35" width="116" height="91" rx="12" fill="url(#gj-guard)"/>
        <rect x="43" y="43" width="98" height="62" rx="5" fill="#141b28"/>
        <svg x="43" y="43" width="98" height="62" viewBox="548 1047 190 146" preserveAspectRatio="none">
          <image width="1280" height="1280" href="${media}soul-face.webp" transform="rotate(-90 643 1120)"/>
        </svg>
        <path d="M59 109v14m-7-7h14" stroke="#25273a" stroke-width="5"/><circle cx="121" cy="118" r="4" fill="#d4381f"/><circle cx="133" cy="112" r="4" fill="#242a38"/>
      </g>`,180,165);
    const art = `<div class="gj-viewfinder" aria-hidden="true"><div class="gj-strip">${street()}<div class="gj-guard">${guide}</div></div>
      <div class="gj-framing"></div>
      <div class="gj-film">AR-SOUL &nbsp; / &nbsp; <span>01</span></div>
      <div class="gj-photo-caption">AR-SOUL &nbsp; · &nbsp; <b></b></div>
    </div>
    <button type="button" class="gj-pan gj-pan-left" aria-label="${t("向左找","左を見る")}">${chevron}</button>
    <button type="button" class="gj-pan gj-pan-right" aria-label="${t("向右找","右を見る")}">${chevron}</button>`;
    const {stage,say,button,reset} = layout("ar-soul",t("给向导拍张照","ガイドを撮ろう"),
      t("左右滑动街景，找到黄色的小向导，按下快门。也可以用方向键。","通りを左右にスワイプして、黄色いガイドを見つけたら撮影。矢印キーでも探せます。"),
      art,t("按下快门","撮影する"));
    const places = [t("花店","花屋"),t("书店","本屋"),t("面包店","パン屋")];
    const left = get(".gj-pan-left"), right = get(".gj-pan-right");
    const strip = get(".gj-strip"), guard=get(".gj-guard");
    let index = 1, target = progress.saved?.target === 0 ? 0 : 2, captured = false, drag;
    const remember = () => progress.save({index,target,captured});
    function look(n,restore=false) {
      index = clamp(n,0,2);
      left.setAttribute("aria-disabled",String(index===0));
      right.setAttribute("aria-disabled",String(index===2));
      strip.style.transform = `translateX(${-index*100/3}%)`;
      get(".gj-film span").textContent = "0"+(index+1);
      guard.style.left = (target+.51)*100/3+"%";
      const hint = index===target ? t("发现向导，拍下来吧！","ガイドを発見！写真を撮ろう。") :
        target===2 ? t("提示 · 闻到了面包香","ヒント · パンの香り") : t("提示 · 附近有花香","ヒント · 花の香り");
      say(places[index]+"　/　"+hint);
      if (!restore) remember();
    }
    function replay() {
      captured=false;
      stage.classList.remove("captured");
      left.hidden=right.hidden=false;
      button.textContent=t("按下快门","撮影する");
      target=target===2?0:2;
      look(1);
    }
    function capture() {
      captured = true;
      stage.classList.add("captured");
      left.hidden=right.hidden=true;
      get(".gj-photo-caption b").textContent=target===2?"BREAD":"FLOWERS";
      say(t("拍到了！获得一张街角明信片。","撮影成功！街角の絵はがきを獲得。"));
      button.textContent=t("再找一次","もう一度探す");
      progress.earned("photo");
    }
    on(button,"click",()=>{
      if (captured) return replay();
      if (index!==target) {
        say(target===2?t("还没入镜。往右看看 →","まだ写っていません。右を見よう →"):t("还没入镜。往左看看 ←","まだ写っていません。左を見よう ←"));
        return;
      }
      capture();
      remember();
    });
    on(reset,"click",replay);
    on(left,"click",()=>look(index-1));
    on(right,"click",()=>look(index+1));
    const field = get(".gj-viewfinder");
    on(field,"pointerdown",e=>{
      if (captured || e.button!==0 || !e.isPrimary) return;
      drag={id:e.pointerId,x:e.clientX};
      field.setPointerCapture(e.pointerId);
    });
    on(field,"pointermove",e=>{
      if (drag?.id!==e.pointerId || captured || still.matches) return;
      const p=clamp(index+(drag.x-e.clientX)/stage.clientWidth,0,2);
      strip.classList.add("dragging");
      strip.style.transform=`translateX(${-p*100/3}%)`;
    });
    const finish = e => {
      if (e.pointerId!==drag?.id) return;
      const dist=drag.x-e.clientX;
      drag=null;
      strip.classList.remove("dragging");
      if (!captured) look(index + (e.type==="pointerup" && Math.abs(dist)>30 ? Math.sign(dist) : 0));
    };
    on(field,"pointerup",finish);
    on(field,"lostpointercapture",finish);
    on(stage.parentElement,"keydown",e=>{
      if (captured || !["ArrowLeft","ArrowRight"].includes(e.key)) return;
      e.preventDefault();
      look(index+(e.key==="ArrowLeft"?-1:1));
    });
    look(progress.saved?.index ?? 1,true);
    if (progress.saved?.captured && index===target) capture();
  }
  function pressure({on, get, t, run, stop, layout, ja, progress}) {
    const tree = (x,y,s=1) => `<g transform="translate(${x} ${y}) scale(${s})">
      <ellipse rx="27" ry="6" opacity=".19" fill="#164947"/>
      <path fill="#765641" d="M-4 0v-22h8V0z"/>
      <path fill="#20635b" d="M-28-15l16-29h-9L0-83l21 39h-9l16 29Z"/>
      <path fill="#429668" d="M-28-15l16-29h-9L0-83v68Z"/>
    </g>`;
    const gates=[.35,.69], runX = p=>56+519*p;
    const art = svg(`<defs>
      <linearGradient id="gj-sky" x2="0" y2="1"><stop stop-color="#9bd0ce"/><stop stop-color="#fef1bf" offset="1"/></linearGradient>
      <linearGradient id="gj-lake" x2=".1" y2="1"><stop stop-color="#85bebe"/><stop stop-color="#318885" offset="1"/></linearGradient>
      <radialGradient id="gj-apple" cx=".31" cy=".22" r=".88"><stop stop-color="#ffc573"/><stop offset=".4" stop-color="#fb6b3e"/><stop offset="1" stop-color="#d1391a"/></radialGradient>
    </defs>
    <rect width="640" height="336" fill="url(#gj-sky)"/>
    <circle cx="477" cy="64" r="37" fill="#fff3bb"/>
    <path d="M0 135L73 70l34 13 42-29 58 56 104-75 65 59 43-23 64 45 114-86 43 43v113H0z" fill="#80afa0"/>
    <path d="M311 35l65 59 68 49H203l86-40zM597 30l43 43v73h-92z" fill="#659988"/>
    <path d="M267 67l44-32 33 30-21-5-13 13-17-11z M561 57l36-27 24 24-17-4-9 10-12-8z" fill="#fff9df"/>
    <path d="M0 90l150 39 77-20 133 32 161-27 119-42v117H0Z" fill="#568c71"/>
    <path d="M0 131l104-19 180 34 201-8 155-39v96H0Z" fill="#416d63"/>
    <path d="M0 146h640v190H0z" fill="url(#gj-lake)"/>
    <path d="M0 144h640v7H0z M420 159h81v3h-81z M440 171h88v4h-88z M161 181h126v2H161z" fill="#eee8b2" opacity=".45"/>
    <path d="M0 140l112-1 62 23-60 11H0z M640 125l-95 23-29 23h124z" fill="#95ba82"/>
    ${tree(84,155,.96)}${tree(29,166,1.55)}${tree(114,159,.58)}
    ${tree(570,153,1.1)}${tree(620,140,1.26)}
    <path d="M0 252l163-17 246 8 231-6v99H0z" fill="#7dae8a"/>
    <path d="M0 263l211-10 117 46 93-29 157-15 62 16v65H0z" fill="#95c194"/>
    <path d="M0 319l86-35 144 17 197-25 213 27v33H0z" fill="#6caa88"/>
    <path d="M0 324l107-39 203 51H0z M418 336l162-50 60 19v31z" fill="#589681"/>
    ${tree(12,322,.75)}${tree(56,342,.64)}${tree(624,320,.72)}
    <path d="M71 226h15v63H71z M552 226h15v63h-15zM183 226h15v42h-15z M441 226h15v50h-15z" fill="#614c3f"/>
    <path d="M32 226h576v20H32z" fill="#996741"/>
    ${repeat(18,i=>`<path d="M${32+i*32} 227l${7-i*.8} -12h31l${i*.8-7} 12v9h-31z" fill="${i%2?"#e6b573":"#eac286"}"/>`)}
    <path d="M579 220v-78" stroke="#6c5034" stroke-width="5"/><path d="M580 142h37l-10 14 10 15h-37z" fill="#f47743"/>
    ${gates.map((p,i)=>`<g transform="translate(${runX(p)} 222)">
      <rect x="-11" y="-35" width="22" height="35" rx="3" fill="#853f34"/>
      <path d="M-11-32h22v9h-22zm0 18h22v9h-22z" fill="#ffa961"/>
      <g class="gj-gate-number">
        <circle cx="0" cy="-68" r="17" fill="#17433d"/>
        <text text-anchor="middle" y="-61" font-family="Arial,sans-serif" font-size="20" font-weight="bold" fill="#ffe7a5">${i+1}</text>
        <path d="M-8-68l5 5 11-11" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round"/>
      </g>
      </g>`).join("")}
    <ellipse class="gj-apple-shadow" cx="56" cy="221" rx="20" ry="5" fill="#59331f" opacity=".45"/>
    <g class="gj-apple" transform="translate(56 202)">
      <path d="M0-16C17-24 25-11 19 6Q13 23 0 18Q-13 23-19 6C-25 -11-17-24 0-16Z" fill="url(#gj-apple)"/>
      <path d="M-1-16q1-9 4-12" fill="none" stroke="#664028" stroke-width="4" stroke-linecap="round"/>
      <path d="M1-20q4-16 20-10Q14-18 1-20Z" fill="#3a7f44"/>
      <ellipse cx="-12" cy="-8" rx="3" ry="5" fill="#ffddb0"/>
    </g>
    <rect x="117" y="272" width="405" height="40" rx="20" fill="#19443f"/>
    <rect x="130" y="285" width="379" height="14" rx="7" fill="#487d67"/>
    <rect x="130" y="285" width="0" height="14" rx="7" class="gj-power" fill="#ffcb6b"/>
    ${gates.map(p=>`<path d="M${130+p*379} 280v24" stroke="white" stroke-width="4" stroke-linecap="round"/>`).join("")}
    `)+`<img class="gj-medal" hidden alt="${t("小猫奖章","子猫のメダル")}" loading="lazy" src="${media}cat${ja?"-ja":""}.webp">`;
    const {button,reset,say,stage} = layout("pressure quest",
      t("按住，让小球跳起来","長押しでジャンプ"),
      t("长按按钮模拟传感器输入。越过两道栏杆就能拿到奖章。松开可以暂停，也可以连续点按。","長押しでセンサー入力を再現します。2 つのハードルを越えてメダルを獲得。指を離すと一時停止。連打でも進めます。"),
      art,"");
    const apple=get(".gj-apple"), shadow=get(".gj-apple-shadow"), meter=get(".gj-power");
    const medal=get(".gj-medal"), markers=stage.querySelectorAll(".gj-gate-number");
    const hold=t("按住加力","長押しで進む");
    let p=0, key, pointer, running=false, minEnd=0, elapsed=0;
    const remember = () => progress.save({p});
    const render = value => {
      p=value;
      const x=runX(p);
      const dist=Math.min(...gates.map(n=>Math.abs(p-n)))/.145;
      const arc=still.matches ? Number(dist<.45) : Math.max(0,1-dist*dist);
      apple.setAttribute("transform",`translate(${x} ${202-84*arc}) rotate(${still.matches?0:p*720})`);
      shadow.setAttribute("cx",x);
      shadow.setAttribute("rx",20-arc*9);
      meter.setAttribute("width",379*p);
      markers.forEach((marker, i) => {
        marker.classList.toggle("passing",Math.abs(p-gates[i])<.105);
        marker.classList.toggle("passed",p>gates[i]);
      });
      const n=gates.filter(c=>p>c+.08).length;
      const msg=p===1?t("抵达终点！获得小猫奖章。","ゴール！子猫のメダルを獲得。"):
        !running && p>0?t("松开暂停了，按住接着走。","一時停止。長押しで再開。"):
        t(`${n} / 2 · 已越过栏杆`,`${n} / 2 · クリア`);
      if (get(".gj-demo-feedback").textContent!==msg) say(msg);
    };
    const clear = () => {
      stop(); running=false; pointer=key=null; minEnd=elapsed=0;
      button.textContent=hold; medal.hidden=true;
      stage.classList.remove("awarded");
      render(0);
      remember();
    };
    function finish() {
      running=false;
      render(1);
      button.textContent=t("再来一局","もう一度");
      medal.hidden=false;
      stage.classList.add("awarded");
      progress.earned("medal");
    }
    function start() {
      if (p===1) { clear(); return; }
      minEnd=Math.min(1,Math.max(p,minEnd)+.15);
      if (running) return;
      const startP=p;
      elapsed=0;
      running=true;
      run((1-p)*3550,tween=>{
        elapsed=startP+tween*(1-startP);
        if (key==null && pointer==null && elapsed>=minEnd && elapsed<1) {
          running=false;
          render(elapsed);
          remember();
          return false;
        }
        render(elapsed);
      },()=>{
        if (!running) return;
        finish();
        remember();
      });
    }
    on(button,"pointerdown", e=>{
      if (!e.isPrimary || e.button!==0 || pointer!=null) return;
      pointer=e.pointerId;
      button.setPointerCapture(e.pointerId);
      start();
    });
    function release(e) {
      if (e.pointerId===pointer) pointer=null;
    }
    on(button,"pointerup",release);
    on(button,"lostpointercapture",release);
    on(button,"contextmenu",e=>e.preventDefault());
    on(button,"keydown",e=>{
      if (e.key!=="Enter" && e.key!==" ") return;
      e.preventDefault();
      if (!e.repeat && key==null) { key=e.key; start(); }
    });
    on(button,"keyup",e=>{
      if (key===e.key) { e.preventDefault(); key=null; }
    });
    const pause=()=>{
      pointer=key=null;
      if (running) {
        stop();
        minEnd=p;
        running=false;
        render(p);
        remember();
      }
    };
    on(window,"blur",pause);
    on(window,"pagehide",pause);
    on(document,"visibilitychange",()=>{ if (document.hidden) pause(); });
    on(button,"blur",pause);
    on(button,"click",e=>{ if (!e.detail && key==null) start(); });
    on(reset,"click",clear);
    button.textContent=hold;
    if (progress.saved?.p===1) finish();
    else render(clamp(progress.saved?.p ?? 0,0,1));
  }
})();

/* Load the interactive view only on request. The return message contains
   just the sticker id, never a photo, text or simulated sensor data. */
(() => {
  window.portfolio.mount(signal => {
    const area=document.querySelector("#playable[data-prototype]");
    if(!area)return;
    const guide=area.dataset.prototype==="guide";
    const on=(n,evt,fn,opt={})=>n?.addEventListener(evt,fn,{...opt,signal});
    const progress=window.portfolio.progress("rebuilt");
    const stamp=guide?"photo":"medal";
    const original=window.portfolio.progress().saved;
    const trigger=area.querySelector("[data-ar-main]");
    const turn=area.querySelector("[data-ar-model]");
    const live=area.querySelector("[data-ar-live]");
    const quick=document.querySelector("[data-ar-quick]");
    const devices=[quick,live].filter(Boolean);
    const desktop=matchMedia("(min-width: 780px) and (hover:hover) and (pointer:fine)");
    const examples=Array.from(area.querySelectorAll("[data-angle]"));
    const rail=area.querySelector(".ar-parts");
    const art=area.querySelector(".ar-study img");
    const counter=area.querySelector(".ar-counter");
    const caption=area.querySelector(".ar-explanation");
    const path=new URL(turn.href);
    let active=0,visit=0,awarded=!!progress.saved?.earned || !!(guide?original?.captured:original?.p===1);
    if(awarded)progress.earned(stamp);
    function remember(){progress.save({view:active,earned:awarded})}
    // Inline clips use the same pose as the viewer. Never request an off-screen loop.
    const quiet=matchMedia("(prefers-reduced-motion: reduce)");
    const motionBtn=area.querySelector(".ar-clip-control");
    const conserve=!!navigator.connection?.saveData || /^(slow-)?2g$/.test(navigator.connection?.effectiveType||"");
    let movie=null,readyToPlay=false,played=false,requested=0;
    function indicator(playing){
      if(!motionBtn)return;
      const label=(playing?"暂停":movie?.ended?"重播":"播放")+examples[active].textContent+"动作";
      motionBtn.dataset.mode=playing?"pause":movie?.ended?"replay":"play";
      motionBtn.setAttribute("aria-label",label);motionBtn.title=label;
    }
    function clearClip(){
      ++requested;
      if(movie){
        const old=movie;
        movie=null;
        old.pause();old.removeAttribute("src");old.load();old.remove();
      }
      indicator(false);
    }
    function startClip(manual=false){
      const url=examples[active]?.dataset.film;
      if(!url||signal.aborted||document.hidden)return;
      if(!manual&&(!readyToPlay||played||quiet.matches||conserve||document.querySelector("dialog[open]")))return;
      played=true;
      if(!movie){
        const v=document.createElement("video");
        v.className="ar-inset";v.setAttribute("aria-hidden","true");
        v.disablePictureInPicture=true;v.playsInline=true;v.defaultMuted=true;v.muted=true;
        v.addEventListener("playing",()=>{
          if(movie!==v||v.paused)return;
          v.classList.add("showing");indicator(true);
        });
        v.addEventListener("pause",()=>{if(movie===v)indicator(false)});
        v.addEventListener("ended",()=>{if(movie===v)indicator(false)});
        v.addEventListener("error",()=>{if(movie===v)clearClip()});
        movie=v;turn.append(v);v.src=url;
      }
      if(movie.ended)movie.currentTime=0;
      const call=++requested;
      movie.play()?.catch(()=>{if(call===requested)clearClip()});
    }
    if(guide&&motionBtn){
      motionBtn.hidden=false;indicator(false);
      on(motionBtn,"click",()=>{
        if(movie&&!movie.paused&&!movie.ended){movie.pause();indicator(false)}
        else startClip(true);
      });
      on(quiet,"change",()=>{if(quiet.matches)clearClip()});
      on(document,"visibilitychange",()=>{if(document.hidden)movie?.pause()});
      on(signal,"abort",clearClip,{once:true});
      if(window.IntersectionObserver){
        const observer=new IntersectionObserver(([entry])=>{
          readyToPlay=entry.isIntersecting&&entry.intersectionRatio>=.25;
          if(readyToPlay)startClip();else movie?.pause();
        },{threshold:[0,.25]});
        observer.observe(turn);on(signal,"abort",()=>observer.disconnect(),{once:true});
      }
    }
    function select(i){
      const choice=examples[i];
      if(!choice)return;
      active=i;
      if(guide){clearClip();played=false;startClip();}
      area.dataset.active=String(i);
      const rev=++visit;
      const pic=new Image();
      pic.src=choice.dataset.image;
      pic.alt=choice.dataset.description;
      examples.forEach((e,n)=>e.setAttribute("aria-pressed",String(i===n)));
      caption.textContent=choice.dataset.note;
      counter.textContent="0"+(i+1)+" / 0"+examples.length;
      path.searchParams.set("start",choice.dataset.angle);
      turn.href=path.href;
      trigger.href=new URL("?play="+area.dataset.prototype+"&v="+path.searchParams.get("v")+"&scene="+choice.dataset.angle,path).href;
      if(live){
        const phone=new URL(path);
        phone.searchParams.set("start","ar-"+choice.dataset.angle);
        for(const link of devices)link.href=phone.href;
        deviceLabels();
      }
      turn.setAttribute("aria-label",guide?"转动模型，"+choice.textContent:"进入"+choice.textContent+"关卡");
      if(art.src===pic.src){art.alt=pic.alt;return}
      pic.decode().then(()=>{
        if(rev!==visit||signal.aborted)return;
        art.src=pic.src;art.alt=pic.alt;
        if(!matchMedia("(prefers-reduced-motion: reduce)").matches)art.animate?.([
          {opacity:.45,translate:"0 5px"},{opacity:1,translate:"0 0"}
        ],{duration:280,easing:"cubic-bezier(.18,.7,.25,1)"});
      }).catch(()=>{});
    }
    examples.forEach((node,i)=>on(node,"click",()=>{select(i);remember()}));
    on(rail,"keydown",ev=>{
      const shift={ArrowRight:1,ArrowLeft:-1,Home:-active,End:examples.length-active-1}[ev.key];
      if(shift==null)return;
      ev.preventDefault();select((active+shift+examples.length)%examples.length);remember();examples[active].focus();
    });
    function deviceLabels(){
      for(const link of devices){
        const title=(desktop.matches?"扫码":"实景")+(guide?"合影":"闯关");
        link.querySelector("span").textContent=title;
        link.setAttribute("aria-label",title+"，"+examples[active].textContent.trim());
        if(desktop.matches)link.setAttribute("aria-haspopup","dialog");
        else link.removeAttribute("aria-haspopup");
      }
    }
    function receive(initial=false){
      let receipt;
      try{
        const key="gj-ar-return:"+location.pathname;
        const data=JSON.parse(sessionStorage.getItem(key)||"null");
        sessionStorage.removeItem(key);
        if(data&&Math.abs(Date.now()-data.at)<86400000)receipt=data;
      }catch{}
      const index=examples.findIndex(x=>x.dataset.angle===(receipt?.scene||new URL(location.href).searchParams.get("look")));
      if(index!==-1)select(index);
      else if(initial)select(progress.saved?.view||0);
      if(receipt?.earned){
        awarded=true;
        progress.earned(receipt.arrival?{arrival:true,id:stamp}:stamp);
      }
      if(receipt||index!==-1)remember();
    }
    receive(true);
    on(window,"pageshow",event=>{if(event.persisted)receive()});
    on(desktop,"change",deviceLabels);
    const layers=window.portfolioDialog;
    if(!layers||!window.HTMLDialogElement)return;
    const label=guide?"AR-SOUL TREASURE":"AR PRESSURE QUEST";
    const modal=document.createElement("dialog");
    modal.id="ar-prototype";
    modal.setAttribute("aria-labelledby","ar-live-title");
    modal.dataset.prototype=area.dataset.prototype;
    modal.innerHTML=`<div class="ar-window">
       <div class="ar-toolbar"><h2 id="ar-live-title">${label}</h2>
         <span class="ar-device">网页试玩</span>
         <span class="ar-feedback" role="status"></span>
         <button type="button" class="ar-close" aria-label="关闭体验，返回作品页" autofocus><svg viewBox="0 0 18 18" aria-hidden="true"><path d="M4 4l10 10M4 14L14 4"/></svg></button>
       </div>
       <div class="ar-play"><div class="ar-wait" role="status"><span>正在打开原型…</span><a href="" target="_blank" rel="noopener">单独打开</a></div></div>
    </div>`;
    document.body.append(modal);
    const holder=modal.querySelector(".ar-play"),wait=modal.querySelector(".ar-wait");
    const feedback=modal.querySelector(".ar-feedback");
    const view=window.visualViewport;
    const close=()=>layers.close(modal);
    let frame=null,timer=0,eligible=false;
    function size(){
      if(!modal.open||!view)return;
      modal.style.setProperty("--visible-h",Math.floor(view.height)+"px");
      modal.style.setProperty("--visible-y",Math.round(view.offsetTop)+"px");
    }
    function empty(){
      clearTimeout(timer);
      if(frame){
        frame.contentWindow?.postMessage({source:"guojun-site",key:"close"},location.origin);
        frame.remove();frame=null;
      }
      if(eligible&&!signal.aborted){progress.earned(stamp);remember()}
      eligible=false;
    }
    function open(link,restoreTo=link){
      if(modal.open||document.querySelector("dialog[open]"))return;
      movie?.pause();
      wait.hidden=false;
      wait.querySelector("span").textContent="正在打开原型…";
      wait.querySelector("a").href=link.href;
      feedback.textContent="";
      frame=document.createElement("iframe");
      frame.setAttribute("allow","camera 'self'; microphone 'none'");
      frame.setAttribute("referrerpolicy","same-origin");
      frame.title=guide?"AR 寻宝互动原型":"压力闯关互动原型";
      frame.src=link.href;
      layers.open(modal,restoreTo,restoreTo===quick?"#overview":"#playable");
      if(!modal.open){empty();return}
      size();holder.append(frame);
      timer=setTimeout(()=>{wait.querySelector("span").textContent="载入时间较长，可以尝试单独打开。"},11000);
    }
    on(window,"message",ev=>{
      if(!frame||ev.origin!==location.origin||ev.source!==frame.contentWindow||ev.data?.source!=="guojun-ar")return;
      switch(ev.data.key){
        case "ready":clearTimeout(timer);wait.hidden=true;frame.focus({preventScroll:true});break;
        case "entry-error":clearTimeout(timer);wait.hidden=true;break;
        case "scene":{
          const idx=examples.findIndex(e=>e.dataset.angle===ev.data.scene);
          if(idx>=0&&idx!==active){select(idx);remember()}
          break;
        }
        case "close":close();break;
        case "earned":
          if(ev.data.stamp!==stamp)return;
          eligible=true;awarded=true;remember();
          feedback.textContent=guide?"已收下合影贴纸":"已收下奖章贴纸";
          break;
      }
    });
    [trigger,turn].forEach(link=>on(link,"click",event=>{
      if(event.button||event.ctrlKey||event.altKey||event.shiftKey||event.metaKey)return;
      event.preventDefault();open(link);
    }));
    // Desktop relay. A phone opens a self-contained link for this particular
    // pose or course. The QR itself is local, with no tracking or shortener.
    const pass=document.createElement("dialog");
    pass.id="ar-pass";
    pass.setAttribute("aria-labelledby","pass-title");
    pass.innerHTML=`<div class="pass-sheet">
       <div class="pass-row"><span>${label}</span>
         <button type="button" class="pass-close" aria-label="关闭扫码窗口" autofocus><svg viewBox="0 0 18 18" aria-hidden="true"><path d="M4 4l10 10M4 14L14 4"/></svg></button>
       </div>
       <div class="pass-body">
        <div class="pass-left">
          <h2 id="pass-title">${guide?"把 Pato 带到身边":"把赛道放上桌面"}<i>.</i></h2>
          <p>${guide?"用手机扫码，放好 Pato，拍张合影。":"用手机扫码，放好赛道，按住推进。"}</p>
          <div class="pass-stage">
            <img alt="" decoding="async">
            <button type="button" class="pass-replay" aria-label="播放动作"></button>
          </div>
          <div class="pass-options" role="group" aria-label="${guide?"选择动作":"选择赛道"}">${examples.map((x,i)=>`<button type="button" data-pick="${i}">${x.textContent.trim()}</button>`).join("")}</div>
        </div>
        <div class="pass-right">
         <div class="pass-code"><img alt="用手机相机扫描，打开所选实景体验" width="245" height="245"></div>
         <strong role="status"></strong>
         <p>相机画面仅在手机上处理。</p>
         <button type="button" class="pass-copy">复制手机链接</button>
         <input type="text" aria-label="手机体验链接" readonly hidden>
        </div>
       </div>
       <div class="pass-bottom"><button type="button" class="pass-instead">在电脑上${guide?"转动模型":"试玩本关"} <span aria-hidden="true">↗</span></button>
       <a class="pass-here">用这台设备的相机</a></div>
    </div>`;
    document.body.append(pass);
    const stage=pass.querySelector(".pass-stage");
    const pickers=Array.from(pass.querySelectorAll("[data-pick]"));
    const copy=pass.querySelector(".pass-copy");
    const input=pass.querySelector("input");
    const toggle=pass.querySelector(".pass-replay");
    const code=pass.querySelector(".pass-code img");
    let clip=null,copyTimer=0,opener;
    function control(){
      const going=clip&&!clip.paused&&!clip.ended;
      toggle.setAttribute("aria-label",(going?"暂停":"播放")+examples[active].textContent.trim()+"预览");
      toggle.innerHTML=going?'<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2h3v12H4zm5 0h3v12H9z"/></svg>':'<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2v12l10-6z"/></svg>';
    }
    function clearPass(){
      clearTimeout(copyTimer);copy.textContent="复制手机链接";input.hidden=true;
      if(clip){
        const last=clip;clip=null;last.pause();last.removeAttribute("src");last.load();last.remove();
      }
      control();
    }
    function playPass(){
      if(!clip){
        const v=document.createElement("video");
        v.setAttribute("aria-hidden","true");v.muted=true;v.defaultMuted=true;v.playsInline=true;
        v.disablePictureInPicture=true;
        v.onplaying=()=>{if(clip===v){v.classList.add("arrived");control()}};
        v.onpause=v.onended=()=>{if(clip===v)control()};
        v.onerror=()=>{if(clip===v){clearPass();toggle.hidden=true}};
        const x=examples[active];
        v.src=x.dataset.film||"../assets/ar/relay-"+x.dataset.angle+".mp4?v="+path.searchParams.get("v");
        stage.append(v);clip=v;
      }
      if(clip.ended)clip.currentTime=0;
      clip.play()?.catch(control);
    }
    function viewPass(){
      clearPass();toggle.hidden=false;
      const x=examples[active],name=x.dataset.angle;
      stage.dataset.name=name;
      stage.querySelector("img").src=x.dataset.image;
      pass.querySelector(".pass-here").href=live.href;
      pass.querySelector(".pass-right strong").textContent=(guide?"Pato · ":"第 "+(active+1)+" 关 · ")+x.textContent.trim();
      pickers.forEach((btn,i)=>btn.setAttribute("aria-pressed",String(i===active)));
      const pic=new Image();
      code.hidden=true;
      code.parentNode.dataset.state="loading";
      pic.onload=()=>{
        if(!pass.open||examples[active]!==x)return;
        code.src=pic.src;code.hidden=false;code.parentNode.dataset.state="ready";
      };
      pic.onerror=()=>{if(examples[active]===x)code.parentNode.dataset.state="failed"};
      pic.src="../assets/ar/pass-"+name+".svg?v="+path.searchParams.get("v");
      if(!quiet.matches&&!conserve)playPass();
    }
    on(toggle,"click",()=>{if(clip&&!clip.paused)clip.pause();else playPass()});
    on(document,"visibilitychange",()=>{if(document.hidden)clip?.pause()});
    on(quiet,"change",()=>{if(quiet.matches)clip?.pause()});
    on(pass.querySelector(".pass-close"),"click",()=>layers.close(pass));
    on(pass,"click",e=>{if(e.target===pass)layers.close(pass)});
    on(pass,"layer:closed",clearPass);
    on(pass,"close",()=>{if(!pass.open)clearPass()});
    on(pass.querySelector(".pass-instead"),"click",()=>{
      layers.close(pass,()=>{if(!signal.aborted)open(turn,opener)});
    });
    on(copy,"click",async()=>{
      const href=live.href;
      clearTimeout(copyTimer);
      try{
        await navigator.clipboard.writeText(href);
        if(signal.aborted||!pass.open||href!==live.href)return;
        copy.textContent="已复制链接";
        copyTimer=setTimeout(()=>copy.textContent="复制手机链接",2200);
      }catch{
        if(signal.aborted||!pass.open||href!==live.href)return;
        input.value=href;input.hidden=false;input.focus();input.select();
      }
    });
    pickers.forEach((btn,i)=>on(btn,"click",()=>{
      if(i===active)return;
      select(i);remember();viewPass();
    }));
    for(const a of devices)on(a,"click",e=>{
      if(e.button||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey)return;
      // Forward should reopen the computer demo when it replaced a QR code.
      // Keep its original trigger so closing restores the same scroll position.
      const restoring=history.state?.portfolioLayer?.id;
      if(restoring===modal.id){e.preventDefault();open(turn,a);return}
      if(!desktop.matches&&restoring!==pass.id)return;
      e.preventDefault();
      if(document.querySelector("dialog[open]"))return;
      opener=a;movie?.pause();
      layers.open(pass,a,a===quick?"#overview":"#playable");
      if(pass.open)viewPass();
    });
    on(signal,"abort",()=>{clearPass();pass.remove()},{once:true});
    on(modal.querySelector(".ar-close"),"click",close);
    on(modal,"click",e=>{if(e.target===modal)close()});
    on(modal,"layer:closed",empty);
    on(modal,"close",()=>{if(!modal.open)empty()});
    on(window,"resize",size);on(view,"resize",size);on(view,"scroll",size);
    on(signal,"abort",()=>{empty();modal.remove()},{once:true});
  });
})();
