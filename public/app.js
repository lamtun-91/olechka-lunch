(() => {
"use strict";
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const canHover = matchMedia("(hover: hover) and (pointer: fine)").matches;

/* ---------- restaurants ---------- */
// Items and prices come from each restaurant's own published menu (Dec 2026). Menus rotate, so these are highlights.
const R = [
  { id: "fin-and-fino", name: "Fin & Fino", cuisine: "Seafood house", addr: "135 Levine Ave of the Arts",
    hours: "Lunch Mon–Thu from 11:30 AM", days: [1,2,3,4], daysNote: "Fin & Fino serves lunch Monday to Thursday.",
    menu: [["Furikake Fries","$12"],["Tuna & Salmon Poke","$20"],["PEI Mussels, saffron broth","$22"],["Buffalo Calamari","$18"],["Crab Casarecce","$24"],["Oysters Rockefeller (6)","$28"]] },
  { id: "roosters", name: "Rooster's", cuisine: "Wood-fired", addr: "Uptown, near the Spectrum Center",
    hours: "Open daily from 11 AM", days: [0,1,2,3,4,5,6], daysNote: "",
    menu: [["Little Gem Caesar","$16"],["Noble's Tomato Bisque","$9 / $13"],["Wood-fired Chicken Pizza","$26"],["Pasture-Raised Burger","$24"],["Wood-Fired Chicken (half)","$27"],["Mac & Cheese","$15"]] },
  { id: "coquette", name: "Coquette", cuisine: "French buvette", addr: "101 S Tryon St",
    hours: "Weekday lunch 11 AM–3 PM", days: [1,2,3,4,5], daysNote: "Coquette serves lunch Monday to Friday.",
    menu: [["Le Menu du Midi, three courses","$36"],["Goat cheese salad · soup · petit plateau",""],["Steak haché au poivre, frites",""],["Poulet du marché · ratatouille",""],["Almond financier · glace",""],["Oysters on the half shell (6)","$24"]] },
  { id: "luce", name: "Luce", cuisine: "Italian", addr: "Truist Center Plaza",
    hours: "Weekday lunch", days: [1,2,3,4,5], daysNote: "Luce serves lunch Monday to Friday.",
    menu: [["Spaghetti alla Carbonara","$19.95"],["Lasagna Emiliana","$21.95"],["Agnolotti Piemontese","$22.95"],["Burrata con Prosciutto","$19.95"],["Gnocchi alla Sorrentina","$19.95"],["Pollo alla Parmigiana","$21.95"]] },
  { id: "moa", name: "MOA", cuisine: "Korean BBQ", addr: "128 S Tryon St",
    hours: "Lunch Tue–Sat from 11–11:30 AM · Sun from 11:30 · closed Mon", days: [0,2,3,4,5,6], daysNote: "MOA is closed on Mondays.",
    menu: [["Mandoo, veggie dumplings","$9"],["Tteokbokki Rose, with shrimp","$13"],["Dakkangjeong, sweet-spicy chicken","$11"],["Crispy Cauliflower","$12"],["Japchae glass noodles","$12"],["Beef Bulgogi","$32"]] },
];
const byId = Object.fromEntries(R.map((r) => [r.id, r]));

// Minimal monochrome crests (espresso / slate / cream with champagne-gold hairlines)
function crest(r) {
  const G = "#B8965A", I = "#FDFBF7", F = 'font-family="Cormorant Garamond,Georgia,serif"';
  const frame = (bg, stroke) => '<rect width="100" height="100" fill="' + bg + '"/><rect x="5" y="5" width="90" height="90" fill="none" stroke="' + stroke + '" stroke-width=".9"/>';
  const art = {
    "fin-and-fino": frame("#1A1816", G) +
      '<text x="50" y="52" text-anchor="middle" ' + F + ' font-style="italic" font-weight="500" font-size="34" fill="' + G + '">F&amp;F</text>' +
      '<path d="M22 66q7-6 14 0t14 0 14 0 14 0" fill="none" stroke="' + I + '" stroke-width="1.1" opacity=".75"/>' +
      '<text x="50" y="84" text-anchor="middle" font-family="Inter,Arial" font-size="5.2" letter-spacing="2.4" fill="' + I + '" opacity=".7">FIN &amp; FINO</text>',
    "roosters": frame("#3B4147", G) +
      '<path d="M50 14c3 7 10 9 10 17a10 10 0 0 1-20 0c0-4 3-6 4-10 2 2 3 4 4 5 1-4 1-8 2-12z" fill="none" stroke="' + G + '" stroke-width="1.2" stroke-linejoin="round"/>' +
      '<text x="50" y="68" text-anchor="middle" ' + F + ' font-weight="600" font-size="38" fill="' + I + '">R</text>' +
      '<text x="50" y="84" text-anchor="middle" font-family="Inter,Arial" font-size="5.2" letter-spacing="2.4" fill="' + G + '">ROOSTER\u2019S</text>',
    "coquette": frame("#EFE6D6", G) +
      '<path d="M50 34c-8-12-24-12-24-3s14 10 24 3zM50 34c8-12 24-12 24-3s-14 10-24 3z" fill="none" stroke="#7A1E2C" stroke-width="1.3" stroke-linejoin="round"/>' +
      '<circle cx="50" cy="34" r="3" fill="#7A1E2C"/><path d="M48 37l-6 14M52 37l6 14" stroke="#7A1E2C" stroke-width="1.2" stroke-linecap="round"/>' +
      '<text x="50" y="76" text-anchor="middle" ' + F + ' font-style="italic" font-weight="600" font-size="22" fill="#1A1816">Coquette</text>',
    "luce": frame("#1A1816", G) +
      '<circle cx="50" cy="40" r="11" fill="none" stroke="' + G + '" stroke-width="1.3"/>' +
      '<g stroke="' + G + '" stroke-width="1.1" stroke-linecap="round"><path d="M50 19v6M50 55v6M29 40h6M65 40h6M35 25l4 4M61 51l4 4M65 25l-4 4M39 51l-4 4"/></g>' +
      '<text x="50" y="82" text-anchor="middle" ' + F + ' font-weight="500" font-size="20" letter-spacing="6" fill="' + I + '">LUCE</text>',
    "moa": frame("#454B52", G) +
      '<path d="M71 31A26 26 0 1 0 74 50" fill="none" stroke="' + G + '" stroke-width="2.4" stroke-linecap="round"/>' +
      '<text x="50" y="57" text-anchor="middle" ' + F + ' font-weight="600" font-size="22" letter-spacing="3" fill="' + I + '">MOA</text>' +
      '<text x="50" y="86" text-anchor="middle" font-family="Inter,Arial" font-size="5.2" letter-spacing="2.4" fill="' + G + '">KOREAN BBQ</text>',
  }[r.id];
  return '<svg viewBox="0 0 100 100" role="img" aria-label="' + esc(r.name) + ' crest" xmlns="http://www.w3.org/2000/svg">' + art + "</svg>";
}

/* ---------- state + nav ---------- */
const state = { restaurant: null, date: null, time: null, rating: 5, ratingLabel: "", dodges: 0 };
function show(id) {
  $$(".screen").forEach((s) => s.classList.toggle("active", s.id === id));
  scrollTo(0, 0);
}
$$("[data-back]").forEach((b) => b.addEventListener("click", () => show(b.dataset.back)));

/* ---------- Screen 1: the runaway No ---------- */
const arena = $("#arena"), yes = $("#btn-yes"), no = $("#btn-no"), quip = $("#quip");
const MAX_DODGES = 5;
const lines = [
  "Bold of you to assume that was an option.",
  "Too slow. It saw you coming.",
  "It's playing hard to get. Unlike you.",
  "One more try and it files a complaint.",
  "Fine. It's hiding. Only Yes remains. 🫣",
];
let noPos = { x: 0, y: 0 }, lastDodge = 0, hidden = false;
const size = (el) => ({ w: el.offsetWidth, h: el.offsetHeight });
function place(el, x, y, extra = "") { el.style.transform = "translate(" + x + "px," + y + "px) " + extra; }
function yesPos() { const A = arena.getBoundingClientRect(), y = size(yes), n = size(no); return { x: (A.width - (y.w + n.w + 14)) / 2, y: (A.height - y.h) / 2 }; }
function layout() {
  const A = arena.getBoundingClientRect(), y = size(yes), n = size(no), yp = yesPos();
  if (hidden) { const cx = (A.width - y.w) / 2; place(yes, cx, yp.y); place(no, cx + (y.w - n.w) / 2, yp.y + (y.h - n.h) / 2, "scale(.6)"); return; }
  place(yes, yp.x, yp.y);
  if (false) {}
  else if (state.dodges === 0) { noPos = { x: yp.x + y.w + 14, y: yp.y }; place(no, noPos.x, noPos.y); }
  else place(no, Math.min(noPos.x, A.width - n.w), Math.min(noPos.y, A.height - n.h));
}
function dodge(e) {
  if (hidden) return;
  if (e && e.cancelable) e.preventDefault();
  const now = performance.now();
  if (now - lastDodge < 450) return;
  lastDodge = now; state.dodges++;
  quip.textContent = lines[Math.min(state.dodges, lines.length) - 1];
  quip.classList.remove("swap"); void quip.offsetWidth; quip.classList.add("swap");
  const A = arena.getBoundingClientRect(), y = size(yes), n = size(no), yp = yesPos();
  if (state.dodges >= MAX_DODGES) {
    hidden = true;
    const cx = (A.width - y.w) / 2;
    place(yes, cx, yp.y);
    place(no, cx + (y.w - n.w) / 2, yp.y + (y.h - n.h) / 2, "scale(.6)");
    setTimeout(() => no.classList.add("hidden-behind"), 480);
    return;
  }
  let best = null;
  for (let i = 0; i < 50; i++) {
    const x = 4 + Math.random() * Math.max(1, A.width - n.w - 8);
    const yy = 4 + Math.random() * Math.max(1, A.height - n.h - 8);
    const overlap = x < yp.x + y.w + 14 && x + n.w > yp.x - 14 && yy < yp.y + y.h + 14 && yy + n.h > yp.y - 14;
    if (!overlap && Math.hypot(x - noPos.x, yy - noPos.y) > 100) { best = { x, y: yy }; break; }
  }
  if (!best) best = { x: noPos.x < A.width / 2 ? A.width - n.w - 6 : 6, y: noPos.y < A.height / 2 ? A.height - n.h - 6 : 6 };
  noPos = best; place(no, best.x, best.y, "rotate(" + (Math.random() * 10 - 5) + "deg)");
}
no.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") dodge(e); });
no.addEventListener("pointerdown", dodge);
no.addEventListener("touchstart", dodge, { passive: false });
no.addEventListener("click", dodge);
no.addEventListener("focus", dodge);
addEventListener("resize", layout);
addEventListener("load", layout); layout();
document.fonts && document.fonts.ready.then(layout);

yes.addEventListener("click", () => { $("#modal").hidden = false; $("#modal-go").focus(); });
$("#modal-go").addEventListener("click", () => { $("#modal").hidden = true; show("s-places"); });

/* ---------- Screen 3: restaurants + menu peek ---------- */
const tiles = $("#tiles"), pop = $("#popover"), sheetWrap = $("#sheet-wrap");
tiles.innerHTML = R.map((r) => '<button type="button" class="tile" data-id="' + r.id + '"><span class="crest">' + crest(r) + "</span>" +
  '<span class="txt"><span class="name">' + esc(r.name) + '</span><span class="cuisine">' + esc(r.cuisine) + "</span></span>" +
  '<span class="cue">Menu →</span></button>').join("");

function menuHTML(r) {
  const egg = r.id === "fin-and-fino"
    ? '<div class="callout"><span class="em">🙄</span><div><b>REALLY? Fin again?!</b><small>Allowed. But noted.</small></div></div>' : "";
  return egg + '<p class="mname">' + esc(r.name) + '</p><p class="msub">' + esc(r.cuisine) + " · " + esc(r.addr) + "</p>" +
    '<ul class="menu">' + r.menu.map(([n, p]) => "<li><span>" + esc(n) + '</span><span class="lead"></span><span class="price">' + esc(p) + "</span></li>").join("") + "</ul>" +
    '<p class="mfoot">' + esc(r.hours) + ". Menu highlights; seasonal and subject to change.</p>";
}
function showPop(tile) {
  const r = byId[tile.dataset.id];
  pop.innerHTML = menuHTML(r); pop.hidden = false;
  const t = tile.getBoundingClientRect(), c = $("#s-places .card").getBoundingClientRect(), p = pop.getBoundingClientRect();
  let x = c.right + 16;
  if (x + p.width > innerWidth - 8) { x = c.left - p.width - 16; }
  if (x < 8) x = Math.max(8, Math.min(innerWidth - p.width - 8, t.right - p.width - 12));
  const y = Math.max(8, Math.min(innerHeight - p.height - 8, t.top + t.height / 2 - p.height / 2));
  pop.style.left = x + "px"; pop.style.top = y + "px";
  if (r.id === "fin-and-fino") tile.classList.add("shake");
}
function hidePop(tile) { pop.hidden = true; tile && tile.classList.remove("shake"); }
let sheetFor = null;
function openSheet(id) {
  sheetFor = id; $("#sheet-body").innerHTML = menuHTML(byId[id]);
  $("#sheet-pick").textContent = id === "fin-and-fino" ? "Yes, Fin again" : "Choose this restaurant";
  sheetWrap.hidden = false;
}
const closeSheet = () => { sheetWrap.hidden = true; };
$("#sheet-x").addEventListener("click", closeSheet);
$("#sheet-backdrop").addEventListener("click", closeSheet);
$("#sheet-pick").addEventListener("click", () => { choose(sheetFor); closeSheet(); });

function choose(id) {
  if (state.restaurant !== id) { state.date = null; state.time = null; }
  state.restaurant = id;
  $$(".tile").forEach((t) => { t.classList.toggle("selected", t.dataset.id === id); $(".cue", t).textContent = t.dataset.id === id ? "Chosen ✓" : "Menu →"; });
  $("#bar-places-text").textContent = byId[id].name + (id === "fin-and-fino" ? ", again" : "");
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
const HOLIDAYS = { "2026-12-25": "Xmas", "2027-01-01": "New Yr" };
const iso = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
const TIMES = ["11:30 AM", "12:00 PM", "12:30 PM", "1:00 PM", "1:30 PM", "2:00 PM"];
const prettyDate = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" }); };
function buildWhen() {
  const r = byId[state.restaurant];
  $("#when-note").textContent = "Next week through January 15. " + (r.daysNote || r.name + " serves lunch every day.");
  const cal = $("#calendar"); cal.innerHTML = "";
  const todayIso = iso(new Date());
  for (const [yr, mo] of [[2026, 11], [2027, 0]]) {
    const wrap = document.createElement("div"); wrap.className = "month";
    wrap.innerHTML = "<h3>" + new Date(yr, mo, 1).toLocaleDateString("en-US", { month: "long" }) + " <small>" + yr + "</small></h3>";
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
  $("#bar-when-text").textContent = ok ? prettyDate(state.date).replace(/^\w+, /, "") + ", " + state.time : state.date ? "Now a time" : "Choose a day";
}
$("#go-when").addEventListener("click", () => show("s-survey"));

/* ---------- Screen 5: survey ---------- */
const LABELS = ["Perfectly normal","Honestly sweet","Sweet, a bit much","A little extra","Charmingly extra","Cute but unhinged","Properly dramatic","Completely unhinged","Theatre-level","10/10 peak romance"];
const slider = $("#ridiculous");
const PRESETS = [[2,"Honestly sweet 🥹"],[4,"A little extra"],[8,"Completely unhinged 🤪"],[10,"10/10 peak romance 💌"]];
$("#presets").innerHTML = PRESETS.map(([v, l]) => '<button type="button" class="chip" data-v="' + v + '">' + l + "</button>").join("");
function setRating(v) {
  state.rating = v; state.ratingLabel = LABELS[v - 1];
  $("#meter-num").textContent = v; $("#meter-label").textContent = LABELS[v - 1];
  slider.value = v; slider.style.setProperty("--pct", ((v - 1) / 9 * 100) + "%");
  $$(".chip").forEach((c) => c.classList.toggle("sel", Number(c.dataset.v) === v));
}
slider.addEventListener("input", () => setRating(Number(slider.value)));
$$(".chip").forEach((c) => c.addEventListener("click", () => setRating(Number(c.dataset.v))));
setRating(5);

/* ---------- Screen 6: send + confirmation ---------- */
async function submit() {
  const r = byId[state.restaurant];
  const payload = { restaurant: state.restaurant, date: state.date, time: state.time, ridiculous: state.rating, ridiculousLabel: state.ratingLabel, note: $("#note").value.trim(), noDodges: state.dodges };
  const btn = $("#go-submit"); btn.disabled = true; btn.textContent = "Sending…";
  let ok = false;
  try {
    const res = await fetch("/api/submit", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload) });
    ok = res.ok;
  } catch (_) { ok = false; }
  btn.disabled = false; btn.textContent = "Send my answer";
  const rows = [["Guest", "Олечка"], ["Venue", esc(r.name) + "<small>" + esc(r.addr) + "</small>"], ["Date", esc(prettyDate(payload.date))], ["Time", esc(payload.time)],
    ["Verdict", payload.ridiculous + " / 10<small>" + esc(payload.ridiculousLabel) + "</small>"]];
  if (payload.note) rows.push(["Note", "<small style='font-size:15px;color:inherit'>" + esc(payload.note) + "</small>"]);
  $("#details").innerHTML = rows.map(([k, v]) => "<dt>" + k + "</dt><dd>" + (k === "Guest" || k === "Venue" || k === "Verdict" || k === "Note" ? v : v) + "</dd>").join("");
  $("#done-meta").textContent = ok ? "Reservation confirmed · Nº 1214" : "Not quite sent";
  $("#done-title").innerHTML = ok ? "It's a <em>date,</em> Олечка." : "Hmm, that <em>didn't</em> send.";
  $("#done-sub").textContent = ok ? "Your answer is on its way to Tung." : "Tap try again, or just text Tung your picks.";
  $("#done-foot").textContent = ok ? "See you at lunch 🥂" : "";
  $("#done-seal").style.visibility = ok ? "visible" : "hidden";
  $("#retry").hidden = ok;
  show("s-done");
}
$("#go-submit").addEventListener("click", submit);
$("#retry").addEventListener("click", submit);
})();
