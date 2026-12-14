const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, "data");
const LOG_FILE = path.join(DATA_DIR, "submissions.jsonl"); // append-only event log (backup)
const BOOKINGS_FILE = path.join(DATA_DIR, "bookings.json"); // current state of each booking

const RESTAURANTS = {
  "fin-and-fino": "Fin & Fino",
  "bernardins": "Bernardin's",
  "coquette": "Coquette",
  "luce": "Luce Ristorante",
  "mimosa-grill": "Mimosa Grill",
  "surprise": "Surprise!",
};
const TIMES = ["11:30 AM", "12:00 PM", "12:30 PM", "1:00 PM", "1:30 PM", "2:00 PM"];
const FIRST_DAY = "2026-12-14";
const LAST_DAY = "2027-01-31";
const INVITE_LABELS = ["Boooorrrriiiing 🥱", "Totally what any normal person would do 😬", "Meets expectations. Barely. 😂", "You're an idiot 🤪", "100% unhinged 💀"];
const DESK_LABELS = ["Stone cold. Professional. 😐", "Smiled on the inside 🙂", "LOL 😆", "LMAO 🤣", "Fled my desk 😝"];

app.disable("x-powered-by");
app.use(express.json({ limit: "10kb" }));
app.use(express.static(path.join(__dirname, "public"), { extensions: ["html"] }));

app.get("/healthz", (_req, res) => res.json({ ok: true }));

// tiny in-memory rate limit: 40 requests / hour / IP
const hits = new Map();
function limited(ip) {
  const now = Date.now();
  const arr = (hits.get(ip) || []).filter((t) => now - t < 3600e3);
  arr.push(now);
  hits.set(ip, arr);
  return arr.length > 40;
}

// ---- storage ----
const bookings = new Map();
function loadBookings() {
  try {
    const arr = JSON.parse(fs.readFileSync(BOOKINGS_FILE, "utf8"));
    for (const b of arr) bookings.set(b.id, b);
  } catch (_) {
    try {
      for (const line of fs.readFileSync(LOG_FILE, "utf8").split("\n")) {
        if (!line.trim()) continue;
        const e = JSON.parse(line);
        if (e.type === "booking") bookings.set(e.booking.id, e.booking);
        if (e.type === "survey" && bookings.has(e.id)) Object.assign(bookings.get(e.id), e.survey);
      }
    } catch (_) {}
  }
}
function saveBookings() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmp = BOOKINGS_FILE + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify([...bookings.values()], null, 1));
  fs.renameSync(tmp, BOOKINGS_FILE);
}
function logEvent(e) {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.appendFileSync(LOG_FILE, JSON.stringify(e) + "\n");
  } catch (err) { console.error("Could not write backup log:", err.message); }
}
loadBookings();

function prettyDate(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-US", {
    weekday: "long", month: "long", day: "numeric", year: "numeric", timeZone: "UTC",
  });
}

function shortDate(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-US", {
    weekday: "short", month: "short", day: "numeric", timeZone: "UTC",
  });
}

function buildMessage(s, kind) {
  const when = prettyDate(s.date) + " at " + s.time;
  const isTest = /\btest\b/i.test(s.note || "");
  const tag = isTest ? "[TEST] " : "";
  const subject = tag + (kind === "survey"
    ? "📝 Her survey answers: " + s.restaurantName + ", " + shortDate(s.date) + " " + s.time
    : "🥂 She booked: " + s.restaurantName + ", " + shortDate(s.date) + " " + s.time);
  const lines = [];
  if (isTest) lines.push("*** TEST booking - please ignore ***", "");
  lines.push(kind === "survey" ? "Олечка answered the survey:" : "Олечка said yes and locked in lunch! 🥂", "");
  lines.push("Place:  " + s.restaurantName);
  lines.push("When:   " + when);
  if (kind === "survey") {
    lines.push("");
    lines.push("Q1 - How ridiculous was this? 😆");
    lines.push("     " + (s.invite ? s.invite + "/5 - " + (s.inviteLabel || "") : "(no answer)"));
    lines.push("Q2 - Be honest, how bad was the giggle? 😂");
    lines.push("     " + (s.desk ? s.desk + "/5 - " + (s.deskLabel || "") : "(no answer)"));
    lines.push("Note: " + (s.note || "(none)"));
  }
  if (s.noDodges != null) lines.push("", 'The "No" button dodged her ' + s.noDodges + " time" + (s.noDodges === 1 ? "" : "s") + ".");
  if (s.finAgain) lines.push("She was warned: REALLY? Fin again?!");
  lines.push("", "Received " + new Date(kind === "survey" && s.surveyAt ? s.surveyAt : s.receivedAt).toLocaleString("en-US", { timeZone: "America/New_York", dateStyle: "medium", timeStyle: "short" }) + " ET");
  return { subject, text: lines.join("\n") };
}

async function notify(s, kind) {
  const to = process.env.NOTIFY_TO;
  const { subject, text } = buildMessage(s, kind);
  const results = [];

  if (process.env.WEBHOOK_URL) {
    try {
      const headers = { "content-type": "application/json" };
      if (process.env.WEBHOOK_SECRET) headers["x-webhook-secret"] = process.env.WEBHOOK_SECRET;
      const r = await fetch(process.env.WEBHOOK_URL, {
        method: "POST", headers, body: JSON.stringify({ event: kind, subject, text, to, submission: s }),
        signal: AbortSignal.timeout(10000),
      });
      results.push({ via: "webhook", ok: r.ok, status: r.status });
    } catch (e) { results.push({ via: "webhook", ok: false, error: String(e.message || e) }); }
  }

  if (process.env.RESEND_API_KEY && to) {
    try {
      const r = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { authorization: "Bearer " + process.env.RESEND_API_KEY, "content-type": "application/json" },
        body: JSON.stringify({ from: process.env.RESEND_FROM || "Lunch Invite <onboarding@resend.dev>", to: [to], subject, text }),
        signal: AbortSignal.timeout(10000),
      });
      results.push({ via: "resend", ok: r.ok, status: r.status });
    } catch (e) { results.push({ via: "resend", ok: false, error: String(e.message || e) }); }
  }

  if (process.env.SMTP_HOST && to) {
    try {
      const nodemailer = require("nodemailer");
      const t = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT || 587),
        secure: Number(process.env.SMTP_PORT) === 465,
        auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
      });
      await t.sendMail({ from: process.env.SMTP_FROM || process.env.SMTP_USER, to, subject, text });
      results.push({ via: "smtp", ok: true });
    } catch (e) { results.push({ via: "smtp", ok: false, error: String(e.message || e) }); }
  }
  return results;
}

// Step 1: lock in the lunch { restaurant | restaurantId, date, time }
app.post("/api/submit", async (req, res) => {
  if (limited(req.ip)) return res.status(429).json({ ok: false, error: "Too many submissions" });
  const b = req.body;
  if (!b || typeof b !== "object") return res.status(400).json({ ok: false, error: "Bad request" });
  const restaurant = b.restaurant || b.restaurantId;
  if (!RESTAURANTS[restaurant]) return res.status(400).json({ ok: false, error: "Unknown restaurant" });
  if (!/^\d{4}-\d{2}-\d{2}$/.test(b.date || "") || b.date < FIRST_DAY || b.date > LAST_DAY) return res.status(400).json({ ok: false, error: "Date out of range" });
  if (!TIMES.includes(b.time)) return res.status(400).json({ ok: false, error: "Unknown time" });

  const booking = {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    receivedAt: new Date().toISOString(),
    restaurant,
    restaurantName: RESTAURANTS[restaurant],
    date: b.date,
    time: b.time,
    noDodges: Number.isInteger(b.noDodges) ? b.noDodges : null,
    finAgain: restaurant === "fin-and-fino",
    invite: null, inviteLabel: "", desk: null, deskLabel: "", note: "", surveyAt: null,
  };
  bookings.set(booking.id, booking);
  logEvent({ type: "booking", booking });
  try { saveBookings(); } catch (e) { console.error("Could not save bookings:", e.message); }

  let delivery = [];
  try { delivery = await notify(booking, "booking"); } catch (e) { console.error(e); }
  console.log("booking", booking.id, JSON.stringify(delivery));
  res.json({ ok: true, id: booking.id });
});

// Step 2: attach survey answers { id, invite, desk, note }
async function handleSurvey(req, res) {
  if (limited(req.ip)) return res.status(429).json({ ok: false, error: "Too many submissions" });
  const b = req.body;
  if (!b || typeof b !== "object") return res.status(400).json({ ok: false, error: "Bad request" });
  const id = String(b.id || req.params.id || "");
  const booking = bookings.get(id);
  if (!booking) return res.status(404).json({ ok: false, error: "Unknown booking" });
  const invite = Number(b.invite), desk = Number(b.desk);
  if (!Number.isInteger(invite) || invite < 1 || invite > 5) return res.status(400).json({ ok: false, error: "invite rating must be 1-5" });
  if (!Number.isInteger(desk) || desk < 1 || desk > 5) return res.status(400).json({ ok: false, error: "desk rating must be 1-5" });
  if (b.note != null && (typeof b.note !== "string" || b.note.length > 500)) return res.status(400).json({ ok: false, error: "Note too long" });

  const survey = {
    invite, inviteLabel: INVITE_LABELS[invite - 1],
    desk, deskLabel: DESK_LABELS[desk - 1],
    note: (b.note || "").trim().slice(0, 500),
    surveyAt: new Date().toISOString(),
  };
  Object.assign(booking, survey);
  logEvent({ type: "survey", id, survey });
  try { saveBookings(); } catch (e) { console.error("Could not save bookings:", e.message); }

  let delivery = [];
  try { delivery = await notify(booking, "survey"); } catch (e) { console.error(e); }
  console.log("survey", id, JSON.stringify(delivery));
  res.json({ ok: true, id });
}
app.post("/api/survey", handleSurvey);
app.patch("/api/submit/:id", handleSurvey);

app.listen(PORT, () => console.log("Olechka lunch invite listening on :" + PORT));
