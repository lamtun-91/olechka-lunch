(() => {
"use strict";
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const canHover = matchMedia("(hover: hover) and (pointer: fine)").matches;

/* ---------- floating background emoji ---------- */
const bg = $(".bg-emoji");
["💖","🥂","🍝","⭐","🥟","🕵️‍♀️","🍷","✨"].forEach((e, i) => {
  const s = document.createElement("span");
  s.textContent = e;
  s.style.left = (i * 13 + 4) + "%";
  s.style.animationDuration = (16 + i * 3) + "s";
  s.style.animationDelay = (-i * 4) + "s";
  bg.appendChild(s);
});

/* ---------- restaurant data ---------- */
// Prices/items from each restaurant's own published menu (Dec 2026). Menus rotate, so always "highlights".
const R = [
  { id: "fin-and-fino", name: "Fin & Fino", tag: "Seafood house", addr: "135 Levine Ave of the Arts",
    hours: "Lunch Mon–Thu from 11:30 AM", days: [1,2,3,4], daysNote: "Fin & Fino does lunch Mon–Thu 🐟",
    colors: ["#0b3a5b", "#12a3b4"], glyph: "fish",
    menu: [["Furikake Fries","$12"],["Tuna & Salmon Poke","$20"],["PEI Mussels, saffron broth","$22"],["Buffalo Calamari","$18"],["Crab Casarecce","$24"],["Cajun Oysters Rockefeller (6)","$28"]] },
  { id: "roosters", name: "Rooster's", tag: "Wood-fired kitchen", addr: "Bank of America Center area, Uptown",
    hours: "Open daily from 11 AM", days: [0,1,2,3,4,5,6], daysNote: "",
    colors: ["#b3261e", "#ff8a3d"], glyph: "flame",
    menu: [["Little Gem Caesar","$16"],["Noble's Tomato Bisque","$9 / $13"],["Wood-fired Chicken Pizza","$26"],["Pasture-Raised Burger","$24"],["Wood-Fired Chicken (half)","$27"],["Mac & Cheese","$15"]] },
  { id: "coquette", name: "Coquette", tag: "French buvette", addr: "101 S Tryon St",
    hours: "Weekday lunch 11 AM–3 PM", days: [1,2,3,4,5], daysNote: "Coquette's lunch is Mon–Fri 🥐",
    colors: ["#f7b6cc", "#e5688f"], glyph: "bow", dark: true,
    menu: [["Le Menu du Midi: 3-course prix fixe","$36"],["Starter: goat cheese salad / soup / mini seafood tower",""],["Steak Haché au Poivre + frites",""],["Poulet du Marché · Coquette Ratatouille",""],["Dessert: almond financier or glace",""],["Oysters on the half shell (6)","$24"]] },
  { id: "luce", name: "Luce", tag: "Italian", addr: "Truist Center Plaza, Uptown",
    hours: "Weekday lunch", days: [1,2,3,4,5], daysNote: "Luce lunch is Mon–Fri 🍝",
    colors: ["#14532d", "#c9a227"], glyph: "sun",
    menu: [["Spaghetti alla Carbonara","$19.95"],["Lasagna Emiliana","$21.95"],["Agnolotti Piemontese (short rib)","$22.95"],["Burrata con Prosciutto","$19.95"],["Gnocchi alla Sorrentina","$19.95"],["Pollo alla Parmigiana","$21.95"]] },
  { id: "moa", name: "MOA", tag: "Korean BBQ", addr: "128 S Tryon St",
    hours: "Lunch Tue–Sat from 11–11:30 AM · Sun 11:30 AM · closed Mon", days: [0,2,3,4,5,6], daysNote: "MOA is closed Mondays 🥢",
    colors: ["#1f1f24", "#e2362b"], glyph: "moa",
    menu: [["Mandoo (veggie dumplings)","$9"],["Tteokbokki Rose (creamy, w/ shrimp)","$13"],["Dakkangjeong (sweet-spicy chicken)","$11"],["Crispy Cauliflower","$12"],["Japchae glass noodles","$12"],["Beef Bulgogi (BBQ)","$32"]] },
];
const byId = Object.fromEntries(R.map((r) => [r.id, r]));

function logoSVG(r) {
  const [a, b] = r.colors; const gid = "g" + r.id.replace(/\W/g, "");
  const fg = r.dark ? "#7a1238" : "#fff";
  const g = {
    fish: '<path d="M14 50c10-18 26-24 42-14 3 2 6 5 8 8-2 3-5 6-8 8-16 10-32 4-42-14z" fill="none" stroke="'+fg+'" stroke-width="3.5" stroke-linejoin="round"/><circle cx="46" cy="44" r="2.6" fill="'+fg+'"/><path d="M14 50 4 40M14 50 4 60" stroke="'+fg+'" stroke-width="3.5" stroke-linecap="round"/><text x="50" y="86" text-anchor="middle" font-family="Nunito,Arial" font-weight="900" font-size="15" fill="'+fg+'">FIN &amp; FINO</text>',
    flame: '<path d="M50 14c4 14 20 22 20 42a20 20 0 0 1-40 0c0-10 6-14 8-22 4 4 6 8 8 10 0-10 0-20 4-30z" fill="#ffd166" stroke="'+fg+'" stroke-width="3" stroke-linejoin="round"/><path d="M50 50c3 7 9 10 9 18a9 9 0 0 1-18 0c0-5 5-8 9-18z" fill="#ff6b35"/><text x="50" y="93" text-anchor="middle" font-family="Nunito,Arial" font-weight="900" font-size="13" fill="'+fg+'">ROOSTER\u2019S</text>',
    bow: '<path d="M50 40c-10-14-30-14-32-2s14 18 32 2zM50 40c10-14 30-14 32-2s-14 18-32 2z" fill="#e5688f" stroke="'+fg+'" stroke-width="3" stroke-linejoin="round"/><circle cx="50" cy="40" r="6" fill="#fff" stroke="'+fg+'" stroke-width="3"/><path d="M46 46 38 68M54 46l8 22" stroke="'+fg+'" stroke-width="3" stroke-linecap="round"/><text x="50" y="90" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-weight="700" font-size="17" fill="'+fg+'">Coquette</text>',
    sun: '<circle cx="50" cy="42" r="15" fill="#ffd54a"/><g stroke="#ffd54a" stroke-width="4" stroke-linecap="round"><path d="M50 14v8M50 62v8M22 42h8M70 42h8M30 22l6 6M64 56l6 6M70 22l-6 6M36 56l-6 6"/></g><text x="50" y="90" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="20" letter-spacing="4" fill="#ffe9a8">LUCE</text>',
    moa: '<circle cx="50" cy="38" r="22" fill="#e2362b"/><path d="M34 50c8 6 24 6 32 0" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/><text x="50" y="43" text-anchor="middle" font-family="Nunito,Arial" font-weight="900" font-size="22" fill="#fff">MOA</text><text x="50" y="86" text-anchor="middle" font-family="Nunito,Arial" font-weight="900" font-size="12.5" fill="#fff" letter-spacing="1">KOREAN BBQ</text>',
  }[r.glyph];
  return '<svg viewBox="0 0 100 100" role="img" aria-label="' + esc(r.name) + ' logo" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + a + '"/><stop offset="1" stop-color="' + b + '"/></linearGradient></defs><rect width="100" height="100" fill="url(#' + gid + ')"/>' + g + "</svg>";
}

/* ---------- state + nav ---------- */
const state = { restaurant: null, date: null, time: null, rating: 5, ratingLabel: "", note: "", dodges: 0 };
function show(id) {
  $$(".screen").forEach((s) => s.classList.toggle("active", s.id === id));
  scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });
}
$$("[data-back]").forEach((b) => b.addEventListener("click", () => show(b.dataset.back)));

function confetti(emojis = ["💖","⭐","🥂","✨","🍝"], n = 28) {
  for (let i = 0; i < n; i++) {
    const c = document.createElement("div");
    c.className = "confetti"; c.textContent = emojis[i % emojis.length];
    c.style.left = Math.random() * 100 + "vw";
    c.style.animationDuration = 2 + Math.random() * 2.2 + "s";
    c.style.animationDelay = Math.random() * 0.6 + "s";
    document.body.appendChild(c); setTimeout(() => c.remove(), 5200);
  }
}

/* ---------- Screen 1: runaway No ---------- */
const arena = $("#arena"), yes = $("#btn-yes"), no = $("#btn-no"), whisper = $("#whisper");
const MAX_DODGES = 5;
const lines = [
  "Nice try, Агент Олечка 👀",
  "KGB HQ denied that click 🛑",
  "Resistance is futile… 🫡",
  "We know where you live (it's cute) 🏠",
  "Fine, the button is defecting. Only Yes remains. 🫣",
];
let noPos = { x: 0, y: 0 }, lastDodge = 0, hidden = false;
function rect(el) { return { w: el.offsetWidth, h: el.offsetHeight }; }
function place(el, x, y, extra = "") { el.style.transform = "translate(" + x + "px," + y + "px) " + extra; }
function layout() {
  const A = arena.getBoundingClientRect(), y = rect(yes), n = rect(no);
  const yx = (A.width - y.w) / 2, yy = A.height / 2 - y.h / 2;
  place(yes, yx, yy);
  if (hidden) place(no, yx + (y.w - n.w) / 2, yy + (y.h - n.h) / 2, "scale(.55)");
  else if (state.dodges === 0) { noPos = { x: (A.width - n.w) / 2, y: A.height - n.h - 14 }; place(no, noPos.x, noPos.y); }
  else place(no, Math.min(noPos.x, A.width - n.w), Math.min(noPos.y, A.height - n.h));
}
function dodge(e) {
  if (hidden) return;
  if (e) { e.preventDefault && e.preventDefault(); }
  const now = performance.now();
  if (now - lastDodge < 420) return; // one dodge per hop
  lastDodge = now; state.dodges++;
  whisper.textContent = lines[Math.min(state.dodges, lines.length) - 1];
  whisper.classList.remove("shake"); void whisper.offsetWidth; whisper.classList.add("shake");
  const A = arena.getBoundingClientRect(), y = rect(yes), n = rect(no);
  if (state.dodges >= MAX_DODGES) {
    hidden = true;
    const yx = (A.width - y.w) / 2, yy = A.height / 2 - y.h / 2;
    place(no, yx + (y.w - n.w) / 2, yy + (y.h - n.h) / 2, "scale(.55)");
    setTimeout(() => no.classList.add("hidden-behind"), 420);
    yes.classList.add("big");
    return;
  }
  const yr = { x: (A.width - y.w) / 2, y: A.height / 2 - y.h / 2, w: y.w, h: y.h };
  let best = null;
  for (let i = 0; i < 40; i++) {
    const x = 6 + Math.random() * Math.max(1, A.width - n.w - 12);
    const yy = 6 + Math.random() * Math.max(1, A.height - n.h - 12);
    const overlapsYes = x < yr.x + yr.w + 12 && x + n.w > yr.x - 12 && yy < yr.y + yr.h + 12 && yy + n.h > yr.y - 12;
    const far = Math.hypot(x - noPos.x, yy - noPos.y) > 90;
    if (!overlapsYes && far) { best = { x, y: yy }; break; }
  }
  if (!best) best = { x: noPos.x < A.width / 2 ? A.width - n.w - 8 : 8, y: noPos.y < A.height / 2 ? A.height - n.h - 8 : 8 };
  noPos = best; place(no, best.x, best.y, "rotate(" + (Math.random() * 16 - 8) + "deg)");
}
no.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") dodge(e); });
no.addEventListener("pointerdown", dodge);
no.addEventListener("touchstart", dodge, { passive: false });
no.addEventListener("click", dodge);
no.addEventListener("focus", dodge);
addEventListener("resize", layout);
addEventListener("load", layout); layout();
document.fonts && document.fonts.ready.then(layout);

yes.addEventListener("click", () => {
  $("#modal").hidden = false; confetti(); $("#modal-go").focus();
});
$("#modal-go").addEventListener("click", () => { $("#modal").hidden = true; show("s-places"); });

/* ---------- Screen 3: tiles + menu peek ---------- */
const tiles = $("#tiles"), pop = $("#popover"), sheetWrap = $("#sheet-wrap");
tiles.innerHTML = R.map((r) => '<button type="button" class="tile" data-id="' + r.id + '">' +
  '<span class="logo">' + logoSVG(r) + "</span>" +
  '<span class="name">' + esc(r.name) + '</span><span class="tag">' + esc(r.tag) + "</span>" +
  '<span class="peek">' + (canHover ? "Hover to peek 👀" : "Tap to peek 👀") + "</span></button>").join("");

function menuHTML(r) {
  const egg = r.id === "fin-and-fino"
    ? '<div class="fin-egg"><span class="e">🙄😂</span><b>REALLY?<br>Fin again?!</b></div>' : "";
  return egg + '<div class="mhead"><span class="logo">' + logoSVG(r) + '</span><div><b>' + esc(r.name) + "</b><small>" + esc(r.addr) + "</small></div></div>" +
    '<ul class="menu">' + r.menu.map(([n, p]) => "<li><span>" + esc(n) + "</span><span>" + esc(p) + "</span></li>").join("") + "</ul>" +
    '<p class="mfoot">🕒 ' + esc(r.hours) + " · Menu highlights, seasonal &amp; subject to change.</p>";
}
function showPop(tile) {
  const r = byId[tile.dataset.id];
  pop.innerHTML = menuHTML(r); pop.hidden = false;
  const t = tile.getBoundingClientRect(), p = pop.getBoundingClientRect();
  let x = t.right + 12; if (x + p.width > innerWidth - 8) x = t.left - p.width - 12;
  if (x < 8) x = Math.max(8, Math.min(innerWidth - p.width - 8, t.left + t.width / 2 - p.width / 2));
  let y = t.top + t.height / 2 - p.height / 2;
  y = Math.max(8, Math.min(innerHeight - p.height - 8, y));
  pop.style.left = x + "px"; pop.style.top = y + "px";
  if (r.id === "fin-and-fino") tile.classList.add("shake");
}
function hidePop(tile) { pop.hidden = true; tile && tile.classList.remove("shake"); }
let sheetFor = null;
function openSheet(id) {
  sheetFor = id; $("#sheet-body").innerHTML = menuHTML(byId[id]);
  $("#sheet-pick").textContent = id === "fin-and-fino" ? "Yes, Fin again 🐟😅" : "Pick this spot ✅";
  sheetWrap.hidden = false;
}
const closeSheet = () => { sheetWrap.hidden = true; };
$("#sheet-x").addEventListener("click", closeSheet);
$("#sheet-backdrop").addEventListener("click", closeSheet);
$("#sheet-pick").addEventListener("click", () => { choose(sheetFor); closeSheet(); });

function choose(id) {
  if (state.restaurant !== id) { state.date = null; state.time = null; }
  state.restaurant = id;
  $$(".tile").forEach((t) => t.classList.toggle("selected", t.dataset.id === id));
  $("#bar-places-text").textContent = byId[id].name + (id === "fin-and-fino" ? " 🙄 (again)" : " ✔");
  $("#go-places").disabled = false;
}
$$(".tile").forEach((t) => {
  if (canHover) {
    t.addEventListener("pointerenter", () => showPop(t));
    t.addEventListener("pointerleave", () => hidePop(t));
    t.addEventListener("focus", () => showPop(t));
    t.addEventListener("blur", () => hidePop(t));
    t.addEventListener("click", () => choose(t.dataset.id));
  } else {
    t.addEventListener("click", () => openSheet(t.dataset.id));
  }
});
addEventListener("scroll", () => { pop.hidden = true; }, { passive: true });
$("#go-places").addEventListener("click", () => { pop.hidden = true; buildWhen(); show("s-when"); });

/* ---------- Screen 4: calendar ---------- */
const FIRST = new Date(2026, 11, 14), LAST = new Date(2027, 0, 15);
const HOLIDAYS = { "2026-12-25": "🎄", "2027-01-01": "🥂" };
const iso = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
const TIMES = ["11:30 AM", "12:00 PM", "12:30 PM", "1:00 PM", "1:30 PM", "2:00 PM"];
const prettyDate = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" }); };
function buildWhen() {
  const r = byId[state.restaurant];
  $("#when-note").textContent = "Next week through Jan 15 · " + (r.daysNote || r.name + " is open daily for lunch");
  const cal = $("#calendar"); cal.innerHTML = "";
  const todayIso = iso(new Date());
  for (const [yr, mo] of [[2026, 11], [2027, 0]]) {
    const wrap = document.createElement("div"); wrap.className = "month";
    wrap.innerHTML = "<h3>" + new Date(yr, mo, 1).toLocaleDateString("en-US", { month: "long", year: "numeric" }) + "</h3>";
    const grid = document.createElement("div"); grid.className = "cal";
    ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].forEach((d, i) => { const e = document.createElement("div"); e.className = "dow" + (i > 4 ? " we" : ""); e.textContent = d; grid.appendChild(e); });
    const firstVisible = new Date(Math.max(new Date(yr, mo, 1), FIRST));
    const lastVisible = new Date(Math.min(new Date(yr, mo + 1, 0), LAST));
    const lead = (firstVisible.getDay() + 6) % 7;
    for (let i = 0; i < lead; i++) grid.appendChild(document.createElement("div"));
    for (let d = new Date(firstVisible); d <= lastVisible; d.setDate(d.getDate() + 1)) {
      const k = iso(d), dow = d.getDay(), we = dow === 0 || dow === 6;
      const b = document.createElement("button"); b.type = "button"; b.dataset.date = k;
      b.className = "day" + (we ? " we" : "") + (k === todayIso ? " today" : "") + (state.date === k ? " sel" : "");
      const closed = !r.days.includes(dow) || HOLIDAYS[k] || k < todayIso;
      b.disabled = !!closed;
      b.innerHTML = d.getDate() + (HOLIDAYS[k] ? "<small>" + HOLIDAYS[k] + "</small>" : "");
      b.setAttribute("aria-label", prettyDate(k) + (closed ? " (unavailable)" : ""));
      b.addEventListener("click", () => { state.date = k; $$(".day").forEach((x) => x.classList.toggle("sel", x.dataset.date === k)); $("#times-wrap").hidden = false; updateWhen(); $("#times-wrap").scrollIntoView({ behavior: "smooth", block: "center" }); });
      grid.appendChild(b);
    }
    wrap.appendChild(grid); cal.appendChild(wrap);
  }
  const t = $("#times"); t.innerHTML = TIMES.map((x) => '<button type="button" class="time' + (state.time === x ? " sel" : "") + '" data-t="' + x + '">' + x + "</button>").join("");
  $$(".time", t).forEach((b) => b.addEventListener("click", () => { state.time = b.dataset.t; $$(".time").forEach((x) => x.classList.toggle("sel", x === b)); updateWhen(); }));
  $("#times-wrap").hidden = !state.date;
  updateWhen();
}
function updateWhen() {
  const ok = state.date && state.time;
  $("#go-when").disabled = !ok;
  $("#bar-when-text").textContent = ok ? prettyDate(state.date).replace(/^\w+, /, (m) => m) + " · " + state.time : state.date ? "Now pick a time…" : "Pick a day…";
}
$("#go-when").addEventListener("click", () => show("s-survey"));

/* ---------- Screen 5: survey ---------- */
const LABELS = ["Perfectly normal 🙂","Slightly sus 🤨","Mildly adorable 🥰","Cute 😊","Cute but unhinged 🥴","Getting weird 😵‍💫","Very KGB 🕵️","Full KGB Psyop 🛰️","Absolutely unhinged 🤪","10/10 Peak Romance 💘"];
const FACES = ["🙂","🤨","🥰","😊","🥴","😵‍💫","🕵️‍♀️","🛰️","🤪","💘"];
const slider = $("#ridiculous");
const PRESETS = [[2,"Totally normal 🙂"],[5,"Cute but unhinged 🥴"],[8,"Full KGB Psyop 🕵️"],[10,"10/10 Peak Romance 💘"]];
$("#presets").innerHTML = PRESETS.map(([v, l]) => '<button type="button" class="chip" data-v="' + v + '">' + l + "</button>").join("");
function setRating(v) {
  state.rating = v; state.ratingLabel = LABELS[v - 1];
  $("#meter-num").textContent = v; $("#meter-label").textContent = LABELS[v - 1]; $("#meter-face").textContent = FACES[v - 1];
  $("#meter-face").style.transform = "scale(" + (0.9 + v * 0.045) + ")";
  slider.value = v;
  $$(".chip").forEach((c) => c.classList.toggle("sel", Number(c.dataset.v) === v));
}
slider.addEventListener("input", () => setRating(Number(slider.value)));
$$(".chip").forEach((c) => c.addEventListener("click", () => setRating(Number(c.dataset.v))));
setRating(5);

/* ---------- Screen 6: submit ---------- */
async function submit() {
  const r = byId[state.restaurant];
  const payload = { restaurant: state.restaurant, date: state.date, time: state.time, ridiculous: state.rating, ridiculousLabel: state.ratingLabel, note: $("#note").value.trim(), noDodges: state.dodges };
  const btn = $("#go-submit"); btn.disabled = true; btn.textContent = "Transmitting… 📡";
  let ok = false;
  try {
    const res = await fetch("/api/submit", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload) });
    ok = res.ok;
  } catch (_) { ok = false; }
  btn.disabled = false; btn.textContent = "Transmit to HQ 📡";
  const dl = $("#dossier");
  dl.innerHTML = [["Agent", "Олечка 🕵️‍♀️"], ["Location", r.name], ["Date", prettyDate(payload.date)], ["Time", payload.time], ["Ridiculousness", payload.ridiculous + "/10 · " + payload.ridiculousLabel]]
    .concat(payload.note ? [["Notes", payload.note]] : []).map(([k, v]) => "<dt>" + esc(k) + "</dt><dd>" + esc(v) + "</dd>").join("");
  $("#stamp-ok").textContent = ok ? "MISSION ACCEPTED" : "TRANSMISSION JAMMED";
  $("#stamp-ok").style.color = ok ? "" : "var(--red)"; $("#stamp-ok").style.borderColor = ok ? "" : "var(--red)";
  $("#done-title").textContent = ok ? "Dossier transmitted to HQ" : "Oops, HQ didn't get that";
  $("#done-emoji").textContent = ok ? "💌" : "📡";
  $("#done-sub").textContent = ok ? "Агент Олечка, your orders are confirmed. See you at lunch! 🥰" : "The signal got jammed. Tap retry, or just text Tung your picks. 😅";
  $("#done-foot").textContent = ok ? "Encrypted and delivered. Don't tell anyone. 🤫" : "";
  $("#retry").hidden = ok;
  show("s-done"); if (ok) confetti(["💖","🥂","⭐","🍝","✨","🕵️‍♀️"], 36);
}
$("#go-submit").addEventListener("click", submit);
$("#retry").addEventListener("click", submit);
})();
