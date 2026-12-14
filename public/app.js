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
    menu: ["Furikake Fries","Tuna & Salmon Poke","PEI Mussels, saffron broth","Buffalo Calamari","Crab Casarecce","Oysters Rockefeller (6)"] },
  { id: "bernardins", name: "Bernardin's", cuisine: "American fine dining", addr: "435 S Tryon St",
    hours: "Weekday lunch Mon–Fri 11 AM–2 PM", days: [1,2,3,4,5], daysNote: "Bernardin's serves lunch Monday to Friday.",
    menu: ["Lump Crabcakes","Fried Calamari, spicy aioli","Goat Cheese Tart","Duck Confit Spring Rolls","Cobb Salad","Lump Crab Cake Sandwich"] },
  { id: "coquette", name: "Coquette", cuisine: "French buvette", addr: "101 S Tryon St",
    hours: "Weekday lunch 11 AM–3 PM", days: [1,2,3,4,5], daysNote: "Coquette serves lunch Monday to Friday.",
    menu: ["Three-course lunch prix fixe","Goat cheese salad · soup · petit plateau","Steak haché au poivre, frites","Poulet du marché · ratatouille","Almond financier · glace","Oysters on the half shell (6)"] },
  { id: "luce", name: "Luce", cuisine: "Italian", addr: "Truist Center Plaza",
    hours: "Weekday lunch", days: [1,2,3,4,5], daysNote: "Luce serves lunch Monday to Friday.",
    menu: ["Spaghetti alla Carbonara","Lasagna Emiliana","Agnolotti Piemontese","Burrata con Prosciutto","Gnocchi alla Sorrentina","Pollo alla Parmigiana"] },
  { id: "mimosa-grill", name: "Mimosa Grill", cuisine: "Southern American", addr: "327 S Tryon St",
    hours: "Lunch Mon–Fri from 11 AM", days: [1,2,3,4,5], daysNote: "Mimosa Grill serves lunch Monday to Friday.",
    menu: ["Seafood Gumbo","Great American Burger","Grilled Chicken Sandwich","Bang Bang Chicken Bowl","Smoked Salmon Salad Wrap","Lemongrass Salmon"] },
  { id: "surprise", name: "Surprise me!!", cuisine: "You pick the day, I pick the spot", addr: "Somewhere delicious in Uptown", surprise: true,
    hours: "Any lunch day works", days: [0,1,2,3,4,5,6], daysNote: "Weekdays work for a surprise.",
    menu: ["Top secret 🤫","Tung's pick, revealed at lunch","Possibly somewhere on this list…","Dress cute, ask no questions"] },
];
const byId = Object.fromEntries(R.map((r) => [r.id, r]));

// Clean tinted logo badges: dark-ink monogram + a tiny line icon on a soft tint
function crest(r) {
  const T = { "fin-and-fino": ["#E3EEF2", "#10394B"], "bernardins": ["#F1E8F5", "#5B2A6E"], "coquette": ["#F8E5EC", "#8A2F4D"], "luce": ["#F4EDD6", "#6B5412"], "mimosa-grill": ["#FBEADB", "#8A4318"], "surprise": ["#FCEFD2", "#8A5A00"] }[r.id];
  const bg = T[0], ink = T[1];
  const H = 'font-family="Plus Jakarta Sans,Inter,Arial,sans-serif" font-weight="800" fill="' + ink + '" text-anchor="middle"';
  const art = {
    "fin-and-fino": '<path d="M26 30q6-5 12 0t12 0 12 0 12 0" fill="none" stroke="' + ink + '" stroke-width="2.4" stroke-linecap="round" opacity=".55"/><text x="50" y="68" ' + H + ' font-size="30" letter-spacing="-1.5">F&amp;F</text>',
    "bernardins": '<path d="M42 18h16l-2 12a6 6 0 0 1-12 0z" fill="none" stroke="' + ink + '" stroke-width="2.4" stroke-linejoin="round" opacity=".6"/><path d="M50 36v8M44 44h12" fill="none" stroke="' + ink + '" stroke-width="2.4" stroke-linecap="round" opacity=".6"/><text x="50" y="80" ' + H + ' font-size="32">B</text>',
    "coquette": '<path d="M50 30c-7-10-21-10-21-2s12 9 21 2zM50 30c7-10 21-10 21-2s-12 9-21 2z" fill="none" stroke="' + ink + '" stroke-width="2.4" stroke-linejoin="round" opacity=".6"/><circle cx="50" cy="30" r="3" fill="' + ink + '" opacity=".6"/><text x="50" y="76" ' + H + ' font-size="38">C</text>',
    "luce": '<circle cx="50" cy="32" r="8" fill="none" stroke="' + ink + '" stroke-width="2.4" opacity=".6"/><g stroke="' + ink + '" stroke-width="2.4" stroke-linecap="round" opacity=".6"><path d="M50 15v5M50 44v5M33 32h5M62 32h5M38 20l3 3M59 41l3 3M62 20l-3 3M41 41l-3 3"/></g><text x="50" y="80" ' + H + ' font-size="30" letter-spacing="1">LUCE</text>',
    "mimosa-grill": '<path d="M50 15v6M43 17l2 5M57 17l-2 5" fill="none" stroke="' + ink + '" stroke-width="2.2" stroke-linecap="round" opacity=".55"/><path d="M36 30h28l-3 13a4 4 0 0 1-4 3H43a4 4 0 0 1-4-3z" fill="none" stroke="' + ink + '" stroke-width="2.2" stroke-linejoin="round" opacity=".55"/><text x="50" y="80" ' + H + ' font-size="24" letter-spacing="0.5">MG</text>',
    "surprise": '<text x="50" y="68" ' + H + ' font-size="58">?</text>',
  }[r.id];
  return '<svg viewBox="0 0 100 100" role="img" aria-label="' + esc(r.name) + ' logo" xmlns="http://www.w3.org/2000/svg"><rect width="100" height="100" fill="' + bg + '"/>' + art + "</svg>";
}

/* ---------- state + nav ---------- */
const state = { restaurant: null, date: null, time: null, invite: null, desk: null, dodges: 0, bookingId: null };
document.body.classList.add("kgb-mode");
track("opener_viewed");
track("screen_view", { screen: "opener" });
function show(id) {
  $$(".screen").forEach((s) => s.classList.toggle("active", s.id === id));
  const dark = id === "s-kgb" || id === "s-jk";
  document.body.classList.toggle("kgb-mode", dark);
  const tc = document.querySelector('meta[name="theme-color"]'); if (tc) tc.setAttribute("content", dark ? "#4A0810" : "#F6F5F2");
  scrollTo(0, 0);
  trackScreen(id);
}
const SCREEN_NAMES = { "s-kgb": "opener", "s-jk": "jk", "s-invite": "invite", "s-places": "restaurants", "s-when": "date_time", "s-done": "confirmation", "s-survey": "question_1", "s-desk": "question_2" };
function trackScreen(id) {
  let name = SCREEN_NAMES[id] || id;
  if (id === "s-done" && !$("#self-destruct").hidden) name = "final";
  track("screen_view", { screen: name });
}
$$("[data-back]").forEach((b) => b.addEventListener("click", () => show(b.dataset.back)));

/* ---------- Screen 0: opener ---------- */
$("#kgb-open").addEventListener("click", () => {
  const k = $("#s-kgb"); k.classList.add("leaving");
  setTimeout(() => { k.classList.remove("leaving"); show("s-jk"); }, 480);
});

/* ---------- Screen 0b: "JK, no spying required" ---------- */
$("#jk-go").addEventListener("click", () => {
  track("go_on_clicked");
  const k = $("#s-jk"); k.classList.add("leaving");
  setTimeout(() => { k.classList.remove("leaving"); show("s-invite"); layout(); }, 480);
});

/* ---------- Screen 1: the runaway No ---------- */
const arena = $("#arena"), yes = $("#btn-yes"), no = $("#btn-no"), quip = $("#quip");
const MAX_DODGES = 5;
const lines = ["That button seems broken..."];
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
  quip.textContent = lines[0];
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
  '<span class="txt"><span class="name">' + esc(r.name) + '</span><span class="chip-tag">' + esc(r.cuisine) + "</span></span>" +
  '<span class="cue">' + (r.surprise ? "" : "Menu ›") + "</span></button>").join("");

function menuHTML(r) {
  const egg = r.id === "fin-and-fino"
    ? '<div class="callout"><span class="em">🙄</span><div><b>REALLY? Fin again?!</b><small>Totally allowed. Just had to say it.</small></div></div>' : "";
  return egg + '<div class="mhead"><span class="crest">' + crest(r) + '</span><div><p class="mname">' + esc(r.name) + '</p><p class="msub">' + esc(r.cuisine) + " · " + esc(r.addr) + "</p></div></div>" +
    '<ul class="menu">' + r.menu.map((n) => "<li>" + esc(n) + "</li>").join("") + "</ul>" +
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
  $("#sheet-pick").textContent = id === "fin-and-fino" ? "Yes, Fin again 🐟" : "Pick this spot";
  sheetWrap.hidden = false;
}
const closeSheet = () => { sheetWrap.hidden = true; };
$("#sheet-x").addEventListener("click", closeSheet);
$("#sheet-backdrop").addEventListener("click", closeSheet);
$("#sheet-pick").addEventListener("click", () => { choose(sheetFor); closeSheet(); });

function choose(id) {
  if (state.restaurant !== id) { state.date = null; state.time = null; }
  state.restaurant = id;
  $$(".tile").forEach((t) => { t.classList.toggle("selected", t.dataset.id === id); $(".cue", t).textContent = t.dataset.id === id ? "Picked ✓" : (byId[t.dataset.id].surprise ? "" : "Menu ›"); });
  $("#bar-places-text").textContent = id === "surprise" ? "Surprise me!!" : byId[id].name + (id === "fin-and-fino" ? " (again 🙄)" : "");
  $("#go-places").disabled = false;
  track("location_picked", { location_id: id, location: byId[id].name });
}
$$(".tile").forEach((t) => {
  if (t.dataset.id === "surprise") { t.addEventListener("click", () => { pop.hidden = true; choose("surprise"); }); return; }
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
const FIRST = new Date(2026, 11, 14), LAST = new Date(2027, 0, 31);
const HOLIDAYS = { "2026-12-14": "", "2026-12-15": "", "2026-12-16": "", "2026-12-22": "", "2026-12-23": "", "2026-12-25": "Xmas", "2027-01-01": "NYD" };
const iso = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
const TIMES = ["11:30 AM", "12:00 PM", "12:30 PM", "1:00 PM", "1:30 PM", "2:00 PM"];
const prettyDate = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" }); };
function buildWhen() {
  const r = byId[state.restaurant];
  $("#when-note").textContent = "Dec 14 to Jan 31. " + (r.daysNote || r.name + " serves lunch every day.");
  $("#when-note").hidden = !!r.surprise;
  const cal = $("#calendar"); cal.innerHTML = "";
  const todayIso = iso(new Date());
  for (const [yr, mo] of [[2026, 11], [2027, 0]]) {
    const wrap = document.createElement("div"); wrap.className = "month";
    wrap.innerHTML = "<h3>" + new Date(yr, mo, 1).toLocaleDateString("en-US", { month: "long" }) + " <span>" + yr + "</span></h3>";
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
      const closed = !r.days.includes(dow) || we || k in HOLIDAYS || k < todayIso;
      b.disabled = !!closed;
      b.innerHTML = d.getDate() + (HOLIDAYS[k] ? "<small>" + HOLIDAYS[k] + "</small>" : "");
      b.setAttribute("aria-label", prettyDate(k) + (closed ? " (unavailable)" : ""));
      b.addEventListener("click", () => { track("date_picked", { date: k }); state.date = k; $$(".day").forEach((x) => x.classList.toggle("sel", x.dataset.date === k)); $("#times-wrap").hidden = false; updateWhen(); $("#times-wrap").scrollIntoView({ behavior: "smooth", block: "center" }); });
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
  $("#bar-when-text").textContent = ok ? prettyDate(state.date).replace(/^\w+, /, "") + ", " + state.time : state.date ? "Now pick a time" : "Pick a day";
}
$("#go-when").addEventListener("click", lockIn);

/* ---------- Screens 5 & 5b: 1-5 option cards ---------- */
const INVITE_OPTS = ["Boooorrrriiiing 🥱", "Totally what any normal person would do 😬", "Meets expectations. Barely. 😂", "You're an idiot 🤪", "100% unhinged 💀"];
const DESK_OPTS = [
  "Stone cold. Professional. 😐",
  "Smiled on the inside 🙂",
  "LOL 😆",
  "LMAO 🤣",
  "Fled my desk 😝",
];
const split = (t) => { const m = t.match(/^(.*?)\s*(\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic})*)$/u); return m ? [m[1].trim(), m[2]] : [t, ""]; };
function buildOptions(boxId, opts, key, after) {
  const box = $(boxId);
  box.innerHTML = opts.map((t, i) => { const [d, e] = split(t); return '<button type="button" class="opt" role="radio" aria-checked="false" data-v="' + (i + 1) + '"><span class="opt-n">' + (i + 1) + '</span><span class="opt-txt">' + esc(d) + '</span><span class="opt-e" aria-hidden="true">' + e + "</span></button>"; }).join("");
  $$(".opt", box).forEach((b) => b.addEventListener("click", () => {
    state[key] = Number(b.dataset.v);
    track("question_answered", { question: key === "invite" ? 1 : 2, option: Number(b.dataset.v), label: opts[Number(b.dataset.v) - 1] });
    $$(".opt", box).forEach((x) => { x.classList.toggle("sel", x === b); x.setAttribute("aria-checked", x === b ? "true" : "false"); });
    after();
  }));
}
buildOptions("#opts-invite", INVITE_OPTS, "invite", () => { $("#go-survey").disabled = false; $("#bar-survey-text").textContent = state.invite + " / 5"; });
buildOptions("#opts-desk", DESK_OPTS, "desk", () => { $("#go-submit").disabled = false; $("#bar-desk-text").textContent = state.desk + " / 5"; });
$("#go-survey").addEventListener("click", () => show("s-desk"));

/* ---------- Lock in the lunch (after date & time) ---------- */
function passRows(withSurvey) {
  const r = byId[state.restaurant];
  const rows = [["Restaurant", r.surprise ? "Surprise!" : esc(r.name) + "<small>" + esc(r.addr) + "</small>"], ["Date", esc(prettyDate(state.date))], ["Time", esc(state.time)]];
  if (withSurvey) {
    rows.push(["The invite", state.invite + " / 5<small>" + esc(INVITE_OPTS[state.invite - 1]) + "</small>"]);
    rows.push(["Desk giggle level", state.desk + " / 5<small>" + esc(DESK_OPTS[state.desk - 1]) + "</small>"]);
    const note = $("#note").value.trim();
    if (note) rows.push(["Note", "<small style='font-size:15px;color:inherit;font-family:inherit'>" + esc(note) + "</small>"]);
  }
  $("#details").innerHTML = rows.map(([k, v]) => "<dt>" + k + "</dt><dd>" + v + "</dd>").join("");
}
async function lockIn() {
  const btn = $("#go-when"); btn.disabled = true; btn.textContent = "Locking in… ✨";
  let ok = false;
  try {
    const res = await fetch("/api/submit", { method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ restaurantId: state.restaurant, restaurant: state.restaurant, date: state.date, time: state.time, noDodges: state.dodges }) });
    const j = await res.json().catch(() => ({}));
    ok = res.ok && j.ok; if (ok) state.bookingId = j.id;
  } catch (_) { ok = false; }
  btn.disabled = false; btn.textContent = "Lock it in ✨";
  passRows(false);
  $("#done-badge").textContent = ok ? "Confirmed ✓" : "Not sent yet";
  $("#done-title").textContent = ok ? "Can't wait to see you, Олечка! 🥂" : "Hmm, that didn't send 😬";
  $("#done-sub").textContent = ok ? "" : "Tap try again, or just text Tung your picks.";
  $("#done-foot").textContent = "";
  $("#retry").hidden = ok;
  $("#bonus").hidden = !ok;
  $("#done-sub").hidden = !$("#done-sub").textContent;
  track("booking_submitted", { ok, location_id: state.restaurant, location: byId[state.restaurant] && byId[state.restaurant].name, date: state.date, time: state.time });
  show("s-done");
}
$("#retry").addEventListener("click", lockIn);
$("#go-bonus").addEventListener("click", () => show("s-survey"));

/* ---------- Add to calendar (Google Calendar template + .ics fallback) ---------- */
const CAL_TITLE = "ELSA Strategy";
const CAL_TZ = "America/New_York";
const INVITE_GUEST = false; // flip to true at final go-live to add Tung as a guest
const GUEST_EMAIL = "tung.x.lam@gmail.com";
function parseTime(t) {
  const m = String(t).match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  let h = Number(m[1]) % 12; if (m[3].toUpperCase() === "PM") h += 12;
  return { h, min: Number(m[2]) };
}
function stamp(dateIso, h, min) {
  const [y, mo, d] = dateIso.split("-").map(Number);
  const dt = new Date(Date.UTC(y, mo - 1, d, h, min)); // wall-clock arithmetic only
  const p = (n) => String(n).padStart(2, "0");
  return "" + dt.getUTCFullYear() + p(dt.getUTCMonth() + 1) + p(dt.getUTCDate()) + "T" + p(dt.getUTCHours()) + p(dt.getUTCMinutes()) + "00";
}
function calendarEvent() {
  const r = byId[state.restaurant];
  const { h, min } = parseTime(state.time);
  return {
    start: stamp(state.date, h, min),
    end: stamp(state.date, h + 2, min),
    location: r.surprise ? "" : r.name + ", " + r.addr + ", Charlotte, NC",
  };
}
function setupCalendarLinks() {
  if (!state.date || !state.time || !state.restaurant) { $("#cal-add").hidden = true; return; }
  const ev = calendarEvent();
  const q = new URLSearchParams({ action: "TEMPLATE", text: CAL_TITLE, dates: ev.start + "/" + ev.end, ctz: CAL_TZ });
  if (ev.location) q.set("location", ev.location);
  if (INVITE_GUEST && GUEST_EMAIL) q.set("add", GUEST_EMAIL);
  $("#gcal-link").href = "https://calendar.google.com/calendar/render?" + q.toString();
  $("#gcal-link").onclick = (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; // let the browser handle modified clicks
    let w = null;
    try { w = window.open($("#gcal-link").href, "_blank"); } catch (_) { w = null; }
    if (w) { e.preventDefault(); try { w.opener = null; } catch (_) {} }
    track("calendar_button_clicked", { location_id: state.restaurant, date: state.date, time: state.time });
    sdPause(); // leaving for Calendar: hold the countdown until she is back (visibilitychange resumes it)
    setTimeout(() => { if (!document.hidden) sdResume(); }, 1500); // popup blocked / never left: keep counting
  };
  const icsEsc = (s) => String(s).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
  const lines = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//ELSA Strategy//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH",
    "BEGIN:VTIMEZONE", "TZID:" + CAL_TZ,
    "BEGIN:DAYLIGHT", "TZOFFSETFROM:-0500", "TZOFFSETTO:-0400", "TZNAME:EDT", "DTSTART:19700308T020000", "RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=2SU", "END:DAYLIGHT",
    "BEGIN:STANDARD", "TZOFFSETFROM:-0400", "TZOFFSETTO:-0500", "TZNAME:EST", "DTSTART:19701101T020000", "RRULE:FREQ=YEARLY;BYMONTH=11;BYDAY=1SU", "END:STANDARD",
    "END:VTIMEZONE",
    "BEGIN:VEVENT",
    "UID:" + (state.bookingId || Date.now().toString(36)) + "@elsa-strategy",
    "DTSTAMP:" + new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, ""),
    "DTSTART;TZID=" + CAL_TZ + ":" + ev.start,
    "DTEND;TZID=" + CAL_TZ + ":" + ev.end,
    "SUMMARY:" + icsEsc(CAL_TITLE),
  ];
  if (ev.location) lines.push("LOCATION:" + icsEsc(ev.location));
  lines.push("END:VEVENT", "END:VCALENDAR", "");
  const old = $("#ics-link").dataset.url;
  if (old) URL.revokeObjectURL(old);
  const url = URL.createObjectURL(new Blob([lines.join("\r\n")], { type: "text/calendar;charset=utf-8" }));
  $("#ics-link").href = url; $("#ics-link").dataset.url = url;
  $("#ics-link").onclick = () => { track("ics_clicked", { location_id: state.restaurant, date: state.date, time: state.time }); };
}

/* ---------- Survey (after confirmation) ---------- */
async function sendSurvey() {
  if (!state.desk) return;
  const btn = $("#go-submit"); btn.disabled = true; btn.textContent = "Sending… ✨";
  let ok = false;
  try {
    const res = await fetch("/api/survey", { method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ id: state.bookingId, invite: state.invite, desk: state.desk, note: $("#note").value.trim() }) });
    ok = res.ok;
  } catch (_) { ok = false; }
  btn.disabled = false; btn.textContent = "Send answers ✨";
  passRows(true);
  $("#done-badge").textContent = ok ? "Answers received ✓" : "Answers not sent";
  $("#done-title").textContent = ok ? "WOW! I wasn't sure you'd make it through this whole thing 😂" : "Hmm, that didn't send 😬";
  $("#done-sub").textContent = ok ? "" : "Tap send again, or just text Tung your answers.";
  $("#done-foot").textContent = ok ? "See you soon!" : "";
  $("#closer").hidden = !ok;
  $("#cal-add").hidden = !ok;
  if (ok) setupCalendarLinks();
  $("#bonus").hidden = true;
  $("#retry").hidden = true;
  $("#done-sub").hidden = !$("#done-sub").textContent;
  show("s-done");
  if (!ok) { btn.disabled = false; }
  else startSelfDestruct();
}

/* ---------- Self-destruct countdown on the final screen ---------- */
const SD_SECONDS = 60;
let sdTimer = null;
let sdStarted = false;
let sdRemaining = SD_SECONDS * 1000; // ms of visible time left
let sdRunStart = 0;                  // when the current visible run began
let sdShown = SD_SECONDS;
const sdRender = (n) => { $("#sd-count").textContent = n; };
function sdTick() {
  const leftMs = Math.max(0, sdRemaining - (Date.now() - sdRunStart));
  const left = Math.ceil(leftMs / 1000);
  if (left !== sdShown) { sdShown = left; sdRender(left); }
  if (leftMs <= 0) { clearInterval(sdTimer); sdTimer = null; phaseOut(); }
}
function sdResume() {
  if (!sdStarted || sdTimer || sdRemaining <= 0 || document.hidden) return;
  sdRunStart = Date.now();
  sdTimer = setInterval(sdTick, 200);
}
function sdPause() {
  if (!sdTimer) return;
  clearInterval(sdTimer); sdTimer = null;
  sdRemaining = Math.max(0, sdRemaining - (Date.now() - sdRunStart));
}
function startSelfDestruct() {
  if (sdStarted) return; // already started
  sdStarted = true;
  $("#self-destruct").hidden = false;
  sdRemaining = SD_SECONDS * 1000;
  sdShown = SD_SECONDS;
  sdRender(sdShown);
  sdResume();
  track("screen_view", { screen: "final" }); // the countdown is revealed after show("s-done"), so record the final screen here
}
// Safety net: pause the countdown while the page is hidden (e.g. she left for Google Calendar), resume when she returns.
document.addEventListener("visibilitychange", () => { if (document.hidden) sdPause(); else sdResume(); });
window.addEventListener("pagehide", sdPause);
window.addEventListener("pageshow", () => { if (!document.hidden) sdResume(); });
function phaseOut() {
  track("countdown_finished");
  const app = $("#app");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  app.classList.add(reduced ? "phase-fade" : "phase-out");
  setTimeout(() => {
    document.body.classList.add("blanked");
    app.hidden = true;
    scrollTo(0, 0);
  }, reduced ? 1600 : 1900);
}
$("#go-submit").addEventListener("click", sendSurvey);
})();
