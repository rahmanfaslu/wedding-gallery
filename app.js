const $ = s => document.querySelector(s), grid = $("#grid");
const wa = t => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(t)}`;
document.querySelectorAll("[data-wa]").forEach(a => { a.href = wa(a.dataset.wa); a.target = "_blank"; a.rel = "noopener"; });

/* hero fan: 5 phones, rotations/offsets by position (commented out)
const R = [[-12,34,0],[-6,14,.6],[0,0,1.2],[6,14,.3],[12,34,.9]];
if ($("#fan")) {
  $("#fan").innerHTML = SAMPLES.filter(s => s.hero).sort((a,b) => a.hero - b.hero).slice(0,5).map((s,i) =>
    `<div class="phone" style="--r:${R[i][0]}deg;--y:${R[i][1]}px;--d:${R[i][2]}s"><div class="screen"><img src="${s.img}" alt="${s.bride} & ${s.groom}"></div></div>`).join("");
}
*/

/* features */
if ($("#fgrid")) {
  $("#fgrid").innerHTML = FEATURES.map(f => `<div class="f"><span>${f[0]}</span><b>${f[1]}</b><p>${f[2]}</p></div>`).join("");
}

/* gallery */
let cat = "All", tier = "all", shown = PAGE_SIZE;
const TIERS = [
  {id:"all", name:"All", sub:"Any budget", match:() => true},
  {id:"basic", name:"Basic", sub:"₹699 – ₹999", match:p => p <= 1199},
  {id:"premium", name:"Premium", sub:"₹1,499", match:p => p === 1499},
  {id:"signature", name:"Signature", sub:"from ₹2,000", match:p => p >= 2000}
];
if (grid) {
  const counts = SAMPLES.reduce((m, s) => (m[s.cat] = (m[s.cat] || 0) + 1, m), {});
  $("#tabs").innerHTML = ["All", ...new Set(SAMPLES.map(s => s.cat))].map(c =>
    `<button class="tab${c==="All"?" on":""}" data-c="${c}">${c} <span class="cnt">${c==="All"?SAMPLES.length:counts[c]}</span></button>`
  ).join("");
  $("#tabs").onclick = e => { const b = e.target.closest(".tab"); if (!b) return; cat = b.dataset.c; shown = PAGE_SIZE; document.querySelectorAll(".tab").forEach(t => t.classList.toggle("on", t === b)); render(); };
  $("#tiers").innerHTML = TIERS.map(t =>
    `<button class="tier${t.id==="all"?" on":""}" data-t="${t.id}"><b>${t.name}</b><small>${t.sub}</small></button>`
  ).join("");
  $("#tiers").onclick = e => { const b = e.target.closest(".tier"); if (!b) return; tier = b.dataset.t; shown = PAGE_SIZE; document.querySelectorAll(".tier").forEach(t => t.classList.toggle("on", t === b)); render(); };
  $("#q").oninput = () => { shown = PAGE_SIZE; render(); };
}

/* load the live invitation inside the phone, scaled like a 390px-wide phone */
function fit(screen) {
  const f = screen.querySelector("iframe"); if (!f || !screen.clientWidth) return;
  const k = screen.clientWidth / 390;
  f.style.width = "390px"; f.style.height = screen.clientHeight / k + "px"; f.style.transform = `scale(${k})`;
}
function mountIframe(screen) {
  if (!screen || !screen.dataset.url || screen.querySelector("iframe")) return;
  const f = document.createElement("iframe");
  f.title = "Live preview";
  f.src = screen.dataset.url;
  screen.append(f);
  fit(screen);
  requestAnimationFrame(() => fit(screen));
}
function goLive(btn) {
  const screen = btn.closest(".screen");
  mountIframe(screen);
  const openLink = document.createElement("a");
  openLink.className = "open";
  openLink.href = screen.dataset.url;
  openLink.target = "_blank";
  openLink.rel = "noopener";
  openLink.textContent = "Show in new tab ↗";
  btn.replaceWith(openLink);
}
addEventListener("resize", () => document.querySelectorAll(".screen").forEach(fit));
addEventListener("load", () => document.querySelectorAll(".screen").forEach(fit));
const mq = matchMedia("(max-width:820px)");
const newTab = s => (s.mode || MODE) === "newtab" || ((s.mode || MODE) === "auto" && mq.matches);
mq.addEventListener("change", () => { if (grid) render(); document.querySelectorAll(".screen").forEach(fit); });
if (grid) {
  grid.onclick = e => {
    const b = e.target.closest(".live"); if (!b) return;
    const url = b.closest(".screen").dataset.url;
    newTab({mode: b.dataset.mode}) ? window.open(url, "_blank", "noopener") : goLive(b);
  };
}

function render() {
  const q = $("#q").value.trim().toLowerCase();
  const tierFn = (TIERS.find(t => t.id === tier) || TIERS[0]).match;
  const list = SAMPLES.filter(s => (cat === "All" || s.cat === cat) && tierFn(s.price || DEFAULT_PRICE) && (s.bride + s.groom).toLowerCase().includes(q));
  const visible = list.slice(0, shown);
  grid.innerHTML = visible.length ? visible.map(s => {
    const label = s.bride && s.groom ? `${s.bride} &amp; ${s.groom}` : (s.bride || s.groom);
    const waLabel = s.bride && s.groom ? `${s.bride} & ${s.groom}` : (s.bride || s.groom);
    const priceStr = `₹${(s.price || DEFAULT_PRICE).toLocaleString("en-IN")}`;
    return `
  <article class="card">
    <div class="phone"><div class="screen" data-url="${s.url}">
      ${s.img ? `<img src="${s.img}" alt="${label}" loading="lazy" decoding="async">` : `<div class="fb"><small>${s.cat}</small>${s.bride && s.groom ? `<b>${s.bride}</b><span>&amp;</span><b>${s.groom}</b>` : `<b>${s.bride || s.groom}</b>`}</div>`}
      ${s.url ? (newTab(s)
        ? `<a class="open" href="${s.url}" target="_blank" rel="noopener">Show in new tab ↗</a>`
        : `<button class="live" data-mode="embed">Live preview</button>`) : ""}
    </div></div>
    <div class="meta">
      <div><div class="names">${s.bride && s.groom ? `${s.bride} <span>&amp;</span> ${s.groom}` : (s.bride || s.groom)}</div><div class="cat">${s.cat}</div></div>
      <div class="price">${priceStr}</div>
    </div>
    <a class="wa" target="_blank" rel="noopener" href="${wa(`Hi! I like the ${waLabel} (${s.cat} - ${priceStr}) invitation. I'd like something similar.`)}">💬 Order on WhatsApp</a>
  </article>`;
  }).join("") : `<div class="empty">No samples match. Try another category or name.</div>`;
  const more = $("#more");
  const rest = list.length - visible.length;
  more.style.display = rest > 0 ? "inline-flex" : "none";
  more.textContent = rest > 0 ? `Show more (${rest})` : "Show more";
}
if (grid) {
  $("#more").onclick = () => { shown += PAGE_SIZE; render(); };
  render();
}
addEventListener("scroll", () => $(".nav").classList.toggle("s", scrollY > 10), {passive:true});

/* wedding album page: auto-load live previews when album page opens */
const albumScreens = document.querySelectorAll("[data-album-live]");
if (albumScreens.length) {
  albumScreens.forEach(screen => {
    mountIframe(screen);
    if (!screen.querySelector(".open")) {
      const openLink = document.createElement("a");
      openLink.className = "open";
      openLink.href = screen.dataset.url;
      openLink.target = "_blank";
      openLink.rel = "noopener";
      openLink.textContent = "Show in new tab ↗";
      screen.append(openLink);
    }
  });
}
